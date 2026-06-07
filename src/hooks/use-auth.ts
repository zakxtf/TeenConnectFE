import { useCallback, useEffect, useState } from "react";
import type { AuthUser } from "@/api/types/auth";
import { getAccessToken, subscribeTokens, clearTokens } from "@/api/auth-token";
import { getMe, login as apiLogin, logout as apiLogout, register as apiRegister } from "@/api/services/auth";
import type { LoginRequest, RegisterRequest } from "@/api/types/auth";
import { ApiError } from "@/api/errors";

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const me = await getMe();
      setUser(me);
    } catch (err) {
      if (err instanceof ApiError && err.isUnauthorized) {
        clearTokens();
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUser();
    return subscribeTokens(() => {
      void loadUser();
    });
  }, [loadUser]);

  const accessToken = getAccessToken();
  const session = accessToken ? { access_token: accessToken } : null;

  return {
    user,
    session,
    isAuthenticated: !!user && !!accessToken,
    loading,
    login: async (email: string, password: string) => {
      const result = await apiLogin({ email, password } satisfies LoginRequest);
      setUser(result.user);
      return result;
    },
    register: async (data: RegisterRequest) => {
      const result = await apiRegister(data);
      setUser(result.user);
      return result;
    },
    logout: async () => {
      await apiLogout();
      setUser(null);
      return { error: null as { message: string } | null };
    },
    refreshUser: loadUser,
    signOut: async () => {
      await apiLogout();
      setUser(null);
      return { error: null as { message: string } | null };
    },
  };
}
