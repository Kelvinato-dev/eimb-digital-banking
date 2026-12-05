
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/services/auth.service";
import { supabase } from "@/lib/supabase";
import { money } from "@/lib/format";
import { PageHeader, Panel } from "@/components/eimb/primitives";

type Account = {
  id: string;
  account_number: string;
  currency: string;
  type: string;
  balance_cents: number;
  status: string;
};

type TransferResult = {
  success: boolean;
  duplicate: boolean;
  reference: string;
  amount_cents?: number;
  sender_balance_cents?: number;
};

export const Route = createFileRoute("/_customer/transfer")({
  head: () => ({ meta: [{ title: "Transfer — EIMB" }] }),
  component: TransferPage,
});

function TransferPage() {
  const { user } = useAuth();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState("");
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [reference, setReference] = useState("");

  useEffect(() => {
    if (!user?.id) return;

    let active = true;

    async function loadAccounts() {
      setLoading(true);
      setError("");

      try {
        const { data, error: queryError } = await supabase
          .from("accounts")
          .select(
            "id, account_number, currency, type, balance_cents, status"
          )
          .eq("user_id", user!.id)
          .eq("status", "active")
          .order("type");

        if (queryError) throw queryError;

        if (active) {
          setAccounts(data ?? []);
          const firstAccount = data?.[0];

if (firstAccount) {
  setAccountId(firstAccount.id);
}
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your accounts."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadAccounts();

    return () => {
      active = false;
    };
  }, [user?.id]);

  const selectedAccount = accounts.find(
    (account) => account.id === accountId
  );

  async function handleTransfer(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setReference("");

    const amountValue = Number(amount);
    const amountCents = Math.round(amountValue * 100);

    if (!accountId) {
      setError("Select the account to transfer from.");
      return;
    }

    if (!recipient.trim()) {
      setError("Enter the recipient's account number.");
      return;
    }

    if (
      !Number.isFinite(amountValue) ||
      amountValue <= 0 ||
      Math.abs(amountValue * 100 - amountCents) > 0.000001
    ) {
      setError("Enter a valid amount with no more than two decimal places.");
      return;
    }

    if (
      !selectedAccount ||
      amountCents > Number(selectedAccount.balance_cents)
    ) {
      setError("Insufficient available balance.");
      return;
    }

    if (
      recipient.trim() === selectedAccount.account_number
    ) {
      setError("You cannot transfer to the same account.");
      return;
    }

    setSubmitting(true);

    try {
      const { data, error: rpcError } = await supabase.rpc(
        "execute_internal_transfer",
        {
          p_from_account_id: accountId,
          p_recipient_account_number: recipient.trim(),
          p_amount_cents: amountCents,
          p_description: description.trim() || "Internal transfer",
          p_idempotency_key: crypto.randomUUID(),
        }
      );

      if (rpcError) throw rpcError;

      const result = data as TransferResult;

      if (!result?.success) {
        throw new Error("The transfer could not be completed.");
      }

      setSuccess("Your transfer was completed successfully.");
      setReference(result.reference);
      setAmount("");
      setRecipient("");
      setDescription("");

      if (typeof result.sender_balance_cents === "number") {
        setAccounts((current) =>
          current.map((account) =>
            account.id === accountId
              ? {
                  ...account,
                  balance_cents: result.sender_balance_cents!,
                }
              : account
          )
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete this transfer."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transfer Money"
        description="Send USD to another active EIMB account."
      />

      <Panel>
        {loading ? (
          <p className="py-6 text-sm text-muted-foreground">
            Loading your accounts...
          </p>
        ) : accounts.length === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">
            No active accounts are available for transfers.
          </p>
        ) : (
          <form onSubmit={handleTransfer} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium">
                From Account
              </label>
              <select
                value={accountId}
                onChange={(event) => setAccountId(event.target.value)}
                className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
                required
              >
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.type} — {account.account_number}
                  </option>
                ))}
              </select>

              {selectedAccount && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Available balance:{" "}
                  <strong>
                    {money(Number(selectedAccount.balance_cents))}
                  </strong>
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Recipient Account Number
              </label>
              <input
                value={recipient}
                onChange={(event) => setRecipient(event.target.value)}
                placeholder="Enter EIMB account number"
                className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Amount (USD)
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
                className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Description (Optional)
              </label>
              <input
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What is this transfer for?"
                maxLength={120}
                className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-lg bg-green-500/10 p-3 text-sm text-green-700">
                <p>{success}</p>
                <p className="mt-1 font-mono">
                  Reference: {reference}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !selectedAccount}
              className="w-full rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Processing Transfer..." : "Transfer Money"}
            </button>

            <p className="text-xs text-muted-foreground">
              Transfers are processed between EIMB accounts only.
              Confirm the recipient account number before submitting.
            </p>
          </form>
        )}
      </Panel>
    </div>
  );
}
