import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

export type UserRole = "entrepreneur" | "mentor" | "admin" | "complementor";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  onboarded: boolean;
  avatar_url?: string;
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
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check localStorage on mount
    const saved = localStorage.getItem("mock_user");
    if (saved) {
      setUser(JSON.parse(saved));
    }
    setLoading(false);
  }, []);

  const signInWithPassword: AuthCtx["signInWithPassword"] = async (email, password) => {
    const mockUser: AppUser = {
      id: "mock-123",
      email,
      name: email.split("@")[0],
      role: "entrepreneur",
      onboarded: false,
    };
    setUser(mockUser);
    localStorage.setItem("mock_user", JSON.stringify(mockUser));
    return mockUser;
  };

  const signUpWithPassword: AuthCtx["signUpWithPassword"] = async (email, password, fullName) => {
    const mockUser: AppUser = {
      id: "mock-123",
      email,
      name: fullName,
      role: "entrepreneur",
      onboarded: false,
    };
    setUser(mockUser);
    localStorage.setItem("mock_user", JSON.stringify(mockUser));
    return mockUser;
  };

  const signInWithGoogle: AuthCtx["signInWithGoogle"] = async () => {
    const mockUser: AppUser = {
      id: "mock-123",
      email: "google@example.com",
      name: "Google User",
      role: "entrepreneur",
      onboarded: false,
    };
    setUser(mockUser);
    localStorage.setItem("mock_user", JSON.stringify(mockUser));
  };

  const signOut: AuthCtx["signOut"] = async () => {
    setUser(null);
    localStorage.removeItem("mock_user");
  };

  const updateProfile: AuthCtx["updateProfile"] = async (patch) => {
    if (user) {
      const updated = { ...user, ...patch, name: patch.full_name || user.name, onboarded: patch.onboarded ?? user.onboarded };
      setUser(updated);
      localStorage.setItem("mock_user", JSON.stringify(updated));
    }
  };

  return (
    <Ctx.Provider value={{ user, loading, signInWithPassword, signUpWithPassword, signInWithGoogle, signOut, updateProfile }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
