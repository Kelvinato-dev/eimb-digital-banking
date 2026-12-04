
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useDb } from "@/data/store";
import { useAuth } from "@/services/auth.service";
import {
  accountsService,
  transactionsService,
} from "@/services/accounts.service";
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

function Dashboard() {
  const { user, loading } = useAuth();
  const db = useDb();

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

  const s = accountsService.summary(db, user.id);
  const main = accountsService.main(db, user.id);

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

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Available balance"
          value={<Money value={s.available} />}
          icon={Wallet}
        />
        <StatCard
          label="Savings balance"
          value={<Money value={s.savings} />}
          icon={PiggyBank}
          tone="success"
        />
        <StatCard
          label="Total account value"
          value={<Money value={s.total} />}
          hint="Available + savings"
          icon={Landmark}
        />
      </div>

      <Panel title="Transactions">
        <TxnExplorer list={transactionsService.forUser(db, user.id)} />
      </Panel>
    </div>
  );
}
