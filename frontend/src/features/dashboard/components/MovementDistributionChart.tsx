import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { ChartPie } from "@phosphor-icons/react";

const COLORS = ["#2563eb", "#dc2626", "#f59e0b"];

export function MovementDistributionChart({
  entries,
  exits,
  discards,
}: {
  entries: number;
  exits: number;
  discards: number;
}) {
  const data = [
    { name: "Entradas", value: entries },
    { name: "Salidas", value: exits },
    { name: "Descartes", value: discards },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><ChartPie size={16} />Distribucion de movimientos</CardTitle>
      </CardHeader>
      <CardContent className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" outerRadius={90} innerRadius={48}>
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
