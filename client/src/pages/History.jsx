import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { deleteAnalysis, errorMessage, listAnalyses } from "../api.js";
import Icon from "../components/Icon.jsx";

export default function History() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [deleting, setDeleting] = useState("");

  async function load() {
    setError("");
    try {
      setItems(await listAnalyses());
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  useEffect(() => { load(); }, []);

  async function remove(id) {
    if (!window.confirm("Delete this analysis?")) return;
    setDeleting(id);
    setError("");
    try {
      await deleteAnalysis(id);
      setItems((current) => current?.filter((item) => item._id !== id) ?? current);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setDeleting("");
    }
  }

  const filteredItems = useMemo(() => {
    if (!items) return [];
    const term = query.trim().toLocaleLowerCase();
    if (!term) return items;
    return items.filter((item) => {
      const searchable = `${item.fileName} ${item.totalLogs} ${item.anomalyCount} ${new Date(item.uploadedAt).toLocaleString()}`;
      return searchable.toLocaleLowerCase().includes(term);
    });
  }, [items, query]);

  return (
    <section className="history-page">
      <div className="page-heading">
        <div>
          <span className="section-kicker">YOUR WORKSPACE</span>
          <h1>Analysis history</h1>
          <p className="page-subtitle">Browse previous log investigations and revisit their findings.</p>
        </div>
        <Link className="btn btn-primary" to="/"><span>+</span> New analysis</Link>
      </div>

      <div className="history-toolbar">
        <label className="search-field">
          <Icon name="search" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search files, dates, or counts…"
            aria-label="Search analysis history"
          />
          {query && <button type="button" className="clear-search" onClick={() => setQuery("")} aria-label="Clear search">×</button>}
        </label>
        {items && <span className="results-count">{filteredItems.length} {filteredItems.length === 1 ? "analysis" : "analyses"}</span>}
      </div>

      {error && <div className="feedback error-box" role="alert"><Icon name="alert" /><span>{error}</span><button type="button" onClick={load}>Try again</button></div>}

      {!items && !error && <div className="state-card" role="status"><span className="loader" />Loading your analyses…</div>}
      {items && items.length === 0 && (
        <div className="state-card empty-state">
          <span className="state-icon"><Icon name="file" /></span>
          <h2>No analyses yet</h2>
          <p>Upload a log file to start your first investigation.</p>
          <Link className="btn btn-primary" to="/">Analyze a log file</Link>
        </div>
      )}
      {items && items.length > 0 && filteredItems.length === 0 && (
        <div className="state-card empty-state">
          <span className="state-icon"><Icon name="search" /></span>
          <h2>No matching analyses</h2>
          <p>Try a different search term or clear your search.</p>
          <button type="button" className="btn btn-secondary" onClick={() => setQuery("")}>Clear search</button>
        </div>
      )}
      {filteredItems.length > 0 && (
        <ul className="history-list">
          {filteredItems.map((item) => (
            <li className="history-card" key={item._id}>
              <span className="history-file-icon"><Icon name="file" /></span>
              <Link className="history-main" to={`/analysis/${item._id}`}>
                <strong title={item.fileName}>{item.fileName}</strong>
                <span>{new Date(item.uploadedAt).toLocaleString()} <i /> {item.totalLogs.toLocaleString()} log events</span>
              </Link>
              <div className="history-meta">
                <span className={item.anomalyCount ? "tag bad" : "tag ok"}>
                  <i />{item.anomalyCount ? `${item.anomalyCount} spike intervals` : "No spikes"}
                </span>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => remove(item._id)}
                disabled={Boolean(deleting)}
                aria-label={`Delete ${item.fileName}`}
                title="Delete analysis"
              >
                {deleting === item._id ? <span className="small-loader" /> : <span aria-hidden="true">×</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
