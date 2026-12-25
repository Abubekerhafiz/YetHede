import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed", "#0891b2"];

export default function SpendingChart({ refresh, month }: { refresh: unknown; month: string }) {
  const [data, setData] = useState<{ name: string; total: number }[]>([]);

  useEffect(() => {
    fetch(`/api/summary?month=${month}`).then((r) => r.json()).then(setData);
  }, [refresh, month]);

  return (
    <PieChart width={360} height={300}>
      <Pie data={data} dataKey="total" nameKey="name" innerRadius={60} outerRadius={100}>
        {data.map((d, i) => (
          <Cell key={d.name} fill={COLORS[i % COLORS.length]} />
        ))}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  );
}