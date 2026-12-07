
import { useEffect, useState } from "react";
import type { Result, User } from "@/domain/types";
import { supabase } from "@/lib/supabase";

type AuthState = {
  user: User | null;
  loading: boolean;
};

function isUserStatus(status: string): status is User["status"] {
  return (
    status === "pending" ||
    status === "active" ||
    status === "rejected" ||
    status === "suspended"
  );
}

async function getProfile(userId: string): Promise<User | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, phone, role, status, created_at")
    .eq("id", userId)
    .single();

  if (error || !data) return null;

  if (
    (data.role !== "admin" && data.role !== "customer") ||
    !isUserStatus(data.status)
  ) {
    return null;
  }

  return {
    id: data.id,
    fullName: data.full_name,
    email: data.email,
    phone: data.phone ?? undefined,
    role: data.role,
    status: data.status,
    createdAt: data.created_at,
    passwordDigest: "",
  };
}

function getBlockedAccountMessage(status: User["status"]): string {
  switch (status) {
    case "pending":
      return "Your account is awaiting administrator approval.";

    case "rejected":
      return "Your account registration was not approved. Please contact support.";

    case "suspended":
      return "Your account is suspended. Please contact support.";

    default:
      return "Your account is not active. Please contact support.";
  }
}

export const authService = {
  async signIn(email: string, password: string): Promise<Result<User>> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error || !data.user) {
      return {
        ok: false,
        error: error?.message ?? "Unable to sign in.",
      };
    }

    const user = await getProfile(data.user.id);

    if (!user) {
      await supabase.auth.signOut();

      return {
        ok: false,
        error:
          "Your account profile could not be loaded. Please contact support.",
      };
    }

    if (user.status !== "active") {
      await supabase.auth.signOut();

      return {
        ok: false,
        error: getBlockedAccountMessage(user.status),
      };
    }

    return { ok: true, data: user };
  },

  async register(input: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<Result<User>> {
    const normalizedEmail = input.email.trim().toLowerCase();

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: input.password,
      options: {
        data: {
          full_name: input.fullName.trim(),
          phone: input.phone?.trim() || null,
        },
      },
    });

    if (error || !data.user) {
      return {
        ok: false,
        error: error?.message ?? "Unable to create your account.",
      };
    }

    // If email confirmation is disabled, Supabase may create a session.
    // Sign out so registration cannot bypass administrator approval.
    if (data.session) {
      await supabase.auth.signOut();
    }

    const user: User = {
      id: data.user.id,
      fullName: input.fullName.trim(),
      email: data.user.email ?? normalizedEmail,
      phone: input.phone?.trim() || undefined,
      role: "customer",
      status: "pending",
      createdAt: data.user.created_at,
      passwordDigest: "",
    };

    return { ok: true, data: user };
  },

  async requestPasswordReset(email: string): Promise<Result> {
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      {
        redirectTo: `${window.location.origin}/reset-password`,
      }
    );

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true, data: undefined };
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;
  },
};

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
  });

  useEffect(() => {
    let active = true;

    const loadUser = async (
      userId: string | null,
      signOutBlockedUser = true
    ) => {
      if (!userId) {
        if (active) {
          setState({ user: null, loading: false });
        }
        return;
      }

      const user = await getProfile(userId);

      if (!active) return;

      if (!user || user.status !== "active") {
        setState({ user: null, loading: false });

        if (signOutBlockedUser) {
          await supabase.auth.signOut();
        }

        return;
      }

      setState({ user, loading: false });
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // Defer Supabase calls until after the auth callback completes.
      // The signIn method itself handles blocked accounts during login.
      setTimeout(() => {
        void loadUser(
          session?.user.id ?? null,
          event !== "SIGNED_IN"
        );
      }, 0);
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        if (active) {
          setState({ user: null, loading: false });
        }
        return;
      }

      void loadUser(data.session?.user.id ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return state;
}

export function useCurrentUser(): User | null {
  return useAuth().user;
}
