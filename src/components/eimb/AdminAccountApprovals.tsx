
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  PauseCircle,
  Phone,
  PlayCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/lib/supabase";

type CustomerStatus =
  | "pending"
  | "active"
  | "rejected"
  | "suspended";

type CustomerProfile = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: string;
  status: CustomerStatus;
  created_at: string;
  updated_at: string;
};

type Decision = "approve" | "reject";

type StatusFilter = "all" | CustomerStatus;

const PAGE_SIZE = 1000;

const statusStyles: Record<CustomerStatus, string> = {
  pending: "bg-amber-500/10 text-amber-700",
  active: "bg-green-500/10 text-green-700",
  rejected: "bg-red-500/10 text-red-700",
  suspended: "bg-orange-500/10 text-orange-700",
};

const statusLabels: Record<CustomerStatus, string> = {
  pending: "Pending approval",
  active: "Active",
  rejected: "Rejected",
  suspended: "Suspended",
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return date.toLocaleString();
}

export function AdminAccountApprovals() {
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const loadCustomers = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const allCustomers: CustomerProfile[] = [];
      let from = 0;

      while (true) {
        const { data, error: fetchError } = await supabase
          .from("profiles")
          .select(
            "id, full_name, email, phone, role, status, created_at, updated_at"
          )
          .eq("role", "customer")
          .order("created_at", { ascending: false })
          .range(from, from + PAGE_SIZE - 1);

        if (fetchError) throw fetchError;

        const page = (data ?? []) as CustomerProfile[];

        allCustomers.push(...page);

        if (page.length < PAGE_SIZE) {
          break;
        }

        from += PAGE_SIZE;
      }

      setCustomers(allCustomers);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load customer records.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  const counts = useMemo(() => {
    return {
      total: customers.length,
      pending: customers.filter(
        (customer) => customer.status === "pending"
      ).length,
      active: customers.filter(
        (customer) => customer.status === "active"
      ).length,
      rejected: customers.filter(
        (customer) => customer.status === "rejected"
      ).length,
      suspended: customers.filter(
        (customer) => customer.status === "suspended"
      ).length,
    };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return customers.filter((customer) => {
      const matchesStatus =
        statusFilter === "all" ||
        customer.status === statusFilter;

      const matchesSearch =
        !term ||
        customer.full_name?.toLowerCase().includes(term) ||
        customer.email?.toLowerCase().includes(term) ||
        customer.phone?.toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [customers, search, statusFilter]);

  async function reviewAccount(
    customer: CustomerProfile,
    decision: Decision
  ) {
    if (busyId) return;

    const confirmed = window.confirm(
      decision === "approve"
        ? `Approve ${customer.full_name}'s registration?`
        : `Reject ${customer.full_name}'s registration?`
    );

    if (!confirmed) return;

    try {
      setBusyId(customer.id);
      setError("");

      const { error: reviewError } = await supabase.rpc(
        "admin_review_account",
        {
          p_user_id: customer.id,
          p_decision: decision,
        }
      );

      if (reviewError) throw reviewError;

      toast.success(
        decision === "approve"
          ? `${customer.full_name}'s account has been approved.`
          : `${customer.full_name}'s registration has been rejected.`
      );

      await loadCustomers(true);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to review this registration.";

      setError(message);
      toast.error(message);
    } finally {
      setBusyId(null);
    }
  }

  async function changeCustomerStatus(
    customer: CustomerProfile,
    nextStatus: "active" | "suspended"
  ) {
    if (busyId) return;

    const action =
      nextStatus === "suspended" ? "suspend" : "reactivate";

    const confirmed = window.confirm(
      nextStatus === "suspended"
        ? `Suspend ${customer.full_name}'s customer access?`
        : `Reactivate ${customer.full_name}'s customer access?`
    );

    if (!confirmed) return;

    try {
      setBusyId(customer.id);
      setError("");

      const { error: statusError } = await supabase.rpc(
        "admin_set_account_status",
        {
          p_user_id: customer.id,
          p_status: nextStatus,
          p_reason: `Administrator ${action} action from customer management.`,
        }
      );

      if (statusError) throw statusError;

      toast.success(
        nextStatus === "suspended"
          ? `${customer.full_name}'s access has been suspended.`
          : `${customer.full_name}'s access has been reactivated.`
      );

      await loadCustomers(true);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : `Unable to ${action} this customer.`;

      setError(message);
      toast.error(message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="mt-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-3">
            <ShieldCheck className="size-5 text-primary" />
          </div>

          <div>
            <h2 className="text-lg font-semibold">
              Customer management
            </h2>
            <p className="text-sm text-muted-foreground">
              Review registrations and manage customer access.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadCustomers(true)}
          disabled={refreshing || loading || busyId !== null}
          className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`size-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="size-4" />
            <span className="text-sm">Total customers</span>
          </div>
          <p className="mt-2 text-2xl font-bold">{counts.total}</p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-amber-600">
            <Clock className="size-4" />
            <span className="text-sm">Pending</span>
          </div>
          <p className="mt-2 text-2xl font-bold">{counts.pending}</p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-green-600">
            <BadgeCheck className="size-4" />
            <span className="text-sm">Active</span>
          </div>
          <p className="mt-2 text-2xl font-bold">{counts.active}</p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-red-600">
            <XCircle className="size-4" />
            <span className="text-sm">Rejected</span>
          </div>
          <p className="mt-2 text-2xl font-bold">{counts.rejected}</p>
        </div>

        <div className="col-span-2 rounded-xl border bg-card p-4 lg:col-span-1">
          <div className="flex items-center gap-2 text-orange-600">
            <PauseCircle className="size-4" />
            <span className="text-sm">Suspended</span>
          </div>
          <p className="mt-2 text-2xl font-bold">{counts.suspended}</p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email or phone..."
            className="w-full rounded-md border bg-background py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        <div className="relative sm:w-56">
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="w-full appearance-none rounded-md border bg-background px-3 py-2.5 pr-9 text-sm outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="all">All customer statuses</option>
            <option value="pending">Pending approval</option>
            <option value="active">Active</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">Customer directory</h3>
        <span className="text-sm text-muted-foreground">
          {filteredCustomers.length} of {customers.length} customers
        </span>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-10 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Loading customer records...
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border bg-card px-6 py-10 text-center">
          <UserRound className="mb-3 size-10 text-muted-foreground" />
          <h3 className="font-semibold">
            {customers.length === 0
              ? "No customer records found"
              : "No matching customers"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {customers.length === 0
              ? "Customer registrations will appear here when profiles are created."
              : "Try changing your search or status filter."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCustomers.map((customer) => {
            const busy = busyId === customer.id;

            return (
              <article
                key={customer.id}
                className="space-y-4 rounded-xl border bg-card p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="rounded-full bg-primary/10 p-3">
                      <UserRound className="size-5 text-primary" />
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-semibold">
                        {customer.full_name || "Unnamed customer"}
                      </h4>

                      <p className="break-all text-sm text-muted-foreground">
                        {customer.email}
                      </p>

                      {customer.phone && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {customer.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      statusStyles[customer.status]
                    }`}
                  >
                    {statusLabels[customer.status]}
                  </span>
                </div>

                <div className="grid gap-3 border-t pt-3 text-sm sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <CalendarDays className="size-4 shrink-0" />
                    <span>
                      Registered: {formatDate(customer.created_at)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="size-4 shrink-0" />
                    <span className="truncate">{customer.email}</span>
                  </div>

                  {customer.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="size-4 shrink-0" />
                      <span>{customer.phone}</span>
                    </div>
                  )}
                </div>

                <details className="border-t pt-3">
                  <summary className="cursor-pointer text-sm font-medium text-primary">
                    View customer details
                  </summary>

                  <div className="mt-3 grid gap-2 rounded-lg bg-muted/40 p-3 text-xs sm:grid-cols-2">
                    <p>
                      <span className="text-muted-foreground">
                        Customer ID:
                      </span>{" "}
                      <span className="break-all">{customer.id}</span>
                    </p>
                    <p>
                      <span className="text-muted-foreground">
                        Role:
                      </span>{" "}
                      {customer.role}
                    </p>
                    <p>
                      <span className="text-muted-foreground">
                        Current status:
                      </span>{" "}
                      {customer.status}
                    </p>
                    <p>
                      <span className="text-muted-foreground">
                        Last updated:
                      </span>{" "}
                      {formatDate(customer.updated_at)}
                    </p>
                  </div>
                </details>

                {customer.status === "pending" && (
                  <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row">
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() =>
                        void reviewAccount(customer, "approve")
                      }
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="size-4" />
                      )}
                      Approve customer
                    </button>

                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() =>
                        void reviewAccount(customer, "reject")
                      }
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-destructive px-4 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <XCircle className="size-4" />
                      Reject registration
                    </button>
                  </div>
                )}

                {customer.status === "active" && (
                  <div className="border-t pt-4">
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() =>
                        void changeCustomerStatus(customer, "suspended")
                      }
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-orange-500 px-4 py-2.5 text-sm font-medium text-orange-700 hover:bg-orange-500/5 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      {busy ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <PauseCircle className="size-4" />
                      )}
                      Suspend customer access
                    </button>
                  </div>
                )}

                {customer.status === "suspended" && (
                  <div className="border-t pt-4">
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() =>
                        void changeCustomerStatus(customer, "active")
                      }
                      className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      {busy ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <PlayCircle className="size-4" />
                      )}
                      Reactivate customer
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
