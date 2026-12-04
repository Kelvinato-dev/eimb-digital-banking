import { useState, type MouseEventHandler, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { LogOut, Menu, RotateCcw, FlaskConical, Bell } from "lucide-react";
import { Logo } from "./primitives";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { authService } from "@/services/auth.service";
import { adminService } from "@/services/admin.service";
import type { User } from "@/domain/types";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export interface NavItem { to: string; label: string; icon: LucideIcon; badge?: number; exact?: boolean }

export function DemoBanner({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-center justify-between gap-2 border-b border-brass/40 bg-accent px-4 py-1.5 text-xs text-accent-foreground">
      <span className="flex items-center gap-1.5 font-medium">
        <FlaskConical className="size-3.5" />
        <span className="hidden sm:inline">Demo mode — simulated data stored only in this browser. No real money moves.</span>
        <span className="sm:hidden">Demo mode · simulated data</span>
      </span>
      <button className="inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline" onClick={() => setOpen(true)}>
        <RotateCcw className="size-3" /> Reset demo
      </button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset demo data?</AlertDialogTitle>
            <AlertDialogDescription>All simulated balances, transfers, goals and requests return to the original seed. Registered demo accounts will be removed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { adminService.resetDemo(user.role === "admin" ? user.id : undefined); toast.success("Demo data reset"); }}>Reset</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function AppShell({ user, nav, mobileNav, children, areaLabel, notifTo, unread = 0 }: { user: User; nav: NavItem[]; mobileNav?: NavItem[] | undefined; children: ReactNode; areaLabel: string; notifTo?: string | undefined; unread?: number | undefined }) {
  const [open, setOpen] = useState(false);const signOut = async () => {
  try {
    await authService.signOut();
    toast.success("You have signed out successfully.");
    await navigate({ to: "/login" });
  } catch {
    toast.error("Unable to sign out. Please try again.");
  }
};
  const navigate = useNavigate();
  

  const NavList = ({ onNav }: { onNav?: MouseEventHandler<HTMLAnchorElement> | undefined }) => (
    <nav className="flex flex-col gap-0.5" aria-label={areaLabel}>
      {nav.map((n) => (
        <Link key={n.to} to={n.to} onClick={onNav} activeOptions={{ exact: n.exact ?? false }}
          className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground">
          <n.icon className="size-4 group-data-[status=active]:text-sidebar-primary" />
          <span className="flex-1">{n.label}</span>
          {!!n.badge && <span className="rounded-full bg-sidebar-primary px-1.5 text-[10px] font-bold text-sidebar-primary-foreground">{n.badge}</span>}
        </Link>
      ))}
    </nav>
  );

  const SideContent = ({ onNav }: { onNav?: MouseEventHandler<HTMLAnchorElement> | undefined }) => (
    <div className="flex h-full flex-col bg-sidebar p-4 text-sidebar-foreground">
      <div className="mb-1 px-2 py-2"><Logo inverted /></div>
      <p className="mb-5 px-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-sidebar-muted">{areaLabel}</p>
      <NavList onNav={onNav} />
      <div className="mt-auto rounded-xl border border-sidebar-border p-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground">{initials(user.fullName)}</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.fullName}</p>
            <p className="truncate text-xs text-sidebar-muted">{user.email}</p>
          </div>
        </div>
        <button onClick={signOut} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-sidebar-border py-2 text-xs font-semibold text-sidebar-foreground hover:bg-sidebar-accent">
          <LogOut className="size-3.5" /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner user={user} />
      <div className="lg:grid lg:grid-cols-[260px_1fr]">
        <aside className="sticky top-0 hidden h-screen lg:block"><SideContent /></aside>
        <div className="min-w-0">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/85 px-4 backdrop-blur lg:hidden">
            <Button variant="ghost" size="icon" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></Button>
            <Logo />
            {notifTo ? (
              <Link to={notifTo} aria-label="Notifications" className="relative grid size-9 place-items-center rounded-md hover:bg-muted">
                <Bell className="size-4" />
                {unread > 0 && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive" />}
              </Link>
            ) : <span className="size-9" />}
          </header>
          <main className={cn("mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10", mobileNav && "pb-24 lg:pb-10")}>{children}</main>
        </div>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 border-0 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SideContent onNav={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      {mobileNav && (
        <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
          {mobileNav.map((n) => (
            <Link key={n.to} to={n.to} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground data-[status=active]:text-primary">
              <n.icon className="size-5" />{n.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
