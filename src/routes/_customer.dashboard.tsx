import { createFileRoute, Link } from "@tanstack/react-router";
import { useDb } from "@/data/store";
import { useUser } from "@/lib/useUser";
import { accountsService, transactionsService } from "@/services/accounts.service";
import { Money, PageHeader, Panel, StatCard } from "@/components/eimb/primitives";
import { TxnExplorer } from "@/components/eimb/transactions";
import { Wallet, PiggyBank, Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_customer/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — EIMB demo" }, { name: "description", content: "Your simulated EIMB account overview." }] }),
  component: Dashboard,
});

function Dashboard() {
  const db = useDb();
  const user = useUser();
  const s = accountsService.summary(db, user.id);
  const main = accountsService.main(db, user.id);
  return (
    <div className="space-y-6">
      <PageHeader title={`Hello, ${user.fullName.split(" ")[0]}`} description={main ? `Simulated account ${main.number} · ${main.status}` : undefined} actions={<Button asChild variant="outline"><Link to="/">Home</Link></Button>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Available balance" value={<Money value={s.available} />} icon={Wallet} />
        <StatCard label="Savings balance" value={<Money value={s.savings} />} icon={PiggyBank} tone="success" />
        <StatCard label="Total account value" value={<Money value={s.total} />} hint="Available + savings" icon={Landmark} />
      </div>
      <Panel title="Transactions"><TxnExplorer list={transactionsService.forUser(db, user.id)} /></Panel>
    </div>
  );
}
