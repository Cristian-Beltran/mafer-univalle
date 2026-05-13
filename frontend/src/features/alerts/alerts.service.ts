import { http } from "@/shared/services/http";
import type { AlertItem } from "@/shared/types/domain";

export async function fetchAlerts() {
  const response = await http.get<AlertItem[]>("/alerts");
  return response.data;
}

export async function acknowledgeAlert(id: string) {
  const response = await http.patch<{ ok: boolean }>(`/alerts/${id}/ack`);
  return response.data;
}
