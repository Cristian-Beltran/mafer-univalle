import { io, Socket } from "socket.io-client";
import { http } from "@/shared/services/http";
import type { CabinetReading } from "@/shared/types/domain";
import { appConfig } from "@/shared/config/app.config";

let socket: Socket | null = null;

export function connectCabinetSocket(
  onReading: (reading: CabinetReading) => void,
  onConnected: () => void,
  onDisconnected: () => void,
) {
  socket = io(appConfig.socketUrl);
  socket.on("connect", onConnected);
  socket.on("disconnect", onDisconnected);
  socket.on("cabinet.reading", onReading);
  return socket;
}

export function disconnectCabinetSocket() {
  socket?.disconnect();
  socket = null;
}

export async function fetchCabinetReadings(from?: string, to?: string) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const query = params.toString();
  const response = await http.get<CabinetReading[]>(`/cabinet/readings${query ? `?${query}` : ""}`);
  return response.data;
}
