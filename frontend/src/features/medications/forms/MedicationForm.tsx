import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface MedicationFormProps {
  onSubmit: (payload: { name: string; barcode: string; description?: string; unit?: string }) => Promise<void>;
  initialBarcode?: string;
  clickOnlySubmit?: boolean;
}

const medicationSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  barcode: z.string().min(3, "Codigo requerido"),
  unit: z.string().min(1, "Unidad requerida"),
  description: z.string().optional(),
});

type MedicationFormData = z.infer<typeof medicationSchema>;

export function MedicationForm({ onSubmit, initialBarcode, clickOnlySubmit = false }: MedicationFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MedicationFormData>({
    resolver: zodResolver(medicationSchema),
    defaultValues: { name: "", barcode: initialBarcode ?? "", description: "", unit: "unidad" },
  });

  useEffect(() => {
    if (initialBarcode) {
      setValue("barcode", initialBarcode);
    }
  }, [initialBarcode, setValue]);

  return (
    <form
      className="space-y-2"
      onKeyDown={(event) => {
        if (clickOnlySubmit && event.key === "Enter") {
          event.preventDefault();
        }
      }}
      onSubmit={handleSubmit(async (values) => {
        await onSubmit(values);
        reset();
      })}
    >
      <div className="space-y-1">
        <Label>Nombre</Label>
        <Input {...register("name")} />
        {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      </div>
      <div className="space-y-1">
        <Label>Codigo de barras</Label>
        <Input {...register("barcode")} />
        {errors.barcode && <p className="text-xs text-destructive">{errors.barcode.message}</p>}
      </div>
      <div className="space-y-1">
        <Label>Unidad</Label>
        <Input {...register("unit")} />
      </div>
      <div className="space-y-1">
        <Label>Descripcion</Label>
        <Input {...register("description")} />
      </div>
      <Button type="submit" disabled={isSubmitting}>
        Crear medicamento
      </Button>
    </form>
  );
}
