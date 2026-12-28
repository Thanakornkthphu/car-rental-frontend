import { cookies } from "next/headers";
import { cache } from "react";
import { ACCESS_TOKEN_COOKIE_NAME, ApiError, apiFetch } from "@/core/services/api.service";
import type { LoginInput, SignupInput, User } from "@/core/types/user.type";

interface ApiUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  role: "admin" | "user";
  createdAt?: string;
}

interface LoginResponse {
  accessToken: string;
  user: ApiUser;
}

function toUser(user: ApiUser): User {
  return {
    _id: user._id ?? user.id ?? "",
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl ?? null,
    isAdmin: user.role === "admin",
    createdAt: user.createdAt ?? "",
  };
}

export async function login(input: LoginInput): Promise<{ accessToken: string; user: User }> {
  const response = await apiFetch<LoginResponse>("/auth/login", { method: "POST", data: input });
  return { accessToken: response.accessToken, user: toUser(response.user) };
}

export async function signup(input: SignupInput): Promise<void> {
  await apiFetch("/auth/signup", { method: "POST", data: input });
}

const getUsers = cache(() => apiFetch<ApiUser[]>("/user/allUsers"));

export async function getUserById(id: string): Promise<User | null> {
  const users = await getUsers();
  const user = users.find((item) => (item._id ?? item.id) === id);
  return user ? toUser(user) : null;
}

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(ACCESS_TOKEN_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    return toUser(await apiFetch<ApiUser>("/user/profile/me"));
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

export async function createSession(accessToken: string): Promise<void> {
  (await cookies()).set(ACCESS_TOKEN_COOKIE_NAME, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60,
    path: "/",
  });
}

export async function clearSession(): Promise<void> {
  (await cookies()).delete(ACCESS_TOKEN_COOKIE_NAME);
}
