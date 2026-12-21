import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const COLORS = { INFO: "#8fb7bd", WARN: "#e0a526", ERROR: "#d7263d", FATAL: "#6a0f1c" };

export default function SeverityPie({ counts }) {
  const data = Object.entries(counts).map(([name, value]) => ({ name, value })).filter((d) => d.value > 0);
  return (
    <div style={{ width: "100%", height: 240 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} isAnimationActive={false}>
            {data.map((d) => <Cell key={d.name} fill={COLORS[d.name]} />)}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
