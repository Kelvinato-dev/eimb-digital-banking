import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDownLeft, ArrowLeftRight, ArrowRight, ArrowUpRight, BadgeCheck, CreditCard, Landmark, Menu, ShieldCheck, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BRAND } from "@/config/app";

const NAV_ITEMS = [
  { section: "accounts", label: "Accounts" },
  { section: "savings", label: "Savings" },
  { section: "cards", label: "Cards" },
  { section: "security", label: "Security" },
  { section: "about", label: "About EIMB" },
] as const;

function SectionLink({ section, children, className }: { section: string; children: ReactNode; className?: string }) {
  return (
    <Link to="/$section" params={{ section }} className={className}>
      {children}
    </Link>
  );
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" aria-label="EIMB home" className="inline-flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-md bg-primary text-brass"><Landmark className="size-5" /></span>
      <span className="font-display text-xl font-bold text-foreground">EIMB{compact ? null : <span className="ml-2 hidden text-xs font-medium text-muted-foreground sm:inline">BANKING, IN FOCUS</span>}</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandMark />
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => <SectionLink key={item.section} section={item.section} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">{item.label}</SectionLink>)}
          <SectionLink section="support" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">Support</SectionLink>
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild className="hidden sm:inline-flex"><Link to="/login">Sign in</Link></Button>
          <Button asChild className="hidden sm:inline-flex"><Link to="/register">Open an account</Link></Button>
          <Sheet>
            <SheetTrigger asChild><Button variant="outline" size="icon" className="lg:hidden" aria-label="Open navigation"><Menu /></Button></SheetTrigger>
            <SheetContent side="right" className="w-[min(88vw,22rem)]">
              <SheetTitle className="pr-10"><BrandMark compact /></SheetTitle>
              <nav className="mt-8 flex flex-col gap-1" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => <SectionLink key={item.section} section={item.section} className="rounded-md px-3 py-3 text-base font-medium hover:bg-muted">{item.label}</SectionLink>)}
                <SectionLink section="support" className="rounded-md px-3 py-3 text-base font-medium hover:bg-muted">Support</SectionLink>
                <Link to="/login" className="rounded-md px-3 py-3 text-base font-medium hover:bg-muted">Sign in</Link>
                <Button asChild className="mt-3"><Link to="/register">Open an account</Link></Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr] lg:px-8">
        <div className="space-y-3">
          <BrandMark compact />
          <p className="max-w-md text-sm leading-6 text-muted-foreground">{BRAND.disclaimer}</p>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Explore</p>
          <div className="grid gap-2 text-sm text-muted-foreground">
            <SectionLink section="accounts">Accounts</SectionLink><SectionLink section="transfers">Payments</SectionLink><SectionLink section="savings">Savings</SectionLink><SectionLink section="cards">Cards</SectionLink>
          </div>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold">Information</p>
          <div className="grid gap-2 text-sm text-muted-foreground">
            <SectionLink section="security">Security</SectionLink><SectionLink section="support">Support</SectionLink><SectionLink section="privacy">Privacy notice</SectionLink><SectionLink section="terms">Terms of service</SectionLink>
          </div>
        </div>
      </div>
      <div className="border-t px-4 py-4 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} {BRAND.name}. Information subject to availability and required approvals.</div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-background"><SiteHeader />{children}<SiteFooter /></div>;
}

