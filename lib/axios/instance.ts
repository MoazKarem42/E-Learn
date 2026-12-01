import axios, { type AxiosInstance } from "axios";
import { env } from "@/config/env";

export const AxiosInstant: AxiosInstance = axios.create({
  baseURL: env.apiUrl,
  timeout: 30000,
  headers: {
    Accept: "application/json",
  },
});
