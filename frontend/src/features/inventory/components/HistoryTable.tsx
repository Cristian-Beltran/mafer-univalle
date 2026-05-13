import type { ColumnDef } from "@tanstack/react-table";
import type { InventoryMovement } from "@/shared/types/domain";
import { DataTable } from "@/shared/components/table/DataTable";
import { movementBadge } from "@/shared/utils/movement";

const columns: ColumnDef<InventoryMovement>[] = [
  { accessorKey: "type", header: "Tipo", cell: ({ row }) => movementBadge(row.original.type) },
  { accessorKey: "medication.name", header: "Medicamento" },
  { accessorKey: "quantity", header: "Cantidad" },
  { accessorKey: "entryDate", header: "Ingreso", cell: ({ row }) => row.original.entryDate ?? "N/A" },
  { accessorKey: "expirationDate", header: "Vence" },
  { accessorKey: "createdBy.username", header: "Usuario" },
  {
    accessorKey: "createdAt",
    header: "Fecha",
    cell: ({ row }) => new Date(row.original.createdAt).toLocaleString(),
  },
];

export function HistoryTable({ data }: { data: InventoryMovement[] }) {
  return <DataTable data={data} columns={columns} />;
}
