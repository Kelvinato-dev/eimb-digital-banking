
import { useEffect, useState } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useAuth } from "@/services/auth.service";
import { supabase } from "@/lib/supabase";
import type {
  Transaction,
  TxnStatus,
  TxnType,
} from "@/domain/types";
import {
  Money,
  PageHeader,
  Panel,
  StatCard,
} from "@/components/eimb/primitives";
import { TxnExplorer } from "@/components/eimb/transactions";
import {
  Wallet,
  PiggyBank,
  Landmark,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_customer/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — EIMB" },
      { name: "description", content: "Your EIMB account overview." },
    ],
  }),
  component: Dashboard,
});

type DashboardAccount = {
  id: string;
  number: string;
  type: string;
  currency: string;
  balance: number;
  status: string;
};

function Dashboard() {
  const { user, loading } = useAuth();

  const [accounts, setAccounts] = useState<DashboardAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState("");

  useEffect(() => {
    if (!user?.id) return;

    let active = true;

    async function loadDashboard() {
      setDataLoading(true);
      setDataError("");

      try {
        const [accountResult, transactionResult] = await Promise.all([
          supabase
            .from("accounts")
            .select(
              "id,user_id,account_number,currency,type,balance_cents,status"
            )
            .eq("user_id", user!.id)
            .eq("currency", "USD"),

          supabase
            .from("transactions")
            .select(
              "id,reference,account_id,user_id,direction,type,amount_cents,status,description,counterparty,counterparty_account,balance_after_cents,metadata,created_at"
            )
            .eq("user_id", user!.id)
            .order("created_at", { ascending: false })
            .limit(100),
        ]);

        if (accountResult.error) throw accountResult.error;
        if (transactionResult.error) throw transactionResult.error;

        const mappedAccounts: DashboardAccount[] = (
          accountResult.data ?? []
        ).map((account) => ({
          id: account.id,
          number: account.account_number,
          type: account.type,
          currency: account.currency,
          balance: Number(account.balance_cents ?? 0),
          status: account.status,
        }));

        const mappedTransactions: Transaction[] = (
          transactionResult.data ?? []
        ).map((txn) => ({
          id: txn.id,
          reference: txn.reference,
          accountId: txn.account_id,
          userId: txn.user_id,
          direction: txn.direction as Transaction["direction"],
          type: txn.type as TxnType,
          amount: Number(txn.amount_cents),
          status: txn.status as TxnStatus,
          description: txn.description,
          counterparty: txn.counterparty ?? undefined,
          counterpartyAccount: txn.counterparty_account ?? undefined,
          createdAt: txn.created_at,
          balanceAfter:
            txn.balance_after_cents == null
              ? undefined
              : Number(txn.balance_after_cents),
          meta: (txn.metadata ?? {}) as Record<string, string>,
        }));

        if (active) {
          setAccounts(mappedAccounts);
          setTransactions(mappedTransactions);
        }
      } catch (error) {
        if (active) {
          setDataError(
            error instanceof Error
              ? error.message
              : "Unable to load your account information."
          );
        }
      } finally {
        if (active) setDataLoading(false);
      }
    }

    void loadDashboard();

    return () => {
      active = false;
    };
  }, [user?.id]);

  if (loading) {
    return (
      <div className="grid min-h-[50vh] place-items-center">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Loading your account...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  const currentAccounts = accounts.filter(
    (account) => account.type === "current"
  );

  const savingsAccounts = accounts.filter(
    (account) => account.type === "savings"
  );

  const available = currentAccounts.reduce(
    (sum, account) => sum + account.balance,
    0
  );

  const savings = savingsAccounts.reduce(
    (sum, account) => sum + account.balance,
    0
  );

  const total = available + savings;
  const main = currentAccounts[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Hello, ${user.fullName.split(" ")[0]}`}
        description={
          main
            ? `Account ${main.number} · ${main.status}`
            : "Welcome to your EIMB dashboard."
        }
        actions={
          <Button asChild variant="outline">
            <Link to="/">Home</Link>
          </Button>
        }
      />

      {dataLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Loading your account balance...
        </div>
      ) : dataError ? (
        <Panel title="Account data unavailable">
          <p className="text-sm text-destructive" role="alert">
            {dataError}
          </p>
        </Panel>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Available balance"
              value={<Money value={available} />}
              icon={Wallet}
            />
            <StatCard
              label="Savings balance"
              value={<Money value={savings} />}
              icon={PiggyBank}
              tone="success"
            />
            <StatCard
              label="Total account value"
              value={<Money value={total} />}
              hint="Available + savings"
              icon={Landmark}
            />
          </div>

          <Panel title="Transactions">
            <TxnExplorer list={transactions} />
          </Panel>
        </>
      )}
    </div>
  );
}
