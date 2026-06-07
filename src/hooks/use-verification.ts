import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mapApiVerificationToVerification } from "@/api/mappers/verification";
import { queryKeys } from "@/api/query-keys";
import { getMyVerification, submitVerificationRequest } from "@/api/services/verification";
import type { SubmitVerificationRequest } from "@/api/types";
import { ApiError } from "@/api/errors";
import { useAuth } from "@/hooks/use-auth";

export type AccountRole = "employee" | "employer";

export type Verification = {
  role: AccountRole;
  fullName: string;
  country: string;
  idNumber: string;
  selfiePreview: string;
  verifiedAt: string;
  status?: "pending_review" | "approved" | "rejected";
  isVerified?: boolean;
  dob?: string;
  age?: number;
  tier?: "minor-restricted" | "minor-standard" | "young-adult";
  guardianName?: string;
  guardianEmail?: string;
  guardianConsent?: boolean;
  companyName?: string;
  companyRole?: string;
  workEmail?: string;
  businessRegNumber?: string;
};

const OPEN_EVENT = "teenconnect:open-verification";
const RESET_EVENT = "teenconnect:reset-verification";
const DISMISS_KEY = "teenconnect.verification.dismissed";

export function openVerification() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(OPEN_EVENT));
}

export function resetVerification() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(DISMISS_KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(RESET_EVENT));
}

export { OPEN_EVENT, RESET_EVENT, DISMISS_KEY };

export function useVerification() {
  const { session, user } = useAuth();
  const queryClient = useQueryClient();
  const isAuthenticated = !!session;

  const query = useQuery({
    queryKey: queryKeys.verification.mine,
    queryFn: ({ signal }) => getMyVerification(signal),
    enabled: isAuthenticated,
    staleTime: 30_000,
    retry: (count, error) => {
      if (error instanceof ApiError && (error.isUnauthorized || error.isNotFound)) return false;
      return count < 2;
    },
  });

  const fullName =
    (typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : undefined) ??
    (typeof user?.user_metadata?.fullName === "string" ? user.user_metadata.fullName : undefined) ??
    "";

  const verification = query.data
    ? mapApiVerificationToVerification(query.data, typeof fullName === "string" ? fullName : "")
    : null;

  const submitMutation = useMutation({
    mutationFn: (body: SubmitVerificationRequest) => submitVerificationRequest(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.verification.mine });
    },
  });

  return {
    verification,
    isLoading: isAuthenticated && query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    submitVerification: submitMutation.mutateAsync,
    isSubmitting: submitMutation.isPending,
    requestOpen: openVerification,
    reset: () => {
      queryClient.removeQueries({ queryKey: queryKeys.verification.mine });
      resetVerification();
    },
  };
}
