import { create } from "zustand";
import { fetchDashboardSummary, type DashboardSummary } from "./dashboard.service";

interface DashboardState {
  summary: DashboardSummary | null;
  fetchSummary: () => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  summary: null,
  fetchSummary: async () => {
    const summary = await fetchDashboardSummary();
    set({ summary });
  },
}));
