import { Badge } from "@/components/ui/badge";
import { useCabinetStore } from "@/features/cabinet/cabinet.store";

export function ConnectionStatus() {
  const connected = useCabinetStore((state) => state.isSocketConnected);

  if (connected) {
    return <Badge>Conexion en linea</Badge>;
  }

  return <Badge variant="destructive">Conexion fuera de linea</Badge>;
}
