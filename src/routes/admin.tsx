
import { useCallback, useEffect, useState } from "react";
import { AdminDepositManagement } from "@/components/eimb/AdminDepositManagement";
import { AdminAccountApprovals } from "@/components/eimb/AdminAccountApprovals";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Loader2,
  RefreshCw,
  Save,
  Wallet,
} from "lucide-react";

import { AppShell } from "@/components/eimb/AppShell";
import { PageHeader, StatCard } from "@/components/eimb/primitives";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/services/auth.service";
import {
  adminLiveService,
  type AdminLiveOverview,
} from "@/services/admin-live.service";
import type { CryptoWallet } from "@/services/deposit.service";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin console — EIMB" },
      {
        name: "description",
        content: "EIMB administration console.",
      },
    ],
  }),
  component: Admin,
});

function formatCurrencyBalances(
  balances: Record<string, number>,
): string {
  const entries = Object.entries(balances);

  if (entries.length === 0) return "No account balances";

  return entries
    .map(([currency, amount]) => {
      try {
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency,
          maximumFractionDigits: 2,
        }).format(amount / 100);
      } catch {
        return `${currency} ${(amount / 100).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
      }
    })
    .join(" · ");
}

function Admin() {
  const { user, loading } = useAuth();

  const [overview, setOverview] = useState<AdminLiveOverview | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadOverview = useCallback(async () => {
    try {
      setOverviewError("");
      setRefreshing(true);

      const data = await adminLiveService.overview();

      setOverview(data);
    } catch (err) {
      setOverviewError(
        err instanceof Error
          ? err.message
          : "Unable to load live dashboard information.",
      );
    } finally {
      setOverviewLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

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
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title="Admin overview"
          description="Monitor live platform activity and manage customer accounts and receiving wallets."
        />

        <button
          type="button"
          onClick={() => void loadOverview()}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`size-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh data
        </button>
      </div>

      {overviewError && (
        <div className="mb-5 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <p className="font-medium">Dashboard data could not be loaded.</p>
          <p className="mt-1">{overviewError}</p>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="mt-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {overviewLoading && !overview ? (
        <div className="flex items-center gap-3 rounded-xl border p-6 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Loading live platform statistics...
        </div>
      ) : overview ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Registered customers"
              value={overview.customers.total}
              hint={`${overview.customers.active} active · ${overview.customers.pending} pending · ${overview.customers.rejected} rejected · ${overview.customers.suspended} suspended`}
            />

            <StatCard
              label="Total accounts"
              value={overview.accounts.total}
              hint="Registered banking accounts"
            />

            <StatCard
              label="Account balances"
              value={
                <span className="text-base leading-relaxed">
                  {formatCurrencyBalances(
                    overview.accounts.balancesByCurrency,
                  )}
                </span>
              }
              hint="Live balances grouped by currency"
            />

            <StatCard
              label="Transactions"
              value={overview.transactions.total}
              hint={`${overview.transactions.pending} pending`}
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <StatCard
              label="Pending crypto deposits"
              value={overview.deposits.cryptoPending}
              tone="warning"
              hint="Awaiting administrator review"
            />

            <StatCard
              label="Other pending deposit submissions"
              value={overview.deposits.submissionsPending}
              tone="warning"
              hint="Awaiting administrator review"
            />
          </div>
        </>
      ) : null}

      <AdminAccountApprovals />

      <WalletManagement userId={user.id} />

      <AdminDepositManagement />
    </AppShell>
  );
}

function WalletManagement({ userId }: { userId: string }) {
  const [wallets, setWallets] = useState<CryptoWallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadWallets() {
      try {
        setLoading(true);
        setError("");

        const { data, error: fetchError } = await supabase
          .from("crypto_wallets")
          .select(
            "id, crypto_symbol, network, wallet_address, is_active, updated_at",
          )
          .order("crypto_symbol", { ascending: true });

        if (fetchError) throw fetchError;

        setWallets((data ?? []) as CryptoWallet[]);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load wallet configurations.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadWallets();
  }, []);

  function updateWallet(
    id: string,
    changes: Partial<CryptoWallet>,
  ) {
    setWallets((current) =>
      current.map((wallet) =>
        wallet.id === id ? { ...wallet, ...changes } : wallet,
      ),
    );

    setSuccess("");
    setError("");
  }

  async function saveWallet(wallet: CryptoWallet) {
    try {
      setSavingId(wallet.id);
      setError("");
      setSuccess("");

      const { data, error: updateError } = await supabase
        .from("crypto_wallets")
        .update({
          wallet_address: wallet.wallet_address.trim(),
          is_active: wallet.is_active,
          updated_at: new Date().toISOString(),
          updated_by: userId,
        })
        .eq("id", wallet.id)
        .select(
          "id, crypto_symbol, network, wallet_address, is_active, updated_at",
        )
        .single();

      if (updateError) throw updateError;

      setWallets((current) =>
        current.map((item) =>
          item.id === wallet.id ? (data as CryptoWallet) : item,
        ),
      );

      setSuccess(`${wallet.crypto_symbol} ${wallet.network} wallet saved.`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save wallet configuration.",
      );
    } finally {
      setSavingId(null);
    }
  }

  return (
    <section className="mt-8 space-y-5">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-primary/10 p-3">
          <Wallet className="size-5 text-primary" />
        </div>

        <div>
          <h2 className="text-lg font-semibold">
            Crypto wallet management
          </h2>

          <p className="text-sm text-muted-foreground">
            Manage the receiving addresses displayed to customers.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading wallet configurations...
        </div>
      ) : wallets.length === 0 ? (
        <div className="rounded-xl border p-6 text-sm text-muted-foreground">
          No wallet configurations found.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {wallets.map((wallet) => (
            <div
              key={wallet.id}
              className="space-y-4 rounded-xl border bg-card p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold">
                    {wallet.crypto_symbol}
                  </h3>

                  <p className="text-sm text-muted-foreground">
                    {wallet.network}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    wallet.is_active
                      ? "bg-green-500/10 text-green-700"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {wallet.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor={`wallet-${wallet.id}`}
                  className="text-sm font-medium"
                >
                  Wallet address
                </label>

                <input
                  id={`wallet-${wallet.id}`}
                  type="text"
                  value={wallet.wallet_address}
                  onChange={(event) =>
                    updateWallet(wallet.id, {
                      wallet_address: event.target.value,
                    })
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter wallet address"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={wallet.is_active}
                  onChange={(event) =>
                    updateWallet(wallet.id, {
                      is_active: event.target.checked,
                    })
                  }
                  className="size-4 accent-primary"
                />
                Make this wallet available to customers
              </label>

              <div className="flex items-center justify-between gap-3 border-t pt-4">
                <span className="text-xs text-muted-foreground">
                  Last updated:{" "}
                  {new Date(wallet.updated_at).toLocaleString()}
                </span>

                <button
                  type="button"
                  onClick={() => void saveWallet(wallet)}
                  disabled={savingId !== null}
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingId === wallet.id ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
