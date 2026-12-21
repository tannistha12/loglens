export default function SummaryCard({ summary }) {
  return (
    <div className="summary">
      <h2>Incident summary</h2>
      <p>{summary}</p>
    </div>
  );
}
