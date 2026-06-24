import {
  clearStoredTokens,
  getStoredAccessToken,
  getStoredRefreshToken,
  setStoredTokens,
} from "@/api/auth-storage";

type TokenListener = () => void;

const listeners = new Set<TokenListener>();

export function subscribeTokens(listener: TokenListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify() {
  listeners.forEach((l) => l());
}

export function getAccessToken(): string | null {
  return getStoredAccessToken();
}

export function getRefreshToken(): string | null {
  return getStoredRefreshToken();
}

export function setTokens(access: string, refresh: string): void {
  setStoredTokens(access, refresh);
  notify();
}

export function clearTokens(): void {
  clearStoredTokens();
  notify();
}
