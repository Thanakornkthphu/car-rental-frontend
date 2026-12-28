import "server-only";
import axios, { type AxiosRequestConfig } from "axios";
import { cookies } from "next/headers";
import { apiClient } from "@/core/services/api-client.service";
import { getUpstreamError } from "@/core/utils/upstream-error.util";

export const ACCESS_TOKEN_COOKIE_NAME = "access_token";

interface ApiErrorBody {
  message?: string | string[];
}

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(path: string, config: AxiosRequestConfig = {}): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured.");

  const token = (await cookies()).get(ACCESS_TOKEN_COOKIE_NAME)?.value;
  try {
    const { data, status, headers } = await apiClient.request<T>({
      url: path,
      ...config,
      headers: { ...config.headers, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
    const upstreamError = getUpstreamError(status, headers);
    if (upstreamError) throw new ApiError(upstreamError.message, upstreamError.status);
    if (process.env.NODE_ENV === "development") {
      console.info("API response", { path, status });
    }
    return data;
  } catch (error) {
    if (!axios.isAxiosError<ApiErrorBody>(error)) throw error;
    const upstreamError = error.response && getUpstreamError(error.response.status, error.response.headers);
    if (upstreamError) throw new ApiError(upstreamError.message, upstreamError.status);
    const message = error.response?.data?.message;
    throw new ApiError(
      error.code === "ECONNABORTED" ? "The request took too long. Please try again." :
        Array.isArray(message) ? message.join(", ") : message || "Unable to reach the service. Please try again.",
      error.response?.status,
    );
  }
}
