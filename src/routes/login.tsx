import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, UserRound, ShieldCheck, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout, PasswordInput } from "@/components/eimb/auth";
import { FieldError } from "@/components/eimb/primitives";
import { authService } from "@/services/auth.service";
import { DEMO_PASSWORD_HINT } from "@/config/app";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — EIMB demo" },
      { name: "description", content: "Sign in to the EIMB simulated banking demo as a customer or administrator." },
      { property: "og:title", content: "Sign in — EIMB demo" },
      { property: "og:description", content: "Access the EIMB simulated banking prototype." },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = "Enter a valid email address.";
    if (!password) errs.password = "Enter your password.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    const res = await authService.signIn(email, password);
    setLoading(false);
    if (!res.ok) return setErrors({ form: res.error });
    toast.success(`Welcome back, ${res.data.fullName.split(" ")[0]}`);
    navigate({ to: res.data.role === "admin" ? "/admin" : "/dashboard" });
  };

  const demo = (role: "customer" | "admin") => {
    const u = authService.enterDemo(role);
    toast.success(`Signed in as ${u.fullName} (demo ${role})`);
    navigate({ to: role === "admin" ? "/admin" : "/dashboard" });
  };

  return (
    <AuthLayout title="Sign in" subtitle="Access your simulated EIMB accounts.">
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" className="h-auto flex-col items-start gap-0.5 py-3" onClick={() => demo("customer")}>
          <span className="flex items-center gap-1.5 font-semibold"><UserRound /> Demo customer</span>
          <span className="text-xs font-normal text-muted-foreground">Adaeze Okafor</span>
        </Button>
        <Button variant="outline" className="h-auto flex-col items-start gap-0.5 py-3" onClick={() => demo("admin")}>
          <span className="flex items-center gap-1.5 font-semibold"><ShieldCheck /> Demo admin</span>
          <span className="text-xs font-normal text-muted-foreground">Kemi Adeyemi</span>
        </Button>
      </div>
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or with email<span className="h-px flex-1 bg-border" /></div>
      <form onSubmit={submit} noValidate className="space-y-4">
        {errors.form && <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-soft px-3 py-2 text-sm text-destructive">{errors.form}</div>}
        <div>
          <Label htmlFor="email">Email address</Label>
          <Input id="email" type="email" autoComplete="email" className="mt-1.5" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
          <FieldError>{errors.email}</FieldError>
        </div>
        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link>
          </div>
          <PasswordInput id="password" autoComplete="current-password" className="mt-1.5" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} />
          <FieldError>{errors.password}</FieldError>
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={loading}>{loading && <Loader2 className="animate-spin" />}Sign in</Button>
      </form>
      <p className="mt-4 flex gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        <span>Seeded demo emails (e.g. <code>tunde.bakare@demo.eimb</code>) use the shared demo password <code>{DEMO_PASSWORD_HINT}</code>. Demo sign-in is local only and provides no real security.</span>
      </p>
      <p className="mt-6 text-center text-sm text-muted-foreground">New here? <Link to="/register" className="font-semibold text-primary hover:underline">Create a demo account</Link></p>
    </AuthLayout>
  );
}
