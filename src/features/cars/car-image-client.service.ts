import { browserApiClient } from "@/core/services/browser-api-client.service";

export async function uploadCarImage(file: File): Promise<string> {
  const body = new FormData();
  body.set("file", file);
  const { data } = await browserApiClient.post<{ url: string }>("/cars/images", body, { headers: { "Content-Type": undefined } });
  return data.url;
}
