import { apiRequest } from "@/api/client";
import type { CreateSupportTicketRequest } from "@/api/types";

export async function createSupportTicket(body: CreateSupportTicketRequest, signal?: AbortSignal) {
  return apiRequest<{ ticketId: string; status: string }>("/api/support/tickets", {
    method: "POST",
    body,
    auth: false,
    signal,
  });
}
