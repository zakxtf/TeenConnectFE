import { apiRequest } from "@/api/client";
import type { ApiVerificationState, SubmitVerificationRequest } from "@/api/types";

export async function getMyVerification(signal?: AbortSignal) {
  return apiRequest<ApiVerificationState | null>("/api/Verification/me", { signal });
}

export async function submitVerificationRequest(body: SubmitVerificationRequest, signal?: AbortSignal) {
  return apiRequest<{
    requestId: string | number;
    status: string;
    submittedAt: string;
  }>("/api/Verification/requests", {
    method: "POST",
    body,
    signal,
  });
}
