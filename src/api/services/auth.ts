import { apiRequest } from "@/api/client";
import { setTokens, clearTokens } from "@/api/auth-token";
import type {
  AuthResponse,
  AuthUser,
  LoginRequest,
  RefreshResponse,
  RegisterRequest,
} from "@/api/types/auth";

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  const result = await apiRequest<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: data,
    auth: false,
  });
  setTokens(result.accessToken, result.refreshToken);
  return result;
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const result = await apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: data,
    auth: false,
  });
  setTokens(result.accessToken, result.refreshToken);
  return result;
}

export async function refreshSession(): Promise<RefreshResponse | null> {
  const { getRefreshToken } = await import("@/api/auth-token");
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const result = await apiRequest<RefreshResponse>("/api/auth/refresh", {
      method: "POST",
      body: { refreshToken },
      auth: false,
      retries: 0,
    });
    setTokens(result.accessToken, result.refreshToken);
    return result;
  } catch {
    clearTokens();
    return null;
  }
}

export async function logout(): Promise<void> {
  const { getRefreshToken } = await import("@/api/auth-token");
  const refreshToken = getRefreshToken();
  try {
    await apiRequest<{ loggedOut: boolean }>("/api/auth/logout", {
      method: "POST",
      body: refreshToken ? { refreshToken } : {},
    });
  } catch {
    /* still clear local session */
  }
  clearTokens();
}

export async function getMe(signal?: AbortSignal): Promise<AuthUser> {
  return apiRequest<AuthUser>("/api/auth/me", { signal });
}

export async function googleOAuth(body: {
  code: string;
  redirectUri: string;
  role?: "employee" | "employer";
}): Promise<AuthResponse> {
  const result = await apiRequest<AuthResponse>("/api/auth/oauth/google", {
    method: "POST",
    body,
    auth: false,
  });
  setTokens(result.accessToken, result.refreshToken);
  return result;
}
