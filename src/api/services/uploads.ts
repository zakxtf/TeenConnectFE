import { apiConfig } from "@/api/config";
import { getAccessToken } from "@/api/auth-token";
import { ApiError } from "@/api/errors";
import type { ApiSuccessEnvelope } from "@/api/types";

export async function uploadVerificationImage(
  file: File,
  type: "selfie" | "id_document",
): Promise<{ url: string; uploadId: string }> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", type);

  const token = getAccessToken();
  const res = await fetch(`${apiConfig.baseUrl}/api/uploads/verification`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      json && typeof json === "object" && "message" in json
        ? String((json as { message?: string }).message)
        : res.statusText;
    throw new ApiError(message || "Upload failed", { status: res.status });
  }

  if (json && typeof json === "object" && "data" in json) {
    return (json as ApiSuccessEnvelope<{ url: string; uploadId: string }>).data;
  }

  return json as { url: string; uploadId: string };
}
