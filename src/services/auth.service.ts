
import { useEffect, useState } from "react";
import type { Result, User } from "@/domain/types";
import { supabase } from "@/lib/supabase";

type AuthState = {
  user: User | null;
  loading: boolean;
};

async function getProfile(userId: string): Promise<User | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, phone, role, status, created_at")
    .eq("id", userId)
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    fullName: data.full_name,
    email: data.email,
    phone: data.phone ?? undefined,
    role: data.role === "admin" ? "admin" : "customer",
    status: data.status === "suspended" ? "suspended" : "active",
    createdAt: data.created_at,
    passwordDigest: "",
  };
}

export const authService = {
  async signIn(email: string, password: string): Promise<Result<User>> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error || !data.user) {
      return { ok: false, error: error?.message ?? "Unable to sign in." };
    }

    const user = await getProfile(data.user.id);

    if (!user) {
      await supabase.auth.signOut();
      return {
        ok: false,
        error: "Your account profile could not be loaded. Please contact support.",
      };
    }

    if (user.status === "suspended") {
      await supabase.auth.signOut();
      return {
        ok: false,
        error: "Your account is suspended. Please contact support.",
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
    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim().toLowerCase(),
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

    const user: User = {
      id: data.user.id,
      fullName: input.fullName.trim(),
      email: data.user.email ?? input.email.trim().toLowerCase(),
      phone: input.phone?.trim() || undefined,
      role: "customer",
      status: "active",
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

    if (error) return { ok: false, error: error.message };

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

    const loadUser = async (userId: string | null) => {
      if (!userId) {
        if (active) setState({ user: null, loading: false });
        return;
      }

      const user = await getProfile(userId);

      if (active) {
        setState({ user, loading: false });
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void loadUser(session?.user.id ?? null);
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        if (active) setState({ user: null, loading: false });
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
