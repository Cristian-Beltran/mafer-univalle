import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartBar } from "@phosphor-icons/react";

export function MovementsChart({ data }: { data: { date: string; entries: number; exits: number }[] }) {
  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><ChartBar size={16} />Entradas vs salidas</CardTitle></CardHeader>
      <CardContent className="h-[360px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="entries" fill="#2563eb" radius={4} />
            <Bar dataKey="exits" fill="#dc2626" radius={4} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
