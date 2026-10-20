import type { DbState, PaymentRequest, Result } from "@/domain/types";
import { store } from "@/data/store";
import { CURRENCY } from "@/config/app";
import { DomainError, audit, notify, postLeg, run } from "./ledger";
import { money } from "@/lib/format";

/**
 * Payment requests are NOT transactions. A pending request never changes a balance.
 * On approval the admin workflow explicitly posts a separate simulated credit
 * (type request_credit) whose reference is stored on the request.
 */
export const paymentRequestService = {
  forUser: (db: DbState, userId: string) => db.paymentRequests.filter((r) => r.userId === userId),

  async submit(userId: string, input: { amount: number; description: string }): Promise<Result<PaymentRequest>> {
    return run((db) => {
      const u = db.users.find((x) => x.id === userId);
      if (!u || u.status !== "active") throw new DomainError("Your account is suspended.");
      if (input.amount <= 0) throw new DomainError("Enter an amount greater than zero.");
      if (input.description.trim().length < 3) throw new DomainError("Describe what the request is for.");
      const acct = db.accounts.find((a) => a.userId === userId && a.type === "current")!;
      const r: PaymentRequest = {
        id: store.nextId(db, "pr"), reference: store.nextRef(db, "REQ"), userId, accountId: acct.id,
        amount: input.amount, currency: CURRENCY.code, description: input.description.trim(), status: "pending", createdAt: new Date().toISOString(),
      };
      db.paymentRequests.unshift(r);
      notify(db, { userId, title: "Payment request submitted", body: `${r.reference} for ${money(r.amount)} is awaiting review. No funds have moved.`, kind: "request" });
      return r;
    });
  },

  async cancel(userId: string, id: string): Promise<Result> {
    return run((db) => {
      const r = db.paymentRequests.find((x) => x.id === id && x.userId === userId);
      if (!r) throw new DomainError("Request not found.");
      if (r.status !== "pending") throw new DomainError("Only pending requests can be cancelled.");
      r.status = "cancelled";
    });
  },

  async review(adminId: string, id: string, decision: "approved" | "rejected", reason: string): Promise<Result<PaymentRequest>> {
    return run((db) => {
      const admin = db.users.find((u) => u.id === adminId && u.role === "admin");
      if (!admin) throw new DomainError("Administrator privileges required.");
      if (reason.trim().length < 3) throw new DomainError("A decision reason is required.");
      const r = db.paymentRequests.find((x) => x.id === id);
      if (!r) throw new DomainError("Request not found.");
      if (r.status !== "pending") throw new DomainError(`Request is already ${r.status}.`);
      r.status = decision;
      r.reviewedAt = new Date().toISOString();
      r.reviewedBy = admin.fullName;
      r.decisionReason = reason.trim();
      if (decision === "approved") {
        const ref = store.nextRef(db, "RQC");
        postLeg(db, { reference: ref, accountId: r.accountId, direction: "credit", type: "request_credit", amount: r.amount, status: "completed", description: `Approved request ${r.reference}`, meta: { requestRef: r.reference } });
        r.creditReference = ref;
      }
      audit(db, { event: decision === "approved" ? "request_approved" : "request_rejected", actorId: admin.id, actorName: admin.fullName, targetUserId: r.userId, targetAccountId: r.accountId, reason: r.decisionReason, reference: r.reference, amount: r.amount, details: r.creditReference ? `Simulated credit ${r.creditReference}` : undefined });
      notify(db, {
        userId: r.userId,
        title: decision === "approved" ? "Payment request approved" : "Payment request rejected",
        body: decision === "approved" ? `${r.reference}: ${money(r.amount)} credited to your account (simulated).` : `${r.reference} was rejected: ${r.decisionReason}`,
        kind: "request",
      });
      return r;
    });
  },
};
