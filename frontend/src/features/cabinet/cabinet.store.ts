import { create } from "zustand";
import type { CabinetReading } from "@/shared/types/domain";
import { connectCabinetSocket, disconnectCabinetSocket, fetchCabinetReadings } from "./cabinet.service";

interface CabinetState {
  currentReading: CabinetReading | null;
  readings: CabinetReading[];
  isSocketConnected: boolean;
  connectSocket: () => void;
  disconnectSocket: () => void;
  fetchReadings: () => Promise<void>;
}

export const useCabinetStore = create<CabinetState>((set) => ({
  currentReading: null,
  readings: [],
  isSocketConnected: false,
  connectSocket: () => {
    connectCabinetSocket(
      (reading) => {
        set((state) => ({ currentReading: reading, readings: [reading, ...state.readings].slice(0, 30) }));
      },
      () => set({ isSocketConnected: true }),
      () => set({ isSocketConnected: false }),
    );
  },
  disconnectSocket: () => {
    disconnectCabinetSocket();
    set({ isSocketConnected: false });
  },
  fetchReadings: async () => {
    const readings = await fetchCabinetReadings();
    set({ readings });
  },
}));
