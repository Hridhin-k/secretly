"use client";

import React from "react";
import { createClient } from "@/utils/supabase/client";
import type { User } from "@supabase/supabase-js";

export type AuthUser = {
  id: string;
  username: string;
  email: string;
  avatar: string;
  levelLabel: string;
};

type LoginInput = {
  email: string;
  password: string;
};

type RegisterInput = {
  email: string;
  password: string;
};

export type AuthResult = {
  ok: boolean;
  error?: string;
  /** Set when signup succeeds but email confirmation is required (no session yet). */
  needsEmailConfirmation?: boolean;
};

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<AuthResult>;
  register: (input: RegisterInput) => Promise<AuthResult>;
  loginWithProvider: (provider: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

function makeAvatar(seed: string) {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/100/100`;
}

async function buildAuthUser(
  supabase: ReturnType<typeof createClient>,
  user: User,
): Promise<AuthUser> {
  const query = supabase
    .from("profiles")
    .select("username, avatar_url, level_label")
    .eq("id", user.id)
    .maybeSingle();

  const timeoutMs = 8000;
  let profile: {
    username?: string | null;
    avatar_url?: string | null;
    level_label?: string | null;
  } | null = null;

  try {
    const result = await Promise.race([
      query,
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("profile-timeout")), timeoutMs);
      }),
    ]);
    profile = result.error ? null : result.data;
  } catch {
    profile = null;
  }

  const username =
    (profile?.username as string | undefined)?.trim() ||
    user.email?.split("@")[0] ||
    "User";

  const rawAvatar = (profile?.avatar_url as string | undefined)?.trim();
  const avatar = rawAvatar || makeAvatar(username);

  const levelLabel =
    (profile?.level_label as string | undefined)?.trim() || "Lvl 1 Whisperer";

  return {
    id: user.id,
    email: user.email ?? "",
    username,
    avatar,
    levelLabel,
  };
}

function mapProviderKey(iconName: string): "google" | "github" | "twitter" | null {
  const key = iconName.toLowerCase();
  if (key === "chrome") return "google";
  if (key === "github") return "github";
  if (key === "twitter") return "twitter";
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const supabase = createClient();
    let alive = true;

    async function applySession(session: { user: User } | null) {
      if (!session?.user) {
        setUser(null);
        return;
      }
      try {
        setUser(await buildAuthUser(supabase, session.user));
      } catch {
        setUser(null);
      }
    }

    async function syncSession() {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        if (!alive) return;
        if (error) {
          setUser(null);
          return;
        }
        await applySession(session);
      } catch {
        if (alive) setUser(null);
      } finally {
        if (alive) setIsLoading(false);
      }
    }

    void syncSession();

    // Defer async work: Supabase recommends not blocking onAuthStateChange on long async
    // (can stall refresh); also avoids racing Strict Mode cleanup vs setIsLoading.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      queueMicrotask(() => {
        if (!alive) return;
        void (async () => {
          await applySession(session);
          setIsLoading(false);
        })();
      });
    });

    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = React.useCallback(async (input: LoginInput): Promise<AuthResult> => {
    const supabase = createClient();
    const email = input.email.trim().toLowerCase();
    const password = input.password.trim();
    if (!email || !password) {
      return { ok: false, error: "Email and password are required." };
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (!data.user) {
      return { ok: false, error: "Sign-in failed." };
    }
    setUser(await buildAuthUser(supabase, data.user));
    return { ok: true };
  }, []);

  const register = React.useCallback(async (input: RegisterInput): Promise<AuthResult> => {
    const supabase = createClient();
    const email = input.email.trim().toLowerCase();
    const password = input.password.trim();

    if (!email || !password) {
      return { ok: false, error: "Email and password are required." };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    if (!data.user) {
      return { ok: false, error: "Sign-up failed." };
    }

    if (!data.session) {
      return { ok: true, needsEmailConfirmation: true };
    }

    setUser(await buildAuthUser(supabase, data.user));
    return { ok: true };
  }, []);

  const loginWithProvider = React.useCallback(async (provider: string): Promise<AuthResult> => {
    const oauth = mapProviderKey(provider);
    if (!oauth) {
      return { ok: false, error: "This sign-in method is not available." };
    }

    const supabase = createClient();
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const { error } = await supabase.auth.signInWithOAuth({
      provider: oauth,
      options: {
        redirectTo: `${origin}/auth/callback`,
      },
    });

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  }, []);

  const logout = React.useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({ user, isLoading, login, register, loginWithProvider, logout }),
    [user, isLoading, login, register, loginWithProvider, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
