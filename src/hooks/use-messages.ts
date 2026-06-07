import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import {
  getConversationMessages,
  listConversations,
  sendMessage,
} from "@/api/services/messages";
import { useAuth } from "@/hooks/use-auth";

export function useConversations(page = 1) {
  const { session } = useAuth();

  return useQuery({
    queryKey: queryKeys.messages.conversations(page),
    queryFn: ({ signal }) => listConversations(page, 20, signal),
    enabled: !!session,
    staleTime: 15_000,
    refetchInterval: 30_000,
  });
}

export function useConversationMessages(conversationId: string | null) {
  const { session } = useAuth();

  return useQuery({
    queryKey: queryKeys.messages.thread(conversationId ?? ""),
    queryFn: ({ signal }) => {
      if (!conversationId) return null;
      return getConversationMessages(conversationId, signal);
    },
    enabled: !!session && !!conversationId,
    staleTime: 10_000,
    refetchInterval: 15_000,
  });
}

export function useSendMessage(conversationId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: string) => {
      if (!conversationId) throw new Error("No conversation selected");
      return sendMessage(conversationId, body);
    },
    onSuccess: () => {
      if (conversationId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.messages.thread(conversationId) });
      }
      queryClient.invalidateQueries({ queryKey: ["messages", "conversations"] });
    },
  });
}
