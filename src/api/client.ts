import { apiConfig } from "@/api/config";
import { getAccessToken } from "@/api/auth-token";
import { ApiError, type ApiErrorCode } from "@/api/errors";
import type { ApiErrorBody, ApiSuccessEnvelope } from "@/api/types";

export type TokenProvider = () => string | null | Promise<string | null>;

let tokenProvider: TokenProvider | null = null;

export function setApiTokenProvider(provider: TokenProvider) {
  tokenProvider = provider;
}

export type RequestOptions = {
  method?: string;
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined | null>;
  auth?: boolean;
  signal?: AbortSignal;
  retries?: number;
};

function buildUrl(path: string, params?: RequestOptions["params"]) {
  const url = new URL(path.startsWith("http") ? path : `${apiConfig.baseUrl}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

function mapStatusToErrorCode(status: number, body?: ApiErrorBody): ApiErrorCode {
  if (body?.errorCode) {
    const code = body.errorCode as ApiErrorCode;
    if (
      code === "VALIDATION_ERROR" ||
      code === "UNAUTHORIZED" ||
      code === "FORBIDDEN" ||
      code === "NOT_FOUND" ||
      code === "CONFLICT" ||
      code === "RATE_LIMITED"
    ) {
      return code;
    }
  }
  if (status === 400) return "VALIDATION_ERROR";
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 409) return "CONFLICT";
  if (status === 429) return "RATE_LIMITED";
  return "UNKNOWN";
}

function unwrapEnvelope<T>(json: unknown): T {
  if (json && typeof json === "object" && "success" in json && "data" in json) {
    const envelope = json as ApiSuccessEnvelope<T>;
    return envelope.data;
  }
  return json as T;
}

async function parseJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function shouldRetry(status: number, attempt: number, maxRetries: number) {
  if (attempt >= maxRetries) return false;
  return status === 0 || status === 408 || status === 429 || status >= 500;
}

let refreshInFlight: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const { refreshSession } = await import("@/api/services/auth");
      const result = await refreshSession();
      return result !== null;
    })().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = "GET",
    body,
    params,
    auth = true,
    signal,
    retries = apiConfig.maxRetries,
  } = options;

  let authRetried = false;

  const execute = async (): Promise<T> => {
    const headers: Record<string, string> = {
      Accept: "application/json",
    };

    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    if (auth) {
      const token = tokenProvider ? await tokenProvider() : getAccessToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    }

    let lastError: ApiError | null = null;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const res = await fetch(buildUrl(path, params), {
          method,
          headers,
          body: body !== undefined ? JSON.stringify(body) : undefined,
          signal,
        });

        const json = await parseJsonSafe(res);

        if (!res.ok) {
          const errBody = json && typeof json === "object" ? (json as ApiErrorBody) : undefined;
          const error = new ApiError(errBody?.message ?? (res.statusText || "Request failed"), {
            status: res.status,
            errorCode: mapStatusToErrorCode(res.status, errBody),
            details: errBody?.details,
          });

          if (auth && res.status === 401 && !authRetried && !path.includes("/api/auth/")) {
            authRetried = true;
            const refreshed = await tryRefreshSession();
            if (refreshed) return execute();
          }

          if (shouldRetry(res.status, attempt, retries)) {
            lastError = error;
            await sleep(apiConfig.retryDelayMs * (attempt + 1));
            continue;
          }
          throw error;
        }

        if (json === null || json === "") {
          return null as T;
        }

        return unwrapEnvelope<T>(json);
      } catch (err) {
        if (err instanceof ApiError) throw err;
        if (err instanceof DOMException && err.name === "AbortError") throw err;

        const networkError = new ApiError(
          err instanceof Error ? err.message : "Network request failed",
          { status: 0, errorCode: "NETWORK" },
        );

        if (attempt < retries) {
          lastError = networkError;
          await sleep(apiConfig.retryDelayMs * (attempt + 1));
          continue;
        }
        throw networkError;
      }
    }

    throw lastError ?? new ApiError("Request failed", { errorCode: "UNKNOWN" });
  };

  return execute();
}
