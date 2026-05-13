import { Button } from "@/components/ui/button";
import { WarningOctagon } from "@phosphor-icons/react";
import { useAlertsStore } from "@/features/alerts/alerts.store";

export function GlobalCriticalBanner() {
  const alerts = useAlertsStore((state) => state.alerts);
  const acknowledge = useAlertsStore((state) => state.acknowledge);

  const criticalAlert = alerts.find((alert) => !alert.acknowledged && alert.severity === "high");
  if (!criticalAlert) {
    return null;
  }

  return (
    <div className="fixed right-4 top-4 z-[100] w-[min(420px,92vw)] rounded-lg border border-red-400 bg-red-50 p-3 shadow-xl">
      <div className="mb-2 flex items-center gap-2 text-red-700">
        <WarningOctagon size={18} />
        <strong>Alerta critica activa</strong>
      </div>
      <p className="text-sm text-red-900">{criticalAlert.message}</p>
      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={() => (window.location.href = "/alerts")}>Ver alertas</Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={async () => {
            await acknowledge(criticalAlert.id);
          }}
        >
          Confirmar
        </Button>
      </div>
    </div>
  );
}
