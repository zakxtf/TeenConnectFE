import { useEffect } from "react";
import { getAccessToken, subscribeTokens } from "@/api/auth-token";
import { setApiTokenProvider } from "@/api/client";

export function ApiAuthProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    setApiTokenProvider(() => getAccessToken());
    return subscribeTokens(() => {
      setApiTokenProvider(() => getAccessToken());
    });
  }, []);

  return children;
}
