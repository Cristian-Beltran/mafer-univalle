import { useEffect, useState } from "react";
import { MedicationsTable } from "@/components/medications-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuthStore } from "@/features/auth/auth.store";
import { useMedicationsStore } from "@/features/medications/medications.store";
import { MedicationForm } from "@/features/medications/forms/MedicationForm";
import { MovementForm } from "@/features/inventory/forms/MovementForm";
import { useInventoryStore } from "@/features/inventory/inventory.store";
import { toast } from "sonner";
import { MedicationHistoryModal } from "@/features/medications/components/MedicationHistoryModal";
import type { Medication } from "@/shared/types/domain";
import { MagnifyingGlass, Plus, FunnelSimple, Barcode } from "@phosphor-icons/react";
import { ConfirmActionDialog } from "@/shared/components/ConfirmActionDialog";
import { useBarcodeScanner } from "@/features/medications/hooks/useBarcodeScanner";
import { findMedicationByBarcode } from "@/features/medications/medications.service";

export function MedicationsPage() {
  const user = useAuthStore((state) => state.user);
  const items = useMedicationsStore((state) => state.items);
  const fetchAll = useMedicationsStore((state) => state.fetchAll);
  const createMedication = useMedicationsStore((state) => state.create);
  const deactivateMedication = useMedicationsStore((state) => state.deactivate);
  const createMovement = useInventoryStore((state) => state.createMovement);
  const [open, setOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [movementOpen, setMovementOpen] = useState(false);
  const [movementType, setMovementType] = useState<"entry" | "exit">("entry");
  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null);
  const [onlyExpired, setOnlyExpired] = useState(false);
  const [includeInactive, setIncludeInactive] = useState(false);
  const [search, setSearch] = useState("");
  const [confirmDeactivateOpen, setConfirmDeactivateOpen] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState("");
  const [scanActionOpen, setScanActionOpen] = useState(false);
  const [scannerEnabled, setScannerEnabled] = useState(true);
  const [scannerBusy, setScannerBusy] = useState(false);
  const [scanCreatedModal, setScanCreatedModal] = useState(false);
  const { lastScan, clearLastScan } = useBarcodeScanner(
    scannerEnabled &&
      !scannerBusy &&
      !open &&
      !historyOpen &&
      !movementOpen &&
      !scanActionOpen &&
      !confirmDeactivateOpen,
  );

  useEffect(() => {
    void fetchAll(onlyExpired, includeInactive);
  }, [fetchAll, onlyExpired, includeInactive]);

  useEffect(() => {
    if (!lastScan) return;

    const run = async () => {
      setScannerBusy(true);
      setScannedBarcode(lastScan);
      try {
        const medication = await findMedicationByBarcode(lastScan);
        setSelectedMedication(medication);
        setScanActionOpen(true);
      } catch {
        setScanCreatedModal(true);
        setOpen(true);
      } finally {
        clearLastScan();
      }
    };

    void run();
  }, [lastScan, clearLastScan]);

  const filteredItems = items.filter((item) => {
    const q = search.toLowerCase();
    if (!q) return true;
    return item.name.toLowerCase().includes(q) || item.barcode.toLowerCase().includes(q);
  });

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold">Medicamentos</h2>
          <div className="relative">
            <MagnifyingGlass className="absolute left-2 top-2.5" size={16} />
            <Input className="w-64 pl-8" placeholder="Buscar medicamento o codigo" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <Button onClick={() => setOnlyExpired((prev) => !prev)}>
            {onlyExpired ? "Ver todos" : "Solo con vencidos"}
          </Button>
          <Button variant="secondary" onClick={() => setIncludeInactive((prev) => !prev)}>
            <FunnelSimple size={16} />
            {includeInactive ? "Ocultar inactivos" : "Ver inactivos"}
          </Button>
          <Button variant={scannerEnabled ? "default" : "secondary"} onClick={() => setScannerEnabled((prev) => !prev)}>
            <Barcode size={16} />
            {scannerEnabled ? "Escaner activo" : "Activar escaner"}
          </Button>
        </div>
          {user?.role === "admin" && (
            <Dialog
              open={open}
              onOpenChange={(nextOpen) => {
                setOpen(nextOpen);
                if (!nextOpen && scanCreatedModal) {
                  setScanCreatedModal(false);
                  setScannerBusy(false);
                  setScannedBarcode("");
                }
              }}
            >
              <DialogTrigger className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-primary-foreground" title="Agregar medicamento">
                <Plus size={16} />
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Registrar medicamento</DialogTitle>
                </DialogHeader>
                <MedicationForm
                  initialBarcode={scannedBarcode || undefined}
                  clickOnlySubmit={scanCreatedModal}
                  onSubmit={async (payload) => {
                    try {
                      await createMedication(payload);
                      toast.success("Medicamento creado");
                      setScannedBarcode("");
                      setScanCreatedModal(false);
                      setScannerBusy(false);
                      setOpen(false);
                    } catch {
                      toast.error("No se pudo crear el medicamento");
                    }
                  }}
                />
              </DialogContent>
            </Dialog>
          )}
      </div>
      <MedicationsTable
        data={filteredItems}
        onViewHistory={(medication) => {
          setSelectedMedication(medication as Medication);
          setHistoryOpen(true);
        }}
        onRefill={(medication) => {
          setSelectedMedication(medication as Medication);
          setMovementType("entry");
          setMovementOpen(true);
        }}
        onSalida={(medication) => {
          setSelectedMedication(medication as Medication);
          setMovementType("exit");
          setMovementOpen(true);
        }}
        onDeactivate={user?.role === "admin" ? async (medication) => {
          setSelectedMedication(medication);
          setConfirmDeactivateOpen(true);
        } : undefined}
      />

      <MedicationHistoryModal
        open={historyOpen}
        onOpenChange={(nextOpen) => {
          setHistoryOpen(nextOpen);
          if (!nextOpen) {
            setScannerBusy(false);
          }
        }}
        medicationId={selectedMedication?.id ?? null}
        medicationName={selectedMedication?.name ?? "medicamento"}
        onRefresh={() => fetchAll(onlyExpired)}
      />

      <Dialog
        open={movementOpen}
        onOpenChange={(nextOpen) => {
          setMovementOpen(nextOpen);
          if (!nextOpen) {
            setScannerBusy(false);
            setScannedBarcode("");
          }
        }}
      >
        <DialogContent className="min-w-[90vw] lg:min-w-[900px]">
          <DialogHeader>
            <DialogTitle>{movementType === "entry" ? "Entrada (Refill)" : "Salida"} de {selectedMedication?.name}</DialogTitle>
          </DialogHeader>
          <MovementForm
            medications={items}
            isAdmin={user?.role === "admin"}
            forcedType={movementType}
            initialMedicationId={selectedMedication?.id}
            lockMedication
            clickOnlySubmit={scannerBusy}
            onSubmit={async (type, payload) => {
              try {
                await createMovement(type, payload);
                toast.success("Movimiento registrado");
                setMovementOpen(false);
                setScannerBusy(false);
                await fetchAll(onlyExpired, includeInactive);
              } catch {
                toast.error("No se pudo registrar el movimiento");
              }
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={scanActionOpen}
        onOpenChange={(nextOpen) => {
          setScanActionOpen(nextOpen);
          if (!nextOpen && !movementOpen) {
            setScannerBusy(false);
            setScannedBarcode("");
          }
        }}
      >
        <DialogContent className="min-w-[90vw] lg:min-w-[520px]">
          <DialogHeader>
            <DialogTitle>Codigo detectado: {scannedBarcode}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              El medicamento ya existe: <strong>{selectedMedication?.name}</strong>. Selecciona la accion.
            </p>
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => {
                  setMovementType("entry");
                  setMovementOpen(true);
                  setScanActionOpen(false);
                }}
              >
                Refill (Entrada)
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  setMovementType("exit");
                  setMovementOpen(true);
                  setScanActionOpen(false);
                }}
              >
                Salida
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmActionDialog
        open={confirmDeactivateOpen}
        onOpenChange={setConfirmDeactivateOpen}
        title="Desactivar medicamento"
        description={`El medicamento ${selectedMedication?.name ?? "seleccionado"} dejara de estar disponible para operaciones.`}
        confirmLabel="Desactivar"
        destructive
        onConfirm={async () => {
          if (!selectedMedication) return;
          try {
            await deactivateMedication(selectedMedication.id);
            toast.success("Medicamento desactivado");
            await fetchAll(onlyExpired, includeInactive);
          } catch {
            toast.error("No se pudo desactivar el medicamento");
          }
        }}
      />
    </section>
  );
}
