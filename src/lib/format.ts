import { CURRENCY } from "@/config/app";

const fmt = new Intl.NumberFormat(CURRENCY.locale, {
  style: "currency",
  currency: CURRENCY.code,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** All monetary values are stored in integer minor units (USD cents). */
export function money(amountMinorUnits: number, opts?: { sign?: boolean }) {
  const formatted = fmt.format(Math.abs(amountMinorUnits) / 100);

  if (opts?.sign) {
    return (amountMinorUnits < 0 ? "−" : "+") + formatted;
  }

  return amountMinorUnits < 0 ? "−" + formatted : formatted;
}

/** Convert USD to integer cents. */
export const toMinorUnits = (dollars: number) =>
  Math.round(dollars * 100);

/** Backward-compatible alias for existing application services. */
export const toKobo = toMinorUnits;

export function parseAmount(input: string): number | null {
  const clean = input.replace(/[,$\s]/g, "");

  if (!/^\d+(\.\d{1,2})?$/.test(clean)) {
    return null;
  }

  return toMinorUnits(Number(clean));
}

export function dateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function dateShort(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function relative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.round(diff / 60000);

  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;

  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;

  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;

  return dateShort(iso);
}

export const maskAccount = (n: string) => `•••• ${n.slice(-4)}`;

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");