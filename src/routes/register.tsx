
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout, PasswordInput } from "@/components/eimb/auth";
import { FieldError } from "@/components/eimb/primitives";
import { authService } from "@/services/auth.service";
import { toast } from "sonner";
import {
  validateRegistration,
  type RegistrationForm as F,
} from "@/lib/validation";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create an EIMB account" },
      { name: "description", content: "Open your digital banking account" },
      { property: "og:title", content: "Create an EIMB account" },
      {
        property: "og:description",
        content: "Open your digital banking account",
      },
    ],
  }),
  component: Register,
});

function Register() {
  const navigate = useNavigate();

  const [f, setF] = useState<F>({
    fullName: "",
    email: "",
    password: "",
    confirm: "",
    phone: "",
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof F | "form", string>>
  >({});

  const [loading, setLoading] = useState(false);

  const set =
    (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errs = validateRegistration(f);
    setErrors(errs);

    if (Object.keys(errs).length) return;

    setLoading(true);

    try {
      const res = await authService.register({
        fullName: f.fullName,
        email: f.email,
        password: f.password,
        phone: f.phone,
      });

      if (!res.ok) {
        setErrors({ form: res.error });
        return;
      }

      toast.success(
        "Registration submitted. Your account is awaiting administrator approval."
      );

      await navigate({ to: "/login" });
    } catch (err) {
      setErrors({
        form:
          err instanceof Error
            ? err.message
            : "Unable to complete registration. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const field = (
    k: keyof F,
    label: string,
    props: React.ComponentProps<"input"> = {}
  ) => (
    <div>
      <Label htmlFor={k}>{label}</Label>

      <Input
        id={k}
        className="mt-1.5"
        value={f[k]}
        onChange={set(k)}
        aria-invalid={!!errors[k]}
        {...props}
      />

      <FieldError>{errors[k]}</FieldError>
    </div>
  );

  return (
    <AuthLayout
      title="Create an EIMB account"
      subtitle="Open your digital banking account"
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {errors.form && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive-soft px-3 py-2 text-sm text-destructive"
          >
            {errors.form}
          </div>
        )}

        {field("fullName", "Full name", {
          autoComplete: "name",
        })}

        {field("email", "Email address", {
          type: "email",
          autoComplete: "email",
        })}

        {field("phone", "Phone number (optional)", {
          type: "tel",
          autoComplete: "tel",
          placeholder: "+1 800 000 0000",
        })}

        <div>
          <Label htmlFor="password">Password</Label>

          <PasswordInput
            id="password"
            className="mt-1.5"
            autoComplete="new-password"
            value={f.password}
            onChange={set("password")}
            aria-invalid={!!errors.password}
          />

          <FieldError>{errors.password}</FieldError>
        </div>

        <div>
          <Label htmlFor="confirm">Confirm password</Label>

          <PasswordInput
            id="confirm"
            className="mt-1.5"
            autoComplete="new-password"
            value={f.confirm}
            onChange={set("confirm")}
            aria-invalid={!!errors.confirm}
          />

          <FieldError>{errors.confirm}</FieldError>
        </div>

        <Button
          type="submit"
          className="w-full"
          size="lg"
          disabled={loading}
        >
          {loading && <Loader2 className="animate-spin" />}
          {loading ? "Submitting..." : "Create account"}
        </Button>
      </form>

      <div className="mt-5 flex items-start gap-3 rounded-lg border bg-muted/40 p-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

        <p className="text-xs leading-relaxed text-muted-foreground">
          For your security, every new EIMB account must be reviewed and
          approved by an administrator before banking access is granted.
        </p>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have one?{" "}
        <Link
          to="/login"
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
