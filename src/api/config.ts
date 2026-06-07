const DEFAULT_API_URL = "https://teenconnect-api-production.up.railway.app";

export const apiConfig = {
  baseUrl: (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/$/, ""),
  defaultPageSize: 20,
  maxRetries: 2,
  retryDelayMs: 500,
} as const;
