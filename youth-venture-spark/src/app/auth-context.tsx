import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/client";
import type { Profile, ProfileUpdate } from "@/lib/rows";

// The role names seeded in supabase/seed.sql, consolidated to the six the
// platform actually operates with (migration 20260819090000). Investor and
// Partner both map to `complementor`, distinguished by
// complementor_profiles.org_type rather than by separate roles.
export type DbRoleName =
  | "guest_public"
  | "youth_entrepreneur"
  | "mentor"
  | "complementor"
  | "content_manager"
  | "platform_admin";

const ADMIN_PORTAL_ROLES: DbRoleName[] = ["platform_admin", "content_manager"];

/** Roles that have a dashboard. Guests browse only until an application is approved. */
const ROLE_PRIORITY: Record<DbRoleName, number> = {
  platform_admin: 6,
  content_manager: 5,
  mentor: 4,
  complementor: 3,
  youth_entrepreneur: 2,
  guest_public: 1,
};

const DASHBOARD_ROLES: DbRoleName[] = [
  "youth_entrepreneur",
  "mentor",
  "complementor",
  "content_manager",
  "platform_admin",
];

export interface AppUser {
  id: string;
  email: string;
  profile: Profile;
  role: DbRoleName;
  permissions: Set<string>;
  canAccessAdminPortal: boolean;
  isPlatformAdmin: boolean;
  /** False for guest_public — they must apply for a role and be approved first. */
  hasDashboard: boolean;
}

interface AuthCtx {
  user: AppUser | null;
  loading: boolean;
  signInWithPassword: (email: string, password: string) => Promise<AppUser>;
  signUpWithPassword: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<AppUser | null>;
  signInWithGoogle: (intent?: "login" | "signup") => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (patch: ProfileUpdate) => Promise<void>;
  refreshUser: () => Promise<void>;
  hasPermission: (permissionName: string) => boolean;
}

const Ctx = createContext<AuthCtx | null>(null);

/** Set before a login-intent Google OAuth redirect; consumed on the callback. */
export const GOOGLE_LOGIN_ONLY_KEY = "yerh_google_login_only";
/** Set when a login-only Google attempt hit a non-existent account. */
export const GOOGLE_NO_ACCOUNT_KEY = "yerh_google_no_account";

/** An auth user created this recently arrived via the OAuth round-trip just now. */
const NEW_ACCOUNT_WINDOW_MS = 2 * 60 * 1000;
const AUTH_INIT_TIMEOUT_MS = 6000;
const LEGACY_PROJECT_REF = "bxkeegvzuzbkykluaxzp";

function clearLegacySupabaseStorage() {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.includes(LEGACY_PROJECT_REF)) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // ignore storage access issues
  }
}

function hasOAuthCallbackParams(): boolean {
  if (typeof window === "undefined") return false;
  const search = new URLSearchParams(window.location.search);
  return search.has("code") || window.location.hash.includes("access_token=");
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error("Auth initialization timed out")), ms);
    promise.then(
      (val) => {
        window.clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        window.clearTimeout(timer);
        reject(err);
      },
    );
  });
}

function isBrandNewAuthUser(session: Session): boolean {
  const created = session.user.created_at ? Date.parse(session.user.created_at) : 0;
  return created > 0 && Date.now() - created < NEW_ACCOUNT_WINDOW_MS;
}

/**
 * Rejects a login-intent Google sign-in for a Google identity that has never
 * created a YERH account: sign back out and flag the login page to explain.
 * Returns true when the session was rejected.
 */
async function rejectNewGoogleLogin(session: Session): Promise<boolean> {
  if (localStorage.getItem(GOOGLE_LOGIN_ONLY_KEY) !== "1") return false;
  localStorage.removeItem(GOOGLE_LOGIN_ONLY_KEY);
  if (!isBrandNewAuthUser(session)) return false;
  localStorage.setItem(GOOGLE_NO_ACCOUNT_KEY, "1");
  await supabase.auth.signOut();
  return true;
}

