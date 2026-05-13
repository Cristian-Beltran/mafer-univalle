import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Medal } from "@phosphor-icons/react";

export function TopUsedChart({ data }: { data: { name: string; total: number }[] }) {
  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Medal size={16} />Medicamentos mas usados</CardTitle></CardHeader>
      <CardContent className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={140} />
            <Tooltip />
            <Bar dataKey="total" fill="#16a34a" radius={4} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
