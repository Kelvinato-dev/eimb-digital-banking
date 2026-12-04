
import { ArrowRight, ArrowLeftRight, PiggyBank, CreditCard, ListChecks, ArrowUpRight, ArrowDownLeft, TrendingUp, 
Activity, } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/eimb/primitives";
import { BRAND } from "@/config/app";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EIMB — Modern Digital Banking" },
      {
        name: "description",
        content:
          "Explore digital banking, transfers, savings, virtual cards and account management with EIMB.",
      },
      { property: "og:title", content: "EIMB — Modern Digital Banking" },
      {
        property: "og:description",
        content: "Explore the EIMB digital banking experience.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  {
    icon: ArrowLeftRight,
    title: "Fast transfers",
    body: "Move money between accounts with a clear review and confirmation experience.",
  },
  {
    icon: PiggyBank,
    title: "Smart savings",
    body: "Create savings goals, track contributions and monitor your progress.",
  },
  {
    icon: CreditCard,
    title: "Virtual cards",
    body: "Manage virtual cards with controls for freezing and unfreezing.",
  },
  {
    icon: ListChecks,
    title: "Transaction tracking",
    body: "View transaction histories, references, amounts and statuses.",
  },
];


const ACTIVITIES = [
  { name: "Joy Daniel", action: "deposited", amount: 100000, type: "deposit" },
  { name: "Michael Carter", action: "saved", amount: 800, type: "savings" },
  { name: "Sarah Williams", action: "transferred", amount: 2450, type: "transfer" },
  { name: "David Anderson", action: "deposited", amount: 12500, type: "deposit" },
  { name: "Grace Thompson", action: "saved", amount: 3200, type: "savings" },
  { name: "Daniel Roberts", action: "transferred", amount: 950, type: "transfer" },
  { name: "Amara Johnson", action: "deposited", amount: 7500, type: "deposit" },
  { name: "Samuel Brooks", action: "saved", amount: 1800, type: "savings" },
  { name: "Olivia Martin", action: "transferred", amount: 4200, type: "transfer" },
  { name: "Nathan Wilson", action: "deposited", amount: 15000, type: "deposit" },
];

const usd = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);

function ActivityTicker() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % ACTIVITIES.length);
    }, 3200);

    return () => window.clearInterval(timer);
  }, []);

  const activity = ACTIVITIES[activeIndex]!;

  const ActivityIcon =
    activity.type === "savings"
      ? PiggyBank
      : activity.type === "transfer"
        ? ArrowLeftRight
        : ArrowDownLeft;

  return (
    <section
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6"
      aria-label="Recent activity preview"
      aria-live="polite"
    >
      <div className="surface overflow-hidden p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-primary-soft text-primary">
            <Activity className="size-5" />
          </span>
          <div>
            <p className="font-semibold">Recent activity</p>
            <p className="text-xs text-muted-foreground">
              Activity preview · Example transactions
            </p>
          </div>
        </div>

        <div
          key={activeIndex}
          className="mt-5 flex min-h-16 animate-in fade-in slide-in-from-bottom-2 items-center gap-3 duration-500"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-success-soft text-success">
            <ActivityIcon className="size-5" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">
              {activity.name} {activity.action}
            </p>
            <p className="text-xs text-muted-foreground">
              {activity.type === "savings"
                ? "Added to a savings goal"
                : activity.type === "transfer"
                  ? "Completed a transfer"
                  : "Received a deposit"}
            </p>
          </div>

          <p className="whitespace-nowrap text-base font-bold tabular text-success">
            {usd(activity.amount)}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between border-t pt-3">
          <p className="text-xs text-muted-foreground">
            Example activity, not live transactions
          </p>
          <p className="text-xs tabular text-muted-foreground">
            {activeIndex + 1} / {ACTIVITIES.length}
          </p>
        </div>
      </div>
    </section>
  );
}


