import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import { getMyProfile, updateMyProfile } from "@/api/services/profile";
import type { ProfileUpdateRequest } from "@/api/types";
import { useAuth } from "@/hooks/use-auth";

export function useMyProfile() {
  const { session } = useAuth();

  return useQuery({
    queryKey: queryKeys.profile.mine,
    queryFn: ({ signal }) => getMyProfile(signal),
    enabled: !!session,
    staleTime: 60_000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: ProfileUpdateRequest) => updateMyProfile(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.mine });
    },
  });
}
