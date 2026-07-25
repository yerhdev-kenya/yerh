import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type UserRole = "entrepreneur" | "mentor" | "admin" | "complementor";

export interface MockUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  category?: string;
  institution?: string;
  ageGroup?: string;
  phone?: string;
  onboarded?: boolean;
}

interface AuthCtx {
  user: MockUser | null;
  signIn: (email: string, role?: UserRole) => MockUser;
  signOut: () => void;
  updateUser: (patch: Partial<MockUser>) => void;
}

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "yerh_user_v1";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MockUser | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as MockUser) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) localStorage.setItem(KEY, JSON.stringify(user));
    else localStorage.removeItem(KEY);
  }, [user]);

  const signIn: AuthCtx["signIn"] = (email, role = "entrepreneur") => {
    const name = email
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const u: MockUser = {
      id: crypto.randomUUID(),
      email,
      name: name || "YERH Member",
      role,
      onboarded: true,
    };
    setUser(u);
    return u;
  };

  const signOut = () => setUser(null);
  const updateUser: AuthCtx["updateUser"] = (patch) => setUser((u) => (u ? { ...u, ...patch } : u));

  return <Ctx.Provider value={{ user, signIn, signOut, updateUser }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be inside AuthProvider");
  return v;
}
