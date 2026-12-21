// Same maths as the server, so the sensitivity slider can re-run instantly.
const median = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export function scoreTimeline(timeline, method = "zscore") {
  const counts = timeline.map((t) => t.errorCount);
  let score;
  if (method === "mad") {
    const med = median(counts);
    const mad = median(counts.map((c) => Math.abs(c - med))) || 1;
    score = (c) => (0.6745 * (c - med)) / mad;
  } else {
    const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
    const variance = counts.reduce((a, b) => a + (b - mean) ** 2, 0) / counts.length;
    const std = Math.sqrt(variance) || 1;
    score = (c) => (c - mean) / std;
  }
  return timeline.map((t) => ({ ...t, zScore: +score(t.errorCount).toFixed(2) }));
}

export const MIN_BUCKETS = 10;
