import type { Account, DbState, SavingsGoal, Transaction, TxnStatus, TxnType, User } from "@/domain/types";
import { toKobo } from "@/lib/format";
import { CURRENCY } from "@/config/app";
import { periodOf, shiftPeriod } from "@/services/periods";
// Illustrative conversion for the demo dataset only.
// Existing seed figures were authored in NGN.
const DEMO_NGN_PER_USD = 1500;
const toDemoUsdCents = (ngn: number) =>
  toKobo(ngn / DEMO_NGN_PER_USD);


/**
 * Deterministic demo dataset. Amounts and relationships are fixed; dates are relative
 * to the moment the demo is (re)seeded so the activity always looks recent.
 * Account balances are DERIVED by replaying completed ledger entries â€” never hand-typed.
 */
export function createSeed(now = new Date()): DbState {
  const day = 86400000;
  const at = (daysAgo: number, hour = 10, min = 0) => {
    const d = new Date(now.getTime() - daysAgo * day);
    d.setHours(hour, min, 0, 0);
    return d.toISOString();
  };

  const users: User[] = [
    { id: "u_adaeze", role: "customer", fullName: "Adaeze Okafor", email: "adaeze.okafor@demo.eimb", phone: "+234 801 000 1101", status: "active", createdAt: at(220), passwordDigest: "deccee4cffbf62633d06b14e97d0bf08db1bacb9de9f407cb6052c55a4a03629" },
    { id: "u_tunde", role: "customer", fullName: "Tunde Bakare", email: "tunde.bakare@demo.eimb", phone: "+234 802 000 2202", status: "active", createdAt: at(190), passwordDigest: "3774283ee42b26d667ef4bb519fec72a033af686e1f59b970f7369af98bcb1c2" },
    { id: "u_chioma", role: "customer", fullName: "Chioma Nwosu", email: "chioma.nwosu@demo.eimb", status: "active", createdAt: at(150), passwordDigest: "f7ee94b616d4d3ea3f750a1ff0d28f5f03f907be99a889c79ad5195017290405" },
    { id: "u_ibrahim", role: "customer", fullName: "Ibrahim Musa", email: "ibrahim.musa@demo.eimb", phone: "+234 803 000 4404", status: "suspended", createdAt: at(120), passwordDigest: "7164e94f4a5af497b15a7cad29f8619c0069425a8ce9a55c00c0f76215d30ab8" },
    { id: "u_admin", role: "admin", fullName: "Kemi Adeyemi", email: "admin@demo.eimb", status: "active", createdAt: at(300), passwordDigest: "d482888d1bd769cebb0f583b565af87e3b6040a20299d145d4dc12f513287100" },
  ];

  const acct = (userId: string, key: string, type: Account["type"], number: string, opened: number): Account => ({
    id: `a_${key}_${type === "current" ? "cur" : "sav"}`,
    userId, type, number,
    name: type === "current" ? "Everyday Account" : "Savings Vault",
    currency: CURRENCY.code, balance: 0, status: "active", openedAt: at(opened),
  });
  const accounts: Account[] = [
    acct("u_adaeze", "adaeze", "current", "3010045821", 220), acct("u_adaeze", "adaeze", "savings", "3020045822", 220),
    acct("u_tunde", "tunde", "current", "3010078340", 190), acct("u_tunde", "tunde", "savings", "3020078341", 190),
    acct("u_chioma", "chioma", "current", "3010091157", 150), acct("u_chioma", "chioma", "savings", "3020091158", 150),
    acct("u_ibrahim", "ibrahim", "current", "3010066402", 120), acct("u_ibrahim", "ibrahim", "savings", "3020066403", 120),
  ];
  const A = (id: string) => accounts.find((a) => a.id === id)!;
  const nameOf = (uid: string) => users.find((u) => u.id === uid)!.fullName;

  const txns: Transaction[] = [];
  let n = 0;
  const ref = (p: string) => `${p}-${(100231 + ++n * 37).toString(36).toUpperCase()}`;
  const leg = (
    accountId: string, direction: "credit" | "debit", type: TxnType, naira: number, description: string,
    createdAt: string, reference: string, status: TxnStatus = "completed", extra: Partial<Transaction> = {},
  ) => {
    const a = A(accountId);
    txns.push({ id: `t_${txns.length + 1}`, reference, accountId, userId: a.userId, direction, type, amount: toDemoUsdCents(naira), status, description, createdAt, ...extra });
  };
  const transfer = (from: string, to: string, naira: number, desc: string, when: string, status: TxnStatus = "completed") => {
    const r = ref("TRF");
    const fa = A(from), ta = A(to);
    leg(from, "debit", "transfer", naira, desc, when, r, status, { counterparty: nameOf(ta.userId), counterpartyAccount: ta.number });
    if (status === "completed") leg(to, "credit", "transfer", naira, desc, when, r, status, { counterparty: nameOf(fa.userId), counterpartyAccount: fa.number });
  };
  const card = (accountId: string, naira: number, merchant: string, when: string, status: TxnStatus = "completed") =>
    leg(accountId, "debit", "card_payment", naira, merchant, when, ref("CRD"), status, { counterparty: merchant });

  const goals: SavingsGoal[] = [];
  const thisPeriod = periodOf(now);
  const goal = (key: string, userId: string, name: string, targetNaira: number, created: number, targetDays?: number): SavingsGoal => {
    const g: SavingsGoal = {
      id: `g_${key}`, userId, accountId: accounts.find((a) => a.userId === userId && a.type === "savings")!.id,
      name, target: toDemoUsdCents(targetNaira), balance: 0, createdAt: at(created),
      targetDate: targetDays ? new Date(now.getTime() + targetDays * day).toISOString() : undefined,
      lastAccruedPeriod: shiftPeriod(thisPeriod, -3), accruedInterest: 0,
    };
    goals.push(g);
    return g;
  };
  const contribute = (g: SavingsGoal, naira: number, when: string) => {
    const r = ref("SAV");
    const cur = accounts.find((a) => a.userId === g.userId && a.type === "current")!;
    leg(cur.id, "debit", "savings_contribution", naira, `Contribution Â· ${g.name}`, when, r, "completed", { meta: { goalId: g.id } });
    leg(g.accountId, "credit", "savings_contribution", naira, `Contribution Â· ${g.name}`, when, r, "completed", { meta: { goalId: g.id } });
    g.balance += toDemoUsdCents(naira);
  };

  // --- Adaeze (primary demo customer)
  leg("a_adaeze_cur", "credit", "deposit", 850000, "Opening deposit (simulated)", at(88, 9), ref("DEP"));
  leg("a_adaeze_cur", "credit", "deposit", 640000, "Salary Â· Northwind Studio (simulated)", at(58, 8), ref("DEP"));
  leg("a_adaeze_cur", "credit", "deposit", 640000, "Salary Â· Northwind Studio (simulated)", at(28, 8), ref("DEP"));
  const ga = goal("adaeze_home", "u_adaeze", "Home deposit", 2500000, 85, 300);
  const gb = goal("adaeze_travel", "u_adaeze", "Zanzibar trip", 600000, 60, 120);
  contribute(ga, 300000, at(84, 11));
  contribute(gb, 120000, at(57, 12));
  contribute(ga, 250000, at(27, 11));
  contribute(gb, 80000, at(26, 12));
  card("a_adaeze_cur", 18500, "Shoprite Lekki", at(25, 17));
  card("a_adaeze_cur", 42000, "Ikeja Electric (bill)", at(22, 9));
  transfer("a_adaeze_cur", "a_tunde_cur", 35000, "Dinner split", at(20, 21));
  card("a_adaeze_cur", 6500, "Bolt Ride", at(18, 8));
  leg("a_adaeze_cur", "debit", "withdrawal", 50000, "ATM withdrawal (simulated)", at(15, 14), ref("WDL"));
  card("a_adaeze_cur", 27800, "Jumia Online", at(12, 19));
  card("a_adaeze_cur", 15600, "Cafe Neo", at(11, 13), "reversed");
  transfer("a_tunde_cur", "a_adaeze_cur", 120000, "Rent share â€” October", at(9, 10));
  card("a_adaeze_cur", 9900, "Netflix", at(7, 6));
  transfer("a_adaeze_cur", "a_chioma_cur", 900000, "Laptop purchase", at(5, 15), "failed");
  card("a_adaeze_cur", 31200, "Spar Ikoyi", at(3, 18));
  leg("a_adaeze_cur", "credit", "deposit", 75000, "Incoming deposit â€” awaiting clearance (simulated)", at(0, 9), ref("DEP"), "pending");

  // --- Tunde
  leg("a_tunde_cur", "credit", "deposit", 1200000, "Opening deposit (simulated)", at(80, 9), ref("DEP"));
  const gc = goal("tunde_car", "u_tunde", "Car upgrade", 4000000, 70, 420);
  contribute(gc, 400000, at(69, 10));
  card("a_tunde_cur", 54000, "Total Energies", at(30, 7));
  transfer("a_tunde_cur", "a_ibrahim_cur", 60000, "Generator repair", at(16, 16));
  card("a_tunde_cur", 22000, "Chicken Republic", at(6, 13));

  // --- Chioma
  leg("a_chioma_cur", "credit", "deposit", 560000, "Opening deposit (simulated)", at(70, 9), ref("DEP"));
  const gd = goal("chioma_emergency", "u_chioma", "Emergency fund", 1000000, 65);
  contribute(gd, 200000, at(64, 10));
  transfer("a_chioma_cur", "a_adaeze_cur", 45000, "Birthday gift ðŸŽ‰", at(13, 12));
  card("a_chioma_cur", 12500, "Glo Data Bundle", at(4, 9));

  // --- Ibrahim (suspended)
  leg("a_ibrahim_cur", "credit", "deposit", 300000, "Opening deposit (simulated)", at(60, 9), ref("DEP"));
  card("a_ibrahim_cur", 18000, "MTN Airtime", at(40, 9));

  // Seeded historical interest for the period 3 months ago
  const accruals: DbState["accruals"] = [];
  const rate = 8;
  for (const g of goals) {
    if (g.balance <= 0) continue;
    const amt = Math.floor((g.balance * rate) / 100 / 12);
    const r = ref("INT");
    const period = g.lastAccruedPeriod;
    leg(g.accountId, "credit", "interest", (amt / 100) * DEMO_NGN_PER_USD, `Simulated interest Â· ${g.name} (${period})`, at(0, 1), r, "completed", { meta: { goalId: g.id } });
    // place it at the start of the following period
    const last = txns[txns.length - 1]!;
    const [y, m] = shiftPeriod(period, 1).split("-").map(Number);
    last.createdAt = new Date(y!, m! - 1, 1, 2).toISOString();
    g.balance += amt;
    g.accruedInterest += amt;
    accruals.push({ key: `${g.id}:${period}`, goalId: g.id, period, principal: g.balance - amt, rate, amount: amt, reference: r, createdAt: last.createdAt });
  }

  // Admin adjustment example
  leg("a_chioma_cur", "credit", "admin_adjustment", 2500, "Fee refund (simulated adjustment)", at(10, 11), "ADJ-SEED01", "completed", { meta: { reason: "Duplicate SMS fee refunded" } });

  // Replay ledger chronologically to derive balances
  txns.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const t of txns) {
    const a = A(t.accountId);
    if (t.status === "completed") a.balance += t.direction === "credit" ? t.amount : -t.amount;
    t.balanceAfter = a.balance;
  }
  txns.reverse();

  return {
    users,
    accounts,
    transactions: txns,
    savingsGoals: goals,
    accruals,
    cards: [
      { id: "c_adaeze", userId: "u_adaeze", accountId: "a_adaeze_cur", holderName: "ADAEZE OKAFOR", last4: "4821", expiry: "09/29", status: "active", network: "EIMB Demo" },
      { id: "c_tunde", userId: "u_tunde", accountId: "a_tunde_cur", holderName: "TUNDE BAKARE", last4: "7734", expiry: "03/28", status: "frozen", network: "EIMB Demo" },
      { id: "c_chioma", userId: "u_chioma", accountId: "a_chioma_cur", holderName: "CHIOMA NWOSU", last4: "1190", expiry: "11/28", status: "active", network: "EIMB Demo" },
      { id: "c_ibrahim", userId: "u_ibrahim", accountId: "a_ibrahim_cur", holderName: "IBRAHIM MUSA", last4: "6608", expiry: "06/27", status: "blocked", network: "EIMB Demo" },
    ],
    paymentRequests: [
      { id: "pr_1", reference: "REQ-7Q2KD1", userId: "u_adaeze", accountId: "a_adaeze_cur", amount: toDemoUsdCents(150000), currency: CURRENCY.code, description: "Reimbursement â€” conference travel", status: "pending", createdAt: at(1, 15) },
      { id: "pr_2", reference: "REQ-7Q2KF4", userId: "u_tunde", accountId: "a_tunde_cur", amount: toDemoUsdCents(80000), currency: CURRENCY.code, description: "Stipend advance", status: "pending", createdAt: at(2, 10) },
      { id: "pr_3", reference: "REQ-7Q2JZ8", userId: "u_adaeze", accountId: "a_adaeze_cur", amount: toDemoUsdCents(500000), currency: CURRENCY.code, description: "Equipment grant", status: "rejected", createdAt: at(14, 9), reviewedAt: at(13, 11), reviewedBy: "Kemi Adeyemi", decisionReason: "Exceeds simulated grant limit" },
      { id: "pr_4", reference: "REQ-7Q2JX2", userId: "u_chioma", accountId: "a_chioma_cur", amount: toDemoUsdCents(20000), currency: CURRENCY.code, description: "Course materials", status: "cancelled", createdAt: at(8, 9) },
    ],
    notifications: [
      { id: "n_1", userId: "u_adaeze", title: "Transfer received", body: "Tunde Bakare sent you â‚¦120,000.00 â€” Rent share â€” October.", kind: "transfer", read: false, createdAt: at(9, 10) },
      { id: "n_2", userId: "u_adaeze", title: "Transfer failed", body: "Your â‚¦900,000.00 transfer to Chioma Nwosu could not be completed. No funds were deducted.", kind: "transfer", read: false, createdAt: at(5, 15) },
      { id: "n_3", userId: "u_adaeze", title: "Payment request submitted", body: "REQ-7Q2KD1 for â‚¦150,000.00 is awaiting review.", kind: "request", read: true, createdAt: at(1, 15) },
      { id: "n_4", userId: "u_adaeze", title: "Savings contribution", body: "â‚¦250,000.00 added to Home deposit.", kind: "savings", read: true, createdAt: at(27, 11) },
      { id: "n_5", userId: "u_tunde", title: "Card frozen", body: "Your simulated virtual card ending 7734 is frozen.", kind: "card", read: false, createdAt: at(3, 12) },
      { id: "n_6", userId: "u_ibrahim", title: "Account suspended", body: "Your demo account has been suspended by an administrator.", kind: "account", read: false, createdAt: at(2, 9) },
    ],
    auditLogs: [
      { id: "al_1", event: "balance_adjustment", actorId: "u_admin", actorName: "Kemi Adeyemi", targetUserId: "u_chioma", targetAccountId: "a_chioma_cur", reason: "Duplicate SMS fee refunded", reference: "ADJ-SEED01", amount: toDemoUsdCents(2500), details: "Credit", createdAt: at(10, 11) },
      { id: "al_2", event: "request_rejected", actorId: "u_admin", actorName: "Kemi Adeyemi", targetUserId: "u_adaeze", reason: "Exceeds simulated grant limit", reference: "REQ-7Q2JZ8", amount: toDemoUsdCents(500000), createdAt: at(13, 11) },
      { id: "al_3", event: "user_suspended", actorId: "u_admin", actorName: "Kemi Adeyemi", targetUserId: "u_ibrahim", reason: "Unusual activity review (simulated)", createdAt: at(2, 9) },
    ],
    settings: { annualInterestRate: rate, minContribution: toDemoUsdCents(1000), allowSavingsWithdrawals: true, maxTransferAmount: toDemoUsdCents(5000000) },
    seq: 1000,
  };
}

