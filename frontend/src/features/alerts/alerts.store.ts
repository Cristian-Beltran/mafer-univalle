import { create } from "zustand";
import type { AlertItem } from "@/shared/types/domain";
import { acknowledgeAlert, fetchAlerts } from "./alerts.service";

interface AlertsState {
  alerts: AlertItem[];
  fetchAll: () => Promise<void>;
  acknowledge: (id: string) => Promise<void>;
  addIncoming: (alert: AlertItem) => void;
  markAcknowledged: (id: string) => void;
}

export const useAlertsStore = create<AlertsState>((set) => ({
  alerts: [],
  fetchAll: async () => {
    const alerts = await fetchAlerts();
    set({ alerts });
  },
  acknowledge: async (id) => {
    await acknowledgeAlert(id);
    const alerts = await fetchAlerts();
    set({ alerts });
  },
  addIncoming: (alert) => {
    set((state) => {
      const exists = state.alerts.some((item) => item.id === alert.id);
      if (exists) return state;
      return { alerts: [alert, ...state.alerts] };
    });
  },
  markAcknowledged: (id) => {
    set((state) => ({
      alerts: state.alerts.map((alert) => (alert.id === id ? { ...alert, acknowledged: true } : alert)),
    }));
  },
}));
