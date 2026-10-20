import type { AuditLog, DbState, Notification, Transaction } from "@/domain/types";
import { store } from "@/data/store";

/** Internal ledger primitives. Only services call these, always inside store.mutate. */
export class DomainError extends Error {}

export function postLeg(db: DbState, leg: Omit<Transaction, "id" | "userId" | "balanceAfter" | "createdAt"> & { createdAt?: string }) {
  const acct = db.accounts.find((a) => a.id === leg.accountId);
  if (!acct) throw new DomainError("Account not found");
  if (leg.amount <= 0 || !Number.isInteger(leg.amount)) throw new DomainError("Invalid amount");
  if (leg.status === "completed") {
    const next = acct.balance + (leg.direction === "credit" ? leg.amount : -leg.amount);
    if (next < 0) throw new DomainError("Insufficient funds");
    acct.balance = next;
  }
  const t: Transaction = {
    ...leg,
    id: store.nextId(db, "t"),
    userId: acct.userId,
    createdAt: leg.createdAt ?? new Date().toISOString(),
    balanceAfter: acct.balance,
  };
  db.transactions.unshift(t);
  return t;
}

export function notify(db: DbState, n: Omit<Notification, "id" | "read" | "createdAt">) {
  db.notifications.unshift({ ...n, id: store.nextId(db, "n"), read: false, createdAt: new Date().toISOString() });
}

/** Append-only. There is intentionally no update/delete for audit entries. */
export function audit(db: DbState, e: Omit<AuditLog, "id" | "createdAt">) {
  db.auditLogs.unshift({ ...e, id: store.nextId(db, "al"), createdAt: new Date().toISOString() });
}

export function run<T>(fn: (db: DbState) => T): { ok: true; data: T } | { ok: false; error: string } {
  try {
    return { ok: true, data: store.mutate(fn) };
  } catch (e) {
    if (e instanceof DomainError) return { ok: false, error: e.message };
    throw e;
  }
}

export const userName = (db: DbState, id: string) => db.users.find((u) => u.id === id)?.fullName ?? "Unknown";
