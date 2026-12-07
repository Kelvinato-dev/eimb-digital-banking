
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  KeyRound,
  Loader2,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useAuth, authService } from "@/services/auth.service";
import { PageHeader, Panel } from "@/components/eimb/primitives";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_customer/settings")({
  head: () => ({ meta: [{ title: "Settings — EIMB" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [resetLoading, setResetLoading] = useState(false);
  const [signOutLoading, setSignOutLoading] = useState(false);

  const handlePasswordReset = async () => {
    if (!user?.email) {
      toast.error("Your account email could not be found.");
      return;
    }

    setResetLoading(true);

    try {
      const result = await authService.requestPasswordReset(user.email);

      if (!result.ok) {
        throw new Error(result.error);
      }

      toast.success(
        "Password reset instructions have been sent to your email."
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to request a password reset."
      );
    } finally {
      setResetLoading(false);
    }
  };

  const handleSignOut = async () => {
    setSignOutLoading(true);

    try {
      await authService.signOut();
      toast.success("You have signed out successfully.");
      await navigate({ to: "/login" });
    } catch {
      toast.error("Unable to sign out. Please try again.");
    } finally {
      setSignOutLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your account, security and preferences."
      />

      {/* Account information */}
      <Panel>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full bg-primary/10">
              <UserRound className="size-5 text-primary" />
            </div>

            <div>
              <h2 className="font-semibold">Account information</h2>
              <p className="text-sm text-muted-foreground">
                Your registered banking profile.
              </p>
            </div>
          </div>

          <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Full name</p>
              <p className="mt-1 font-medium">{user?.fullName ?? "—"}</p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Email address</p>
              <p className="mt-1 break-all font-medium">
                {user?.email ?? "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Account status</p>
              <div className="mt-1 flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-600" />
                <span className="font-medium capitalize">
                  {user?.status ?? "Unknown"}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">Account role</p>
              <p className="mt-1 font-medium capitalize">
                {user?.role ?? "Customer"}
              </p>
            </div>
          </div>

          <Button variant="outline" asChild>
            <Link to="/profile">
              Manage profile
              <ChevronRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>
      </Panel>

      {/* Security */}
      <Panel>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full bg-primary/10">
              <ShieldCheck className="size-5 text-primary" />
            </div>

            <div>
              <h2 className="font-semibold">Security</h2>
              <p className="text-sm text-muted-foreground">
                Protect your banking account.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <KeyRound className="mt-1 size-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Reset password</p>
                <p className="text-sm text-muted-foreground">
                  Receive a secure password reset link at your registered
                  email address.
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={handlePasswordReset}
              disabled={resetLoading || !user?.email}
            >
              {resetLoading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send reset link"
              )}
            </Button>
          </div>
        </div>
      </Panel>

      {/* Notifications */}
      <Panel>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full bg-primary/10">
              <Bell className="size-5 text-primary" />
            </div>

            <div>
              <h2 className="font-semibold">Notifications</h2>
              <p className="text-sm text-muted-foreground">
                View and manage your banking notifications.
              </p>
            </div>
          </div>

          <Button variant="outline" size="sm" asChild>
            <Link to="/notifications">View</Link>
          </Button>
        </div>
      </Panel>

      {/* Session */}
      <Panel>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full bg-destructive/10">
              <LogOut className="size-5 text-destructive" />
            </div>

            <div>
              <h2 className="font-semibold">Sign out</h2>
              <p className="text-sm text-muted-foreground">
                Securely end your current session on this device.
              </p>
            </div>
          </div>

          <Button
            variant="destructive"
            onClick={handleSignOut}
            disabled={signOutLoading}
          >
            {signOutLoading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Signing out...
              </>
            ) : (
              <>
                <LogOut className="mr-2 size-4" />
                Sign out
              </>
            )}
          </Button>
        </div>
      </Panel>

      <p className="text-center text-xs text-muted-foreground">
        EIMB Digital Banking · Account settings
      </p>
    </div>
  );
}
