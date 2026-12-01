import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout, PasswordInput } from "@/components/eimb/auth";
import { FieldError } from "@/components/eimb/primitives";
import { authService } from "@/services/auth.service";
import { toast } from "sonner";
import { validateRegistration, type RegistrationForm as F } from "@/lib/validation";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create a demo account — EIMB" },
      { name: "description", content: "Register a simulated EIMB customer account with demo balances." },
      { property: "og:title", content: "Create a demo account — EIMB" },
      { property: "og:description", content: "Register for the EIMB simulated banking prototype." },
    ],
  }),
  component: Register,
});

function Register() {
  const navigate = useNavigate();
  const [f, setF] = useState<F>({ fullName: "", email: "", password: "", confirm: "", phone: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof F | "form", string>>>({});
  const [loading, setLoading] = useState(false);
  const set = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateRegistration(f);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    const res = await authService.register({ fullName: f.fullName, email: f.email, password: f.password, phone: f.phone });
    setLoading(false);
    if (!res.ok) return setErrors({ form: res.error });
    toast.success("Demo account created");
    navigate({ to: "/dashboard" });
  };

  const field = (k: keyof F, label: string, props: React.ComponentProps<"input"> = {}) => (
    <div>
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} className="mt-1.5" value={f[k]} onChange={set(k)} aria-invalid={!!errors[k]} {...props} />
      <FieldError>{errors[k]}</FieldError>
    </div>
  );

  return (
    <AuthLayout title="Create a demo account" subtitle="You’ll get simulated accounts with a ₦50,000 demo starter credit.">
      <form onSubmit={submit} noValidate className="space-y-4">
        {errors.form && <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-soft px-3 py-2 text-sm text-destructive">{errors.form}</div>}
        {field("fullName", "Full name", { autoComplete: "name" })}
        {field("email", "Email address", { type: "email", autoComplete: "email" })}
        {field("phone", "Phone number (optional)", { type: "tel", autoComplete: "tel", placeholder: "+234 800 000 0000" })}
        <div>
          <Label htmlFor="password">Password</Label>
          <PasswordInput id="password" className="mt-1.5" autoComplete="new-password" value={f.password} onChange={set("password")} aria-invalid={!!errors.password} />
          <FieldError>{errors.password}</FieldError>
        </div>
        <div>
          <Label htmlFor="confirm">Confirm password</Label>
          <PasswordInput id="confirm" className="mt-1.5" autoComplete="new-password" value={f.confirm} onChange={set("confirm")} aria-invalid={!!errors.confirm} />
          <FieldError>{errors.confirm}</FieldError>
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={loading}>{loading && <Loader2 className="animate-spin" />}Create account</Button>
        <p className="text-xs text-muted-foreground">Demo only: details are stored in this browser and your password is kept only as a one-way digest. Don’t use a real password.</p>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">Already have one? <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link></p>
    </AuthLayout>
  );
}