class SuspendedAccountError extends Error {
  constructor() {
    super("This account has been suspended. Contact a YERH administrator for help.");
  }
}

async function loadAppUser(session: Session): Promise<AppUser> {
  const uid = session.user.id;

  const [{ data: profile, error: profileError }, { data: roleRows }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", uid).single(),
    supabase.from("user_roles").select("role_id, roles(name)").eq("user_id", uid),
  ]);

  if (profileError || !profile) {
    throw new Error("Could not load your profile. Please try signing in again.");
  }
  if (!profile.is_active) {
    await supabase.auth.signOut();
    throw new SuspendedAccountError();
  }

  const meta = session.user.user_metadata ?? {};
  const backfill: { profile_photo_url?: string; phone?: string; gender?: string } = {};

  // Sync Google avatar if missing in profile
  if (!profile.profile_photo_url && meta.avatar_url) {
    backfill.profile_photo_url = meta.avatar_url;
  }
  // Accounts pre-created by an admin carry phone/gender in user metadata;
  // copy them onto the profile the first time the user signs in.
  if (!profile.phone && typeof meta.phone === "string" && meta.phone) {
    backfill.phone = meta.phone;
  }
  const GENDERS = ["male", "female", "other", "prefer_not_to_say"];
  if (!profile.gender && GENDERS.includes(meta.gender)) {
    backfill.gender = meta.gender;
  }
  if (Object.keys(backfill).length) {
    Object.assign(profile, backfill);
    supabase.from("profiles").update(backfill).eq("id", uid).then();
  }

  const assignedRoles = (roleRows ?? [])
    .map((r) => ({
      roleId: r.role_id,
      roleName: r.roles?.name as DbRoleName | undefined,
    }))
    .filter(
      (r): r is { roleId: number; roleName: DbRoleName } =>
        !!r.roleName && r.roleName in ROLE_PRIORITY,
    );

  // Pick the highest-priority role deterministically so multi-role accounts
  // never downgrade due to arbitrary row order.
  assignedRoles.sort((a, b) => ROLE_PRIORITY[b.roleName] - ROLE_PRIORITY[a.roleName]);

  // Default to guest_public: an unrecognised or missing role should grant the
  // least access, never a dashboard.
  const roleName: DbRoleName = assignedRoles[0]?.roleName ?? "guest_public";
  const roleIds = Array.from(new Set(assignedRoles.map((r) => r.roleId)));

  let permissions = new Set<string>();
  if (roleIds.length > 0) {
    const { data: permRows } = await supabase
      .from("role_permissions")
      .select("permissions(name)")
      .in("role_id", roleIds);
    permissions = new Set(
      (permRows ?? []).map((r) => r.permissions?.name).filter((n): n is string => !!n),
    );
  }

  return {
    id: uid,
    email: session.user.email ?? "",
    profile,
    role: roleName,
    permissions,
    canAccessAdminPortal: ADMIN_PORTAL_ROLES.includes(roleName),
    isPlatformAdmin: roleName === "platform_admin",
    hasDashboard: DASHBOARD_ROLES.includes(roleName),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let reqSeq = 0;
    let oauthFallbackTimer: number | null = null;

    clearLegacySupabaseStorage();

    function clearOAuthFallback() {
      if (oauthFallbackTimer !== null) {
        window.clearTimeout(oauthFallbackTimer);
        oauthFallbackTimer = null;
      }
    }

    async function syncSession(session: Session | null, keepLoadingOnOAuth = false) {
      const seq = ++reqSeq;
      let deferredForOAuth = false;
      try {
        if (!session) {
          if (keepLoadingOnOAuth && hasOAuthCallbackParams()) {
            deferredForOAuth = true;
            clearOAuthFallback();
            oauthFallbackTimer = window.setTimeout(() => {
              if (active && seq === reqSeq) setLoading(false);
            }, AUTH_INIT_TIMEOUT_MS);
            return;
          }
          if (active && seq === reqSeq) setUser(null);
          return;
        }
        clearOAuthFallback();
        if (await rejectNewGoogleLogin(session)) {
          if (active && seq === reqSeq) setUser(null);
          return;
        }
        const appUser = await withTimeout(loadAppUser(session), AUTH_INIT_TIMEOUT_MS);
        if (active && seq === reqSeq) setUser(appUser);
      } catch {
        if (active && seq === reqSeq) setUser(null);
      } finally {
        if (active && seq === reqSeq && !deferredForOAuth) {
          clearOAuthFallback();
          setLoading(false);
        }
      }
    }

    withTimeout(supabase.auth.getSession(), AUTH_INIT_TIMEOUT_MS)
      .then(({ data: { session } }) => syncSession(session, true))
      .catch(() => {
        if (active) {
          clearOAuthFallback();
          setUser(null);
          setLoading(false);
        }
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        reqSeq++;
        clearOAuthFallback();
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }
      // Defer Supabase queries out of the auth lock callback to prevent client deadlocks.
      window.setTimeout(() => {
        if (active) void syncSession(session);
      }, 0);
    });

    return () => {
      active = false;
      clearOAuthFallback();
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signInWithPassword: AuthCtx["signInWithPassword"] = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const appUser = await loadAppUser(data.session);
    setUser(appUser);
    setLoading(false);
    return appUser;
  };

  const signUpWithPassword: AuthCtx["signUpWithPassword"] = async (email, password, fullName) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    // With email confirmations on, Supabase does not error for an existing email:
    // it returns a placeholder user with no identities and sends no email.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw Object.assign(new Error("User already registered"), { code: "user_already_exists" });
    }
    if (!data.session) return null; // email confirmation required
    const appUser = await loadAppUser(data.session);
    setUser(appUser);
    setLoading(false);
    return appUser;
  };

  const signInWithGoogle: AuthCtx["signInWithGoogle"] = async (intent = "signup") => {
    if (intent === "login") {
      // Marker checked after the OAuth round-trip: a brand-new auth user means
      // this Google account has no YERH account, so we refuse the sign-in.
      localStorage.setItem(GOOGLE_LOGIN_ONLY_KEY, "1");
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/dashboard` },
      // Configured supabase OAuth redirect URL
    });
    if (error) {
      localStorage.removeItem(GOOGLE_LOGIN_ONLY_KEY);
      throw error;
    }
  };

  const signOut: AuthCtx["signOut"] = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn("Server signOut failed, clearing local auth state:", err);
    } finally {
      setUser(null);
      try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const key = localStorage.key(i);
          if (key && (key.startsWith("sb-") || key.includes("supabase.auth.token"))) {
            localStorage.removeItem(key);
          }
        }
      } catch {
        // ignore storage access issues
      }
    }
  };

  const updateProfile: AuthCtx["updateProfile"] = async (patch) => {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    if (!authUser) return;

    const { data: updated, error } = await supabase
      .from("profiles")
      .update(patch as any)
      .eq("id", authUser.id)
      .select("*")
      .single();
    if (error) throw error;

    setUser((u) => (u && updated ? { ...u, profile: updated } : u));
  };

  const refreshUser = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      setUser(null);
      return;
    }
    const appUser = await loadAppUser(session);
    setUser(appUser);
  }, []);

  const hasPermission = useCallback(
    (permissionName: string) =>
      !!user && (user.isPlatformAdmin || user.permissions.has(permissionName)),
    [user],
  );

  return (
    <Ctx.Provider
      value={{
        user,
        loading,
        signInWithPassword,
        signUpWithPassword,
        signInWithGoogle,
        signOut,
        updateProfile,
        refreshUser,
        hasPermission,
      }}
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
