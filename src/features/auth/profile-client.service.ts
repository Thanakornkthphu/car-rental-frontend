import { browserApiClient } from "@/core/services/browser-api-client.service";

export async function updateMyProfile(input: { name: string; email: string }): Promise<void> {
  await browserApiClient.patch("/user/profile/me", input);
}

export async function uploadMyAvatar(file: File): Promise<void> {
  const body = new FormData();
  body.set("file", file);
  await browserApiClient.post("/user/profile/me/avatar", body, { headers: { "Content-Type": undefined } });
}
