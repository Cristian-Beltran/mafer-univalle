import { create } from "zustand";
import type { InventoryMovement } from "@/shared/types/domain";
import { createInventoryMovement, fetchInventoryHistory, type MovementPayload } from "./inventory.service";

interface InventoryState {
  history: InventoryMovement[];
  fetchHistory: () => Promise<void>;
  createMovement: (type: "entry" | "exit" | "discard-expired", payload: MovementPayload) => Promise<void>;
}

export const useInventoryStore = create<InventoryState>((set) => ({
  history: [],
  fetchHistory: async () => {
    const history = await fetchInventoryHistory();
    set({ history });
  },
  createMovement: async (type, payload) => {
    await createInventoryMovement(type, payload);
    const history = await fetchInventoryHistory();
    set({ history });
  },
}));
