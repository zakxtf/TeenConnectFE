import type { ApiVerificationState } from "@/api/types";
import type { Verification } from "@/hooks/use-verification";

export function mapApiVerificationToVerification(
  api: ApiVerificationState,
  fullName?: string,
): Verification | null {
  if (!api) return null;

  const isApproved = api.status === "approved";

  return {
    role: api.role,
    fullName: fullName ?? "",
    country: api.country,
    idNumber: "",
    selfiePreview: "",
    verifiedAt: api.verifiedAt ?? (isApproved ? new Date().toISOString() : ""),
    age: api.age ?? undefined,
    tier: api.tier,
    guardianEmail: api.guardianEmail ?? undefined,
    status: api.status,
    isVerified: isApproved,
  };
}
