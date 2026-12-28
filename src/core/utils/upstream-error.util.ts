export function getUpstreamError(status: number, headers: Record<string, unknown>): { status: number; message: string } | null {
  if (headers["cf-mitigated"] === "challenge") {
    return { status: 503, message: "The service is temporarily unavailable. Please try again later." };
  }
  const contentType = String(headers["content-type"] ?? "").toLowerCase();
  if (status === 429 && !contentType.includes("json")) {
    return { status: 429, message: "The service is busy. Please wait a moment before trying again." };
  }
  if (contentType.includes("text/html")) {
    return { status: 502, message: "The service returned an unexpected response. Please try again later." };
  }
  return null;
}
