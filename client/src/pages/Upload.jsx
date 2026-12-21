import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import { uploadLog, errorMessage } from "../api.js";

export default function Upload() {
  const nav = useNavigate();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);

  async function send(file) {
    if (!file || busy) return;
    setError("");
    setBusy(true);
    try {
      const result = await uploadLog(file);
      nav(`/analysis/${result._id}`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <section className="upload-page">
      <div className="page-intro">
        <span className="section-kicker"><span className="status-dot" /> LOG ANALYSIS</span>
        <h1>Turn log noise into <span className="text-accent">signal.</span></h1>
        <p className="lead">Surface unusual error spikes, uncover recurring patterns, and get a clear picture of what happened.</p>
      </div>

      <input
        ref={input}
        type="file"
        accept=".csv,.json,.jsonl,.ndjson"
        hidden
        disabled={busy}
        onChange={(event) => {
          send(event.target.files[0]);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        className={`drop-zone${over ? " over" : ""}${busy ? " busy" : ""}`}
        aria-busy={busy}
        disabled={busy}
        onDragOver={(event) => { event.preventDefault(); setOver(true); }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOver(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          send(event.dataTransfer.files[0]);
        }}
        onClick={() => input.current?.click()}
      >
        <span className="upload-icon"><Icon name={busy ? "pulse" : "upload"} size={25} /></span>
        <strong>{busy ? "Analyzing your log…" : "Drop your log file here"}</strong>
        <span className="drop-subtitle">{busy ? "Parsing events and detecting patterns" : "or click to browse from your computer"}</span>
        <span className="file-types"><span>CSV</span><span>JSON</span><span>JSONL</span><span>Up to 25 MB</span></span>
      </button>

      {error && <div className="feedback error-box" role="alert"><Icon name="alert" /><span>{error}</span></div>}

      <div className="upload-footnote">
        <span className="footnote-icon"><Icon name="file" /></span>
        <div>
          <strong>What your log should include</strong>
          <p>Timestamp, level, and message fields. Service is optional. Common severity values like INFO, WARN, ERROR, and FATAL are supported.</p>
          <p className="sample-note">No sample file? Generate one with <code>npm run sample</code> and upload <code>sample-data/sample-logs.csv</code>.</p>
        </div>
      </div>
    </section>
  );
}
