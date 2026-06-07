import { ApiError } from "@/api/errors";
import { toast } from "sonner";

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (error instanceof ApiError) return error.message || fallback;
  if (error instanceof Error) return error.message;
  return fallback;
}

export function toastApiError(error: unknown, fallback?: string) {
  toast.error(getApiErrorMessage(error, fallback));
}
