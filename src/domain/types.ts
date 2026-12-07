
/**
 * Domain models. These mirror the intended PostgreSQL tables for the backend phase.
 * All monetary amounts are integer kobo (minor units).
 */
export type Role = "customer" | "admin";

export type UserStatus =
  | "pending"
  | "active"
  | "rejected"
  | "suspended";

export interface User {
  id: string;
  role: Role;
  fullName: string;
  email: string;
  phone?: string | undefined;
  status: UserStatus;
  createdAt: string;
  /** Demo-only salted SHA-256 digest. Replaced by Supabase Auth; never a real credential store. */
  passwordDigest: string;
}

export type AccountType = "current" | "savings";

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  /** Simulated identifier — not a bank-issued account number. */
  number: string;
  currency: string;
  balance: number;
  status: "active" | "frozen";
  openedAt: string;
}

export type TxnType =
  | "transfer"
  | "deposit"
  | "withdrawal"
  | "savings_contribution"
  | "savings_withdrawal"
  | "interest"
  | "card_payment"
  | "admin_adjustment"
  | "request_credit";

export type TxnStatus =
  | "pending"
  | "completed"
  | "failed"
  | "rejected"
  | "reversed";

/** One ledger entry against one account. Multi-leg operations share a `reference`. */
export interface Transaction {
  id: string;
  reference: string;
  accountId: string;
  userId: string;
  direction: "credit" | "debit";
  type: TxnType;
  amount: number;
  status: TxnStatus;
  description: string;
  counterparty?: string | undefined;
  counterpartyAccount?: string | undefined;
  createdAt: string;
  balanceAfter?: number | undefined;
  meta?: Record<string, string> | undefined;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  accountId: string;
  name: string;
  target: number;
  balance: number;
  createdAt: string;
  targetDate?: string | undefined;
  /** Last fully accrued monthly period, "YYYY-MM". */
  lastAccruedPeriod: string;
  accruedInterest: number;
}

export interface InterestAccrual {
  /** Idempotency key: `${goalId}:${period}` */
  key: string;
  goalId: string;
  period: string;
  principal: number;
  rate: number;
  amount: number;
  reference: string;
  createdAt: string;
}

export type CardStatus = "active" | "frozen" | "blocked";

export interface VirtualCard {
  id: string;
  userId: string;
  accountId: string;
  holderName: string;
  last4: string;
  expiry: string;
  status: CardStatus;
  network: "EIMB Demo";
}

export type RequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled";

export interface PaymentRequest {
  id: string;
  reference: string;
  userId: string;
  accountId: string;
  amount: number;
  currency: string;
  description: string;
  status: RequestStatus;
  createdAt: string;
  reviewedAt?: string | undefined;
  reviewedBy?: string | undefined;
  decisionReason?: string | undefined;
  /** Reference of the simulated credit posted on approval, if any. */
  creditReference?: string | undefined;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  kind:
    | "transfer"
    | "savings"
    | "request"
    | "account"
    | "card"
    | "system";
  read: boolean;
  createdAt: string;
}

export type AuditEvent =
  | "balance_adjustment"
  | "user_suspended"
  | "user_reactivated"
  | "request_approved"
  | "request_rejected"
  | "settings_updated"
  | "interest_accrual"
  | "demo_reset";

export interface AuditLog {
  id: string;
  event: AuditEvent;
  actorId: string;
  actorName: string;
  targetUserId?: string | undefined;
  targetAccountId?: string | undefined;
  reason?: string | undefined;
  reference?: string | undefined;
  amount?: number | undefined;
  details?: string | undefined;
  createdAt: string;
}

export interface BankSettings {
  /** Simulated annual interest rate, percent. Not a real offer. */
  annualInterestRate: number;
  minContribution: number;
  allowSavingsWithdrawals: boolean;
  maxTransferAmount: number;
}

export interface DbState {
  users: User[];
  accounts: Account[];
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  accruals: InterestAccrual[];
  cards: VirtualCard[];
  paymentRequests: PaymentRequest[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  settings: BankSettings;
  seq: number;
}

export type Result<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };
