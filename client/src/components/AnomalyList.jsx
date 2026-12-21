export default function AnomalyList({ anomalies }) {
  if (!anomalies.length) {
    return <p className="empty-inline">No spikes at this sensitivity. Lower the slider to flag smaller bumps.</p>;
  }
  return (
    <div className="table-scroll">
      <table>
        <thead><tr><th>Time (UTC)</th><th>Errors</th><th>Score</th></tr></thead>
        <tbody>
          {anomalies.map((a) => (
            <tr key={a.time}>
              <td>{new Date(a.time).toISOString().replace("T", " ").slice(0, 16)}</td>
              <td>{a.errorCount.toLocaleString()}</td>
              <td><span className="score-pill">{a.zScore}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
