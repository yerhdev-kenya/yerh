import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/client";

export type UserRole = "entrepreneur" | "mentor" | "admin" | "complementor";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  onboarded: boolean;
}

interface ProfilePatch {
  full_name?: string;
  phone?: string;
  age_range?: string;
  onboarded?: boolean;
}

interface AuthCtx {
  user: AppUser | null;
  loading: boolean;
  signInWithPassword: (email: string, password: string) => Promise<AppUser>;
  signUpWithPassword: (email: string, password: string, fullName: string) => Promise<AppUser | null>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (patch: ProfilePatch) => Promise<void>;
  demoLogin: (role: UserRole) => Promise<AppUser>;
}

// Maps the app's simplified role to the seeded `roles.name` values (see supabase/seed.sql).
const DB_TO_ROLE: Record<string, UserRole> = {
  youth_entrepreneur: "entrepreneur",
  incubation_participant: "entrepreneur",
  guest_public: "entrepreneur",
  mentor: "mentor",
  complementor: "complementor",
  platform_admin: "admin",
  moderator: "admin",
  me_officer: "admin",
  trainer_facilitator: "admin",
};

const Ctx = createContext<AuthCtx | null>(null);

async function loadAppUser(session: Session): Promise<AppUser> {
  const [{ data: profile }, { data: roleRows }] = await Promise.all([
    supabase.from("profiles").select("full_name, onboarded").eq("id", session.user.id).single(),
    supabase
      .from("user_roles")
      .select("roles(name)")
      .eq("user_id", session.user.id)
      .returns<{ roles: { name: string } | null }[]>(),
  ]);

  const dbRoleName = roleRows?.[0]?.roles?.name;

  return {
    id: session.user.id,
    email: session.user.email ?? "",
    name: profile?.full_name ?? session.user.email ?? "YERH Member",
    role: DB_TO_ROLE[dbRoleName ?? ""] ?? "entrepreneur",
    onboarded: profile?.onboarded ?? false,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const savedDemo = localStorage.getItem("mock_demo_user");
    if (savedDemo) {
      setUser(JSON.parse(savedDemo));
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const appUser = session ? await loadAppUser(session) : null;
      if (active) {
        setUser(appUser);
        setLoading(false);
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const appUser = session ? await loadAppUser(session) : null;
      if (active) setUser(appUser);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signInWithPassword: AuthCtx["signInWithPassword"] = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const appUser = await loadAppUser(data.session);
    setUser(appUser);
    return appUser;
  };

  const signUpWithPassword: AuthCtx["signUpWithPassword"] = async (email, password, fullName) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    if (!data.session) return null; // email confirmation required
    const appUser = await loadAppUser(data.session);
    setUser(appUser);
    return appUser;
  };

  const signInWithGoogle: AuthCtx["signInWithGoogle"] = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/onboarding` },
    });
    if (error) throw error;
  };

  const signOut: AuthCtx["signOut"] = async () => {
    localStorage.removeItem("mock_demo_user");
    await supabase.auth.signOut();
    setUser(null);
  };

  const updateProfile: AuthCtx["updateProfile"] = async (patch) => {
    // Resolve the current user from Supabase directly rather than the `user` state
    // closure, which can still be stale (e.g. right after signUpWithPassword resolves
    // but before this component re-renders with the freshly-set user).
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    if (!authUser) return;

    const { error } = await supabase.from("profiles").update(patch).eq("id", authUser.id);
    if (error) throw error;

    setUser((u) =>
      u
        ? {
            ...u,
            name: patch.full_name ?? u.name,
            onboarded: patch.onboarded ?? u.onboarded,
          }
        : u,
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="size-10 animate-pulse rounded-full bg-gold" />
      </div>
    );
  }

  const demoLogin: AuthCtx["demoLogin"] = async (role) => {
    const mockUser: AppUser = {
      id: `demo-${role}-123`,
      name: role.charAt(0).toUpperCase() + role.slice(1) + " Demo",
      email: `${role}@demo.com`,
      role,
      onboarded: true,
    };
    setUser(mockUser);
    localStorage.setItem("mock_demo_user", JSON.stringify(mockUser));
    return mockUser;
  };

  return (
    <Ctx.Provider
      value={{ user, loading, signInWithPassword, signUpWithPassword, signInWithGoogle, signOut, updateProfile, demoLogin }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be inside AuthProvider");
  return v;
}
