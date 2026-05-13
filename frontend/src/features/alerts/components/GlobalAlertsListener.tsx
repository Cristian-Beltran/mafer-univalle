import { useEffect } from "react";
import { io } from "socket.io-client";
import { toast } from "sonner";
import { appConfig } from "@/shared/config/app.config";
import { useAuthStore } from "@/features/auth/auth.store";
import { useAlertsStore } from "@/features/alerts/alerts.store";
import type { AlertItem } from "@/shared/types/domain";

function playCriticalBeep() {
  try {
    const audioContext = new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.08, audioContext.currentTime);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.2);
  } catch {
    // No bloquear la UI si el navegador restringe audio
  }
}

async function notifyBrowser(alert: AlertItem) {
  if (!("Notification" in window)) {
    return;
  }

  if (Notification.permission === "granted") {
    new Notification("Alerta critica del gabinete", {
      body: alert.message,
    });
    return;
  }

  if (Notification.permission === "default") {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      new Notification("Alerta critica del gabinete", {
        body: alert.message,
      });
    }
  }
}

export function GlobalAlertsListener() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrating = useAuthStore((state) => state.isHydrating);
  const fetchAll = useAlertsStore((state) => state.fetchAll);
  const addIncoming = useAlertsStore((state) => state.addIncoming);
  const markAcknowledged = useAlertsStore((state) => state.markAcknowledged);

  useEffect(() => {
    if (!isAuthenticated || isHydrating) {
      return;
    }

    void fetchAll();
    const socket = io(appConfig.socketUrl);

    socket.on("alerts.created", (alert: AlertItem) => {
      addIncoming(alert);
      if (alert.severity === "high") {
        playCriticalBeep();
        void notifyBrowser(alert);
        toast.error(`ALERTA CRITICA: ${alert.message}`, { duration: 10000 });
      } else {
        toast(`Nueva alerta: ${alert.message}`);
      }
    });

    socket.on("alerts.acknowledged", (payload: { id: string }) => {
      markAcknowledged(payload.id);
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated, isHydrating, fetchAll, addIncoming, markAcknowledged]);

  return null;
}
