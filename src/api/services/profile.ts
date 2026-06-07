import { apiRequest } from "@/api/client";
import type { ApiProfile, ProfileUpdateRequest } from "@/api/types";

export async function getMyProfile(signal?: AbortSignal) {
  return apiRequest<ApiProfile | null>("/api/me/profile", { signal });
}

export async function updateMyProfile(body: ProfileUpdateRequest, signal?: AbortSignal) {
  return apiRequest<ApiProfile>("/api/me/profile", {
    method: "PUT",
    body,
    signal,
  });
}