function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <div className="bg-hero">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <Logo />

          <nav className="flex items-center gap-2">
            <a
              href="#features"
              className="hidden px-3 text-sm font-medium text-muted-foreground hover:text-foreground sm:inline"
            >
              Features
            </a>

            <Button variant="ghost" asChild>
              <Link to="/login">Sign in</Link>
            </Button>

            <Button asChild>
              <Link to="/register">Open an account</Link>
            </Button>
          </nav>
        </header>

        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brass">
              EIMB Digital Banking
            </p>

            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
              Banking built for your{" "}
              <span className="text-brass">next move.</span>
            </h1>

            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              Experience modern digital banking with EIMB. Manage accounts,
              transfer funds, build savings and monitor your financial activity
              from one place.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link to="/login">
                  Sign in to EIMB <ArrowRight />
                </Link>
              </Button>

              <Button size="lg" variant="outline" asChild>
                <Link to="/register">Create an account</Link>
              </Button>
            </div>
          </div>

          <DashboardMock />

           <ActivityTicker />
        </section>
      </div>

      <section
        id="features"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brass">
          Banking features
        </p>

        <h2 className="mt-3 max-w-xl text-3xl font-semibold">
          Everything you need for everyday money management.
        </h2>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="surface p-6 transition-transform hover:-translate-y-0.5"
            >
              <span className="grid size-10 place-items-center rounded-lg bg-primary text-brass">
                <feature.icon className="size-5" />
              </span>

              <h3 className="mt-4 font-semibold">{feature.title}</h3>

              <p className="mt-2 text-sm text-muted-foreground">
                {feature.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary p-8 text-primary-foreground sm:flex-row sm:items-center sm:p-10">
          <div>
            <div className="flex items-center gap-2 text-brass">
              <TrendingUp className="size-5" />
              <span className="text-xs font-semibold uppercase tracking-widest">
                Your money, your control
              </span>
            </div>

            <h3 className="mt-3 text-2xl font-semibold">
              Experience a smarter way to bank.
            </h3>

            <p className="mt-2 text-primary-foreground/70">
              Access your EIMB account and manage your finances in one place.
            </p>
          </div>

          <Button variant="brass" size="lg" asChild>
            <Link to="/login">
              Get started <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Logo className="text-foreground" />

          <p>{BRAND.name}</p>

          <p>
            © {new Date().getFullYear()} {BRAND.name}
          </p>
        </div>
      </footer>
    </div>
  );
}

function DashboardMock() {
  const rows = [
    { description: "Salary payment", amount: "+$4,200.00", credit: true },
    { description: "Online shopping", amount: "−$85.50", credit: false },
    { description: "Savings contribution", amount: "−$500.00", credit: false },
  ];

  return (
    <div
      className="relative animate-in fade-in zoom-in-95 duration-700"
      aria-label="Account dashboard preview"
    >
      <div className="surface shadow-elevated overflow-hidden p-5">
        <div className="rounded-xl bg-card-gradient p-5 text-primary-foreground">
          <p className="text-xs opacity-70">Total account value</p>

          <p className="mt-1 font-display text-3xl font-semibold tabular">
            $240,319.06
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-primary-foreground/10 p-3">
              <p className="opacity-70">Available</p>
              <p className="mt-1 text-sm font-semibold tabular">
                $160,724.00
              </p>
            </div>

            <div className="rounded-lg bg-primary-foreground/10 p-3">
              <p className="opacity-70">Savings</p>
              <p className="mt-1 text-sm font-semibold tabular">
                $70,595.06
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-1">
          {rows.map((row) => (
            <div
              key={row.description}
              className="flex items-center gap-3 rounded-lg px-1 py-2"
            >
              <span
                className={
                  row.credit
                    ? "grid size-8 place-items-center rounded-full bg-success-soft text-success"
                    : "grid size-8 place-items-center rounded-full bg-primary-soft text-primary"
                }
              >
                {row.credit ? (
                  <ArrowDownLeft className="size-4" />
                ) : (
                  <ArrowUpRight className="size-4" />
                )}
              </span>

              <span className="flex-1 text-sm">{row.description}</span>

              <span
                className={
                  row.credit
                    ? "text-sm font-semibold tabular text-success"
                    : "text-sm font-semibold tabular"
                }
              >
                {row.amount}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="surface absolute -bottom-6 -left-4 hidden w-56 p-4 shadow-elevated sm:block">
        <p className="text-xs text-muted-foreground">Travel savings</p>

        <div className="mt-2 h-2 rounded-full bg-muted">
          <div className="h-2 w-1/3 rounded-full bg-brass" />
        </div>

        <p className="mt-2 text-xs font-semibold tabular">
          33% · $200,000 of $600,000
        </p>
      </div>
    </div>
  );
}
