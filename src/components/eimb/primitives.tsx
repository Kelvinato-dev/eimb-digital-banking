import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { money } from "@/lib/format";
import { BRAND } from "@/config/app";
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

export function Logo({ className, inverted }: { className?: string | undefined; inverted?: boolean | undefined }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-display font-bold tracking-tight", className)}>
      <span className={cn("relative grid size-8 place-items-center rounded-lg", inverted ? "bg-brass" : "bg-primary")}>
        <svg viewBox="0 0 24 24" className={cn("size-5", inverted ? "text-brass-foreground" : "text-brass")} aria-hidden>
          <path d="M4 17h4V9H4zM10 17h4V5h-4zM16 17h4v-6h-4z" fill="currentColor" />
          <path d="M3 20h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
      <span className="text-lg">{BRAND.name}</span>
    </span>
  );
}

export function Money({ value, hidden, sign, className }: { value: number; hidden?: boolean | undefined; sign?: boolean | undefined; className?: string | undefined }) {
  return (
  <span className={cn("tabular", className)}>
    {hidden ? "$ ••••••" : money(value, sign === undefined ? {} : { sign })}
  </span>
);
}

const STATUS_STYLE: Record<string, string> = {
  completed: "bg-success-soft text-success",
  active: "bg-success-soft text-success",
  approved: "bg-success-soft text-success",
  pending: "bg-warning-soft text-warning",
  frozen: "bg-info-soft text-info",
  failed: "bg-destructive-soft text-destructive",
  rejected: "bg-destructive-soft text-destructive",
  blocked: "bg-destructive-soft text-destructive",
  suspended: "bg-destructive-soft text-destructive",
  reversed: "bg-muted text-muted-foreground",
  cancelled: "bg-muted text-muted-foreground",
};
export function StatusBadge({ status, className }: { status: string; className?: string | undefined }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold capitalize", STATUS_STYLE[status] ?? "bg-muted text-muted-foreground", className)}>
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode | undefined; actions?: ReactNode | undefined }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: ReactNode | undefined; action?: ReactNode | undefined; children: ReactNode; className?: string | undefined }) {
  return (
    <section className={cn("surface p-5", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-2">
          {title && <h2 className="text-base font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, hint, icon: Icon, tone = "default" }: { label: string; value: ReactNode; hint?: ReactNode | undefined; icon?: LucideIcon | undefined; tone?: "default" | "success" | "warning" | "destructive" | undefined }) {
  const toneCls = { default: "bg-primary-soft text-primary", success: "bg-success-soft text-success", warning: "bg-warning-soft text-warning", destructive: "bg-destructive-soft text-destructive" }[tone];
  return (
    <div className="surface p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        {Icon && <span className={cn("grid size-9 place-items-center rounded-lg", toneCls)}><Icon className="size-4" /></span>}
      </div>
      <p className="mt-2 text-2xl font-semibold tabular font-display">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function EmptyState({ title, body, icon: Icon = Inbox, action }: { title: string; body?: string | undefined; icon?: LucideIcon | undefined; action?: ReactNode | undefined }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground"><Icon className="size-5" /></span>
      <p className="mt-3 font-semibold">{title}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SimLabel({ children = "Simulated" }: { children?: ReactNode | undefined }) {
  return <span className="rounded-md border border-dashed border-brass/60 bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent-foreground">{children}</span>;
}

export function FieldError({ children }: { children?: ReactNode | undefined }) {
  if (!children) return null;
  return <p role="alert" className="mt-1.5 text-xs font-medium text-destructive">{children}</p>;
}

