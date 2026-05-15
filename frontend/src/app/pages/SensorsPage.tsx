import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/shared/components/table/DataTable";
import type { CabinetReading } from "@/shared/types/domain";
import { fetchCabinetReadings } from "@/features/cabinet/cabinet.service";

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

const columns: ColumnDef<CabinetReading>[] = [
  {
    accessorKey: "createdAt",
    header: "Fecha y hora",
    cell: ({ row }) => (row.original.createdAt ? new Date(row.original.createdAt).toLocaleString() : "N/A"),
  },
  { accessorKey: "temperature", header: "Temperatura" },
  { accessorKey: "humidity", header: "Humedad" },
  { accessorKey: "fanOn", header: "Ventilador", cell: ({ row }) => (row.original.fanOn ? "Encendido" : "Apagado") },
  { accessorKey: "buzzerOn", header: "Buzzer", cell: ({ row }) => (row.original.buzzerOn ? "Activo" : "Inactivo") },
  { accessorKey: "doorOpen", header: "Puerta", cell: ({ row }) => (row.original.doorOpen ? "Abierta" : "Cerrada") },
];

export function SensorsPage() {
  const [activeTab, setActiveTab] = useState<"graficos" | "datos">("graficos");
  const [fromDate, setFromDate] = useState(todayIsoDate());
  const [toDate, setToDate] = useState(todayIsoDate());
  const [rows, setRows] = useState<CabinetReading[]>([]);

  async function loadReadings() {
    const data = await fetchCabinetReadings(fromDate, toDate);
    setRows(data);
  }

  useEffect(() => {
    void loadReadings();
  }, []);

  const chartData = useMemo(
    () =>
      rows.map((item) => ({
        time: item.createdAt ? new Date(item.createdAt).toLocaleTimeString() : "N/A",
        temperature: item.temperature,
        humidity: item.humidity,
      })),
    [rows],
  );

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Sensores</h2>
        <div className="flex items-center gap-2">
          <Button variant={activeTab === "graficos" ? "default" : "secondary"} onClick={() => setActiveTab("graficos")}>Graficos de hoy</Button>
          <Button variant={activeTab === "datos" ? "default" : "secondary"} onClick={() => setActiveTab("datos")}>Todos los datos</Button>
        </div>
      </div>

      <div className="grid gap-2 md:grid-cols-4">
        <Input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} />
        <Input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
        <Button onClick={() => void loadReadings()}>Aplicar rango</Button>
        <Button variant="secondary" onClick={() => {
          const today = todayIsoDate();
          setFromDate(today);
          setToDate(today);
          void fetchCabinetReadings(today, today).then(setRows);
        }}>Hoy</Button>
      </div>

      {activeTab === "graficos" && (
        <div className="h-96 rounded-lg border p-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="temperature" stroke="#dc2626" strokeWidth={2} name="Temperatura" />
              <Line type="monotone" dataKey="humidity" stroke="#2563eb" strokeWidth={2} name="Humedad" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {activeTab === "datos" && <DataTable data={rows} columns={columns} />}
    </section>
  );
}
