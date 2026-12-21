import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listAnalyses, deleteAnalysis, errorMessage } from "../api.js";

export default function History() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  const load = () => listAnalyses().then(setItems).catch((e) => setError(errorMessage(e)));
  useEffect(() => { load(); }, []);

  async function remove(id) {
    if (!window.confirm("Delete this analysis?")) return;
    await deleteAnalysis(id);
    load();
  }

  if (error) return <p className="error narrow">{error}</p>;
  if (!items) return <p className="narrow">Loading…</p>;

  return (
    <section className="narrow wide">
      <h1>Past analyses</h1>
      {items.length === 0 ? (
        <p className="muted">Nothing here yet. <Link to="/">Upload a log file</Link> to get started.</p>
      ) : (
        <ul className="history">
          {items.map((a) => (
            <li key={a._id}>
              <Link to={`/analysis/${a._id}`}>
                <strong>{a.fileName}</strong>
                <span className="muted">{new Date(a.uploadedAt).toLocaleString()} · {a.totalLogs.toLocaleString()} logs</span>
                <span className={a.anomalyCount ? "tag bad" : "tag ok"}>{a.anomalyCount ? `${a.anomalyCount} spike intervals` : "No spikes"}</span>
              </Link>
              <button className="btn ghost small" onClick={() => remove(a._id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
