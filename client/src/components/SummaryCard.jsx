import Icon from "./Icon.jsx";

export default function SummaryCard({ summary }) {
  return (
    <section className="summary">
      <div className="summary-icon"><Icon name="pulse" size={22} /></div>
      <div className="summary-content">
        <span className="section-kicker">GENERATED INSIGHT</span>
        <h2>Incident summary</h2>
        <p>{summary}</p>
      </div>
      <span className="summary-status"><i className="status-dot" /> Analysis complete</span>
    </section>
  );
}
