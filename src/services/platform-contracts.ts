/**
 * Typed integration boundary for the future connected EIMB service layer.
 * Implementations must use authenticated server-side access and authoritative
 * records; the browser must never become a financial system of record.
 */
export type ServiceFailureCode = "not_configured" | "invalid_input" | "not_authorized" | "conflict";

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: ServiceFailureCode; message: string };

export interface CustomerProfile {
  id: string;
  legalFirstName: string;
  middleName?: string;
  legalLastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  residentialAddress: string;
  city: string;
  state: string;
  postalCode: string;
  countryCode: string;
  createdAt: string;
  updatedAt: string;
}

export type ApplicationStatus =
  | "application_submitted"
  | "pending_verification"
  | "verification_required"
  | "approved"
  | "restricted"
  | "suspended"
  | "closed";

export interface CustomerApplication {
  id: string;
  customerId: string;
  status: ApplicationStatus;
  submittedAt: string;
  updatedAt: string;
}

export interface AccountRecord {
  id: string;
  type: "checking" | "savings";
  currency: "USD";
  currentBalanceMinorUnits: number;
  availableBalanceMinorUnits: number;
  pendingBalanceMinorUnits: number;
  status: "pending" | "active" | "restricted" | "closed";
  maskedAccountNumber?: string;
  createdAt: string;
}

export type FinancialRecordStatus = "pending" | "posted" | "failed" | "returned" | "reversed";

export interface LedgerActivity {
  id: string;
  reference: string;
  accountId: string;
  kind: "deposit" | "withdrawal" | "internal_transfer" | "external_transfer" | "card" | "fee" | "interest" | "adjustment";
  amountMinorUnits: number;
  currency: "USD";
  status: FinancialRecordStatus;
  description: string;
  createdAt: string;
}

export interface TransferSubmission {
  sourceAccountId: string;
  recipientIdentifier: string;
  amountMinorUnits: number;
  memo?: string;
  idempotencyKey: string;
}

export interface TransferOutcome {
  transferId: string;
  reference: string;
  status: FinancialRecordStatus;
  postedAt?: string;
}

export interface AuthRepository {
  signIn(email: string, password: string): Promise<ServiceResult<{ userId: string }>>;
  register(input: { email: string; password: string; profile: Omit<CustomerProfile, "id" | "createdAt" | "updatedAt"> }): Promise<ServiceResult<{ userId: string; verificationRequired: boolean }>>;
  requestPasswordReset(email: string): Promise<ServiceResult<void>>;
  signOut(): Promise<ServiceResult<void>>;
}

export interface ProfileRepository {
  getOwnProfile(): Promise<ServiceResult<CustomerProfile>>;
  updateOwnProfile(input: Partial<Omit<CustomerProfile, "id" | "createdAt" | "updatedAt">>): Promise<ServiceResult<CustomerProfile>>;
}

export interface AccountRepository {
  listOwnAccounts(): Promise<ServiceResult<AccountRecord[]>>;
  getOwnAccountActivity(accountId: string): Promise<ServiceResult<LedgerActivity[]>>;
  requestStatement(accountId: string, from: string, to: string): Promise<ServiceResult<{ statementId: string; status: string }>>;
}

export interface PaymentRepository {
  submitDeposit(input: { accountId: string; amountMinorUnits: number; method: "ach" | "wire"; idempotencyKey: string }): Promise<ServiceResult<{ requestId: string; status: "pending" }>>;
  submitWithdrawal(input: { accountId: string; amountMinorUnits: number; method: "ach" | "wire"; idempotencyKey: string }): Promise<ServiceResult<{ requestId: string; status: "pending" }>>;
  submitInternalTransfer(input: TransferSubmission): Promise<ServiceResult<TransferOutcome>>;
}

export interface SavingsRepository {
  listProducts(): Promise<ServiceResult<Array<{ id: string; name: string; apy: number | null; termsStatus: "pending_review" | "approved" }>>>;
  listOwnGoals(): Promise<ServiceResult<Array<{ id: string; name: string; targetMinorUnits: number; balanceMinorUnits: number }>>>;
}

export interface CardRepository {
  listOwnCards(): Promise<ServiceResult<Array<{ id: string; lastFour: string | null; status: "active" | "frozen" | "closed" }>>>;
  requestFreeze(cardId: string, frozen: boolean): Promise<ServiceResult<{ status: "pending" | "active" | "frozen" }>>;
  requestReplacement(cardId: string): Promise<ServiceResult<{ requestId: string; status: "pending" }>>;
}

export interface SupportRepository {
  createTicket(input: { category: string; subject: string; description: string }): Promise<ServiceResult<{ ticketId: string; status: "open" }>>;
  listOwnTickets(): Promise<ServiceResult<Array<{ id: string; subject: string; status: "open" | "in_review" | "resolved" }>>>;
}

export interface AdministrationRepository {
  listApplications(): Promise<ServiceResult<CustomerApplication[]>>;
  reviewApplication(input: { applicationId: string; decision: "approve" | "restrict" | "request_information"; reason: string }): Promise<ServiceResult<CustomerApplication>>;
  createLedgerAdjustment(input: { accountId: string; amountMinorUnits: number; reason: string; idempotencyKey: string }): Promise<ServiceResult<{ reference: string; status: "posted" }>>;
}

export interface EimbRepositories {
  auth: AuthRepository;
  profiles: ProfileRepository;
  accounts: AccountRepository;
  payments: PaymentRepository;
  savings: SavingsRepository;
  cards: CardRepository;
  support: SupportRepository;
  administration: AdministrationRepository;
}