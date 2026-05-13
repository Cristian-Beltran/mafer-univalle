import { Badge } from "@/components/ui/badge";

export function movementLabel(type: "ENTRY" | "EXIT" | "DISCARD_EXPIRED") {
  if (type === "ENTRY") return "Entrada";
  if (type === "EXIT") return "Salida";
  return "Quitado por vencimiento";
}

export function movementBadge(type: "ENTRY" | "EXIT" | "DISCARD_EXPIRED") {
  if (type === "ENTRY") return <Badge className="bg-blue-600">Entrada</Badge>;
  if (type === "EXIT") return <Badge className="bg-emerald-600">Salida</Badge>;
  return <Badge variant="destructive">Quitado por vencimiento</Badge>;
}
