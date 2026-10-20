import type { VirtualCard } from "@/domain/types";
import { cn } from "@/lib/utils";
import { Snowflake, Ban } from "lucide-react";
import { BRAND } from "@/config/app";

export function VirtualCardVisual({ card, className }: { card: VirtualCard; className?: string }) {
  return (
    <div className={cn("relative aspect-[1.586] w-full max-w-sm overflow-hidden rounded-2xl bg-card-gradient p-6 text-primary-foreground shadow-elevated transition-all", card.status !== "active" && "grayscale-[0.6]", className)}>
      <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full border border-primary-foreground/10" />
      <div className="pointer-events-none absolute -right-4 top-10 size-40 rounded-full border border-primary-foreground/10" />
      <div className="flex items-start justify-between">
        <span className="font-display text-lg font-bold">{BRAND.name}</span>
        <span className="rounded border border-primary-foreground/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest">Simulated</span>
      </div>
      <div className="mt-6 h-8 w-11 rounded-md bg-brass/90" aria-hidden />
      <p className="mt-4 font-mono text-lg tracking-[0.2em] tabular">•••• •••• •••• {card.last4}</p>
      <div className="mt-3 flex items-end justify-between text-xs">
        <div>
          <p className="opacity-60">Cardholder</p>
          <p className="font-semibold tracking-wide">{card.holderName}</p>
        </div>
        <div className="text-right">
          <p className="opacity-60">Expires</p>
          <p className="font-semibold tabular">{card.expiry}</p>
        </div>
      </div>
      {card.status !== "active" && (
        <div className="absolute inset-0 grid place-items-center bg-primary/40 backdrop-blur-[2px]">
          <span className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-1.5 text-sm font-semibold text-foreground">
            {card.status === "frozen" ? <Snowflake className="size-4 text-info" /> : <Ban className="size-4 text-destructive" />}
            {card.status === "frozen" ? "Frozen" : "Blocked"}
          </span>
        </div>
      )}
    </div>
  );
}
