import { create } from "zustand";
import type { Medication } from "@/shared/types/domain";
import { createMedication, deactivateMedication, fetchMedications } from "./medications.service";

interface MedicationsState {
  items: Medication[];
  fetchAll: (hasExpired?: boolean, includeInactive?: boolean) => Promise<void>;
  create: (payload: { name: string; barcode: string; description?: string; unit?: string }) => Promise<void>;
  deactivate: (id: string) => Promise<void>;
}

export const useMedicationsStore = create<MedicationsState>((set) => ({
  items: [],
  fetchAll: async (hasExpired = false, includeInactive = false) => {
    const items = await fetchMedications(hasExpired, includeInactive);
    set({ items });
  },
  create: async (payload) => {
    await createMedication(payload);
    const items = await fetchMedications(false, false);
    set({ items });
  },
  deactivate: async (id) => {
    await deactivateMedication(id);
    const items = await fetchMedications(false, false);
    set({ items });
  },
}));
