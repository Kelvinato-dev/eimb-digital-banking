import type { BankSettings, DbState, Result, User } from "@/domain/types";
import { store } from "@/data/store";
import { DomainError, audit, notify, postLeg, run } from "./ledger";
import { money } from "@/lib/format";

/**
 * Admin operations. The role check here is DEMO-ONLY. In the backend phase each of
 * these becomes a server-authorized RPC verified against a roles table + RLS.
 */
const requireAdmin = (db: DbState, adminId: string): User => {
  const a = db.users.find((u) => u.id === adminId && u.role === "admin");
  if (!a) throw new DomainError("Administrator privileges required.");
  return a;
};

export const adminService = {
  overview(db: DbState) {
    const customers = db.users.filter((u) => u.role === "customer");
    return {
      users: customers.length,
      active: customers.filter((u) => u.status === "active").length,
      suspended: customers.filter((u) => u.status === "suspended").length,
      totalBalances: db.accounts.reduce((s, a) => s + a.balance, 0),
      pendingRequests: db.paymentRequests.filter((r) => r.status === "pending").length,
      completedTxns: new Set(db.transactions.filter((t) => t.status === "completed").map((t) => t.reference)).size,
      pendingTxns: db.transactions.filter((t) => t.status === "pending").length,
      failedTxns: db.transactions.filter((t) => t.status === "failed").length,
    };
  },

  async setUserStatus(adminId: string, userId: string, status: User["status"], reason: string): Promise<Result> {
    return run((db) => {
      const admin = requireAdmin(db, adminId);
      if (reason.trim().length < 3) throw new DomainError("A reason is required.");
      const u = db.users.find((x) => x.id === userId && x.role === "customer");
      if (!u) throw new DomainError("Customer not found.");
      if (u.status === status) throw new DomainError(`Account is already ${status}.`);
      u.status = status;
      audit(db, { event: status === "suspended" ? "user_suspended" : "user_reactivated", actorId: admin.id, actorName: admin.fullName, targetUserId: u.id, reason: reason.trim() });
      notify(db, { userId: u.id, title: status === "suspended" ? "Account suspended" : "Account reactivated", body: status === "suspended" ? "Your demo account was suspended by an administrator." : "Your demo account is active again.", kind: "account" });
    });
  },

  previewAdjustment(db: DbState, accountId: string, direction: "credit" | "debit", amount: number) {
    const a = db.accounts.find((x) => x.id === accountId);
    if (!a) return null;
    const after = a.balance + (direction === "credit" ? amount : -amount);
    return { before: a.balance, after, valid: after >= 0 && amount > 0 };
  },

  async adjustBalance(adminId: string, input: { accountId: string; direction: "credit" | "debit"; amount: number; reason: string }): Promise<Result<{ reference: string; before: number; after: number }>> {
    return run((db) => {
      const admin = requireAdmin(db, adminId);
      if (!Number.isInteger(input.amount) || input.amount <= 0) throw new DomainError("Amount must be greater than zero.");
      if (input.reason.trim().length < 5) throw new DomainError("Provide a reason (min. 5 characters).");
      const a = db.accounts.find((x) => x.id === input.accountId);
      if (!a) throw new DomainError("Account not found.");
      if (input.direction === "debit" && input.amount > a.balance) throw new DomainError(`Debit would make the balance negative (current ${money(a.balance)}).`);
      if (a.type === "savings") throw new DomainError("Adjust the customer’s Everyday account; savings balances are goal-backed.");
      const before = a.balance;
      const reference = store.nextRef(db, "ADJ");
      postLeg(db, { reference, accountId: a.id, direction: input.direction, type: "admin_adjustment", amount: input.amount, status: "completed", description: `Administrative ${input.direction} (simulated)`, meta: { reason: input.reason.trim(), adminId: admin.id } });
      audit(db, { event: "balance_adjustment", actorId: admin.id, actorName: admin.fullName, targetUserId: a.userId, targetAccountId: a.id, reason: input.reason.trim(), reference, amount: input.amount, details: `${input.direction === "credit" ? "Credit" : "Debit"} · ${money(before)} → ${money(a.balance)}` });
      notify(db, { userId: a.userId, title: "Balance adjusted", body: `An administrator ${input.direction === "credit" ? "credited" : "debited"} ${money(input.amount)} (simulated). Reason: ${input.reason.trim()}`, kind: "account" });
      return { reference, before, after: a.balance };
    });
  },

  async updateSettings(adminId: string, next: BankSettings): Promise<Result> {
    return run((db) => {
      const admin = requireAdmin(db, adminId);
      if (!(next.annualInterestRate >= 0 && next.annualInterestRate <= 30)) throw new DomainError("Rate must be between 0% and 30%.");
      if (next.minContribution < 0 || next.maxTransferAmount <= 0) throw new DomainError("Limits must be positive.");
      const prev = db.settings;
      db.settings = next;
      audit(db, { event: "settings_updated", actorId: admin.id, actorName: admin.fullName, reason: "Simulation settings changed", details: `Rate ${prev.annualInterestRate}% → ${next.annualInterestRate}%; withdrawals ${next.allowSavingsWithdrawals ? "on" : "off"}; min contribution ${money(next.minContribution)}; max transfer ${money(next.maxTransferAmount)}` });
    });
  },

  resetDemo(adminId?: string) {
    store.reset(true);
    if (adminId) store.mutate((db) => audit(db, { event: "demo_reset", actorId: adminId, actorName: db.users.find((u) => u.id === adminId)?.fullName ?? "Demo", details: "Demo data reseeded" }));
  },
};
