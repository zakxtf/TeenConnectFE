import { useEffect } from "react";
import { setApiTokenProvider } from "@/api/client";
import { useAuth } from "@/hooks/use-auth";

export function ApiAuthProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();

  useEffect(() => {
    setApiTokenProvider(() => session?.access_token ?? null);
  }, [session?.access_token]);

  return children;
}
