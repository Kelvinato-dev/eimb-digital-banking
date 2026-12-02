import type { DbState, Transaction, TxnStatus, TxnType } from "@/domain/types";

/** Read models for accounts and transactions. Pure functions over the repository state. */
export const accountsService = {
  forUser: (db: DbState, userId: string) => db.accounts.filter((a) => a.userId === userId),
  main: (db: DbState, userId: string) => db.accounts.find((a) => a.userId === userId && a.type === "current"),
  savings: (db: DbState, userId: string) => db.accounts.find((a) => a.userId === userId && a.type === "savings"),
  summary(db: DbState, userId: string) {
    const accts = db.accounts.filter((a) => a.userId === userId);
    const available = accts.filter((a) => a.type === "current").reduce((s, a) => s + a.balance, 0);
    const savings = accts.filter((a) => a.type === "savings").reduce((s, a) => s + a.balance, 0);
    const pendingIn = db.transactions
      .filter((t) => t.userId === userId && t.status === "pending" && t.direction === "credit")
      .reduce((s, t) => s + t.amount, 0);
    return { available, savings, total: available + savings, pendingIn };
  },
  findByNumberOrEmail(db: DbState, q: string) {
    const query = q.trim().toLowerCase();
    if (!query) return null;
    const byNum = db.accounts.find((a) => a.number === query && a.type === "current");
    const user = byNum ? db.users.find((u) => u.id === byNum.userId) : db.users.find((u) => u.email === query && u.role === "customer");
    if (!user) return null;
    const account = byNum ?? db.accounts.find((a) => a.userId === user.id && a.type === "current")!;
    return { user: { id: user.id, fullName: user.fullName, status: user.status }, account: { id: account.id, number: account.number } };
  },
};

export interface TxnFilter {
  q?: string | undefined;
  type?: TxnType | "all" | undefined;
  status?: TxnStatus | "all" | undefined;
  from?: string | undefined;
  to?: string | undefined;
  accountId?: string | undefined;
}

export const transactionsService = {
  forUser: (db: DbState, userId: string) => db.transactions.filter((t) => t.userId === userId),
  byReference: (db: DbState, ref: string) => db.transactions.filter((t) => t.reference === ref),
  filter(list: Transaction[], f: TxnFilter) {
    const q = f.q?.trim().toLowerCase();
    return list.filter((t) => {
      if (f.accountId && f.accountId !== "all" && t.accountId !== f.accountId) return false;
      if (f.type && f.type !== "all" && t.type !== f.type) return false;
      if (f.status && f.status !== "all" && t.status !== f.status) return false;
      if (f.from && t.createdAt < new Date(f.from + "T00:00:00").toISOString()) return false;
      if (f.to && t.createdAt > new Date(f.to + "T23:59:59").toISOString()) return false;
      if (q && ![t.description, t.reference, t.counterparty ?? ""].some((s) => s.toLowerCase().includes(q))) return false;
      return true;
    });
  },
  /** Daily closing balance across current accounts for the last `days`, derived from ledger balanceAfter. */
  balanceSeries(db: DbState, userId: string, days = 30) {
    const accts = db.accounts.filter((a) => a.userId === userId && a.type === "current");
    const out: { date: string; balance: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      end.setDate(end.getDate() - i);
      const iso = end.toISOString();
      let total = 0;
      for (const a of accts) {
        const last = db.transactions.find((t) => t.accountId === a.id && t.createdAt <= iso && t.balanceAfter !== undefined);
        total += last?.balanceAfter ?? 0;
      }
      out.push({ date: end.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }), balance: total / 100 });
    }
    return out;
  },
  spending30d(db: DbState, userId: string) {
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    const list = db.transactions.filter((t) => t.userId === userId && t.status === "completed" && t.createdAt >= since);
    const out = list.filter((t) => t.direction === "debit" && !t.type.startsWith("savings")).reduce((s, t) => s + t.amount, 0);
    const inn = list.filter((t) => t.direction === "credit" && !t.type.startsWith("savings") && t.type !== "interest").reduce((s, t) => s + t.amount, 0);
    return { out, in: inn };
  },
};

export const TXN_TYPE_LABEL: Record<TxnType, string> = {
  transfer: "Transfer",
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  savings_contribution: "Savings contribution",
  savings_withdrawal: "Savings withdrawal",
  interest: "Interest (simulated)",
  card_payment: "Card payment",
  admin_adjustment: "Admin adjustment",
  request_credit: "Approved request credit",
};
