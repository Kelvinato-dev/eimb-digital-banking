
import { createFileRoute, Navigate, Outlet, Link } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Wallet,
  ListOrdered,
  ArrowLeftRight,
  PiggyBank,
  CreditCard,
  Bell,
  UserRound,
  Settings,
  ShieldCheck,
  Loader2,
  ArrowDownToLine,
} from "lucide-react";
import { AppShell, type NavItem } from "@/components/eimb/AppShell";
import { useAuth } from "@/services/auth.service";
import { useDb } from "@/data/store";
import { notificationService } from "@/services/notification.service";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_customer")({
  ssr: false,
  component: CustomerLayout,
});

function CustomerLayout() {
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

  if (user.role !== "customer") {
    return (
      <div className="grid min-h-screen place-items-center px-4 text-center">
        <div>
          <ShieldCheck className="mx-auto size-8 text-primary" />
          <p className="mt-3 font-semibold">
            You are signed in with an administrator account.
          </p>
          <p className="text-sm text-muted-foreground">
            Customer pages are for customer accounts.
          </p>
          <Button className="mt-4" asChild>
            <Link to="/admin">Go to admin console</Link>
          </Button>
        </div>
      </div>
    );
  }

  const unread = notificationService.unreadCount(db, user.id);

  const nav: NavItem[] = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/accounts", label: "Accounts", icon: Wallet },
    { to: "/deposit", label: "Deposit", icon: ArrowDownToLine },
    { to: "/transactions", label: "Transactions", icon: ListOrdered },
    { to: "/transfer", label: "Transfer & requests", icon: ArrowLeftRight },
    { to: "/savings", label: "Savings", icon: PiggyBank },
    { to: "/cards", label: "Cards", icon: CreditCard },
    { to: "/notifications", label: "Notifications", icon: Bell, badge: unread },
    { to: "/profile", label: "Profile", icon: UserRound },
    { to: "/settings", label: "Settings", icon: Settings },
  ];

  const mobileNav: NavItem[] = [
    { to: "/dashboard", label: "Home", icon: LayoutDashboard },
    { to: "/transactions", label: "Activity", icon: ListOrdered },
    { to: "/transfer", label: "Transfer", icon: ArrowLeftRight },
    { to: "/savings", label: "Savings", icon: PiggyBank },
    { to: "/cards", label: "Card", icon: CreditCard },
  ];

  return (
    <AppShell
      user={user}
      nav={nav}
      mobileNav={mobileNav}
      areaLabel="Personal banking"
      notifTo="/notifications"
      unread={unread}
    >
      <Outlet />
    </AppShell>
  );
}
