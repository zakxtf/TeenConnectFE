import { apiRequest } from "@/api/client";
import type { ApiJob, JobsQueryParams, Paginated } from "@/api/types";

function toJobParams(params: JobsQueryParams): Record<string, string | number | boolean> {
  const mapped: Record<string, string | number | boolean> = {};
  if (params.q) mapped.Q = params.q;
  if (params.category) mapped.Category = params.category;
  if (params.remote !== undefined) mapped.Remote = params.remote;
  if (params.minAge !== undefined) mapped.MinAge = params.minAge;
  if (params.hoursPerWeek) mapped.HoursPerWeek = params.hoursPerWeek;
  if (params.postedWithin) mapped.PostedWithin = params.postedWithin;
  if (params.page !== undefined) mapped.Page = params.page;
  if (params.pageSize !== undefined) mapped.PageSize = params.pageSize;
  if (params.sort) mapped.Sort = params.sort;
  return mapped;
}

export async function listJobs(params: JobsQueryParams = {}, signal?: AbortSignal) {
  const data = await apiRequest<Paginated<ApiJob> | ApiJob[] | null>("/api/Jobs", {
    auth: false,
    params: toJobParams(params),
    signal,
  });

  if (!data) {
    return { items: [], page: params.page ?? 1, pageSize: params.pageSize ?? 20, total: 0 };
  }

  if (Array.isArray(data)) {
    return { items: data, page: 1, pageSize: data.length, total: data.length };
  }

  return data;
}

export async function getJob(jobId: string | number, signal?: AbortSignal) {
  return apiRequest<ApiJob | null>(`/api/Jobs/${jobId}`, { auth: false, signal });
}
