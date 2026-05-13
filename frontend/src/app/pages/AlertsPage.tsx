import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAlertsStore } from "@/features/alerts/alerts.store";
import { toast } from "sonner";

export function AlertsPage() {
  const alerts = useAlertsStore((state) => state.alerts);
  const fetchAll = useAlertsStore((state) => state.fetchAll);
  const acknowledge = useAlertsStore((state) => state.acknowledge);
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState<"ALL" | "low" | "medium" | "high">("ALL");

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const bySeverity = severity === "ALL" || alert.severity === severity;
      const query = search.toLowerCase();
      const byQuery = alert.message.toLowerCase().includes(query) || alert.type.toLowerCase().includes(query);
      return bySeverity && (query.length === 0 || byQuery);
    });
  }, [alerts, severity, search]);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  return (
    <Card>
      <CardHeader><CardTitle>Alertas del sistema</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <Input placeholder="Buscar por tipo o mensaje" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select className="h-10 w-full rounded-md border bg-background px-3" value={severity} onChange={(event) => setSeverity(event.target.value as typeof severity)}>
            <option value="ALL">Todas</option>
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
        </div>
        {filteredAlerts.map((alert) => (
          <div key={alert.id} className="rounded border p-2">
            <div className="flex items-center justify-between">
              <p className="font-medium">{alert.message}</p>
              <div className="flex items-center gap-2">
                <Badge>{alert.severity}</Badge>
                <Badge variant={alert.acknowledged ? "secondary" : "destructive"}>
                  {alert.acknowledged ? "ack" : "pendiente"}
                </Badge>
                {!alert.acknowledged && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={async () => {
                      try {
                        await acknowledge(alert.id);
                        toast.success("Alerta confirmada");
                      } catch {
                        toast.error("No se pudo confirmar la alerta");
                      }
                    }}
                  >
                    Confirmar
                  </Button>
                )}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{alert.type}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
