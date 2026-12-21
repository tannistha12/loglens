import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const COLORS = { INFO: "#38bdf8", WARN: "#fbbf24", ERROR: "#fb7185", FATAL: "#c084fc" };

export default function SeverityPie({ counts }) {
  const data = Object.entries(counts).map(([name, value]) => ({ name, value })).filter((d) => d.value > 0);
  if (!data.length) return <div className="chart-empty severity-empty">No log events to show.</div>;
  return (
    <div className="severity-chart">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={54} outerRadius={84} paddingAngle={3} stroke="var(--panel)" strokeWidth={3} isAnimationActive>
            {data.map((d) => <Cell key={d.name} fill={COLORS[d.name]} />)}
          </Pie>
          <Tooltip contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--line)", borderRadius: 10, color: "var(--ink)" }} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "var(--muted)" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
