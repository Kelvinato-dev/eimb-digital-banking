import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowLeftRight, PiggyBank, CreditCard, ListChecks, ShieldAlert, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo, SimLabel } from "@/components/eimb/primitives";
import { BRAND } from "@/config/app";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EIMB — Simulated digital banking, end to end" },
      { name: "description", content: "Explore transfers, savings goals, virtual cards and an admin console in a fully simulated digital banking prototype." },
      { property: "og:title", content: "EIMB — Simulated digital banking, end to end" },
      { property: "og:description", content: "A credible, interactive banking prototype. No real money moves." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: ArrowLeftRight, title: "Internal transfers", body: "Look up a recipient, review, confirm. Debit and credit legs post together under one reference." },
  { icon: PiggyBank, title: "Savings goals", body: "Set targets, contribute, withdraw and watch transparent simulated interest accrue monthly." },
  { icon: CreditCard, title: "Virtual cards", body: "A simulated debit card with freeze, unfreeze and block controls and card activity." },
  { icon: ListChecks, title: "Transaction tracking", body: "Filter by date, type, status or keyword and open any record to see its linked entries." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <div className="bg-hero">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
          <Logo />
          <nav className="flex items-center gap-2">
            <a href="#features" className="hidden px-3 text-sm font-medium text-muted-foreground hover:text-foreground sm:inline">Features</a>
            <Button variant="ghost" asChild><Link to="/login">Sign in</Link></Button>
            <Button asChild><Link to="/register">Create demo account</Link></Button>
          </nav>
        </header>

        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <SimLabel>Banking simulation · no real funds</SimLabel>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">
              Everyday banking, <span className="text-brass">simulated</span> with care.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              {BRAND.name} is an interactive digital banking prototype. Send money between demo customers, grow savings goals, manage a virtual card — and review it all from an admin console.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild><Link to="/login">Try the live demo <ArrowRight /></Link></Button>
              <Button size="lg" variant="outline" asChild><Link to="/register">Create a demo account</Link></Button>
            </div>
            <p className="mt-6 flex items-start gap-2 text-sm text-muted-foreground"><ShieldAlert className="mt-0.5 size-4 shrink-0 text-brass" />{BRAND.disclaimer}</p>
          </div>
          <DashboardMock />
        </section>
      </div>

      <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brass">What you can explore</p>
        <h2 className="mt-3 max-w-xl text-3xl font-semibold">Real banking workflows, rendered as a safe simulation.</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="surface p-6 transition-transform hover:-translate-y-0.5">
              <span className="grid size-10 place-items-center rounded-lg bg-primary text-brass"><f.icon className="size-5" /></span>
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary p-8 text-primary-foreground sm:flex-row sm:items-center sm:p-10">
          <div>
            <h3 className="text-2xl font-semibold">Step into a seeded demo in one click.</h3>
            <p className="mt-2 text-primary-foreground/70">Customer and administrator views are both ready with realistic activity.</p>
          </div>
          <Button variant="brass" size="lg" asChild><Link to="/login">Open demo <ArrowRight /></Link></Button>
        </div>
      </section>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Logo className="text-foreground" />
          <p className="max-w-xl">{BRAND.disclaimer}</p>
          <p>© {new Date().getFullYear()} {BRAND.name} prototype</p>
        </div>
      </footer>
    </div>
  );
}

function DashboardMock() {
  const rows = [
    { d: "Rent share — October", a: "+₦120,000.00", c: true },
    { d: "Spar Ikoyi", a: "−₦31,200.00", c: false },
    { d: "Contribution · Home deposit", a: "−₦250,000.00", c: false },
  ];
  return (
    <div className="relative animate-in fade-in zoom-in-95 duration-700" aria-label="Product preview" role="img">
      <div className="surface shadow-elevated overflow-hidden p-5">
        <div className="rounded-xl bg-card-gradient p-5 text-primary-foreground">
          <p className="text-xs opacity-70">Total account value · simulated</p>
          <p className="mt-1 font-display text-3xl font-semibold tabular">₦2,431,906.15</p>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-primary-foreground/10 p-3"><p className="opacity-70">Available</p><p className="mt-1 text-sm font-semibold tabular">₦1,672,400.00</p></div>
            <div className="rounded-lg bg-primary-foreground/10 p-3"><p className="opacity-70">Savings</p><p className="mt-1 text-sm font-semibold tabular">₦759,506.15</p></div>
          </div>
        </div>
        <div className="mt-4 space-y-1">
          {rows.map((r) => (
            <div key={r.d} className="flex items-center gap-3 rounded-lg px-1 py-2">
              <span className={r.c ? "grid size-8 place-items-center rounded-full bg-success-soft text-success" : "grid size-8 place-items-center rounded-full bg-primary-soft text-primary"}>
                {r.c ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
              </span>
              <span className="flex-1 text-sm">{r.d}</span>
              <span className={r.c ? "text-sm font-semibold tabular text-success" : "text-sm font-semibold tabular"}>{r.a}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="surface absolute -bottom-6 -left-4 hidden w-56 p-4 shadow-elevated sm:block">
        <p className="text-xs text-muted-foreground">Zanzibar trip</p>
        <div className="mt-2 h-2 rounded-full bg-muted"><div className="h-2 w-1/3 rounded-full bg-brass" /></div>
        <p className="mt-2 text-xs font-semibold tabular">33% · ₦200,000 of ₦600,000</p>
      </div>
    </div>
  );
}
