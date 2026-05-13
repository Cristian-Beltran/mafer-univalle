import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { fetchMedicationHistory, fetchMedicationLots, createInventoryMovement } from "@/features/inventory/inventory.service";
import type { InventoryLot, InventoryMovement } from "@/shared/types/domain";
import { DataTable } from "@/shared/components/table/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { movementBadge } from "@/shared/utils/movement";

const movementColumns: ColumnDef<InventoryMovement>[] = [
  { accessorKey: "type", header: "Tipo", cell: ({ row }) => movementBadge(row.original.type) },
  { accessorKey: "quantity", header: "Cantidad" },
  { accessorKey: "entryDate", header: "Ingreso", cell: ({ row }) => row.original.entryDate ?? "N/D" },
  { accessorKey: "expirationDate", header: "Vence" },
  { accessorKey: "createdAt", header: "Registro", cell: ({ row }) => new Date(row.original.createdAt).toLocaleString() },
];

export function MedicationHistoryModal({
  open,
  onOpenChange,
  medicationId,
  medicationName,
  onRefresh,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  medicationId: string | null;
  medicationName: string;
  onRefresh: () => Promise<void>;
}) {
  const [history, setHistory] = useState<InventoryMovement[]>([]);
  const [lots, setLots] = useState<InventoryLot[]>([]);
  const [filter, setFilter] = useState<"ALL" | "ENTRY" | "EXIT" | "DISCARD_EXPIRED">("ALL");
  const [discardLotId, setDiscardLotId] = useState("");
  const [discardQty, setDiscardQty] = useState(1);
  const [adjustType, setAdjustType] = useState<"botado" | "vendido">("botado");

  async function loadData() {
    if (!medicationId) return;
    const [historyData, lotsData] = await Promise.all([
      fetchMedicationHistory(medicationId),
      fetchMedicationLots(medicationId),
    ]);
    setHistory(historyData);
    setLots(lotsData);
  }

  useEffect(() => {
    if (!open || !medicationId) return;
    void loadData();
  }, [open, medicationId]);

  const filtered = useMemo(() => {
    if (filter === "ALL") return history;
    return history.filter((movement) => movement.type === filter);
  }, [history, filter]);

  const expiredLots = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return lots
      .filter((lot) => lot.quantityCurrent > 0 && lot.expirationDate < today)
      .sort((a, b) => a.expirationDate.localeCompare(b.expirationDate));
  }, [lots]);

  useEffect(() => {
    if (expiredLots.length === 0) {
      setDiscardLotId("");
      return;
    }
    if (!discardLotId || !expiredLots.some((lot) => lot.id === discardLotId)) {
      setDiscardLotId(expiredLots[0]?.id ?? "");
    }
  }, [expiredLots, discardLotId]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-[92vw] lg:min-w-[1150px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Historial de {medicationName}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <select className="h-10 rounded-md border bg-background px-3" value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
              <option value="ALL">Todos</option>
              <option value="ENTRY">Entradas</option>
              <option value="EXIT">Salidas</option>
              <option value="DISCARD_EXPIRED">Botados</option>
            </select>
          </div>
          <DataTable data={filtered} columns={movementColumns} />

          <div className="rounded-md border p-3 space-y-2">
            <h3 className="font-medium">Ajuste de vencidos por lote</h3>
            {expiredLots.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay lotes vencidos pendientes para este medicamento.</p>
            ) : (
              <>
                <select className="h-10 w-full rounded-md border bg-background px-3" value={discardLotId} onChange={(event) => setDiscardLotId(event.target.value)}>
                  <option value="">Seleccione lote vencido</option>
                  {expiredLots.map((lot) => (
                    <option key={lot.id} value={lot.id}>
                      Ingreso {lot.entryDate} - Vence {lot.expirationDate} - Disponible {lot.quantityCurrent}
                    </option>
                  ))}
                </select>
                <div className="grid gap-2 lg:grid-cols-3">
                  <Input type="number" min={1} value={discardQty} onChange={(event) => setDiscardQty(Number(event.target.value))} />
                  <select className="h-10 rounded-md border bg-background px-3" value={adjustType} onChange={(event) => setAdjustType(event.target.value as typeof adjustType)}>
                    <option value="botado">Botado</option>
                    <option value="vendido">Vendido</option>
                  </select>
                  <Button
                    onClick={async () => {
                      if (!medicationId || !discardLotId) {
                        toast.error("Seleccione un lote vencido");
                        return;
                      }
                      try {
                        await createInventoryMovement("discard-expired", {
                          medicationId,
                          quantity: discardQty,
                          lotId: discardLotId,
                          note: `Vencido ${adjustType}`,
                        });
                        toast.success("Lote actualizado y alerta limpiada");
                        await loadData();
                        await onRefresh();
                      } catch {
                        toast.error("No se pudo procesar el lote");
                      }
                    }}
                  >
                    Aplicar ajuste
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
