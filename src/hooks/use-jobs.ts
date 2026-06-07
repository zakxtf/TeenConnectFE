import { useQuery } from "@tanstack/react-query";
import { mapApiJobsToJobs } from "@/api/mappers/job";
import { queryKeys } from "@/api/query-keys";
import { getJob, listJobs } from "@/api/services/jobs";
import type { JobsQueryParams } from "@/api/types";
import { mapApiJobToJob } from "@/api/mappers/job";

export function useJobs(params: JobsQueryParams = {}) {
  return useQuery({
    queryKey: queryKeys.jobs.list(params),
    queryFn: async ({ signal }) => {
      const result = await listJobs(params, signal);
      return {
        ...result,
        jobs: mapApiJobsToJobs(result.items),
      };
    },
    staleTime: 60_000,
  });
}

export function useJob(jobId: string | null) {
  return useQuery({
    queryKey: queryKeys.jobs.detail(jobId ?? ""),
    queryFn: async ({ signal }) => {
      if (!jobId) return null;
      const job = await getJob(jobId, signal);
      return job ? mapApiJobToJob(job) : null;
    },
    enabled: !!jobId,
    staleTime: 60_000,
  });
}
