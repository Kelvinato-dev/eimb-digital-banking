
import { useEffect, useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import {
  UserRound,
  Loader2,
  Save,
  Mail,
  Phone,
  ShieldCheck,
  CalendarDays,
} from "lucide-react";
import { useAuth } from "@/services/auth.service";
import { supabase } from "@/lib/supabase";
import { PageHeader, Panel } from "@/components/eimb/primitives";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_customer/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — EIMB" },
      { name: "description", content: "Manage your EIMB customer profile." },
    ],
  }),
  component: ProfilePage,
});

type ProfileData = {
  fullName: string;
  email: string;
  phone: string;
  status: string;
  createdAt: string;
};

function ProfilePage() {
  const { user, loading } = useAuth();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [dataLoading, setDataLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;

    let active = true;

    async function loadProfile() {
      setDataLoading(true);
      setError("");

      try {
        const { data, error: queryError } = await supabase
          .from("profiles")
          .select("full_name,email,phone,status,created_at")
          .eq("id", user!.id)
          .single();

        if (queryError) throw queryError;

        if (!active) return;

        const result: ProfileData = {
          fullName: data.full_name,
          email: data.email,
          phone: data.phone ?? "",
          status: data.status,
          createdAt: data.created_at,
        };

        setProfile(result);
        setFullName(result.fullName);
        setPhone(result.phone);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your profile."
          );
        }
      } finally {
        if (active) setDataLoading(false);
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [user?.id]);

  if (loading) {
    return (
      <div className="grid min-h-[40vh] place-items-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" />;

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user || !profile) return;

    if (fullName.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }

    setSaving(true);

    try {
      const { error: updateError } = await supabase.rpc(
        "customer_update_profile",
        {
          p_full_name: fullName.trim(),
          p_phone: phone.trim() || null,
        }
      );

      if (updateError) throw updateError;

      setProfile({
        ...profile,
        fullName: fullName.trim(),
        phone: phone.trim(),
      });

      toast.success("Your profile has been updated.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="View and manage your personal banking information."
      />

      {dataLoading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          Loading your profile...
        </div>
      ) : error ? (
        <Panel title="Profile unavailable">
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        </Panel>
      ) : profile ? (
        <>
          <Panel title="Personal information">
            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-full-name"
                    className="text-sm font-medium"
                  >
                    Full name
                  </label>
                  <div className="relative">
                    <UserRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="profile-full-name"
                      className={`${inputClass} pl-10`}
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      required
                      minLength={2}
                      maxLength={100}
                      autoComplete="name"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="profile-email"
                    className="text-sm font-medium"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="profile-email"
                      className={`${inputClass} pl-10 opacity-70`}
                      value={profile.email}
                      disabled
                    />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Your registered email cannot be changed here.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="profile-phone"
                    className="text-sm font-medium"
                  >
                    Phone number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="profile-phone"
                      className={`${inputClass} pl-10`}
                      type="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      maxLength={30}
                      autoComplete="tel"
                      placeholder="Enter your phone number"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end border-t pt-4">
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 size-4" />
                  )}
                  Save changes
                </Button>
              </div>
            </form>
          </Panel>

          <Panel title="Account information">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 size-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">
                    Account status
                  </p>
                  <p className="mt-1 font-semibold capitalize">
                    {profile.status}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">
                    Registration date
                  </p>
                  <p className="mt-1 font-semibold">
                    {new Date(profile.createdAt).toLocaleDateString(
                      undefined,
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </p>
                </div>
              </div>
            </div>
          </Panel>
        </>
      ) : null}
    </div>
  );
}
