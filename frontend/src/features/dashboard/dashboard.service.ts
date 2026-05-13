import { http } from "@/shared/services/http";

export interface DashboardSummary {
  kpis: {
    totalMedications: number;
    totalMovements: number;
    entries: number;
    exits: number;
    discards: number;
    expiredCount: number;
  };
  movementsByDay: { date: string; entries: number; exits: number }[];
  topUsed: { name: string; total: number }[];
  stockOverview: { name: string; stock: number }[];
}

export async function fetchDashboardSummary() {
  const response = await http.get<DashboardSummary>("/dashboard/summary");
  return response.data;
}
