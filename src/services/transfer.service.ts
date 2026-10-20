import type { Result } from "@/domain/types";
import { store } from "@/data/store";
import { DomainError, notify, postLeg, run, userName } from "./ledger";
import { money } from "@/lib/format";

export interface TransferInput {
  senderId: string;
  sourceAccountId: string;
  recipientAccountId: string;
  amount: number; // kobo
  description?: string;
  /** Client-generated key. Re-submitting the same key never posts twice. */
  idempotencyKey: string;
}
export interface TransferReceipt {
  reference: string;
  amount: number;
  recipientName: string;
  recipientAccount: string;
  sourceBalanceAfter: number;
  createdAt: string;
}

/** Validation shared by the review step and execution. */
export function validateTransfer(input: Omit<TransferInput, "idempotencyKey">): string | null {
  const db = store.get().db;
  const src = db.accounts.find((a) => a.id === input.sourceAccountId);
  const dst = db.accounts.find((a) => a.id === input.recipientAccountId);
  const sender = db.users.find((u) => u.id === input.senderId);
  if (!src || src.userId !== input.senderId) return "Select a valid source account.";
  if (!sender || sender.status !== "active") return "Your account is suspended; transfers are disabled.";
  if (!dst) return "Recipient account not found.";
  if (dst.userId === input.senderId) return "You can’t transfer to your own account. Use Savings to move money between your accounts.";
  const recipient = db.users.find((u) => u.id === dst.userId);
  if (!recipient || recipient.status !== "active") return "This recipient can’t receive transfers right now.";
  if (!Number.isInteger(input.amount) || input.amount <= 0) return "Enter an amount greater than zero.";
  if (input.amount > db.settings.maxTransferAmount) return `Maximum single transfer is ${money(db.settings.maxTransferAmount)} (demo limit).`;
  if (input.amount > src.balance) return `Insufficient funds. Available: ${money(src.balance)}.`;
  return null;
}

const completed = new Map<string, TransferReceipt>();

/**
 * Simulated internal transfer. Debit and credit legs share one reference and are
 * committed atomically (single store.mutate). Backend phase: a Postgres RPC in one
 * transaction with row locks and a unique idempotency key.
 */
export const transferService = {
  async execute(input: TransferInput): Promise<Result<TransferReceipt>> {
    const prior = completed.get(input.idempotencyKey);
    if (prior) return { ok: true, data: prior };
    const err = validateTransfer(input);
    if (err) return { ok: false, error: err };
    const res = run((db) => {
      const src = db.accounts.find((a) => a.id === input.sourceAccountId)!;
      const dst = db.accounts.find((a) => a.id === input.recipientAccountId)!;
      if (src.balance < input.amount) throw new DomainError("Insufficient funds.");
      const reference = store.nextRef(db, "TRF");
      const desc = input.description?.trim() || "EIMB transfer";
      const createdAt = new Date().toISOString();
      const senderName = userName(db, src.userId);
      const recipientName = userName(db, dst.userId);
      const debit = postLeg(db, { reference, accountId: src.id, direction: "debit", type: "transfer", amount: input.amount, status: "completed", description: desc, counterparty: recipientName, counterpartyAccount: dst.number, createdAt });
      postLeg(db, { reference, accountId: dst.id, direction: "credit", type: "transfer", amount: input.amount, status: "completed", description: desc, counterparty: senderName, counterpartyAccount: src.number, createdAt });
      notify(db, { userId: src.userId, title: "Transfer sent", body: `${money(input.amount)} sent to ${recipientName}. Ref ${reference}.`, kind: "transfer" });
      notify(db, { userId: dst.userId, title: "Transfer received", body: `${senderName} sent you ${money(input.amount)} — ${desc}.`, kind: "transfer" });
      return { reference, amount: input.amount, recipientName, recipientAccount: dst.number, sourceBalanceAfter: debit.balanceAfter!, createdAt };
    });
    if (res.ok) completed.set(input.idempotencyKey, res.data);
    return res;
  },
};
