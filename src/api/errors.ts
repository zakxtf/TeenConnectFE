export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "NETWORK"
  | "UNKNOWN";

export class ApiError extends Error {
  readonly status: number;
  readonly errorCode: ApiErrorCode;
  readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    options: { status?: number; errorCode?: ApiErrorCode; details?: Record<string, unknown> } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = options.status ?? 0;
    this.errorCode = options.errorCode ?? "UNKNOWN";
    this.details = options.details;
  }

  get isUnauthorized() {
    return this.status === 401 || this.errorCode === "UNAUTHORIZED";
  }

  get isForbidden() {
    return this.status === 403 || this.errorCode === "FORBIDDEN";
  }

  get isNotFound() {
    return this.status === 404 || this.errorCode === "NOT_FOUND";
  }

  get isConflict() {
    return this.status === 409 || this.errorCode === "CONFLICT";
  }

  get isRateLimited() {
    return this.status === 429 || this.errorCode === "RATE_LIMITED";
  }
}
