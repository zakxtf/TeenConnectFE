import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import { listMyApplications, submitApplication } from "@/api/services/applications";
import type { ApplicationsQueryParams, SubmitApplicationRequest } from "@/api/types";
import { useAuth } from "@/hooks/use-auth";

export function useMyApplications(params: ApplicationsQueryParams = {}) {
  const { session } = useAuth();

  return useQuery({
    queryKey: queryKeys.applications.mine(params),
    queryFn: ({ signal }) => listMyApplications(params, signal),
    enabled: !!session,
    staleTime: 30_000,
  });
}

export function useAppliedJobIds() {
  const query = useMyApplications();
  const appliedIds = (query.data?.items ?? []).map((a) => String(a.jobId));
  return { ...query, appliedIds };
}

export function useSubmitApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: SubmitApplicationRequest) => submitApplication(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.applications.all });
    },
  });
}
