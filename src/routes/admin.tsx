import { createFileRoute, Navigate } from "@tanstack/react-router";
import { LayoutDashboard } from "lucide-react";
import { AppShell } from "@/components/eimb/AppShell";
import { useCurrentUser } from "@/services/auth.service";
import { useDb } from "@/data/store";
import { adminService } from "@/services/admin.service";
import { Money, PageHeader, StatCard } from "@/components/eimb/primitives";

/** Demo-only access check; real authorization comes with the backend phase. */
export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({ meta: [{ title: "Admin console — EIMB demo" }, { name: "description", content: "Simulated EIMB administration overview." }] }),
  component: Admin,
});

function Admin() {
  const user = useCurrentUser();
  const db = useDb();
  if (!user) return <Navigate to="/login" />;
  if (user.role !== "admin") return <Navigate to="/dashboard" />;
  const o = adminService.overview(db);
  return (
    <AppShell user={user} areaLabel="Administration" nav={[{ to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true }]}>
      <PageHeader title="Admin overview" description="All figures are simulated." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Demo users" value={o.users} hint={`${o.active} active · ${o.suspended} suspended`} />
        <StatCard label="Total simulated balances" value={<Money value={o.totalBalances} />} />
        <StatCard label="Pending requests" value={o.pendingRequests} tone="warning" />
        <StatCard label="Transactions" value={o.completedTxns} hint={`${o.pendingTxns} pending · ${o.failedTxns} failed`} />
      </div>
    </AppShell>
  );
}
