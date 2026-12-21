import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getAnalysis, errorMessage } from "../api.js";
import { scoreTimeline, MIN_BUCKETS } from "../detect.js";
import AnomalyList from "../components/AnomalyList.jsx";
import ErrorChart from "../components/ErrorChart.jsx";
import MetricCard from "../components/MetricCard.jsx";
import SeverityPie from "../components/SeverityPie.jsx";
import SummaryCard from "../components/SummaryCard.jsx";

export default function Dashboard() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [threshold, setThreshold] = useState(3);
  const [method, setMethod] = useState("zscore");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setData(null);
    setError("");
    getAnalysis(id)
      .then((result) => { if (active) setData(result); })
      .catch((e) => { if (active) setError(errorMessage(e)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const points = useMemo(() => {
    if (!data) return [];
    const scored = scoreTimeline(data.timeline, method);
    const enough = data.timeline.length >= MIN_BUCKETS;
    return scored.map((point) => ({
      ...point,
      anomaly: enough && point.errorCount > 0 && point.zScore > threshold,
    }));
  }, [data, threshold, method]);

  if (loading) {
    return <div className="state-card" role="status"><span className="loader" />Loading analysis…</div>;
  }
  if (error) {
    return (
      <div className="state-card state-error" role="alert">
        <span className="state-icon"><span>!</span></span>
        <h1>Couldn’t load this analysis</h1>
        <p>{error}</p>
        <Link className="btn btn-secondary" to="/history">Back to history</Link>
      </div>
    );
  }
  if (!data) return null;

  const anomalies = points.filter((point) => point.anomaly);
  const totalErrors = data.severityCounts.ERROR + data.severityCounts.FATAL;

  return (
    <section className="dashboard-page">
      <div className="page-heading">
        <div>
          <span className="section-kicker">ANALYSIS REPORT</span>
          <h1 className="filename-heading" title={data.fileName}>{data.fileName}</h1>
          <p className="page-subtitle">
            Uploaded {new Date(data.uploadedAt).toLocaleString()}
            {data.skippedRows > 0 && ` · ${data.skippedRows.toLocaleString()} unreadable rows skipped`}
          </p>
        </div>
        <Link className="btn btn-primary" to="/"><span>+</span> New analysis</Link>
      </div>

      <div className="metrics-grid">
        <MetricCard label="Total log events" value={data.totalLogs.toLocaleString()} detail="Events analyzed" icon="logs" />
        <MetricCard label="Error events" value={totalErrors.toLocaleString()} detail="ERROR and FATAL severity" icon="alert" tone="metric-danger" />
        <MetricCard label="Spike intervals" value={anomalies.length.toLocaleString()} detail={`At current ${method === "mad" ? "MAD" : "Z-score"} sensitivity`} icon="chart" tone={anomalies.length ? "metric-warning" : ""} />
        <MetricCard label="Services with errors" value={data.serviceErrors.length.toLocaleString()} detail="Services represented in this file" icon="layers" />
      </div>

      <SummaryCard summary={data.summary} />

      <div className="panel chart-panel">
        <div className="panel-head">
          <div>
            <span className="section-kicker">TIMELINE</span>
            <h2>Error frequency</h2>
          </div>
          <div className="controls">
            <label>
              Detection method
              <select value={method} onChange={(event) => setMethod(event.target.value)}>
                <option value="zscore">Z-score</option>
                <option value="mad">Median / MAD</option>
              </select>
            </label>
            <label className="sensitivity-control">
              Sensitivity <strong>{threshold.toFixed(1)}</strong>
              <input aria-label={`Anomaly sensitivity ${threshold}`} type="range" min="1.5" max="5" step="0.5" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
            </label>
          </div>
        </div>
        {data.timeline.length < MIN_BUCKETS && (
          <p className="inline-notice">This file has fewer than {MIN_BUCKETS} time intervals, so spike detection is switched off.</p>
        )}
        <ErrorChart points={points} bucketMs={data.bucketMs} />
      </div>

      <div className="grid">
        <div className="panel">
          <div className="panel-head panel-title">
            <div><span className="section-kicker">DISTRIBUTION</span><h2>Severity mix</h2></div>
          </div>
          <SeverityPie counts={data.severityCounts} />
        </div>
        <div className="panel">
          <div className="panel-head panel-title">
            <div><span className="section-kicker">DETECTED ANOMALIES</span><h2>Spike intervals <span className="title-count">{anomalies.length}</span></h2></div>
          </div>
          <AnomalyList anomalies={anomalies} />
        </div>
      </div>

      <div className="grid">
        <div className="panel">
          <div className="panel-title"><span className="section-kicker">RECURRING PATTERNS</span><h2>Most frequent errors</h2></div>
          {data.topErrors.length === 0 ? <p className="empty-inline">No errors in this file.</p> : (
            <ol className="rank">
              {data.topErrors.map((item, index) => (
                <li key={item.pattern}>
                  <span className="rank-index">{String(index + 1).padStart(2, "0")}</span>
                  <code>{item.pattern}</code>
                  <span className="count">{item.count.toLocaleString()}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className="panel">
          <div className="panel-title"><span className="section-kicker">SERVICE BREAKDOWN</span><h2>Errors by service</h2></div>
          {data.serviceErrors.length === 0 ? <p className="empty-inline">No service-level errors in this file.</p> : (
            <ul className="bars">
              {data.serviceErrors.map((service) => (
                <li key={service.service}>
                  <span className="service-name" title={service.service}>{service.service}</span>
                  <div className="bar"><i style={{ width: `${(service.errorCount / data.serviceErrors[0].errorCount) * 100}%` }} /></div>
                  <b>{service.errorCount.toLocaleString()}</b>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
