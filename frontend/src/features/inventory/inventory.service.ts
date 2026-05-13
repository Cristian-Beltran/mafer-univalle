import { http } from "@/shared/services/http";
import type { InventoryLot, InventoryMovement } from "@/shared/types/domain";

export interface MovementPayload {
  medicationId: string;
  quantity: number;
  expirationDate?: string;
  lotId?: string;
  note?: string;
}

export async function fetchInventoryHistory() {
  const response = await http.get<InventoryMovement[]>("/inventory/history");
  return response.data;
}

export async function createInventoryMovement(type: "entry" | "exit" | "discard-expired", payload: MovementPayload) {
  const response = await http.post<InventoryMovement>(`/inventory/${type}`, payload);
  return response.data;
}

export async function fetchMedicationHistory(medicationId: string) {
  const response = await http.get<InventoryMovement[]>(`/inventory/history/medication/${medicationId}`);
  return response.data;
}

export async function fetchMedicationLots(medicationId: string) {
  const response = await http.get<InventoryLot[]>(`/inventory/lots/${medicationId}`);
  return response.data;
}
