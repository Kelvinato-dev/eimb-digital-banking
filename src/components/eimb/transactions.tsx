import { useMemo, useState, type MouseEventHandler, type ReactNode } from "react";
import { ArrowDownLeft, ArrowUpRight, PiggyBank, Percent, CreditCard, ShieldCheck, Banknote, Search, X, FileCheck2 } from "lucide-react";
import type { Transaction, TxnType } from "@/domain/types";
import { useDb } from "@/data/store";
import { TXN_TYPE_LABEL, transactionsService, type TxnFilter } from "@/services/accounts.service";
import { dateTime, money } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { EmptyState, StatusBadge } from "./primitives";

const ICON: Record<TxnType, typeof ArrowUpRight> = {
  transfer: ArrowUpRight, deposit: Banknote, withdrawal: Banknote, savings_contribution: PiggyBank, savings_withdrawal: PiggyBank,
  interest: Percent, card_payment: CreditCard, admin_adjustment: ShieldCheck, request_credit: FileCheck2,
};

export function TxnRow({ t, onClick, showOwner }: { t: Transaction; onClick?: (() => void) | undefined; showOwner?: string | undefined }) {
  const Icon = t.type === "transfer" && t.direction === "credit" ? ArrowDownLeft : ICON[t.type];
  const credit = t.direction === "credit";
  const muted = t.status !== "completed";
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:bg-muted focus-visible:outline-none">
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", credit ? "bg-success-soft text-success" : "bg-primary-soft text-primary")}>
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{t.description}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {showOwner ? `${showOwner} · ` : ""}{TXN_TYPE_LABEL[t.type]} · {dateTime(t.createdAt)}
        </span>
      </span>
      <span className="flex flex-col items-end gap-1">
        <span className={cn("tabular text-sm font-semibold", muted ? "text-muted-foreground line-through decoration-1" : credit ? "text-success" : "text-foreground", t.status === "pending" && "no-underline [text-decoration:none]")}>
          {credit ? "+" : "−"}{money(t.amount)}
        </span>
        {t.status !== "completed" && <StatusBadge status={t.status} />}
      </span>
    </button>
  );
}

