import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const fmtTime = (t, bucketMs) => {
  const d = new Date(t);
  const hm = d.toISOString().slice(11, 16);
  return bucketMs >= 24 * 3600_000 ? d.toISOString().slice(5, 10) : hm;
};

export default function ErrorChart({ points, bucketMs }) {
  const data = points.map((p) => ({ ...p, t: new Date(p.time).getTime() }));
  if (!data.length) return <div className="chart-empty">No timeline events are available for this analysis.</div>;
  return (
    <div className="chart-wrap">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 14, right: 16, bottom: 2, left: -10 }}>
          <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="t" type="number" scale="time" domain={["dataMin", "dataMax"]} tickFormatter={(t) => fmtTime(t, bucketMs)} tick={{ fontSize: 11, fill: "var(--chart-label)" }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--chart-label)" }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--line)", borderRadius: 10, color: "var(--ink)" }}
            labelStyle={{ color: "var(--muted)" }}
            labelFormatter={(t) => new Date(t).toISOString().replace("T", " ").slice(0, 16) + " UTC"}
            formatter={(v, _n, item) => [v, item.payload.anomaly ? "Errors (spike)" : "Errors"]}
          />
          <Line
            type="monotone" dataKey="errorCount" stroke="var(--teal)" strokeWidth={2.5} activeDot={{ r: 5, fill: "var(--teal)", stroke: "var(--panel)", strokeWidth: 2 }} isAnimationActive
            dot={(p) =>
              p.payload.anomaly
                ? <circle key={p.index} cx={p.cx} cy={p.cy} r={5} fill="var(--danger)" stroke="var(--panel)" strokeWidth={2} />
                : <g key={p.index} />
            }
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
