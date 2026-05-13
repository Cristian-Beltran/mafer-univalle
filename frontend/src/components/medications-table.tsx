import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/shared/components/table/DataTable";
import { Plus, ArrowUpRight, ClockCounterClockwise, Trash } from "@phosphor-icons/react";
import { IconButton } from "@/shared/components/IconButton";

type Medication = {
  id: string;
  name: string;
  barcode: string;
  stockCurrent: number;
  lastExpirationDate?: string;
  hasExpiredLots?: boolean;
  expiredUnits?: number;
};

function expirationStatus(date?: string) {
  if (!date) return "sin registro";
  const today = new Date();
  const expiration = new Date(date);
  return expiration < today ? "vencido" : "vigente";
}

function createColumns(
  onViewHistory: (medication: Medication) => void,
  onRefill: (medication: Medication) => void,
  onSalida: (medication: Medication) => void,
  onDeactivate?: (medication: Medication) => void,
): ColumnDef<Medication>[] {
  return [
  { accessorKey: "name", header: "Medicamento" },
  { accessorKey: "barcode", header: "Codigo" },
  {
    accessorKey: "stockCurrent",
    header: "Stock",
    cell: ({ row }) => {
      const stock = Number(row.original.stockCurrent);
      if (stock <= 5) {
        return <Badge variant="destructive">{stock}</Badge>;
      }
      return <Badge>{stock}</Badge>;
    },
  },
  {
    id: "expiration",
    header: "Estado",
    cell: ({ row }) => {
      const hasExpired = row.original.hasExpiredLots;
      if (hasExpired) {
        return <Badge variant="destructive">lotes vencidos ({row.original.expiredUnits ?? 0})</Badge>;
      }
      const status = expirationStatus(row.original.lastExpirationDate);
      if (status === "vigente") {
        return <Badge>vigente</Badge>;
      }
      return <Badge variant="secondary">sin fecha</Badge>;
    },
  },
  {
    id: "actions",
    header: "Acciones",
    cell: ({ row }) => (
      <div className="flex gap-1">
        <IconButton icon={<Plus size={14} />} label="Registrar entrada" onClick={() => onRefill(row.original)} variant="default" />
        <IconButton icon={<ArrowUpRight size={14} />} label="Salida" onClick={() => onSalida(row.original)} />
        <IconButton icon={<ClockCounterClockwise size={14} />} label="Historial" onClick={() => onViewHistory(row.original)} />
        {onDeactivate && <IconButton icon={<Trash size={14} />} label="Desactivar" onClick={() => onDeactivate(row.original)} destructive />}
      </div>
    ),
  },
  ];
}

export function MedicationsTable({
  data,
  onViewHistory,
  onRefill,
  onSalida,
  onDeactivate,
}: {
  data: Medication[];
  onViewHistory: (medication: Medication) => void;
  onRefill: (medication: Medication) => void;
  onSalida: (medication: Medication) => void;
  onDeactivate?: (medication: Medication) => void;
}) {
  return <DataTable data={data} columns={createColumns(onViewHistory, onRefill, onSalida, onDeactivate)} />;
}
