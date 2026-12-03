export const INITIAL_ACCOUNT_BALANCE_MINOR_UNITS = 0;

export const PLATFORM_READINESS = {
  backendConnected: false,
  authentication: false,
  identityVerification: false,
  deposits: false,
  withdrawals: false,
  internalTransfers: false,
  externalTransfers: false,
  savings: false,
  cardIssuing: false,
  statements: false,
  supportTickets: false,
  administration: false,
} as const;

export type PlatformCapability = Exclude<keyof typeof PLATFORM_READINESS, "backendConnected">;

export function isCapabilityAvailable(capability: PlatformCapability) {
  return PLATFORM_READINESS.backendConnected && PLATFORM_READINESS[capability];
}