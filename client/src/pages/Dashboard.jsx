import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getAnalysis, errorMessage } from "../api.js";
import { scoreTimeline, MIN_BUCKETS } from "../detect.js";
import ErrorChart from "../components/ErrorChart.jsx";
import SeverityPie from "../components/SeverityPie.jsx";
import AnomalyList from "../components/AnomalyList.jsx";
import SummaryCard from "../components/SummaryCard.jsx";

export default function Dashboard() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [threshold, setThreshold] = useState(3);
  const [method, setMethod] = useState("zscore");

  useEffect(() => {
    getAnalysis(id).then(setData).catch((e) => setError(errorMessage(e)));
  }, [id]);

  const points = useMemo(() => {
    if (!data) return [];
    const scored = scoreTimeline(data.timeline, method);
    const enough = data.timeline.length >= MIN_BUCKETS;
    return scored.map((p) => ({ ...p, anomaly: enough && p.errorCount > 0 && p.zScore > threshold }));
  }, [data, threshold, method]);

  if (error) return <p className="error narrow">{error}</p>;
  if (!data) return <p className="narrow">Loading…</p>;

  const anomalies = points.filter((p) => p.anomaly);
  const totalErrors = data.severityCounts.ERROR + data.severityCounts.FATAL;

  return (
    <section>
      <div className="head">
        <div>
          <h1>{data.fileName}</h1>
          <p className="muted">
            {data.totalLogs.toLocaleString()} logs · {totalErrors.toLocaleString()} errors · {new Date(data.uploadedAt).toLocaleString()}
            {data.skippedRows > 0 && ` · ${data.skippedRows} unreadable rows skipped`}
          </p>
        </div>
        <Link className="btn ghost" to="/">New analysis</Link>
      </div>

      <SummaryCard summary={data.summary} />

      <div className="panel">
        <div className="panel-head">
          <h2>Errors over time</h2>
          <div className="controls">
            <label>
              Method
              <select value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="zscore">Z-score</option>
                <option value="mad">Median / MAD (robust)</option>
              </select>
            </label>
            <label>
              Sensitivity: flag above {threshold}
              <input type="range" min="1.5" max="5" step="0.5" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
            </label>
          </div>
        </div>
        {data.timeline.length < MIN_BUCKETS && (
          <p className="muted">This file has fewer than {MIN_BUCKETS} time intervals, so spike detection is switched off.</p>
        )}
        <ErrorChart points={points} bucketMs={data.bucketMs} />
      </div>

      <div className="grid">
        <div className="panel">
          <h2>Severity mix</h2>
          <SeverityPie counts={data.severityCounts} />
        </div>
        <div className="panel">
          <h2>Spikes found ({anomalies.length})</h2>
          <AnomalyList anomalies={anomalies} />
        </div>
      </div>

      <div className="grid">
        <div className="panel">
          <h2>Most frequent errors</h2>
          {data.topErrors.length === 0 ? <p className="muted">No errors in this file.</p> : (
            <ol className="rank">
              {data.topErrors.map((e) => (
                <li key={e.pattern}><span className="count">{e.count}</span><code>{e.pattern}</code></li>
              ))}
            </ol>
          )}
        </div>
        <div className="panel">
          <h2>Errors by service</h2>
          {data.serviceErrors.length === 0 ? <p className="muted">No errors in this file.</p> : (
            <ul className="bars">
              {data.serviceErrors.map((s) => (
                <li key={s.service}>
                  <span>{s.service}</span>
                  <div className="bar"><i style={{ width: `${(s.errorCount / data.serviceErrors[0].errorCount) * 100}%` }} /></div>
                  <b>{s.errorCount}</b>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
