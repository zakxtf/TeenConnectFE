import type { ApplicationsQueryParams, JobsQueryParams } from "@/api/types";

export const queryKeys = {
  jobs: {
    all: ["jobs"] as const,
    list: (params: JobsQueryParams) => ["jobs", "list", params] as const,
    detail: (id: string) => ["jobs", "detail", id] as const,
  },
  applications: {
    all: ["applications"] as const,
    mine: (params?: ApplicationsQueryParams) => ["applications", "mine", params ?? {}] as const,
  },
  verification: {
    mine: ["verification", "mine"] as const,
  },
  profile: {
    mine: ["profile", "mine"] as const,
  },
  messages: {
    conversations: (page?: number) => ["messages", "conversations", page ?? 1] as const,
    thread: (id: string) => ["messages", "thread", id] as const,
  },
} as const;
