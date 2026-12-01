import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/components/eimb/auth";
import { FieldError } from "@/components/eimb/primitives";
import { authService } from "@/services/auth.service";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset password — EIMB demo" },
      { name: "description", content: "Request a simulated password reset for your EIMB demo account." },
      { property: "og:title", content: "Reset password — EIMB demo" },
      { property: "og:description", content: "Simulated password reset for the EIMB prototype." },
    ],
  }),
  component: Forgot,
});

function Forgot() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    setError(undefined);
    setLoading(true);
    await authService.requestPasswordReset(email);
    setLoading(false);
    setSent(true);
  };
  return (
    <AuthLayout title="Forgot password" subtitle="We’ll simulate sending reset instructions.">
      {sent ? (
        <div className="text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-success-soft text-success"><MailCheck /></span>
          <p className="mt-4 font-semibold">Check your inbox</p>
          <p className="mt-1 text-sm text-muted-foreground">If an account exists for <strong>{email}</strong>, reset instructions would be sent. In demo mode no email is actually delivered.</p>
          <Button className="mt-6 w-full" asChild><Link to="/login">Back to sign in</Link></Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <Label htmlFor="email">Email address</Label>
            <Input id="email" type="email" className="mt-1.5" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />
            <FieldError>{error}</FieldError>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>{loading && <Loader2 className="animate-spin" />}Send reset link</Button>
          <p className="text-center text-sm"><Link to="/login" className="font-medium text-primary hover:underline">Back to sign in</Link></p>
        </form>
      )}
    </AuthLayout>
  );
}
