import type { Result } from "@/domain/types";
import { DomainError, run } from "./ledger";

export const profileService = {
  async update(userId: string, input: { fullName: string; phone?: string }): Promise<Result> {
    return run((db) => {
      const u = db.users.find((x) => x.id === userId);
      if (!u) throw new DomainError("User not found.");
      if (input.fullName.trim().length < 2) throw new DomainError("Enter your full name.");
      u.fullName = input.fullName.trim();
      u.phone = input.phone?.trim() || undefined;
      db.cards.filter((c) => c.userId === userId).forEach((c) => (c.holderName = u.fullName.toUpperCase()));
    });
  },
};