const PAGE_CONTENT: Record<string, { title: string; description: string; status: string; next: string; sections: Array<{ title: string; body: string }> }> = {
  accounts: {
    title: "Accounts, designed around clarity",
    description: "A future EIMB account view is being prepared for clear balances, account details, activity, and statements.",
    status: "Account services are not connected. No account has been opened and no funds are held here.",
    next: "Account availability, account numbers, routing details, and any deposit insurance depend on an approved financial institution partner and applicable legal review.",
    sections: [
      { title: "One view of your accounts", body: "The connected experience is designed to show current, available, and pending amounts separately, with the account status and currency beside each figure." },
      { title: "Statements and account details", body: "Statements and account identifiers will only appear after they are supplied by an authorized banking partner. This site does not generate operational account numbers." },
      { title: "A balance with a source", body: "Balances are intended to come from posted ledger records and provider-confirmed holds—not a value entered or stored in your browser." },
    ],
  },
  savings: {
    title: "Savings with terms you can understand",
    description: "Savings accounts and goals are part of the planned EIMB experience; product terms are not yet available.",
    status: "Savings products, rates, and account opening are not configured.",
    next: "No interest rate or APY is offered here. Any future rate, compounding method, balance requirement, or withdrawal condition must be approved and disclosed before use.",
    sections: [
      { title: "Goals and progress", body: "The product is planned to help customers organize savings goals alongside eligible accounts, without presenting a goal as a separate bank balance." },
      { title: "Rates shown accurately", body: "Future disclosures will distinguish an interest rate from APY and identify the applicable calculation and compounding frequency." },
      { title: "No unverified interest", body: "Interest will require approved product rules and a server-recorded ledger entry. No savings growth is calculated in this disconnected experience." },
    ],
  },
  cards: {
    title: "Card controls, built for account holders",
    description: "EIMB is preparing a card-management experience that depends on a supported issuing partner.",
    status: "Card issuing is not connected. No payment-card credentials are created or displayed by this site.",
    next: "Card availability, delivery, transaction controls, replacement, and spending limits require an approved issuer integration.",
    sections: [
      { title: "Control from one place", body: "The future card area is planned for masked card details, issuer-provided status, and supported freeze or replacement requests." },
      { title: "Private by design", body: "Full card numbers and security codes must remain with the issuer. This application will not generate payment credentials in the browser." },
      { title: "Activity and alerts", body: "Card activity and notifications will appear only when confirmed records arrive from the connected issuing provider." },
    ],
  },
  security: {
    title: "Security is a service boundary, not a badge",
    description: "Account protection is planned around verified identity, server-side authorization, and provider-backed controls.",
    status: "Authentication, identity verification, multi-factor authentication, and session management are not connected.",
    next: "Security and compliance controls require technical implementation, provider configuration, operational procedures, and legal review; this page does not certify them as complete.",
    sections: [
      { title: "Customer identity", body: "Email and phone verification, identity review, sanctions screening, and account status decisions require approved service providers and controlled workflows." },
      { title: "Access and sessions", body: "Future sign-in will use a trusted authentication service, with account data protected by user-scoped access policies and server-verified sessions." },
      { title: "Monitoring and response", body: "Fraud signals, login history, account restrictions, and incident response depend on integrations and operating procedures that are not configured yet." },
    ],
  },
  transfers: {
    title: "Payments with verified outcomes",
    description: "Internal transfers, ACH, and domestic wire experiences are planned but are not available in this environment.",
    status: "No transfer or payment rail is connected. Money cannot be sent from this site.",
    next: "Each future payment request must be validated on the server, protected against duplicate submissions, and shown as pending until an authoritative result is received.",
    sections: [
      { title: "Internal transfers", body: "A future flow will identify the recipient, confirm the source account and amount, then return a transaction reference only after the backend reports an authoritative status." },
      { title: "ACH and wire", body: "External payment rails, recipient verification, fees, limits, returns, and scheduling require a licensed provider and operational approval." },
      { title: "No false success", body: "Submitting a request must never be shown as a completed transfer. Posted debit and credit entries must be created atomically by trusted backend processing." },
    ],
  },
  funding: {
    title: "Funding only after confirmation",
    description: "ACH, wire, and linked-bank funding are planned integration points, not currently available services.",
    status: "Deposits are not enabled. Submitting a form will not create or credit funds.",
    next: "A deposit may become available only after a trusted provider confirmation is verified and recorded by the backend.",
    sections: [
      { title: "Track each request", body: "Future funding history is planned to show the request reference, method, amount, submission time, settlement state, provider reference, and return or failure details." },
      { title: "Settlement matters", body: "A submitted deposit remains pending until the financial institution or provider confirms settlement through a trusted integration." },
      { title: "Reversals stay visible", body: "Returns and reversals must be recorded as linked ledger activity, preserving the original transaction and its audit trail." },
    ],
  },
  withdrawals: {
    title: "Withdrawals with clear status",
    description: "Withdrawal requests depend on account eligibility, available funds, limits, and an external payment provider.",
    status: "Withdrawals are not enabled. No payout can be initiated from this site.",
    next: "Future requests will require server-side eligibility checks and must remain pending until the provider confirms the outcome.",
    sections: [
      { title: "Eligibility first", body: "Account status, holds, available balance, transaction limits, and verification state must be checked before a request is accepted." },
      { title: "A traceable result", body: "The system will need to retain request references, provider identifiers, processing times, return reasons, and final settlement status." },
      { title: "No browser-side balance changes", body: "A withdrawal request cannot reduce or otherwise alter the account balance until trusted processing records the corresponding ledger entries." },
    ],
  },
  activity: {
    title: "Financial activity with a complete trail",
    description: "The planned activity center will organize confirmed account and payment records without inventing transaction history.",
    status: "No customer account is connected, so there is no personal transaction history to display.",
    next: "Search, filters, receipts, and statements will be backed by the authoritative account ledger once connected.",
    sections: [
      { title: "Find a transaction", body: "The connected view is planned to support date, type, status, and keyword filters with a stable transaction reference." },
      { title: "See the full status", body: "Pending, posted, failed, returned, and reversed activity must remain distinguishable and linked to its provider result." },
      { title: "Statements that reconcile", body: "Downloadable statements must be generated from the same authoritative ledger records shown in account activity." },
    ],
  },
  statements: {
    title: "Statements from the account ledger",
    description: "Statement requests will be available only after customer accounts and authoritative activity records are connected.",
    status: "Statements are not available because no account data source is connected.",
    next: "Statement downloads must reconcile with the customer's ledger and meet the institution's retention and disclosure requirements.",
    sections: [
      { title: "Choose a period", body: "A future statement request will use an account and date range, then return an explicit processing status." },
      { title: "Reconciled records", body: "Only confirmed account activity from the authoritative ledger may be included in a customer statement." },
      { title: "Retention and delivery", body: "Document storage, delivery, retention, privacy, and dispute access require partner and legal review." },
    ],
  },
  support: {
    title: "Support that can follow through",
    description: "Customer support channels and ticket tracking are planned; no support desk or ticket system is connected yet.",
    status: "Support tickets cannot be submitted or tracked from this site today.",
    next: "A staffed support channel, contact details, service hours, escalation process, and privacy handling must be established before tickets are enabled.",
    sections: [
      { title: "Help with an account", body: "Future support requests will be associated with an authenticated customer and a trackable case reference." },
      { title: "Disputes and errors", body: "Financial error resolution requires legally reviewed procedures, secure evidence handling, deadlines, and operational ownership." },
      { title: "Contact", body: "No support email or telephone number has been supplied, so none is listed as an active EIMB channel." },
    ],
  },
  help: {
    title: "Frequently asked questions",
    description: "Straight answers about the current EIMB build and what remains before customer banking can be offered.",
    status: "EIMB is being prepared; accounts, login, and money movement are not available yet.",
    next: "The current public pages describe planned product behavior, not an offer of banking services.",
    sections: [
      { title: "Can I open an account now?", body: "No. Account opening is unavailable until authentication, identity verification, a banking partner, required disclosures, and backend services are configured." },
      { title: "Can I send or receive money?", body: "No. No deposit, withdrawal, ACH, wire, card, or internal transfer integration is connected." },
      { title: "Is EIMB a bank or FDIC-insured?", body: "EIMB does not currently represent itself as a bank, and no banking partner, license, or insurance status has been established." },
      { title: "Where are my profile details stored?", body: "This disconnected site does not submit or save registration details. After you connect your own backend, profile data is intended to be stored there under authenticated access controls." },
      { title: "Why is there an account-opening page?", body: "It presents the planned onboarding form and validates entries locally, but it does not transmit or retain an application until the backend is configured." },
    ],
  },
  about: {
    title: "A considered approach to digital banking",
    description: "EIMB is developing a US-focused digital banking experience with a clear path to financial institution and payment-provider integrations.",
    status: "EIMB is not currently an operating bank. A financial institution partner, banking license, and insurance status have not been established.",
    next: "Availability and any future banking services depend on appropriate partners, operational readiness, and required legal approvals.",
    sections: [
      { title: "Built for clarity", body: "The product direction centers on transparent account information, traceable activity, and clear payment status." },
      { title: "Partner-led services", body: "Deposit accounts, payment rails, and card issuance require appropriately licensed financial institutions and providers." },
      { title: "No promises ahead of readiness", body: "Product features, rates, availability, protections, and terms will be published only after they are established and reviewed." },
    ],
  },
  security: {
    title: "Security is a service boundary, not a badge",
    description: "Account protection is planned around verified identity, server-side authorization, and provider-backed controls.",
    status: "Authentication, identity verification, multi-factor authentication, and session management are not connected.",
    next: "Security and compliance controls require technical implementation, provider configuration, operational procedures, and legal review; this page does not certify them as complete.",
    sections: [],
  },
  admin: {
    title: "Operations access is not available",
    description: "Customer review, payment operations, and ledger administration must be protected by server-verified roles and permissions.",
    status: "No administrator session or operations service is configured. This page exposes no customer records or financial controls.",
    next: "Administrator roles, maker-checker approval, audit history, and privileged actions must be implemented and verified on the server before access is enabled.",
    sections: [
      { title: "Review applications", body: "Future reviewers will see only the applications their assigned permissions allow and will record every decision with a reason." },
      { title: "Controlled financial adjustments", body: "There will be no direct balance editing. Any approved adjustment must create balanced ledger entries and an immutable audit record." },
      { title: "Separate responsibilities", body: "Role grants and sensitive-operation approvals belong to protected backend controls, never a browser role selector." },
    ],
  },
  dashboard: {
    title: "Your banking overview",
    description: "An account overview will be available after you can securely sign in and an account provider supplies verified data.",
    status: "Sign-in and account data are not connected. No balance or account activity is shown here.",
    next: "When available, the dashboard will show provider-backed balances and recent activity; new accounts begin at $0.00 until verified funding posts.",
    sections: [
      { title: "Account overview", body: "Current, available, and pending balances will be shown separately with account type, status, and appropriately masked details." },
      { title: "Activity and trends", body: "Recent transactions, spending, pending items, and savings progress will be calculated from connected records rather than sample figures." },
      { title: "Quick actions", body: "Transfers, funding, cards, savings, and statements will appear only when the account and relevant provider support them." },
    ],
  },
  privacy: {
    title: "Privacy notice",
    description: "The customer privacy notice requires legal review and must reflect the services and providers EIMB actually uses.",
    status: "A legally approved privacy notice has not been supplied. This page is not a privacy policy.",
    next: "Before collecting real customer information, publish reviewed disclosures covering data use, sharing, retention, customer choices, and support contacts.",
    sections: [
      { title: "No application is submitted", body: "The current registration page does not send or save the information entered in this browser." },
      { title: "Future data handling", body: "The final notice must identify actual service providers and describe applicable privacy rights and record-retention practices." },
    ],
  },
  terms: {
    title: "Terms of service",
    description: "Customer terms and any financial-product disclosures must be supplied and approved before account opening.",
    status: "No legally reviewed customer terms or account agreements have been provided. This page is not an agreement.",
    next: "Do not accept applications or enable account services until the appropriate terms, consent records, and disclosures are approved.",
    sections: [
      { title: "Service availability", body: "Future terms must identify the actual institution and providers involved, the products they support, and service limitations." },
      { title: "Electronic communications", body: "Electronic-delivery consent, required records, withdrawal options, and any product disclosures require appropriate legal review." },
    ],
  },
  contact: {
    title: "Contact EIMB",
    description: "A verified customer contact channel has not yet been established for EIMB.",
    status: "No customer support email, telephone line, or staffed service hours have been supplied.",
    next: "Add confirmed contact details and an escalation process before inviting customers to rely on support for financial matters.",
    sections: [
      { title: "Support ownership", body: "Customer support needs an accountable operator, secure case handling, and access controls before it can accept account-related requests." },
      { title: "Urgent account concerns", body: "No urgent account lock or payment dispute channel is available in this disconnected build." },
    ],
  },
};

