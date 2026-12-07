import axios from "axios";

export const browserApiClient = axios.create({
  baseURL: "/api",
  timeout: 35_000,
  headers: { "Content-Type": "application/json" },
});
