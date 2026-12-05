
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2, PiggyBank, Target } from "lucide-react";
import { useAuth } from "@/services/auth.service";
import { supabase } from "@/lib/supabase";
import { money } from "@/lib/format";
import { PageHeader, Panel } from "@/components/eimb/primitives";

type Account = {
  id: string;
  account_number: string;
  balance_cents: number;
  currency: string;
  type: string;
};

type SavingsGoal = {
  id: string;
  account_id: string;
  name: string;
  target_cents: number;
  balance_cents: number;
  target_date: string | null;
  accrued_interest_cents: number;
  created_at: string;
};

export const Route = createFileRoute("/_customer/savings")({
  head: () => ({ meta: [{ title: "Savings — EIMB" }] }),
  component: SavingsPage,
});

function SavingsPage() {
  const { user } = useAuth();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [accountId, setAccountId] = useState("");

  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID());

  const loadData = useCallback(async () => {
    if (!user?.id) return;

    setLoading(true);
    setError("");

    try {
      const [goalResult, accountResult] = await Promise.all([
        supabase
          .from("savings_goals")
          .select(
            "id, account_id, name, target_cents, balance_cents, target_date, accrued_interest_cents, created_at"
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),

        supabase
          .from("accounts")
          .select("id, account_number, balance_cents, currency, type")
          .eq("user_id", user.id)
          .eq("status", "active")
          .order("type"),
      ]);

      if (goalResult.error) throw goalResult.error;
      if (accountResult.error) throw accountResult.error;

      setGoals(goalResult.data ?? []);
      setAccounts(accountResult.data ?? []);

      if (accountResult.data?.length) {
        setAccountId((current) =>
          current || accountResult.data[0]?.id || ""
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load savings."
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function createGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const targetCents = Math.round(Number(target) * 100);

    if (!accountId) {
      setError("Select an account for this savings goal.");
      return;
    }

    if (
      !name.trim() ||
      !Number.isFinite(targetCents) ||
      targetCents <= 0 ||
      Math.abs(Number(target) * 100 - targetCents) > 0.000001
    ) {
      setError("Enter a valid goal name and target amount.");
      return;
    }

    setSubmitting(true);

    try {
      const { error: rpcError } = await supabase.rpc(
        "create_savings_goal",
        {
          p_account_id: accountId,
          p_name: name.trim(),
          p_target_cents: targetCents,
          p_target_date: targetDate
            ? new Date(`${targetDate}T23:59:59`).toISOString()
            : null,
        }
      );

      if (rpcError) throw rpcError;

      setName("");
      setTarget("");
      setTargetDate("");
      setSuccess("Your savings goal was created.");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create savings goal."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSavingsAction(
    goal: SavingsGoal,
    action: "contribute" | "withdraw"
  ) {
    setError("");
    setSuccess("");

    const amountValue = Number(amounts[goal.id]);
    const amountCents = Math.round(amountValue * 100);

    if (
      !Number.isFinite(amountValue) ||
      amountValue <= 0 ||
      Math.abs(amountValue * 100 - amountCents) > 0.000001
    ) {
      setError("Enter a valid amount with no more than two decimal places.");
      return;
    }

    if (action === "contribute") {
      const linkedAccount = accounts.find(
        (account) => account.id === goal.account_id
      );

      if (!linkedAccount || amountCents > Number(linkedAccount.balance_cents)) {
        setError("Insufficient available account balance.");
        return;
      }
    }

    if (action === "withdraw" && amountCents > Number(goal.balance_cents)) {
      setError("Insufficient savings balance.");
      return;
    }

    setSubmitting(true);

    try {
      const functionName =
        action === "contribute"
          ? "contribute_to_savings"
          : "withdraw_from_savings";

      const { data, error: rpcError } = await supabase.rpc(functionName, {
        p_goal_id: goal.id,
        p_amount_cents: amountCents,
        p_idempotency_key: requestKey,
      });

      if (rpcError) throw rpcError;

      const result = data as { success?: boolean; duplicate?: boolean };

      if (!result?.success) {
        throw new Error("The savings operation could not be completed.");
      }

      setAmounts((current) => ({ ...current, [goal.id]: "" }));
      setRequestKey(crypto.randomUUID());

      setSuccess(
        result.duplicate
          ? "This request was already processed."
          : action === "contribute"
            ? "Your savings contribution was successful."
            : "Your savings withdrawal was successful."
      );

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process this savings operation."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const totalSaved = goals.reduce(
    (total, goal) => total + Number(goal.balance_cents),
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Savings"
        description="Create savings goals, build your balance and track your progress."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Panel>
          <div className="flex items-center gap-3">
            <PiggyBank className="h-8 w-8 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Total Savings</p>
              <p className="text-2xl font-bold">{money(totalSaved)}</p>
            </div>
          </div>
        </Panel>

        <Panel>
          <div className="flex items-center gap-3">
            <Target className="h-8 w-8 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Active Goals</p>
              <p className="text-2xl font-bold">{goals.length}</p>
            </div>
          </div>
        </Panel>
      </div>

      {error && (
        <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-500/10 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <Panel>
        <div className="mb-5">
          <h2 className="text-lg font-semibold">Create a Savings Goal</h2>
          <p className="text-sm text-muted-foreground">
            Set a target and choose the account linked to your savings.
          </p>
        </div>

        <form onSubmit={createGoal} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Goal Name
            </label>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Emergency Fund"
              maxLength={100}
              required
              className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Linked Account
            </label>
            <select
              value={accountId}
              onChange={(event) => setAccountId(event.target.value)}
              required
              className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
            >
              <option value="">Select an account</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.type} — {account.account_number}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Savings Target (USD)
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              placeholder="1000.00"
              required
              className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Target Date (Optional)
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(event) => setTargetDate(event.target.value)}
              min={new Date().toISOString().slice(0, 10)}
              className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || loading || accounts.length === 0}
            className="w-full rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground disabled:opacity-50"
          >
            Create Savings Goal
          </button>
        </form>
      </Panel>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Your Savings Goals</h2>

        {loading ? (
          <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading savings goals...
          </div>
        ) : goals.length === 0 ? (
          <Panel>
            <p className="py-6 text-center text-sm text-muted-foreground">
              You haven't created any savings goals yet.
            </p>
          </Panel>
        ) : (
          goals.map((goal) => {
            const progress = Math.min(
              100,
              (Number(goal.balance_cents) / Number(goal.target_cents)) * 100
            );

            return (
              <Panel key={goal.id}>
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{goal.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {goal.target_date
                          ? `Target: ${new Date(goal.target_date).toLocaleDateString()}`
                          : "No target date"}
                      </p>
                    </div>
                    <span className="text-sm font-semibold">
                      {progress.toFixed(1)}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Saved Balance
                      </p>
                      <p className="font-semibold">
                        {money(Number(goal.balance_cents))}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Target Amount
                      </p>
                      <p className="font-semibold">
                        {money(Number(goal.target_cents))}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Accrued interest:{" "}
                    {money(Number(goal.accrued_interest_cents))}
                  </p>

                  <div className="space-y-3 border-t pt-4">
                    <label className="block text-sm font-medium">
                      Amount (USD)
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={amounts[goal.id] ?? ""}
                      onChange={(event) =>
                        setAmounts((current) => ({
                          ...current,
                          [goal.id]: event.target.value,
                        }))
                      }
                      placeholder="0.00"
                      className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() =>
                          void handleSavingsAction(goal, "contribute")
                        }
                        className="rounded-lg bg-primary px-3 py-3 text-sm font-medium text-primary-foreground disabled:opacity-50"
                      >
                        Contribute
                      </button>

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() =>
                          void handleSavingsAction(goal, "withdraw")
                        }
                        className="rounded-lg border px-3 py-3 text-sm font-medium disabled:opacity-50"
                      >
                        Withdraw
                      </button>
                    </div>
                  </div>
                </div>
              </Panel>
            );
          })
        )}
      </div>
    </div>
  );
}