export function getSectionPage(section: string) {
  return PAGE_CONTENT[section];
}

export function getSectionMetadata(section: string) {
  const page = getSectionPage(section);
  const title = page ? `${page.title} | EIMB` : "Page not found | EIMB";
  const description = page?.description ?? "This EIMB page could not be found.";
  return { title, description };
}

export function ReadinessPage({ section }: { section: string }) {
  const page = getSectionPage(section);
  if (!page) {
    return <SiteLayout><main className="mx-auto max-w-3xl px-4 py-16 sm:px-6"><h1 className="text-3xl font-semibold">Page not found</h1><p className="mt-3 text-muted-foreground">The page you requested is not part of EIMB.</p><Button asChild className="mt-6"><Link to="/">Return home</Link></Button></main></SiteLayout>;
  }
  return (
    <SiteLayout>
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold text-brass">EIMB · US banking experience</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">{page.title}</h1>
          <p className="mt-4 text-lg leading-7 text-muted-foreground">{page.description}</p>
        </div>
        <section className="mt-8 border-l-4 border-brass bg-accent px-5 py-5 sm:px-7" aria-label="Current availability">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-accent-foreground" />
            <div><h2 className="font-semibold">Current availability</h2><p className="mt-1 text-sm leading-6 text-accent-foreground">{page.status}</p></div>
          </div>
        </section>
        {page.sections.length > 0 && <section className="mt-12 grid gap-x-12 gap-y-8 md:grid-cols-2" aria-label="Service details">
          {page.sections.map((item) => <article key={item.title} className="border-t pt-5"><h2 className="text-lg font-semibold">{item.title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p></article>)}
        </section>}
        <section className="mt-12 border-y py-6">
          <p className="max-w-4xl text-sm leading-6 text-muted-foreground">{page.next}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild><Link to="/register">View account application <ArrowRight /></Link></Button>
            <Button variant="outline" asChild><SectionLink section="support">Support information</SectionLink></Button>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}

function ProductPreview() {
  return (
    <div className="surface overflow-hidden p-4 shadow-soft sm:p-6" aria-label="Illustrative EIMB dashboard layout, with no account data">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
        <div><p className="text-xs font-semibold uppercase text-muted-foreground">Account overview</p><p className="mt-2 text-sm font-medium">Available balance</p><p className="mt-1 font-display text-3xl font-semibold tabular">$—</p></div>
        <span className="inline-flex items-center gap-1.5 rounded-sm border px-2 py-1 text-xs text-muted-foreground"><BadgeCheck className="size-3.5" /> No account data connected</span>
      </div>
      <div className="grid grid-cols-2 gap-3 py-4">
        <div className="border-r pr-3"><p className="text-xs text-muted-foreground">Checking</p><p className="mt-1 font-semibold">$—</p><p className="mt-1 text-xs text-muted-foreground">Current balance</p></div>
        <div><p className="text-xs text-muted-foreground">Savings</p><p className="mt-1 font-semibold">$—</p><p className="mt-1 text-xs text-muted-foreground">Current balance</p></div>
      </div>
      <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
        <div className="min-w-0"><div className="flex items-center gap-2"><ArrowDownLeft className="size-4 text-success" /><span className="text-sm font-medium">Incoming activity</span></div><p className="mt-2 text-xs leading-5 text-muted-foreground">Verified deposits will appear after provider confirmation.</p></div>
        <div className="min-w-0"><div className="flex items-center gap-2"><ArrowUpRight className="size-4 text-destructive" /><span className="text-sm font-medium">Outgoing activity</span></div><p className="mt-2 text-xs leading-5 text-muted-foreground">Transfers and card activity will appear when connected.</p></div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-4 text-center text-xs text-muted-foreground">
        <div className="flex flex-col items-center gap-1.5"><Wallet className="size-4" />Account status</div>
        <div className="flex flex-col items-center gap-1.5"><ArrowLeftRight className="size-4" />Payments</div>
        <div className="flex flex-col items-center gap-1.5"><CreditCard className="size-4" />Cards</div>
      </div>
    </div>
  );
}

const HOME_FEATURES = [
  { section: "accounts", title: "Account clarity", description: "See available, current, and pending balances as distinct figures from an authoritative source." },
  { section: "transfers", title: "Payments with status", description: "Follow payment requests from submission to confirmed outcome without false success messages." },
  { section: "savings", title: "Savings with terms", description: "Review product conditions and any approved rate before choosing an eligible savings option." },
  { section: "cards", title: "Card controls", description: "Manage supported card status and activity through an approved issuing provider." },
] as const;

export function HomePage() {
  return (
    <SiteLayout>
      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 border-l-2 border-brass pl-3 text-sm font-semibold text-muted-foreground"><span className="size-2 rounded-full bg-warning" /> Banking services are being prepared</p>
            <h1 className="mt-5 max-w-xl text-4xl font-semibold leading-tight sm:text-5xl">A clearer way to manage everyday banking.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">EIMB is developing a US-focused digital banking experience for account visibility, payments, savings, and card controls—with each service connected to verified financial records.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Button size="lg" asChild><Link to="/register">Open an account <ArrowRight /></Link></Button><Button size="lg" variant="outline" asChild><Link to="/login">Sign in</Link></Button></div>
            <p className="mt-4 max-w-xl text-xs leading-5 text-muted-foreground">Account opening and money movement are not available yet. No funds, accounts, or customer activity are represented in this preview.</p>
          </div>
          <ProductPreview />
        </section>
        <section className="border-y bg-muted/40">
          <div className="mx-auto grid max-w-7xl gap-7 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
            {[{ title: "Built around verified records", body: "Account values are intended to follow provider-confirmed ledger activity." }, { title: "Clear payment status", body: "Requests, pending items, returns, and completed activity stay distinct." }, { title: "Designed for security", body: "Identity, account access, and privileged actions require trusted services." }].map((item) => <article key={item.title} className="border-l-2 border-brass pl-4"><h2 className="font-semibold">{item.title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p></article>)}
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold text-brass">The product direction</p><h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Everyday banking, with the important details in view.</h2></div><SectionLink section="accounts" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">Explore the experience <ArrowRight className="size-4" /></SectionLink></div>
          <div className="mt-8 grid gap-x-8 md:grid-cols-2">
            {HOME_FEATURES.map((feature) => <SectionLink key={feature.title} section={feature.section} className="group border-t py-5 transition-colors hover:border-brass">
              <div className="flex items-start justify-between gap-4"><div><h3 className="text-lg font-semibold">{feature.title}</h3><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{feature.description}</p></div><ArrowRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" /></div>
            </SectionLink>)}
          </div>
        </section>
        <section className="border-y bg-primary text-primary-foreground">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto] md:items-center lg:px-8">
            <div><h2 className="text-2xl font-semibold">Designed with account protection in mind.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-primary-foreground/75">Identity checks, access controls, payment rails, and required disclosures must be established before real customer services can begin.</p></div>
            <Button variant="brass" asChild><SectionLink section="security">Security approach <ArrowRight /></SectionLink></Button>
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:px-8 lg:py-16">
          <div><p className="text-sm font-semibold text-brass">Common questions</p><h2 className="mt-2 text-2xl font-semibold">What is available today?</h2></div>
          <div className="divide-y border-y">
            {[{ q: "Can I open an account today?", a: "No. Account opening is unavailable until authentication, verification, banking partners, and required disclosures are configured." }, { q: "Can I send or receive money?", a: "No. No account, payment, deposit, or card provider is connected." }, { q: "Is EIMB a bank?", a: "EIMB does not currently represent itself as a bank; no partner, banking license, or insurance status has been established." }].map((item) => <details key={item.q} className="group py-4"><summary className="cursor-pointer list-none pr-6 font-medium marker:hidden">{item.q}<span className="float-right text-muted-foreground group-open:rotate-45">+</span></summary><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.a}</p></details>)}
            <SectionLink section="help" className="inline-flex items-center gap-2 py-4 text-sm font-semibold text-primary">More questions <ArrowRight className="size-4" /></SectionLink>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}