import { http } from "@/shared/services/http";
import type { User } from "@/shared/types/domain";

export interface LoginResponse {
  accessToken: string;
  user: User;
}

export async function loginRequest(username: string, password: string): Promise<LoginResponse> {
  const response = await http.post<LoginResponse>("/auth/login", { username, password });
  return response.data;
}

export async function meRequest() {
  const response = await http.get<{ sub: string; username: string; role: "admin" | "empleado" }>("/auth/me");
  return response.data;
}
