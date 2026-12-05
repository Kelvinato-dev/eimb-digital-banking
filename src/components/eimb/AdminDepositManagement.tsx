
import { useEffect, useState } from "react";
import {
  CheckCircle,
  ExternalLink,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

type Deposit = {
  id: string;
  reference: string;
  user_id: string;
  account_id: string;
  deposit_method: string;
  proof_method: string;
  crypto_symbol: string | null;
  network: string | null;
  amount_crypto: number | null;
  transaction_hash: string | null;
  sender_address: string | null;
  gift_card_brand: string | null;
  gift_card_currency: string | null;
  gift_card_amount: number | null;
  gift_card_code: string | null;
  gift_card_pin: string | null;
  proof_path: string | null;
  requested_usd_cents: number | null;
  usd_credit_cents: number | null;
  status: string;
  decision_reason: string | null;
  created_at: string;
  customer_name?: string;
  customer_email?: string;
  account_number?: string;
  proof_url: string | undefined;
};

type Filter = "all" | "pending" | "approved" | "rejected";

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30";

export function AdminDepositManagement() {
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [filter, setFilter] = useState<Filter>("pending");
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [creditAmounts, setCreditAmounts] = useState<Record<string, string>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  async function loadDeposits() {
    setLoading(true);
    setError("");

    try {
      const { data, error: depositError } = await supabase
        .from("deposit_submissions")
        .select("*")
        .order("created_at", { ascending: false });

      if (depositError) throw depositError;

      const rows = (data ?? []) as Deposit[];

      if (rows.length === 0) {
        setDeposits([]);
        return;
      }

      const userIds = [...new Set(rows.map((item) => item.user_id))];
      const accountIds = [...new Set(rows.map((item) => item.account_id))];

      const [profileResult, accountResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, email")
          .in("id", userIds),
        supabase
          .from("accounts")
          .select("id, account_number")
          .in("id", accountIds),
      ]);

      if (profileResult.error) throw profileResult.error;
      if (accountResult.error) throw accountResult.error;

      const profiles = profileResult.data ?? [];
      const accounts = accountResult.data ?? [];

      const enriched = await Promise.all(
        rows.map(async (item) => {
          const profile = profiles.find((p) => p.id === item.user_id);
          const account = accounts.find((a) => a.id === item.account_id);

          let proofUrl: string | undefined;

          if (item.proof_path) {
            const { data: signed, error: signedError } =
              await supabase.storage
                .from("deposit-proofs")
                .createSignedUrl(item.proof_path, 600);

            if (!signedError) {
              proofUrl = signed.signedUrl;
            }
          }

          return {
            ...item,
            customer_name: profile?.full_name ?? "Customer",
            customer_email: profile?.email ?? "",
            account_number: account?.account_number ?? "",
            proof_url: proofUrl,
          };
        }),
      );

      setDeposits(enriched);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load deposits.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDeposits();
  }, []);

  async function reviewDeposit(
    deposit: Deposit,
    decision: "approved" | "rejected",
  ) {
    const reason = reasons[deposit.id]?.trim() ?? "";
    const amount = Number(creditAmounts[deposit.id]);

    if (decision === "approved" && (!Number.isFinite(amount) || amount <= 0)) {
      toast.error("Enter a valid USD credit amount.");
      return;
    }

    if (decision === "rejected" && reason.length < 3) {
      toast.error("Enter a reason for rejecting this deposit.");
      return;
    }

    const confirmed = window.confirm(
      decision === "approved"
        ? `Approve ${deposit.reference} and credit $${amount.toFixed(2)}?`
        : `Reject deposit ${deposit.reference}?`,
    );

    if (!confirmed) return;

    setReviewingId(deposit.id);

    try {
      const { error: reviewError } = await supabase.rpc(
        "admin_review_deposit_submission",
        {
          p_deposit_id: deposit.id,
          p_decision: decision,
          p_usd_credit_cents:
            decision === "approved" ? Math.round(amount * 100) : null,
          p_reason: reason || null,
        },
      );

      if (reviewError) throw reviewError;

      toast.success(
        decision === "approved"
          ? "Deposit approved and customer balance credited."
          : "Deposit rejected.",
      );

      await loadDeposits();
    } catch (err: unknown) {
  console.error("Deposit review failed:", err);

  const error = err as {
    message?: string;
    details?: string;
    hint?: string;
    code?: string;
  };

  const message = [
    error.message,
    error.details,
    error.hint,
    error.code ? `Code: ${error.code}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  toast.error(message || "Unable to review this deposit.");
    } finally {
      setReviewingId(null);
    }
  }

  const filteredDeposits =
    filter === "all"
      ? deposits
      : deposits.filter((item) => item.status === filter);

  const counts = {
    all: deposits.length,
    pending: deposits.filter((item) => item.status === "pending").length,
    approved: deposits.filter((item) => item.status === "approved").length,
    rejected: deposits.filter((item) => item.status === "rejected").length,
  };

  return (
    <section className="mt-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Deposit management</h2>
          <p className="text-sm text-muted-foreground">
            Review customer deposits and manage USD credits.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadDeposits()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
        >
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["all", "pending", "approved", "rejected"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`rounded-lg border p-3 text-left ${
              filter === item
                ? "border-primary bg-primary/5"
                : "bg-card hover:bg-muted/50"
            }`}
          >
            <p className="text-xs capitalize text-muted-foreground">{item}</p>
            <p className="mt-1 text-xl font-semibold">{counts[item]}</p>
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Loading deposit submissions...
        </p>
      ) : filteredDeposits.length === 0 ? (
        <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">
          No {filter === "all" ? "" : filter} deposits found.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredDeposits.map((deposit) => (
            <article
              key={deposit.id}
              className="space-y-4 rounded-xl border bg-card p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-semibold">
                    {deposit.reference}
                  </p>
                  <p className="mt-1 text-sm">
                    {deposit.customer_name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {deposit.customer_email}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                    deposit.status === "approved"
                      ? "bg-green-500/10 text-green-700"
                      : deposit.status === "rejected"
                        ? "bg-destructive/10 text-destructive"
                        : "bg-yellow-500/10 text-yellow-700"
                  }`}
                >
                  {deposit.status}
                </span>
              </div>

              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Method</p>
                  <p className="mt-1 font-medium capitalize">
                    {deposit.deposit_method.replace("_", " ")}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Account</p>
                  <p className="mt-1 font-medium">
                    {deposit.account_number || "Unavailable"}
                  </p>
                </div>

                {deposit.deposit_method === "crypto" ? (
                  <>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Cryptocurrency / Network
                      </p>
                      <p className="mt-1 font-medium">
                        {deposit.crypto_symbol} / {deposit.network}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Crypto amount
                      </p>
                      <p className="mt-1 font-medium">
                        {deposit.amount_crypto ?? "—"}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="text-xs text-muted-foreground">
                        Transaction hash
                      </p>
                      <p className="mt-1 break-all font-mono text-xs">
                        {deposit.transaction_hash || "Not provided"}
                      </p>
                    </div>

                    {deposit.sender_address && (
                      <div className="sm:col-span-2">
                        <p className="text-xs text-muted-foreground">
                          Sender wallet address
                        </p>
                        <p className="mt-1 break-all font-mono text-xs">
                          {deposit.sender_address}
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Gift card
                      </p>
                      <p className="mt-1 font-medium">
                        {deposit.gift_card_brand}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Card value
                      </p>
                      <p className="mt-1 font-medium">
                        {deposit.gift_card_currency}{" "}
                        {deposit.gift_card_amount}
                      </p>
                    </div>

                    <div className="sm:col-span-2 rounded-lg border p-3">
                      <p className="text-xs font-medium">Gift card details</p>
                      <details className="mt-2">
                        <summary className="cursor-pointer text-xs text-primary">
                          Reveal card code and PIN
                        </summary>
                        <p className="mt-2 break-all font-mono text-xs">
                          Code: {deposit.gift_card_code || "Not provided"}
                        </p>
                        <p className="mt-2 break-all font-mono text-xs">
                          PIN: {deposit.gift_card_pin || "Not provided"}
                        </p>
                      </details>
                    </div>
                  </>
                )}

                <div>
                  <p className="text-xs text-muted-foreground">Proof method</p>
                  <p className="mt-1 font-medium capitalize">
                    {deposit.proof_method}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Requested USD value
                  </p>
                  <p className="mt-1 font-medium">
                    {deposit.requested_usd_cents != null
                      ? `$${(deposit.requested_usd_cents / 100).toFixed(2)}`
                      : "Not specified"}
                  </p>
                </div>
              </div>

              {deposit.proof_path && (
                <div className="rounded-lg border p-3">
                  <p className="text-xs font-medium">Uploaded proof</p>
                  {deposit.proof_url ? (
                    <a
                      href={deposit.proof_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-2 text-sm text-primary underline"
                    >
                      View uploaded proof
                      <ExternalLink className="size-4" />
                    </a>
                  ) : (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Unable to generate proof link.
                    </p>
                  )}
                </div>
              )}

              {deposit.proof_method === "email" && (
                <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
                  Customer selected email proof. Confirm receipt with the
                  support team before reviewing this submission.
                </p>
              )}

              {deposit.status === "pending" ? (
                <div className="space-y-3 border-t pt-4">
                  <div>
                    <label
                      htmlFor={`credit-${deposit.id}`}
                      className="text-sm font-medium"
                    >
                      USD credit amount
                    </label>
                    <input
                      id={`credit-${deposit.id}`}
                      className={inputClass + " mt-1"}
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="Enter final USD amount"
                      value={creditAmounts[deposit.id] ?? ""}
                      onChange={(event) =>
                        setCreditAmounts((current) => ({
                          ...current,
                          [deposit.id]: event.target.value,
                        }))
                      }
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`reason-${deposit.id}`}
                      className="text-sm font-medium"
                    >
                      Review note / rejection reason
                    </label>
                    <textarea
                      id={`reason-${deposit.id}`}
                      className={inputClass + " mt-1 min-h-20"}
                      placeholder="Enter a review note or reason for rejection"
                      value={reasons[deposit.id] ?? ""}
                      onChange={(event) =>
                        setReasons((current) => ({
                          ...current,
                          [deposit.id]: event.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={reviewingId === deposit.id}
                      onClick={() =>
                        void reviewDeposit(deposit, "approved")
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                    >
                      <CheckCircle className="size-4" />
                      {reviewingId === deposit.id
                        ? "Processing..."
                        : "Approve and credit"}
                    </button>

                    <button
                      type="button"
                      disabled={reviewingId === deposit.id}
                      onClick={() =>
                        void reviewDeposit(deposit, "rejected")
                      }
                      className="inline-flex items-center gap-2 rounded-lg border border-destructive/40 px-4 py-2 text-sm font-medium text-destructive disabled:opacity-50"
                    >
                      <XCircle className="size-4" />
                      Reject deposit
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-t pt-3 text-sm">
                  {deposit.status === "approved" && (
                    <p className="font-semibold text-green-700">
                      Credited: $
                      {((deposit.usd_credit_cents ?? 0) / 100).toFixed(2)}
                    </p>
                  )}
                  {deposit.decision_reason && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Review note: {deposit.decision_reason}
                    </p>
                  )}
                </div>
              )}

              <p className="text-xs text-muted-foreground">
                Submitted: {new Date(deposit.created_at).toLocaleString()}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
