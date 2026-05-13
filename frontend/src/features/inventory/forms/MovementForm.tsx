import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { InventoryLot, Medication } from "@/shared/types/domain";
import { fetchMedicationLots } from "@/features/inventory/inventory.service";

interface MovementFormProps {
  medications: Medication[];
  isAdmin: boolean;
  forcedType?: "entry" | "exit";
  initialMedicationId?: string;
  lockMedication?: boolean;
  clickOnlySubmit?: boolean;
  onSubmit: (type: "entry" | "exit" | "discard-expired", payload: { medicationId: string; quantity: number; expirationDate?: string; lotId?: string; note: string }) => Promise<void>;
}

const movementSchema = z.object({
  medicationId: z.string().min(1, "Seleccione medicamento"),
  quantity: z.number().int().positive("Cantidad invalida"),
  expirationDate: z.string().optional(),
  lotId: z.string().optional(),
  note: z.string().optional(),
});

type MovementFormData = z.infer<typeof movementSchema>;

export function MovementForm({ medications, isAdmin, forcedType, initialMedicationId, lockMedication = false, clickOnlySubmit = false, onSubmit }: MovementFormProps) {
  const [type, setType] = useState<"entry" | "exit" | "discard-expired">(forcedType ?? "entry");
  const [lots, setLots] = useState<InventoryLot[]>([]);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MovementFormData>({
    resolver: zodResolver(movementSchema),
    defaultValues: { medicationId: "", quantity: 1, expirationDate: "", lotId: "", note: "" },
  });

  const selectedMedicationId = watch("medicationId");

  useEffect(() => {
    if (forcedType) {
      setType(forcedType);
    }
  }, [forcedType]);

  useEffect(() => {
    if (initialMedicationId) {
      setValue("medicationId", initialMedicationId);
    }
  }, [initialMedicationId, setValue]);

  useEffect(() => {
    if (!selectedMedicationId || type === "entry") {
      setLots([]);
      return;
    }
    void fetchMedicationLots(selectedMedicationId).then(setLots);
  }, [selectedMedicationId, type]);

  const lotOptions = useMemo(() => {
    if (type === "discard-expired") {
      const today = new Date().toISOString().slice(0, 10);
      return lots.filter((lot) => lot.quantityCurrent > 0 && lot.expirationDate < today);
    }
    return lots.filter((lot) => lot.quantityCurrent > 0);
  }, [lots, type]);

  return (
    <form
      className="space-y-3"
      onKeyDown={(event) => {
        if (clickOnlySubmit && event.key === "Enter") {
          event.preventDefault();
        }
      }}
      onSubmit={handleSubmit(async (values) => {
        await onSubmit(type, { ...values, note: values.note ?? "" });
        reset();
      })}
    >
      {!forcedType && (
        <div className="flex gap-2">
          <Button type="button" variant={type === "entry" ? "default" : "secondary"} onClick={() => setType("entry")}>Entrada</Button>
          <Button type="button" variant={type === "exit" ? "default" : "secondary"} onClick={() => setType("exit")}>Salida</Button>
          {isAdmin && <Button type="button" variant={type === "discard-expired" ? "default" : "secondary"} onClick={() => setType("discard-expired")}>Botar vencido</Button>}
        </div>
      )}
      <div className="space-y-1">
        <Label>Medicamento</Label>
        <select disabled={lockMedication} className="h-10 w-full rounded-md border bg-background px-3 disabled:opacity-70" {...register("medicationId")}>
          <option value="">Seleccione</option>
          {medications.map((medication) => <option key={medication.id} value={medication.id}>{medication.name}</option>)}
        </select>
        {errors.medicationId && <p className="text-xs text-destructive">{errors.medicationId.message}</p>}
      </div>
      <Input type="number" {...register("quantity", { valueAsNumber: true })} />
      {errors.quantity && <p className="text-xs text-destructive">{errors.quantity.message}</p>}

      {type === "entry" && (
        <>
          <Input type="date" {...register("expirationDate")} />
          {errors.expirationDate && <p className="text-xs text-destructive">{errors.expirationDate.message}</p>}
        </>
      )}

      {type !== "entry" && (
        <select className="h-10 w-full rounded-md border bg-background px-3" {...register("lotId")}>
          <option value="">Seleccion automatica por vencimiento</option>
          {lotOptions.map((lot) => (
            <option key={lot.id} value={lot.id}>
              Ingreso {lot.entryDate} - Vence {lot.expirationDate} - Disp {lot.quantityCurrent}
            </option>
          ))}
        </select>
      )}

      <Input placeholder="Nota" {...register("note")} />
      <Button type="submit" disabled={isSubmitting}>
        Guardar movimiento
      </Button>
    </form>
  );
}
