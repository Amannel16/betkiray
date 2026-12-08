import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api, setAccessToken, getAccessToken, onAuthFailed } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { useToast } from "@/hooks/use-toast";
import { AppRole, ApprovalStatus, UserProfile } from "@yegnabet/shared";

export interface Profile {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  avatar_url: string | null;
  status: ApprovalStatus;
  referral_code: string | null;
  referred_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  session: { access_token: string } | null;
  profile: Profile | null;
  role: AppRole | null;
  isLoading: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  isRenter: boolean;
  isApproved: boolean;
  signUp: (
    email: string,
    password: string,
    name: string,
    role: AppRole,
    phone?: string,
    referralCode?: string
  ) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const loadMe = async (): Promise<boolean> => {
    try {
      const res = await api.get<{ success: boolean; data: UserProfile }>("/users/me");
      const u = res.data;
      setUser({
        id: u.id,
        email: u.email,
        name: u.name,
        phone: u.phone,
      });
      setProfile({
        id: u.id,
        email: u.email,
        name: u.name,
        phone: u.phone ?? null,
        avatar_url: u.avatarUrl ?? null,
        status: u.status,
        referral_code: u.referralCode,
        referred_by: u.referredBy ?? null,
        created_at: u.createdAt,
        updated_at: u.updatedAt,
      });
      setRole(u.role);
      return true;
    } catch {
      realtime.disconnect();
      setUser(null);
      setProfile(null);
      setRole(null);
      return false;
    }
  };

  useEffect(() => {
    onAuthFailed(() => {
      realtime.disconnect();
      setUser(null);
      setProfile(null);
      setRole(null);
    });

    const initAuth = async () => {
      if (getAccessToken()) {
        await loadMe();
      } else {
        // Try refreshing using cookie
        try {
          const res = await api.post("/auth/refresh", {});
            const token = res?.data?.accessToken || res?.accessToken;
            if (token) {
              setAccessToken(token);
              await loadMe();
            }
          } catch {
            // No active session
          }
        }
      setIsLoading(false);
      };

      initAuth();
    }, []);

  const signUp = async (
    email: string,
    password: string,
    name: string,
    role: AppRole,
    referralCode?: string
  ) => {
    try {
      const res = await api.post("/auth/register", {
        email,
        password,
        name,
        role,
        phone: phone || undefined,
        referralCode: referralCode ? referralCode.trim().toUpperCase() : undefined,
      });

        const token = res?.data?.accessToken || res?.accessToken;
        if (token) {
          setAccessToken(token);
          await loadMe();
        }

        toast({
          title: "Account created!",
          description: "Your account is pending admin approval.",
        });

        return { error: null };
      } catch (error: any) {
        return { error: error instanceof Error ? error : new Error(String(error)) };
      }
    };

    const signIn = async (email: string, password: string) => {
      try {
        const res = await api.post("/auth/login", {
          email,
          password,
        });

          const token = res?.data?.accessToken || res?.accessToken;
          if (token) {
            setAccessToken(token);
            await loadMe();
          }

          return { error: null };
        } catch (error: any) {
          return { error: error instanceof Error ? error : new Error(String(error)) };
        }
      };

      const signOut = async () => {
        try {
          await api.post("/auth/logout", {});
        } catch {
          // Ignore network errors on logout
        } finally {
          setAccessToken(null);
          realtime.disconnect();
          setUser(null);
          setProfile(null);
          setRole(null);
        }
      };

      const value: AuthContextType = {
        user,
        session: getAccessToken() ? { access_token: getAccessToken()! } : null,
        profile,
        role,
        isLoading,
        isAdmin: role === AppRole.ADMIN,
        isOwner: role === AppRole.OWNER,
        isRenter: role === AppRole.RENTER,
        isApproved: profile?.status === ApprovalStatus.APPROVED,
        signUp,
        signIn,
        signOut,
        refreshProfile: loadMe as any,
      };

      return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
    };

    export const useAuth = () => {
      const context = useContext(AuthContext);
      if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
      }
      return context;
    };
