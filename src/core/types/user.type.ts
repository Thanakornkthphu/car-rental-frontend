export interface User {
  _id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  isAdmin: boolean;
  createdAt: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}
