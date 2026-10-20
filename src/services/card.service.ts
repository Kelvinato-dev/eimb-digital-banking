import type { CardStatus, DbState, Result } from "@/domain/types";
import { DomainError, notify, run } from "./ledger";

/** Simulated card controls. They do not affect any real payment card. */
export const cardService = {
  forUser: (db: DbState, userId: string) => db.cards.filter((c) => c.userId === userId),
  async setStatus(userId: string, cardId: string, status: Exclude<CardStatus, "blocked">): Promise<Result> {
    return run((db) => {
      const c = db.cards.find((x) => x.id === cardId && x.userId === userId);
      if (!c) throw new DomainError("Card not found.");
      if (c.status === "blocked") throw new DomainError("Blocked cards can’t be changed.");
      c.status = status;
      notify(db, { userId, title: status === "frozen" ? "Card frozen" : "Card unfrozen", body: `Simulated card ending ${c.last4} is now ${status}.`, kind: "card" });
    });
  },
  async block(userId: string, cardId: string): Promise<Result> {
    return run((db) => {
      const c = db.cards.find((x) => x.id === cardId && x.userId === userId);
      if (!c) throw new DomainError("Card not found.");
      c.status = "blocked";
      notify(db, { userId, title: "Card blocked", body: `Simulated card ending ${c.last4} has been permanently blocked.`, kind: "card" });
    });
  },
};
