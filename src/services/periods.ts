/** Monthly accrual periods as "YYYY-MM". */
export const periodOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

export function shiftPeriod(period: string, months: number) {
  const [y, m] = period.split("-").map(Number);
  const d = new Date(y!, m! - 1 + months, 1);
  return periodOf(d);
}

/** Completed periods strictly after `last` and strictly before the current period. */
export function pendingPeriods(last: string, now = new Date()) {
  const current = periodOf(now);
  const out: string[] = [];
  let p = shiftPeriod(last, 1);
  while (p < current && out.length < 120) {
    out.push(p);
    p = shiftPeriod(p, 1);
  }
  return out;
}