export function TxnDetailSheet({ txn, onOpenChange }: { txn: Transaction | null; onOpenChange: (o: boolean) => void }) {
  const db = useDb();
  const legs = txn ? transactionsService.byReference(db, txn.reference) : [];
  const acct = txn ? db.accounts.find((a) => a.id === txn.accountId) : undefined;
  return (
    <Sheet open={!!txn} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        {txn && (
          <>
            <SheetHeader>
              <SheetTitle>Transaction details</SheetTitle>
              <SheetDescription>Simulated ledger record · Ref {txn.reference}</SheetDescription>
            </SheetHeader>
            <div className="mt-6 space-y-6 px-4 pb-6">
              <div className="rounded-xl bg-muted/60 p-5 text-center">
                <p className={cn("font-display text-3xl font-semibold tabular", txn.direction === "credit" ? "text-success" : "text-foreground")}>
                  {txn.direction === "credit" ? "+" : "−"}{money(txn.amount)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{txn.description}</p>
                <div className="mt-3"><StatusBadge status={txn.status} /></div>
                {txn.status !== "completed" && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    {txn.status === "pending" ? "Pending — this has not changed the account balance yet." : "This entry did not change the account balance."}
                  </p>
                )}
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <Dt k="Reference" v={<span className="font-mono text-xs">{txn.reference}</span>} />
                <Dt k="Type" v={TXN_TYPE_LABEL[txn.type]} />
                <Dt k="Date & time" v={dateTime(txn.createdAt)} />
                <Dt k="Direction" v={<span className="capitalize">{txn.direction}</span>} />
                <Dt k="Account" v={acct ? `${acct.name} · ${acct.number}` : "—"} />
                {txn.counterparty && <Dt k={txn.direction === "debit" ? "To" : "From"} v={`${txn.counterparty}${txn.counterpartyAccount ? ` · ${txn.counterpartyAccount}` : ""}`} />}
                {txn.balanceAfter !== undefined && txn.status === "completed" && <Dt k="Balance after" v={money(txn.balanceAfter)} />}
                {txn.meta?.["reason"] && <Dt k="Reason" v={txn.meta["reason"]} />}
              </dl>
              {legs.length > 1 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Linked ledger entries</p>
                  <ul className="divide-y rounded-lg border">
                    {legs.map((l) => {
                      const la = db.accounts.find((a) => a.id === l.accountId);
                      const u = db.users.find((x) => x.id === l.userId);
                      return (
                        <li key={l.id} className="flex items-center justify-between px-3 py-2 text-sm">
                          <span>
                            <span className="font-medium capitalize">{l.direction}</span>{" "}
                            <span className="text-muted-foreground">· {u?.fullName} · {la?.number}</span>
                          </span>
                          <span className="tabular">{money(l.amount)}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              <p className="text-xs text-muted-foreground">Account numbers are simulated identifiers, not bank-issued details.</p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Dt({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{k}</dt>
      <dd className="mt-0.5 break-words font-medium">{v}</dd>
    </div>
  );
}

export function TxnFilters({ value, onChange, accounts }: { value: TxnFilter; onChange: (f: TxnFilter) => void; accounts?: { id: string; label: string }[] | undefined }) {
  const set = (p: Partial<TxnFilter>) => onChange({ ...value, ...p });
  const active = !!(value.q || (value.type && value.type !== "all") || (value.status && value.status !== "all") || value.from || value.to || (value.accountId && value.accountId !== "all"));
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
      <div className="relative sm:col-span-2">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input aria-label="Search transactions" placeholder="Search description, ref, name" className="pl-9" value={value.q ?? ""} onChange={(e) => set({ q: e.target.value })} />
      </div>
      <Select value={value.type ?? "all"} onValueChange={(v) => set({ type: v as TxnFilter["type"] })}>
        <SelectTrigger aria-label="Type"><SelectValue placeholder="Type" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All types</SelectItem>
          {Object.entries(TXN_TYPE_LABEL).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={value.status ?? "all"} onValueChange={(v) => set({ status: v as TxnFilter["status"] })}>
        <SelectTrigger aria-label="Status"><SelectValue placeholder="Status" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {["completed", "pending", "failed", "rejected", "reversed"].map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
        </SelectContent>
      </Select>
      <Input type="date" aria-label="From date" value={value.from ?? ""} onChange={(e) => set({ from: e.target.value })} />
      <div className="flex gap-2">
        <Input type="date" aria-label="To date" value={value.to ?? ""} onChange={(e) => set({ to: e.target.value })} />
        {active && <Button variant="ghost" size="icon" aria-label="Clear filters" onClick={() => onChange({})}><X /></Button>}
      </div>
      {accounts && (
        <Select value={value.accountId ?? "all"} onValueChange={(v) => set({ accountId: v })}>
          <SelectTrigger aria-label="Account" className="sm:col-span-2"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All accounts</SelectItem>
            {accounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.label}</SelectItem>)}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}

/** Filterable list with detail drawer. */
export function TxnExplorer({ list, ownerName, accounts, pageSize = 15 }: { list: Transaction[]; ownerName?: ((t: Transaction) => string) | undefined; accounts?: { id: string; label: string }[] | undefined; pageSize?: number | undefined }) {
  const [filter, setFilter] = useState<TxnFilter>({});
  const [sel, setSel] = useState<Transaction | null>(null);
  const [limit, setLimit] = useState(pageSize);
  const rows = useMemo(() => transactionsService.filter(list, filter), [list, filter]);
  return (
    <div className="space-y-4">
      <TxnFilters value={filter} onChange={(f) => { setFilter(f); setLimit(pageSize); }} accounts={accounts} />
      <p className="text-xs text-muted-foreground">{rows.length} record{rows.length === 1 ? "" : "s"}</p>
      {rows.length === 0 ? (
        <EmptyState title="No transactions match" body="Try widening the date range or clearing filters." />
      ) : (
        <div className="divide-y">
          {rows.slice(0, limit).map((t) => <TxnRow key={t.id} t={t} onClick={() => setSel(t)} showOwner={ownerName?.(t)} />)}
        </div>
      )}
      {rows.length > limit && <Button variant="outline" className="w-full" onClick={() => setLimit((l) => l + pageSize)}>Show more</Button>}
      <TxnDetailSheet txn={sel} onOpenChange={(o) => !o && setSel(null)} />
    </div>
  );
}
