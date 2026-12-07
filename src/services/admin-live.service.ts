
import { supabase } from "@/lib/supabase";

export interface AdminLiveOverview {
  customers: {
    total: number;
    pending: number;
    active: number;
    rejected: number;
    suspended: number;
  };
  accounts: {
    total: number;
    balancesByCurrency: Record<string, number>;
  };
  transactions: {
    total: number;
    pending: number;
  };
  deposits: {
    cryptoPending: number;
    submissionsPending: number;
  };
}

async function countCustomers(status?: string): Promise<number> {
  let query = supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "customer");

  if (status) {
    query = query.eq("status", status);
  }

  const { count, error } = await query;

  if (error) {
    throw new Error(`Unable to count customers: ${error.message}`);
  }

  return count ?? 0;
}

async function countRows(
  table:
    | "accounts"
    | "transactions"
    | "crypto_deposits"
    | "deposit_submissions",
  status?: string,
): Promise<number> {
  let query = supabase
    .from(table)
    .select("id", { count: "exact", head: true });

  if (status) {
    query = query.eq("status", status);
  }

  const { count, error } = await query;

  if (error) {
    throw new Error(`Unable to count ${table}: ${error.message}`);
  }

  return count ?? 0;
}

async function getAccountBalances(): Promise<Record<string, number>> {
  const balancesByCurrency: Record<string, number> = {};
  const pageSize = 1000;
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("accounts")
      .select("currency,balance_cents")
      .range(offset, offset + pageSize - 1);

    if (error) {
      throw new Error(`Unable to load account balances: ${error.message}`);
    }

    for (const account of data ?? []) {
      const currency = account.currency || "UNKNOWN";

      balancesByCurrency[currency] =
        (balancesByCurrency[currency] ?? 0) +
        Number(account.balance_cents ?? 0);
    }

    if (!data || data.length < pageSize) {
      break;
    }

    offset += pageSize;
  }

  return balancesByCurrency;
}

export const adminLiveService = {
  async overview(): Promise<AdminLiveOverview> {
    const [
      totalCustomers,
      pendingCustomers,
      activeCustomers,
      rejectedCustomers,
      suspendedCustomers,
      totalAccounts,
      balancesByCurrency,
      totalTransactions,
      pendingTransactions,
      cryptoPending,
      submissionsPending,
    ] = await Promise.all([
      countCustomers(),
      countCustomers("pending"),
      countCustomers("active"),
      countCustomers("rejected"),
      countCustomers("suspended"),
      countRows("accounts"),
      getAccountBalances(),
      countRows("transactions"),
      countRows("transactions", "pending"),
      countRows("crypto_deposits", "pending"),
      countRows("deposit_submissions", "pending"),
    ]);

    return {
      customers: {
        total: totalCustomers,
        pending: pendingCustomers,
        active: activeCustomers,
        rejected: rejectedCustomers,
        suspended: suspendedCustomers,
      },
      accounts: {
        total: totalAccounts,
        balancesByCurrency,
      },
      transactions: {
        total: totalTransactions,
        pending: pendingTransactions,
      },
      deposits: {
        cryptoPending,
        submissionsPending,
      },
    };
  },
};
