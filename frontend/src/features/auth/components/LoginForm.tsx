import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "../auth.store";
import { toast } from "sonner";
import { Eye, EyeSlash, SignIn } from "@phosphor-icons/react";

export function LoginForm() {
  const login = useAuthStore((state) => state.login);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Card className="w-full border-slate-200 shadow-xl">
      <CardHeader>
        <CardTitle>Ingreso al sistema</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            try {
              await login(username, password);
              toast.success("Sesion iniciada");
            } catch {
              toast.error("Credenciales invalidas");
            }
          }}
        >
          <Input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Usuario" />
          <div className="relative">
            <Input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Contrasena" className="pr-10" />
            <Button type="button" size="sm" variant="secondary" className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2 p-0" onClick={() => setShowPassword((prev) => !prev)}>
              {showPassword ? <EyeSlash size={14} /> : <Eye size={14} />}
            </Button>
          </div>
          <div className="h-4 text-xs text-muted-foreground">Ingrese con sus credenciales de empleado o administrador.</div>
          <Button type="submit" className="w-full">
            <SignIn size={16} /> Iniciar sesion
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
