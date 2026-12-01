import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Logo } from "./primitives";
import { BRAND } from "@/config/app";
import { cn } from "@/lib/utils";

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-card-gradient p-10 text-primary-foreground lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full border border-primary-foreground/10" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full border border-primary-foreground/10" />
        <Link to="/"><Logo inverted /></Link>
        <div>
          <p className="font-display text-3xl font-semibold leading-tight">A full banking journey —<br />transfers, savings, cards — with zero real money.</p>
          <p className="mt-4 max-w-md text-primary-foreground/70">{BRAND.disclaimer}</p>
        </div>
        <p className="text-xs text-primary-foreground/50">Demo environment</p>
      </div>
      <div className="flex flex-col items-center justify-center bg-background px-4 py-10">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 inline-block lg:hidden"><Logo /></Link>
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mb-6 mt-1 text-sm text-muted-foreground">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

export function PasswordInput({ className, ...props }: React.ComponentProps<"input">) {
  const [show, setShow] = useState(false);
  return (
    <div className={cn("relative", className)}>
      <Input {...props} type={show ? "text" : "password"} className="pr-10" />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:text-foreground">
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}
