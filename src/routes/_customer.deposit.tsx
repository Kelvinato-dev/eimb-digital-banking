
import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import {
  ArrowDownToLine,
  ShieldCheck,
  Upload,
  Mail,
  RefreshCw,
  Copy,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/services/auth.service";
import {
  depositService,
  type DepositMethod,
  type ProofMethod,
  type CryptoWallet,
} from "@/services/deposit.service";
import {
  PageHeader,
  Panel,
  StatusBadge,
  EmptyState,
} from "@/components/eimb/primitives";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_customer/deposit")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Deposit — EIMB" },
      {
        name: "description",
        content: "Submit and track your EIMB deposits.",
      },
    ],
  }),
  component: DepositPage,
});

type Submission = {
  id: string;
  reference: string;
  deposit_method: string;
  crypto_symbol: string | null;
  network: string | null;
  gift_card_brand: string | null;
  status: string;
  requested_usd_cents: number | null;
  usd_credit_cents: number | null;
  proof_method: string;
  created_at: string;
  decision_reason: string | null;
};

const fieldClass =
  "mt-1.5 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/30";

const labelClass = "text-sm font-medium";

function DepositPage() {
  const { user, loading } = useAuth();

  const [method, setMethod] = useState<DepositMethod>("crypto");
  const [proofMethod, setProofMethod] = useState<ProofMethod>("upload");

  const [cryptoSymbol, setCryptoSymbol] = useState("BTC");
  const [network, setNetwork] = useState("Bitcoin");
  const [amountCrypto, setAmountCrypto] = useState("");
  const [transactionHash, setTransactionHash] = useState("");
  const [senderAddress, setSenderAddress] = useState("");

  const [giftCardBrand, setGiftCardBrand] = useState("");
  const [giftCardCurrency, setGiftCardCurrency] = useState("USD");
  const [giftCardAmount, setGiftCardAmount] = useState("");
  const [giftCardCode, setGiftCardCode] = useState("");
  const [giftCardPin, setGiftCardPin] = useState("");

  const [requestedUsd, setRequestedUsd] = useState("");
  const [proofFile, setProofFile] = useState<File | undefined>();

  const [supportEmail, setSupportEmail] = useState<string | null>(null);
  const [wallets, setWallets] = useState<CryptoWallet[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  const [busy, setBusy] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [confirmation, setConfirmation] =
    useState<Submission | null>(null);

  const selectedWallet = wallets.find(
    (wallet) =>
      wallet.crypto_symbol === cryptoSymbol &&
      wallet.network === network,
  );

  const walletAddress = selectedWallet?.wallet_address ?? "";

  const isPlaceholder =
    walletAddress.startsWith("REPLACE_WITH_");

  async function loadData() {
    if (!user) return;

    setLoadingData(true);

    try {
      const [email, history, walletData] = await Promise.all([
        depositService.getSupportEmail(),
        depositService.getMySubmissions(user.id),
        depositService.getCryptoWallets(),
      ]);

      setSupportEmail(email || null);
      setSubmissions(history as Submission[]);
      setWallets(walletData);
    } catch (error) {
      console.error("Deposit data loading failed:", error);
      toast.error("Unable to load deposit information.");
    } finally {
      setLoadingData(false);
    }
  }

  useEffect(() => {
    if (user) void loadData();
  }, [user?.id]);

  useEffect(() => {
    setProofFile(undefined);
  }, [proofMethod]);

  async function copyWalletAddress() {
    if (!selectedWallet || isPlaceholder) {
      toast.error("This wallet address is still a test placeholder.");
      return;
    }

    try {
      await navigator.clipboard.writeText(walletAddress);
      toast.success("Wallet address copied.");
    } catch {
      toast.error("Unable to copy wallet address.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) return;

    if (method === "crypto" && !selectedWallet) {
      toast.error("This cryptocurrency network is not configured.");
      return;
    }

    if (proofMethod === "upload" && !proofFile) {
      toast.error("Please select your proof file.");
      return;
    }

    if (method === "crypto" && !transactionHash.trim()) {
      toast.error("Enter your transaction hash.");
      return;
    }

    if (
      method === "crypto" &&
      (!amountCrypto.trim() || Number(amountCrypto) <= 0)
    ) {
      toast.error("Enter a valid cryptocurrency amount.");
      return;
    }

    if (method === "gift_card" && !giftCardCode.trim()) {
      toast.error("Enter your gift card code.");
      return;
    }

    setBusy(true);

    try {
      const result = await depositService.submit({
        userId: user.id,
        depositMethod: method,
        proofMethod,
        proofFile,
        requestedUsdCents: requestedUsd
          ? Math.round(Number(requestedUsd) * 100)
          : undefined,

        ...(method === "crypto"
          ? {
              cryptoSymbol: cryptoSymbol as "BTC" | "ETH" | "USDT",
              network,
              amountCrypto,
              transactionHash,
              senderAddress,
            }
          : {
              giftCardBrand,
              giftCardCurrency,
              giftCardAmount,
              giftCardCode,
              giftCardPin,
            }),
      });

      setConfirmation(result as Submission);
      toast.success("Deposit submission received.");

      setAmountCrypto("");
      setTransactionHash("");
      setSenderAddress("");
      setGiftCardBrand("");
      setGiftCardAmount("");
      setGiftCardCode("");
      setGiftCardPin("");
      setRequestedUsd("");
      setProofFile(undefined);

      await loadData();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to submit your deposit.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        Loading secure session...
      </p>
    );
  }

  if (!user) return <Navigate to="/login" />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Deposit Funds"
        description="Deposit cryptocurrency or submit gift cards for verification."
        actions={
          <Button
            variant="outline"
            onClick={() => void loadData()}
            disabled={loadingData}
          >
            <RefreshCw className="mr-2 size-4" />
            Refresh
          </Button>
        }
      />

      <div className="rounded-xl border border-warning/40 bg-warning/10 p-4">
        <div className="flex gap-3">
          <ShieldCheck className="size-5 shrink-0 text-warning" />
          <div>
            <p className="text-sm font-semibold">
              Test environment — do not send real funds
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Some receiving addresses are test placeholders and have
              not been verified. Never send real cryptocurrency or
              surrender real gift-card details during prototype testing.
            </p>
          </div>
        </div>
      </div>

      {confirmation && (
        <Panel title="Submission received">
          <div className="space-y-3">
            <StatusBadge status="pending" />

            <p className="text-sm text-muted-foreground">
              Your submission has been recorded and is awaiting
              administrator review.
            </p>

            <div className="rounded-lg bg-muted p-3">
              <p className="text-xs text-muted-foreground">
                Deposit reference
              </p>
              <p className="mt-1 font-mono font-semibold">
                {confirmation.reference}
              </p>
            </div>

            {confirmation.proof_method === "email" && (
              <div className="rounded-lg border p-3 text-sm">
                <p className="font-semibold">Email proof instructions</p>

                {supportEmail ? (
                  <>
                    <p className="mt-2">
                      Send your proof to{" "}
                      <strong>{supportEmail}</strong>.
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      Include reference {confirmation.reference} in
                      your email subject.
                    </p>
                    <a
                      className="mt-3 inline-flex text-primary underline"
                      href={`mailto:${supportEmail}?subject=${encodeURIComponent(
                        `Deposit proof ${confirmation.reference}`,
                      )}`}
                    >
                      <Mail className="mr-2 size-4" />
                      Email support
                    </a>
                  </>
                ) : (
                  <p className="mt-2 text-muted-foreground">
                    The official support email has not yet been
                    configured. Keep your reference and proof details safe.
                  </p>
                )}
              </div>
            )}

            <Button
              variant="outline"
              onClick={() => setConfirmation(null)}
            >
              Make another submission
            </Button>
          </div>
        </Panel>
      )}

      <Panel title="New deposit">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className={labelClass}>Deposit method</label>
            <select
              className={fieldClass}
              value={method}
              onChange={(e) =>
                setMethod(e.target.value as DepositMethod)
              }
            >
              <option value="crypto">Cryptocurrency</option>
              <option value="gift_card">Gift card</option>
            </select>
          </div>

          {method === "crypto" ? (
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Cryptocurrency</label>
                <select
                  className={fieldClass}
                  value={cryptoSymbol}
                  onChange={(e) => {
                    const symbol = e.target.value;
                    setCryptoSymbol(symbol);

                    setNetwork(
                      symbol === "BTC"
                        ? "Bitcoin"
                        : symbol === "ETH"
                          ? "Ethereum"
                          : "TRC20",
                    );
                  }}
                >
                  <option value="BTC">Bitcoin (BTC)</option>
                  <option value="ETH">Ethereum (ETH)</option>
                  <option value="USDT">Tether (USDT)</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Network</label>
                <select
                  className={fieldClass}
                  value={network}
                  onChange={(e) => setNetwork(e.target.value)}
                >
                  {(
                    cryptoSymbol === "BTC"
                      ? ["Bitcoin"]
                      : cryptoSymbol === "ETH"
                        ? ["Ethereum"]
                        : ["TRC20", "ERC20"]
                  ).map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
                <div className="flex items-center gap-2">
                  <Wallet className="size-5 text-primary" />
                  <p className="text-sm font-semibold">
                    EIMB receiving wallet
                  </p>
                </div>

                <p className="mt-3 text-xs text-muted-foreground">
                  Selected cryptocurrency and network
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {cryptoSymbol} · {network}
                </p>

                {selectedWallet ? (
                  <>
                    <div className="mt-3 break-all rounded-lg border bg-background p-3 font-mono text-sm">
                      {walletAddress}
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      className="mt-3 w-full"
                      onClick={() => void copyWalletAddress()}
                      disabled={isPlaceholder}
                    >
                      <Copy className="mr-2 size-4" />
                      {isPlaceholder
                        ? "Placeholder address — copying disabled"
                        : "Copy wallet address"}
                    </Button>

                    {isPlaceholder && (
                      <p className="mt-3 text-xs font-medium text-warning">
                        This address is a placeholder. Do not send real funds.
                        It can be replaced from the admin wallet settings.
                      </p>
                    )}
                  </>
                ) : (
                  <div className="mt-3 rounded-lg border border-warning/40 bg-warning/10 p-3">
                    <p className="text-sm font-medium">
                      Wallet address unavailable
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      No active receiving wallet is configured for this
                      cryptocurrency and network. Please contact support.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>Amount in crypto</label>
                <input
                  className={fieldClass}
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={amountCrypto}
                  onChange={(e) => setAmountCrypto(e.target.value)}
                  placeholder="Enter amount"
                />
              </div>

              <div>
                <label className={labelClass}>Transaction hash</label>
                <input
                  className={fieldClass}
                  required
                  value={transactionHash}
                  onChange={(e) =>
                    setTransactionHash(e.target.value)
                  }
                  placeholder="Enter transaction hash"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Sender wallet address (optional)
                </label>
                <input
                  className={fieldClass}
                  value={senderAddress}
                  onChange={(e) => setSenderAddress(e.target.value)}
                  placeholder="Your sending wallet address"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Gift card brand</label>
                <input
                  className={fieldClass}
                  required
                  value={giftCardBrand}
                  onChange={(e) => setGiftCardBrand(e.target.value)}
                  placeholder="e.g. Apple, Amazon, Steam"
                />
              </div>

              <div>
                <label className={labelClass}>Gift card currency</label>
                <select
                  className={fieldClass}
                  value={giftCardCurrency}
                  onChange={(e) =>
                    setGiftCardCurrency(e.target.value)
                  }
                >
                  <option value="USD">USD</option>
                  <option value="GBP">GBP</option>
                  <option value="EUR">EUR</option>
                  <option value="CAD">CAD</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Gift card amount</label>
                <input
                  className={fieldClass}
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={giftCardAmount}
                  onChange={(e) => setGiftCardAmount(e.target.value)}
                  placeholder="Enter card value"
                />
              </div>

              <div>
                <label className={labelClass}>Gift card code</label>
                <input
                  className={fieldClass}
                  type="password"
                  autoComplete="off"
                  required
                  value={giftCardCode}
                  onChange={(e) => setGiftCardCode(e.target.value)}
                  placeholder="Enter card code"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Gift card PIN (if applicable)
                </label>
                <input
                  className={fieldClass}
                  type="password"
                  autoComplete="off"
                  value={giftCardPin}
                  onChange={(e) => setGiftCardPin(e.target.value)}
                  placeholder="Enter PIN if required"
                />
              </div>
            </div>
          )}

          <div>
            <label className={labelClass}>
              Expected USD value (optional)
            </label>
            <input
              className={fieldClass}
              type="number"
              min="0"
              step="0.01"
              value={requestedUsd}
              onChange={(e) => setRequestedUsd(e.target.value)}
              placeholder="Your estimated USD value"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              This is an estimate only. The administrator determines
              the final USD credit.
            </p>
          </div>

          <div>
            <label className={labelClass}>
              How will you provide proof?
            </label>
            <select
              className={fieldClass}
              value={proofMethod}
              onChange={(e) =>
                setProofMethod(e.target.value as ProofMethod)
              }
            >
              <option value="upload">Upload proof directly</option>
              <option value="email">Send proof by email</option>
            </select>
          </div>

          {proofMethod === "upload" ? (
            <div>
              <label className={labelClass}>Proof file</label>
              <label className="mt-1.5 flex cursor-pointer items-center gap-3 rounded-lg border border-dashed p-4 hover:bg-muted/40">
                <Upload className="size-5 text-muted-foreground" />
                <span className="min-w-0 text-sm">
                  <span className="block font-medium">
                    {proofFile
                      ? proofFile.name
                      : "Choose a receipt or screenshot"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    JPG, PNG, WEBP or PDF · Maximum 5 MB
                  </span>
                </span>
                <input
                  className="sr-only"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  onChange={(e) =>
                    setProofFile(e.target.files?.[0])
                  }
                />
              </label>
            </div>
          ) : (
            <div className="rounded-lg border p-4 text-sm">
              <p className="font-semibold">Proof by email</p>
              {supportEmail ? (
                <p className="mt-1 text-muted-foreground">
                  After submitting, send your proof to {supportEmail}
                  using the deposit reference displayed on confirmation.
                </p>
              ) : (
                <p className="mt-1 text-muted-foreground">
                  Support email is not configured yet. Your submission
                  will receive a reference, but email instructions cannot
                  be completed until the official address is added.
                </p>
              )}
            </div>
          )}

          <div className="rounded-lg bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
            Your deposit remains pending until reviewed. Submission
            does not guarantee approval or a USD balance credit.
            Never send real funds to placeholder addresses or submit
            real gift-card details during prototype testing.
          </div>

          <Button
            className="w-full"
            type="submit"
            disabled={busy || (method === "crypto" && !selectedWallet)}
          >
            {busy ? "Submitting..." : "Submit deposit for review"}
          </Button>
        </form>
      </Panel>

      <Panel title="Deposit history">
        {loadingData ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Loading deposit history...
          </p>
        ) : submissions.length === 0 ? (
          <EmptyState
            title="No deposit submissions yet"
            body="Your submitted deposits will appear here."
            icon={ArrowDownToLine}
          />
        ) : (
          <div className="divide-y">
            {submissions.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-mono text-sm font-semibold">
                    {item.reference}
                  </p>
                  <p className="mt-1 text-xs capitalize text-muted-foreground">
                    {item.deposit_method === "crypto"
                      ? `${item.crypto_symbol} · ${item.network}`
                      : item.gift_card_brand}
                    {" · "}
                    {new Date(item.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={item.status} />
                  {item.usd_credit_cents != null && (
                    <span className="text-sm font-semibold">
                      ${(item.usd_credit_cents / 100).toFixed(2)}
                    </span>
                  )}
                </div>

                {item.decision_reason && (
                  <p className="text-xs text-muted-foreground">
                    {item.decision_reason}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
