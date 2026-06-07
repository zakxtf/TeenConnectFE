import { apiRequest } from "@/api/client";
import type { ApiConversation, ApiMessage, Paginated } from "@/api/types";

export async function listConversations(page = 1, pageSize = 20, signal?: AbortSignal) {
  const data = await apiRequest<Paginated<ApiConversation> | ApiConversation[] | null>(
    "/api/Messages",
    { params: { page, pageSize }, signal },
  );

  if (!data) {
    return { items: [], page, pageSize, total: 0 };
  }

  if (Array.isArray(data)) {
    return { items: data, page: 1, pageSize: data.length, total: data.length };
  }

  return data;
}

export async function getConversationMessages(conversationId: string | number, signal?: AbortSignal) {
  return apiRequest<{
    conversationId: string | number;
    otherPartyName: string;
    messages: ApiMessage[];
  } | null>(`/api/Messages/${conversationId}`, { signal });
}

export async function sendMessage(
  conversationId: string | number,
  body: string,
  signal?: AbortSignal,
) {
  return apiRequest<{ messageId: string | number; body: string; createdAt: string }>(
    `/api/Messages/${conversationId}/messages`,
    { method: "POST", body: { body }, signal },
  );
}
