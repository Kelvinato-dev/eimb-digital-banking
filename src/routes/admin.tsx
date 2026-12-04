
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { LayoutDashboard, Loader2 } from "lucide-react";
import { AppShell } from "@/components/eimb/AppShell";
import { useAuth } from "@/services/auth.service";
import { useDb } from "@/data/store";
import { adminService } from "@/services/admin.service";
import { Money, PageHeader, StatCard } from "@/components/eimb/primitives";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin console — EIMB" },
      { name: "description", content: "EIMB administration console." },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { user, loading } = useAuth();
  const db = useDb();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Restoring your secure session...
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" />;
  if (user.role !== "admin") return <Navigate to="/dashboard" />;

  const overview = adminService.overview(db);

  return (
    <AppShell
      user={user}
      areaLabel="Administration"
      nav={[
        {
          to: "/admin",
          label: "Overview",
          icon: LayoutDashboard,
          exact: true,
        },
      ]}
    >
      <PageHeader
        title="Admin overview"
        description="Current prototype figures are simulated."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Demo users"
          value={overview.users}
          hint={`${overview.active} active · ${overview.suspended} suspended`}
        />
        <StatCard
          label="Total simulated balances"
          value={<Money value={overview.totalBalances} />}
        />
        <StatCard
          label="Pending requests"
          value={overview.pendingRequests}
          tone="warning"
        />
        <StatCard
          label="Transactions"
          value={overview.completedTxns}
          hint={`${overview.pendingTxns} pending · ${overview.failedTxns} failed`}
        />
      </div>
    </AppShell>
  );
}
