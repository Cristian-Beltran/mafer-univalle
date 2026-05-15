import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCabinetStore } from "../cabinet.store";

export function RealtimeCards() {
  const reading = useCabinetStore((state) => state.currentReading);
  return (
    <section className="grid gap-4 md:grid-cols-5">
      <Card><CardHeader><CardTitle className="text-base">Temperatura</CardTitle></CardHeader><CardContent>{reading ? `${reading.temperature} C` : "Sin datos"}</CardContent></Card>
      <Card><CardHeader><CardTitle className="text-base">Humedad</CardTitle></CardHeader><CardContent>{reading ? `${reading.humidity} %` : "Sin datos"}</CardContent></Card>
      <Card><CardHeader><CardTitle className="text-base">Ventilador</CardTitle></CardHeader><CardContent>{reading?.fanOn ? "Encendido" : "Apagado"}</CardContent></Card>
      <Card><CardHeader><CardTitle className="text-base">Buzzer</CardTitle></CardHeader><CardContent>{reading?.buzzerOn ? "Activo" : "Inactivo"}</CardContent></Card>
      <Card><CardHeader><CardTitle className="text-base">Puerta</CardTitle></CardHeader><CardContent>{reading?.doorOpen ? "Abierta" : "Cerrada"}</CardContent></Card>
    </section>
  );
}
