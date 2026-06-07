import { apiRequest } from "@/api/client";
import type {
  ApiApplication,
  ApplicationsQueryParams,
  Paginated,
  SubmitApplicationRequest,
} from "@/api/types";

export async function listMyApplications(params: ApplicationsQueryParams = {}, signal?: AbortSignal) {
  const data = await apiRequest<Paginated<ApiApplication> | ApiApplication[] | null>(
    "/api/Applications/me",
    {
      params: {
        status: params.status,
        page: params.page,
        pageSize: params.pageSize,
      },
      signal,
    },
  );

  if (!data) {
    return { items: [], page: params.page ?? 1, pageSize: params.pageSize ?? 20, total: 0 };
  }

  if (Array.isArray(data)) {
    return { items: data, page: 1, pageSize: data.length, total: data.length };
  }

  return data;
}

export async function submitApplication(body: SubmitApplicationRequest, signal?: AbortSignal) {
  return apiRequest<{
    applicationId: string | number;
    jobId: string | number;
    status: string;
    submittedAt: string;
  }>("/api/Applications", {
    method: "POST",
    body: {
      ...body,
      jobId: typeof body.jobId === "string" ? Number(body.jobId) || body.jobId : body.jobId,
    },
    signal,
  });
}
