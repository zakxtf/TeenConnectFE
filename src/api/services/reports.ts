import { apiRequest } from "@/api/client";
import type { ReportMessageRequest } from "@/api/types";

export async function reportMessage(
  messageId: string | number,
  body: ReportMessageRequest,
  signal?: AbortSignal,
) {
  return apiRequest<{ reportId: string | number; status: string }>(
    `/api/reports/messages/${messageId}`,
    { method: "POST", body, signal },
  );
}
