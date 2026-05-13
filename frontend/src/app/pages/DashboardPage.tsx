import { useEffect } from "react";
import { RealtimeCards } from "@/features/cabinet/components/RealtimeCards";
import { ConnectionStatus } from "@/features/cabinet/components/ConnectionStatus";
import { useCabinetStore } from "@/features/cabinet/cabinet.store";
import { useDashboardStore } from "@/features/dashboard/dashboard.store";
import { KpiCards } from "@/features/dashboard/components/KpiCards";
import { MovementsChart } from "@/features/dashboard/components/MovementsChart";
import { TopUsedChart } from "@/features/dashboard/components/TopUsedChart";
import { StockOverviewChart } from "@/features/dashboard/components/StockOverviewChart";
import { MovementDistributionChart } from "@/features/dashboard/components/MovementDistributionChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pulse, ClipboardText } from "@phosphor-icons/react";

export function DashboardPage() {
  const connectSocket = useCabinetStore((state) => state.connectSocket);
  const disconnectSocket = useCabinetStore((state) => state.disconnectSocket);
  const fetchReadings = useCabinetStore((state) => state.fetchReadings);
  const summary = useDashboardStore((state) => state.summary);
  const fetchSummary = useDashboardStore((state) => state.fetchSummary);

  useEffect(() => {
    void fetchReadings();
    void fetchSummary();
    connectSocket();
    return () => disconnectSocket();
  }, [connectSocket, disconnectSocket, fetchReadings, fetchSummary]);

  return (
    <section className="space-y-6">
      <Card className="border-0 bg-gradient-to-r from-slate-900 via-slate-800 to-zinc-900 text-white shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl"><Pulse size={22} />Panel de Control del Gabinete</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-200">Monitorea inventario, sensores y alertas en tiempo real desde un solo lugar.</p>
          <ConnectionStatus />
        </CardContent>
      </Card>

      <RealtimeCards />
      {summary && <KpiCards kpis={summary.kpis} />}

      {summary && (
        <section className="grid gap-5 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <MovementsChart data={summary.movementsByDay} />
          </div>
          <div className="xl:col-span-4">
            <MovementDistributionChart
              entries={summary.kpis.entries}
              exits={summary.kpis.exits}
              discards={summary.kpis.discards}
            />
          </div>
        </section>
      )}

      {summary && (
        <section className="grid gap-5 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <StockOverviewChart data={summary.stockOverview} />
          </div>
          <div className="xl:col-span-4">
            <TopUsedChart data={summary.topUsed} />
          </div>
        </section>
      )}

      {summary && (
        <section className="grid gap-5 xl:grid-cols-12">
          <Card className="bg-gradient-to-br from-indigo-50 to-sky-50 xl:col-span-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><ClipboardText size={16} />Resumen rapido</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
              <div>Medicamentos registrados: <span className="font-semibold">{summary.kpis.totalMedications}</span></div>
              <div>Movimientos totales: <span className="font-semibold">{summary.kpis.totalMovements}</span></div>
              <div>Vencidos detectados: <span className="font-semibold text-red-700">{summary.kpis.expiredCount}</span></div>
              <div>Entradas hoy: <span className="font-semibold text-blue-700">{summary.kpis.entries}</span></div>
              <div>Salidas hoy: <span className="font-semibold text-emerald-700">{summary.kpis.exits}</span></div>
              <div>Descartes hoy: <span className="font-semibold text-amber-700">{summary.kpis.discards}</span></div>
            </CardContent>
          </Card>
          <Card className="xl:col-span-4">
            <CardHeader><CardTitle className="text-base">Estado operativo</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>1) Revisa alertas pendientes de vencimiento.</p>
              <p>2) Confirma salidas y entradas del turno actual.</p>
              <p>3) Monitorea sensores desde el menu "Sensores".</p>
            </CardContent>
          </Card>
        </section>
      )}
    </section>
  );
}
