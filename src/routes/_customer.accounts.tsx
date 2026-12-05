
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2, Wallet } from "lucide-react";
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

export const Route = createFileRoute("/_customer/accounts")({
  head: () => ({ meta: [{ title: "Accounts — EIMB" }] }),
  component: AccountsPage,
});

function AccountsPage() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
          .order("type", { ascending: true });

        if (queryError) throw queryError;

        if (active) setAccounts(data ?? []);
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Accounts"
        description="View your account details and available balances."
      />

      {loading ? (
        <div className="flex items-center gap-2 py-10 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading accounts...
        </div>
      ) : error ? (
        <Panel>
          <p className="text-sm text-destructive">{error}</p>
        </Panel>
      ) : accounts.length === 0 ? (
        <Panel>
          <div className="py-8 text-center">
            <Wallet className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
            <p className="font-medium">No accounts found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Your accounts will appear here when available.
            </p>
          </div>
        </Panel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {accounts.map((account) => (
            <Panel key={account.id}>
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wallet className="h-5 w-5 text-primary" />
                    <span className="font-semibold capitalize">
                      {account.type} Account
                    </span>
                  </div>
                  <span className="rounded-full bg-muted px-3 py-1 text-xs capitalize">
                    {account.status}
                  </span>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Account Number
                  </p>
                  <p className="mt-1 font-mono text-lg tracking-wider">
                    {account.account_number}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Available Balance
                  </p>
                  <p className="mt-1 text-2xl font-bold">
                    {money(Number(account.balance_cents))}
                  </p>
                </div>

                <p className="text-xs text-muted-foreground">
                  Currency: {account.currency}
                </p>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
