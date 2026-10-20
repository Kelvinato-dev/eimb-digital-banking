import type { Result, User } from "@/domain/types";
import { store, useSnapshot } from "@/data/store";
import { CURRENCY } from "@/config/app";
import { notify, postLeg, run } from "./ledger";
import { toKobo } from "@/lib/format";

/**
 * DEMO authentication. Passwords are only kept as a salted SHA-256 digest in local
 * demo storage and this provides NO real security. Replace with Supabase Auth
 * (signInWithPassword / signUp / resetPasswordForEmail) in the backend phase.
 */
async function digest(email: string, password: string) {
  const data = new TextEncoder().encode(`eimb-demo:${email.toLowerCase()}:${password}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const authService = {
  async signIn(email: string, password: string): Promise<Result<User>> {
    const db = store.get().db;
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.passwordDigest !== (await digest(user.email, password)))
      return { ok: false, error: "Email or password is incorrect." };
    if (user.status === "suspended")
      return { ok: false, error: "This demo account is suspended. An administrator can reactivate it." };
    store.setSession(user.id);
    return { ok: true, data: user };
  },

  /** One-click demo entry for presentations (no password entry required). */
  enterDemo(role: "customer" | "admin"): User {
    const id = role === "admin" ? "u_admin" : "u_adaeze";
    let user = store.get().db.users.find((u) => u.id === id);
    if (!user || user.status === "suspended") {
      store.reset(false);
      user = store.get().db.users.find((u) => u.id === id)!;
    }
    store.setSession(user.id);
    return user;
  },

  async register(input: { fullName: string; email: string; password: string; phone?: string }): Promise<Result<User>> {
    const email = input.email.trim().toLowerCase();
    if (store.get().db.users.some((u) => u.email === email))
      return { ok: false, error: "An account with this email already exists." };
    const passwordDigest = await digest(email, input.password);
    const res = run((db) => {
      const id = store.nextId(db, "u");
      const now = new Date().toISOString();
      const user: User = { id, role: "customer", fullName: input.fullName.trim(), email, phone: input.phone || undefined, status: "active", createdAt: now, passwordDigest };
      db.users.push(user);
      const num = () => String(3010000000 + (db.seq * 7919) % 99999);
      const cur = { id: `a_${id}_cur`, userId: id, name: "Everyday Account", type: "current" as const, number: num(), currency: CURRENCY.code, balance: 0, status: "active" as const, openedAt: now };
      db.seq++;
      const sav = { ...cur, id: `a_${id}_sav`, name: "Savings Vault", type: "savings" as const, number: num().replace(/^301/, "302") };
      db.accounts.push(cur, sav);
      db.cards.push({ id: `c_${id}`, userId: id, accountId: cur.id, holderName: user.fullName.toUpperCase(), last4: String(1000 + (db.seq * 37) % 9000), expiry: "12/29", status: "active", network: "EIMB Demo" });
      postLeg(db, { reference: store.nextRef(db, "DEP"), accountId: cur.id, direction: "credit", type: "deposit", amount: toKobo(50000), status: "completed", description: "Demo starter credit (simulated)" });
      notify(db, { userId: id, title: "Welcome to EIMB", body: "Your simulated accounts are ready with a ₦50,000.00 demo starter credit.", kind: "system" });
      return user;
    });
    if (res.ok) store.setSession(res.data.id);
    return res;
  },

  async requestPasswordReset(email: string): Promise<Result> {
    // Simulated: always succeeds to avoid account enumeration. No email is sent in demo mode.
    void email;
    return { ok: true, data: undefined };
  },

  signOut() {
    store.setSession(null);
  },
};

export function useCurrentUser(): User | null {
  const { db, sessionUserId } = useSnapshot();
  return db.users.find((u) => u.id === sessionUserId) ?? null;
}
