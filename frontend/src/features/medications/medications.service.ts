import { http } from "@/shared/services/http";
import type { Medication } from "@/shared/types/domain";

export async function fetchMedications(hasExpired = false, includeInactive = false) {
  const params = new URLSearchParams();
  if (hasExpired) params.set("hasExpired", "true");
  if (includeInactive) params.set("includeInactive", "true");
  const response = await http.get<Medication[]>(`/medications${params.toString() ? `?${params.toString()}` : ""}`);
  return response.data;
}

export async function createMedication(payload: { name: string; barcode: string; description?: string; unit?: string }) {
  const response = await http.post<Medication>("/medications", payload);
  return response.data;
}

export async function deactivateMedication(id: string) {
  const response = await http.delete(`/medications/${id}`);
  return response.data;
}

export async function findMedicationByBarcode(code: string) {
  const response = await http.get<Medication>(`/medications/barcode/${encodeURIComponent(code)}`);
  return response.data;
}
