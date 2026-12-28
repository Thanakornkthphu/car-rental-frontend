import axios from "axios";
import { getUpstreamError } from "./upstream-error.util";

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<{ message?: string | string[] }>(error)) return fallback;
  if (error.code === "ECONNABORTED") return "The request took too long. Please try again.";
  const upstreamError = error.response && getUpstreamError(error.response.status, error.response.headers);
  if (upstreamError) return upstreamError.message;
  const message = error.response?.data?.message;
  return Array.isArray(message) ? message.join(", ") : typeof message === "string" ? message : fallback;
}
