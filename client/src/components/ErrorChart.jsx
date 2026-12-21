import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const fmtTime = (t, bucketMs) => {
  const d = new Date(t);
  const hm = d.toISOString().slice(11, 16);
  return bucketMs >= 24 * 3600_000 ? d.toISOString().slice(5, 10) : hm;
};

export default function ErrorChart({ points, bucketMs }) {
  const data = points.map((p) => ({ ...p, t: new Date(p.time).getTime() }));
  return (
    <div style={{ width: "100%", height: 320 }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 10, right: 16, bottom: 0, left: -10 }}>
          <CartesianGrid stroke="#d5dede" vertical={false} />
          <XAxis dataKey="t" type="number" scale="time" domain={["dataMin", "dataMax"]} tickFormatter={(t) => fmtTime(t, bucketMs)} tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip
            labelFormatter={(t) => new Date(t).toISOString().replace("T", " ").slice(0, 16) + " UTC"}
            formatter={(v, _n, item) => [v, item.payload.anomaly ? "Errors (spike)" : "Errors"]}
          />
          <Line
            type="monotone" dataKey="errorCount" stroke="#1b6b7a" strokeWidth={2} isAnimationActive={false}
            dot={(p) =>
              p.payload.anomaly
                ? <circle key={p.index} cx={p.cx} cy={p.cy} r={5} fill="#d7263d" stroke="#fff" strokeWidth={1.5} />
                : <g key={p.index} />
            }
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
