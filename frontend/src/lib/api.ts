import axios from "axios";
import { appConfig } from "@/shared/config/app.config";

export const api = axios.create({
  baseURL: appConfig.apiBaseUrl,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
