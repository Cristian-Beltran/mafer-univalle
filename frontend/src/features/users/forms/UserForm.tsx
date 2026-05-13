import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface UserFormProps {
  onSubmit: (payload: { name: string; username: string; password: string; role: "admin" | "empleado" }) => Promise<void>;
}

const userSchema = z.object({
  name: z.string().min(2, "Nombre requerido"),
  username: z.string().min(3, "Usuario requerido"),
  password: z.string().min(6, "Minimo 6 caracteres"),
  role: z.enum(["admin", "empleado"]),
});

type UserFormData = z.infer<typeof userSchema>;

export function UserForm({ onSubmit }: UserFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: { name: "", username: "", password: "", role: "empleado" },
  });

  return (
    <form
      className="space-y-2"
      onSubmit={handleSubmit(async (values) => {
        await onSubmit(values);
        reset();
      })}
    >
      <Input placeholder="Nombre" {...register("name")} />
      {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
      <Input placeholder="Usuario" {...register("username")} />
      {errors.username && <p className="text-xs text-destructive">{errors.username.message}</p>}
      <Input type="password" placeholder="Contrasena" {...register("password")} />
      {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
      <select className="h-10 w-full rounded-md border bg-background px-3" {...register("role")}>
        <option value="empleado">empleado</option>
        <option value="admin">admin</option>
      </select>
      <Button type="submit" disabled={isSubmitting}>
        Crear usuario
      </Button>
    </form>
  );
}
