import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, tokenStorage, ApiError } from "../lib/api";

export type Role = "admin" | "owner" | "renter";
export type Status = "pending" | "approved" | "rejected";

export interface Profile {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  status: Status;
  role: Role;
  roles: Role[];
  referralCode?: string | null;
  referral_code?: string | null;
}

export interface UserSession {
  accessToken: string;
}

interface AuthResponse {
  user: Profile;
  accessToken: string;
  refreshToken: string;
}

type AuthState = {
  session: UserSession | null;
  user: Profile | null;
  profile: Profile | null;
  role: Role | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (args: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    role?: Role;
    referralCode?: string;
  }) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<UserSession | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    try {
      const res = await api.get<Profile>("/users/me");
      if (res.success && res.data) {
        const p: Profile = {
          ...res.data,
          referral_code: res.data.referralCode || res.data.referral_code || null,
        };
        setProfile(p);
      }
    } catch {
      setProfile(null);
      setSession(null);
      await tokenStorage.clearTokens();
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const token = await tokenStorage.getAccessToken();
        if (token) {
          setSession({ accessToken: token });
          await loadProfile();
        }
      } catch {
        // Ignored
      } finally {
        setLoading(false);
      }
    })();
  }, [loadProfile]);

  const role: Role | null = profile?.role ?? null;

  const value: AuthState = {
    session,
    user: profile,
    profile,
    role,
    loading,
    signIn: async (email, password) => {
      try {
        const res = await api.post<AuthResponse>("/auth/login", { email, password });
        if (!res.success || !res.data) {
          return { error: res.message || "Failed to sign in" };
        }

        const { user: u, accessToken, refreshToken } = res.data;
        await tokenStorage.setTokens({ accessToken, refreshToken });

        setSession({ accessToken });
        const p: Profile = {
          ...u,
          referral_code: u.referralCode || u.referral_code || null,
        };
        setProfile(p);
        return {};
      } catch (err: unknown) {
        const msg = err instanceof ApiError ? err.message : (err as Error).message;
        return { error: msg || "Failed to sign in" };
      }
    },
    signUp: async ({ email, password, name, phone, role: roleReq, referralCode }) => {
      try {
        const res = await api.post<AuthResponse>("/auth/register", {
          email,
          password,
          name,
          phone: phone || undefined,
          role: roleReq || "renter",
          referralCode: referralCode || undefined,
        });

        if (!res.success || !res.data) {
          return { error: res.message || "Failed to sign up" };
        }

        const { user: u, accessToken, refreshToken } = res.data;
        await tokenStorage.setTokens({ accessToken, refreshToken });

        setSession({ accessToken });
        const p: Profile = {
          ...u,
          referral_code: u.referralCode || u.referral_code || null,
        };
        setProfile(p);
        return {};
      } catch (err: unknown) {
        const msg = err instanceof ApiError ? err.message : (err as Error).message;
        return { error: msg || "Failed to sign up" };
      }
    },
    signOut: async () => {
      try {
        const refreshToken = await tokenStorage.getRefreshToken();
        if (refreshToken) {
          await api.post("/auth/logout", { refreshToken });
        }
      } catch {
        // Ignore logout errors
      } finally {
        await tokenStorage.clearTokens();
        setSession(null);
        setProfile(null);
      }
    },
    refresh: async () => {
      await loadProfile();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
