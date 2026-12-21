import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadLog, errorMessage } from "../api.js";

export default function Upload() {
  const nav = useNavigate();
  const input = useRef();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);

  async function send(file) {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const result = await uploadLog(file);
      nav(`/analysis/${result._id}`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <section className="narrow">
      <h1>Find out what broke, and when</h1>
      <p className="lead">
        Upload an application log. LogLens groups it by time, flags unusual error spikes and lists the errors that keep coming back.
      </p>

      <div
        className={"drop" + (over ? " over" : "")}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); send(e.dataTransfer.files[0]); }}
        onClick={() => input.current.click()}
      >
        <input ref={input} type="file" accept=".csv,.json,.jsonl,.ndjson" hidden onChange={(e) => send(e.target.files[0])} />
        {busy ? <strong>Analyzing…</strong> : (<><strong>Drop a log file here</strong><span>or click to choose a .csv or .json file (max 25 MB)</span></>)}
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="hint">
        <h3>Expected columns</h3>
        <p><code>timestamp</code>, <code>level</code>, <code>message</code> and optionally <code>service</code>. Levels INFO, WARN, ERROR and FATAL are understood (plus common variants such as WARNING and CRITICAL).</p>
        <p>No file handy? Run <code>npm run sample</code> in the project folder and upload <code>sample-data/sample-logs.csv</code>.</p>
      </div>
    </section>
  );
}
