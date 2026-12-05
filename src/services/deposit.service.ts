
import { supabase } from "@/lib/supabase";

export type DepositMethod = "crypto" | "gift_card";
export type ProofMethod = "upload" | "email";

export type CryptoWallet = {
  id: string;
  crypto_symbol: "BTC" | "ETH" | "USDT";
  network: string;
  wallet_address: string;
  is_active: boolean;
  updated_at: string;
};

export type DepositSubmissionInput = {
  userId: string;
  depositMethod: DepositMethod;
  proofMethod: ProofMethod;
  proofFile?: File | undefined;

  cryptoSymbol?: "BTC" | "ETH" | "USDT";
  network?: string;
  amountCrypto?: string;
  transactionHash?: string;
  senderAddress?: string;

  giftCardBrand?: string;
  giftCardCurrency?: string;
  giftCardAmount?: string;
  giftCardCode?: string;
  giftCardPin?: string;

  requestedUsdCents?: number | undefined;
};

const MAX_PROOF_SIZE = 5 * 1024 * 1024;

export const depositService = {
  async getSupportEmail() {
    const { data, error } = await supabase
      .from("bank_settings")
      .select("support_email")
      .eq("id", true)
      .single();

    if (error) throw error;

    return data.support_email as string | null;
  },

  // Fetch active receiving wallet addresses from Supabase.
  async getCryptoWallets(): Promise<CryptoWallet[]> {
    const { data, error } = await supabase
      .from("crypto_wallets")
      .select(
        "id, crypto_symbol, network, wallet_address, is_active, updated_at",
      )
      .eq("is_active", true)
      .order("crypto_symbol", { ascending: true });

    if (error) throw error;

    return (data ?? []) as CryptoWallet[];
  },

  async getMySubmissions(userId: string) {
    const { data, error } = await supabase
      .from("deposit_submissions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  async submit(input: DepositSubmissionInput) {
    const { data: account, error: accountError } = await supabase
      .from("accounts")
      .select("id, account_number")
      .eq("user_id", input.userId)
      .eq("type", "current")
      .eq("currency", "USD")
      .eq("status", "active")
      .maybeSingle();

    if (accountError) throw accountError;

    if (!account) {
      throw new Error("No active USD current account was found.");
    }

    // Confirm the selected crypto network has an active wallet.
    if (input.depositMethod === "crypto") {
      if (!input.cryptoSymbol || !input.network) {
        throw new Error("Select a cryptocurrency and network.");
      }

      const { data: wallet, error: walletError } = await supabase
        .from("crypto_wallets")
        .select("id")
        .eq("crypto_symbol", input.cryptoSymbol)
        .eq("network", input.network)
        .eq("is_active", true)
        .maybeSingle();

      if (walletError) throw walletError;

      if (!wallet) {
        throw new Error(
          "Deposits for this cryptocurrency and network are currently unavailable.",
        );
      }

      if (!input.amountCrypto || Number(input.amountCrypto) <= 0) {
        throw new Error("Enter a valid cryptocurrency amount.");
      }

      if (!input.transactionHash?.trim()) {
        throw new Error("Enter your transaction hash.");
      }
    }

    let proofPath: string | null = null;

    if (input.proofMethod === "upload") {
      const file = input.proofFile;

      if (!file) {
        throw new Error("Please select a proof file.");
      }

      if (file.size > MAX_PROOF_SIZE) {
        throw new Error("Proof file must not exceed 5 MB.");
      }

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "application/pdf",
      ];

      if (!allowedTypes.includes(file.type)) {
        throw new Error(
          "Only JPG, PNG, WEBP and PDF files are accepted.",
        );
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

      proofPath = `${input.userId}/${crypto.randomUUID()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("deposit-proofs")
        .upload(proofPath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;
    }

    const payload = {
      user_id: input.userId,
      account_id: account.id,
      deposit_method: input.depositMethod,
      proof_method: input.proofMethod,
      proof_path: proofPath,
      requested_usd_cents: input.requestedUsdCents ?? null,

      crypto_symbol:
        input.depositMethod === "crypto"
          ? input.cryptoSymbol ?? null
          : null,

      network:
        input.depositMethod === "crypto"
          ? input.network ?? null
          : null,

      amount_crypto:
        input.depositMethod === "crypto"
          ? input.amountCrypto ?? null
          : null,

      transaction_hash:
        input.depositMethod === "crypto"
          ? input.transactionHash ?? null
          : null,

      sender_address:
        input.depositMethod === "crypto"
          ? input.senderAddress ?? null
          : null,

      gift_card_brand:
        input.depositMethod === "gift_card"
          ? input.giftCardBrand ?? null
          : null,

      gift_card_currency:
        input.depositMethod === "gift_card"
          ? input.giftCardCurrency ?? null
          : null,

      gift_card_amount:
        input.depositMethod === "gift_card"
          ? input.giftCardAmount ?? null
          : null,

      gift_card_code:
        input.depositMethod === "gift_card"
          ? input.giftCardCode ?? null
          : null,

      gift_card_pin:
        input.depositMethod === "gift_card"
          ? input.giftCardPin ?? null
          : null,
    };

    const { data, error } = await supabase
      .from("deposit_submissions")
      .insert(payload)
      .select("*")
      .single();

    if (error) throw error;

    return data;
  },
};
