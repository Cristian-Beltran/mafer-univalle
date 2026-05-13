import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pill, ArrowsLeftRight, ArrowFatLineDown, ArrowFatLineUp, Trash, WarningCircle } from "@phosphor-icons/react";

export function KpiCards({
  kpis,
}: {
  kpis: {
    totalMedications: number;
    totalMovements: number;
    entries: number;
    exits: number;
    discards: number;
    expiredCount: number;
  };
}) {
  return (
    <section className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
      <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Pill size={14} />Medicamentos</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{kpis.totalMedications}</CardContent></Card>
      <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm"><ArrowsLeftRight size={14} />Movimientos</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{kpis.totalMovements}</CardContent></Card>
      <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm"><ArrowFatLineDown size={14} />Entradas</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{kpis.entries}</CardContent></Card>
      <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm"><ArrowFatLineUp size={14} />Salidas</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{kpis.exits}</CardContent></Card>
      <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm"><Trash size={14} />Descartes</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{kpis.discards}</CardContent></Card>
      <Card><CardHeader><CardTitle className="flex items-center gap-2 text-sm"><WarningCircle size={14} />Vencidos</CardTitle></CardHeader><CardContent className="text-2xl font-semibold text-red-700">{kpis.expiredCount}</CardContent></Card>
    </section>
  );
}
