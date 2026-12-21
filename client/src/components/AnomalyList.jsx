export default function AnomalyList({ anomalies }) {
  if (!anomalies.length) {
    return <p className="muted">No spikes at this sensitivity. Lower the slider to flag smaller bumps.</p>;
  }
  return (
    <table>
      <thead><tr><th>Time (UTC)</th><th>Errors</th><th>Score</th></tr></thead>
      <tbody>
        {anomalies.map((a) => (
          <tr key={a.time}>
            <td>{new Date(a.time).toISOString().replace("T", " ").slice(0, 16)}</td>
            <td>{a.errorCount}</td>
            <td>{a.zScore}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
