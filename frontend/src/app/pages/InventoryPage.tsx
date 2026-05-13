import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuthStore } from "@/features/auth/auth.store";
import { useInventoryStore } from "@/features/inventory/inventory.store";
import { useMedicationsStore } from "@/features/medications/medications.store";
import { MovementForm } from "@/features/inventory/forms/MovementForm";
import { HistoryTable } from "@/features/inventory/components/HistoryTable";
import { toast } from "sonner";
import { Plus } from "@phosphor-icons/react";

export function InventoryPage() {
  const user = useAuthStore((state) => state.user);
  const history = useInventoryStore((state) => state.history);
  const fetchHistory = useInventoryStore((state) => state.fetchHistory);
  const createMovement = useInventoryStore((state) => state.createMovement);
  const medications = useMedicationsStore((state) => state.items);
  const fetchMeds = useMedicationsStore((state) => state.fetchAll);
  const [search, setSearch] = useState("");
  const [movementFilter, setMovementFilter] = useState<"ALL" | "ENTRY" | "EXIT" | "DISCARD_EXPIRED">("ALL");
  const [open, setOpen] = useState(false);

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const byType = movementFilter === "ALL" || item.type === movementFilter;
      const query = search.toLowerCase();
      const bySearch =
        item.medication?.name?.toLowerCase().includes(query) ||
        item.createdBy?.username?.toLowerCase().includes(query) ||
        item.entryDate?.toLowerCase().includes(query);
      return byType && (query.length === 0 || Boolean(bySearch));
    });
  }, [history, movementFilter, search]);

  useEffect(() => {
    void Promise.all([fetchHistory(), fetchMeds()]);
  }, [fetchHistory, fetchMeds]);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Movimientos</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-primary-foreground" title="Registrar movimiento">
            <Plus size={16} /> Registrar
          </DialogTrigger>
          <DialogContent className="min-w-[90vw] lg:min-w-[900px]">
            <DialogHeader><DialogTitle>Movimiento de inventario</DialogTitle></DialogHeader>
            <MovementForm
              medications={medications}
              isAdmin={user?.role === "admin"}
              onSubmit={async (type, payload) => {
                try {
                  await createMovement(type, payload);
                  toast.success("Movimiento registrado");
                  setOpen(false);
                } catch {
                  toast.error("No se pudo registrar el movimiento");
                }
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader><CardTitle>Historial</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Buscar por medicamento, usuario o fecha" value={search} onChange={(event) => setSearch(event.target.value)} />
            <select className="h-10 w-full rounded-md border bg-background px-3" value={movementFilter} onChange={(event) => setMovementFilter(event.target.value as typeof movementFilter)}>
              <option value="ALL">Todos</option>
              <option value="ENTRY">Entrada</option>
              <option value="EXIT">Salida</option>
              <option value="DISCARD_EXPIRED">Descarte</option>
            </select>
          </div>
          <HistoryTable data={filteredHistory} />
        </CardContent>
      </Card>
    </section>
  );
}
