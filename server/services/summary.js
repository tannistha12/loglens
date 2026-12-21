const { median } = require("./anomaly");
const { normalizeMessage, isError } = require("./grouping");

const hhmm = (d) => new Date(d).toISOString().slice(11, 16) + " UTC";

// Merge neighbouring anomalous buckets into one incident
function groupIncidents(anomalies, bucketMs) {
  const incidents = [];
  for (const a of anomalies) {
    const t = new Date(a.time).getTime();
    const last = incidents[incidents.length - 1];
    if (last && t - last.end <= bucketMs) {
      last.end = t;
      last.peak = Math.max(last.peak, a.errorCount);
    } else {
      incidents.push({ start: t, end: t, peak: a.errorCount });
    }
  }
  return incidents;
}

function topBy(items, keyFn) {
  const m = new Map();
  for (const i of items) m.set(keyFn(i), (m.get(keyFn(i)) || 0) + 1);
  const [key, count] = [...m.entries()].sort((a, b) => b[1] - a[1])[0] || [null, 0];
  return { key, count };
}

function buildSummary({ logs, timeline, anomalies, bucketMs }) {
  const errors = logs.filter(isError);
  if (!errors.length) return "No errors were found in this log file.";

  const overall = topBy(errors, (l) => normalizeMessage(l.message));
  const overallPct = Math.round((overall.count / errors.length) * 100);

  if (!anomalies.length) {
    const note = timeline.length < 10 ? " The file is too short (under 10 time intervals) for reliable spike detection." : "";
    return `No unusual error spikes were detected. There were ${errors.length} errors in total; the most frequent was "${overall.key}" (${overallPct}% of errors).${note}`;
  }

  const incidents = groupIncidents(anomalies, bucketMs);
  const worst = incidents.sort((a, b) => b.peak - a.peak)[0];
  const anomalyTimes = new Set(anomalies.map((a) => new Date(a.time).getTime()));
  const baseline = median(timeline.filter((t) => !anomalyTimes.has(new Date(t.time).getTime())).map((t) => t.errorCount));
  const minutes = bucketMs / 60_000;
  const peakPerMin = +(worst.peak / minutes).toFixed(1);
  const basePerMin = +(baseline / minutes).toFixed(1);
  const factor = baseline > 0 ? `about ${Math.round(worst.peak / baseline)}x normal` : "far above the usual near-zero level";

  const windowErrors = errors.filter((l) => {
    const t = new Date(l.timestamp).getTime();
    return t >= worst.start && t < worst.end + bucketMs;
  });
  const pattern = topBy(windowErrors, (l) => normalizeMessage(l.message));
  const service = topBy(windowErrors, (l) => l.service);
  const pct = windowErrors.length ? Math.round((pattern.count / windowErrors.length) * 100) : 0;

  const count = incidents.length > 1 ? ` ${incidents.length} separate incidents were found; this is the largest.` : "";
  return (
    `Between ${hhmm(worst.start)} and ${hhmm(worst.end + bucketMs)}, error volume spiked to ${peakPerMin}/min ` +
    `(${factor}, usual level is ${basePerMin}/min). The most frequent error in that window was "${pattern.key}" ` +
    `(${pct}% of errors), mostly from ${service.key}.${count}`
  );
}

module.exports = { buildSummary };
