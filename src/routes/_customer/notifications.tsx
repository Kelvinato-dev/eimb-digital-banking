
import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import {
  Bell,
  CheckCheck,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/services/auth.service";
import {
  notificationService,
  type CustomerNotification,
} from "@/services/notification.service";
import { PageHeader, Panel } from "@/components/eimb/primitives";
import { toast } from "sonner";

export const Route = createFileRoute("/_customer/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — EIMB" },
      { name: "description", content: "Your EIMB notifications." },
    ],
  }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { user, loading } = useAuth();

  const [notifications, setNotifications] = useState<
    CustomerNotification[]
  >([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!user?.id) return;

    setDataLoading(true);
    setError("");

    try {
      const data = await notificationService.forUser(user.id);
      setNotifications(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your notifications."
      );
    } finally {
      setDataLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) {
      void loadNotifications();
    }
  }, [user?.id, loadNotifications]);

  if (loading) {
    return (
      <div className="grid min-h-[40vh] place-items-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" />;

  const unreadCount = notifications.filter((item) => !item.read).length;

  async function handleMarkRead(item: CustomerNotification) {
    if (!user || updatingId) return;

    setUpdatingId(item.id);

    try {
      await notificationService.markRead(user.id, item.id, !item.read);

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === item.id
            ? { ...notification, read: !item.read }
            : notification
        )
      );

      toast.success(
        item.read ? "Notification marked as unread." : "Notification marked as read."
      );
    } catch {
      toast.error("Unable to update this notification.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleMarkAllRead() {
    if (!user || markingAll || unreadCount === 0) return;

    setMarkingAll(true);

    try {
      await notificationService.markAllRead(user.id);

      setNotifications((current) =>
        current.map((item) => ({ ...item, read: true }))
      );

      toast.success("All notifications marked as read.");
    } catch {
      toast.error("Unable to update your notifications.");
    } finally {
      setMarkingAll(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Stay updated on activity and important information about your account."
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadNotifications()}
              disabled={dataLoading}
            >
              <RefreshCw
                className={`mr-2 size-4 ${dataLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>

            <Button
              size="sm"
              onClick={() => void handleMarkAllRead()}
              disabled={markingAll || unreadCount === 0}
            >
              {markingAll ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <CheckCheck className="mr-2 size-4" />
              )}
              Mark all read
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Panel title="Total notifications">
          <p className="text-3xl font-bold tabular-nums">
            {notifications.length}
          </p>
        </Panel>

        <Panel title="Unread notifications">
          <p className="text-3xl font-bold tabular-nums">{unreadCount}</p>
        </Panel>
      </div>

      <Panel title="Recent notifications">
        {dataLoading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            Loading notifications...
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <AlertCircle className="size-8 text-destructive" />
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
            <Button variant="outline" size="sm" onClick={() => void loadNotifications()}>
              Try again
            </Button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            <Bell className="mb-3 size-9 text-muted-foreground" />
            <p className="font-medium">You're all caught up</p>
            <p className="mt-1 text-sm text-muted-foreground">
              New account updates and important messages will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={`flex gap-3 py-4 ${
                  !item.read ? "bg-primary/3" : ""
                }`}
              >
                <div className="mt-1 grid size-9 shrink-0 place-items-center rounded-full bg-muted">
                  <Bell className="size-4 text-muted-foreground" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{item.title}</p>

                    {!item.read && (
                      <span className="size-2 rounded-full bg-primary" />
                    )}
                  </div>

                  <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                    {item.body}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="capitalize">{item.kind}</span>
                    <span>
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  disabled={updatingId === item.id || markingAll}
                  onClick={() => void handleMarkRead(item)}
                >
                  {updatingId === item.id ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : item.read ? (
                    "Mark unread"
                  ) : (
                    "Mark read"
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
