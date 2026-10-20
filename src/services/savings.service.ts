import type { DbState, Result, SavingsGoal } from "@/domain/types";
import { store } from "@/data/store";
import { DomainError, audit, notify, postLeg, run } from "./ledger";
import { money } from "@/lib/format";
import { pendingPeriods } from "./periods";

/** Simple monthly interest for one period: floor(principal × rate% / 12). Integer kobo. */
export function monthlyInterest(principal: number, annualRatePct: number) {
  return Math.floor((principal * annualRatePct) / 100 / 12);
}

/** Projection (not posted): interest over `months` on current principal, monthly compounding. */
export function projectInterest(principal: number, annualRatePct: number, months: number) {
  let p = principal;
  for (let i = 0; i < months; i++) p += monthlyInterest(p, annualRatePct);
  return p - principal;
}

export function goalStats(g: SavingsGoal, ratePct: number) {
  const remaining = Math.max(0, g.target - g.balance);
  const pct = g.target > 0 ? Math.min(100, (g.balance / g.target) * 100) : 0;
  let monthsLeft: number | null = null;
  if (g.targetDate) {
    const ms = new Date(g.targetDate).getTime() - Date.now();
    monthsLeft = Math.max(0, Math.ceil(ms / (30.44 * 86400000)));
  }
  const monthlyNeeded = monthsLeft && monthsLeft > 0 ? Math.ceil(remaining / monthsLeft) : null;
  return { remaining, pct, monthsLeft, monthlyNeeded, est12m: projectInterest(g.balance, ratePct, 12), nextMonth: monthlyInterest(g.balance, ratePct) };
}

const goalOf = (db: DbState, userId: string, goalId: string) => {
  const g = db.savingsGoals.find((x) => x.id === goalId && x.userId === userId);
  if (!g) throw new DomainError("Savings goal not found.");
  return g;
};
const activeUser = (db: DbState, userId: string) => {
  const u = db.users.find((x) => x.id === userId);
  if (!u || u.status !== "active") throw new DomainError("Your account is suspended.");
};

export const savingsService = {
  forUser: (db: DbState, userId: string) => db.savingsGoals.filter((g) => g.userId === userId),

  async createGoal(userId: string, input: { name: string; target: number; targetDate?: string }): Promise<Result<SavingsGoal>> {
    if (!input.name.trim()) return { ok: false, error: "Give your goal a name." };
    if (input.target <= 0) return { ok: false, error: "Target must be greater than zero." };
    return run((db) => {
      activeUser(db, userId);
      const acct = db.accounts.find((a) => a.userId === userId && a.type === "savings");
      if (!acct) throw new DomainError("No savings account found.");
      const now = new Date();
      const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const g: SavingsGoal = {
        id: store.nextId(db, "g"), userId, accountId: acct.id, name: input.name.trim(), target: input.target, balance: 0,
        createdAt: now.toISOString(), targetDate: input.targetDate ? new Date(input.targetDate).toISOString() : undefined,
        lastAccruedPeriod: `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`, accruedInterest: 0,
      };
      db.savingsGoals.push(g);
      return g;
    });
  },

  async contribute(userId: string, goalId: string, sourceAccountId: string, amount: number): Promise<Result> {
    return run((db) => {
      activeUser(db, userId);
      const g = goalOf(db, userId, goalId);
      const src = db.accounts.find((a) => a.id === sourceAccountId && a.userId === userId && a.type === "current");
      if (!src) throw new DomainError("Choose an eligible source account.");
      if (amount < db.settings.minContribution) throw new DomainError(`Minimum contribution is ${money(db.settings.minContribution)}.`);
      if (amount > src.balance) throw new DomainError(`Insufficient funds. Available: ${money(src.balance)}.`);
      const reference = store.nextRef(db, "SAV");
      const description = `Contribution · ${g.name}`;
      postLeg(db, { reference, accountId: src.id, direction: "debit", type: "savings_contribution", amount, status: "completed", description, meta: { goalId } });
      postLeg(db, { reference, accountId: g.accountId, direction: "credit", type: "savings_contribution", amount, status: "completed", description, meta: { goalId } });
      g.balance += amount;
      notify(db, { userId, title: "Savings contribution", body: `${money(amount)} added to ${g.name}.`, kind: "savings" });
    });
  },

  async withdraw(userId: string, goalId: string, destAccountId: string, amount: number): Promise<Result> {
    return run((db) => {
      activeUser(db, userId);
      if (!db.settings.allowSavingsWithdrawals) throw new DomainError("Savings withdrawals are currently disabled by demo rules.");
      const g = goalOf(db, userId, goalId);
      const dst = db.accounts.find((a) => a.id === destAccountId && a.userId === userId && a.type === "current");
      if (!dst) throw new DomainError("Choose a destination account.");
      if (amount <= 0) throw new DomainError("Enter an amount greater than zero.");
      if (amount > g.balance) throw new DomainError(`You can withdraw up to ${money(g.balance)} from this goal.`);
      const reference = store.nextRef(db, "SWD");
      const description = `Withdrawal · ${g.name}`;
      postLeg(db, { reference, accountId: g.accountId, direction: "debit", type: "savings_withdrawal", amount, status: "completed", description, meta: { goalId } });
      postLeg(db, { reference, accountId: dst.id, direction: "credit", type: "savings_withdrawal", amount, status: "completed", description, meta: { goalId } });
      g.balance -= amount;
      notify(db, { userId, title: "Savings withdrawal", body: `${money(amount)} moved from ${g.name} to ${dst.name}.`, kind: "savings" });
    });
  },

  /**
   * Deterministic, idempotent accrual for all completed monthly periods. Each
   * (goal, period) has a unique key; re-running never double-credits. Called only by
   * an explicit action — never during render. Backend phase: scheduled server job.
   */
  async runAccrual(actorId: string, now = new Date()): Promise<Result<{ posted: number; total: number }>> {
    return run((db) => {
      let posted = 0, total = 0;
      const rate = db.settings.annualInterestRate;
      for (const g of db.savingsGoals) {
        for (const period of pendingPeriods(g.lastAccruedPeriod, now)) {
          const key = `${g.id}:${period}`;
          if (db.accruals.some((a) => a.key === key)) { g.lastAccruedPeriod = period; continue; }
          const amount = monthlyInterest(g.balance, rate);
          if (amount > 0) {
            const reference = store.nextRef(db, "INT");
            postLeg(db, { reference, accountId: g.accountId, direction: "credit", type: "interest", amount, status: "completed", description: `Simulated interest · ${g.name} (${period})`, meta: { goalId: g.id, period } });
            db.accruals.push({ key, goalId: g.id, period, principal: g.balance, rate, amount, reference, createdAt: new Date().toISOString() });
            g.balance += amount;
            g.accruedInterest += amount;
            posted++; total += amount;
            notify(db, { userId: g.userId, title: "Simulated interest credited", body: `${money(amount)} interest for ${period} added to ${g.name}.`, kind: "savings" });
          }
          g.lastAccruedPeriod = period;
        }
      }
      const actor = db.users.find((u) => u.id === actorId);
      audit(db, { event: "interest_accrual", actorId, actorName: actor?.fullName ?? "System", amount: total, details: `${posted} accrual entr${posted === 1 ? "y" : "ies"} posted at ${rate}% p.a.` });
      return { posted, total };
    });
  },
};
