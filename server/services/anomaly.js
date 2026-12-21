const MIN_BUCKETS = 10;

// Pick a bucket size that gives roughly 30-120 points on the chart
function chooseBucketMs(logs) {
  const times = logs.map((l) => new Date(l.timestamp).getTime());
  const span = Math.max(...times) - Math.min(...times);
  const MIN = 60_000;
  if (span <= 2 * 60 * MIN) return MIN;
  if (span <= 12 * 60 * MIN) return 5 * MIN;
  if (span <= 48 * 60 * MIN) return 15 * MIN;
  return 60 * MIN;
}

function buildTimeline(logs, bucketMs) {
  const buckets = new Map();
  for (const log of logs) {
    const key = Math.floor(new Date(log.timestamp).getTime() / bucketMs) * bucketMs;
    if (!buckets.has(key)) buckets.set(key, { time: new Date(key), errorCount: 0, totalCount: 0 });
    const b = buckets.get(key);
    b.totalCount++;
    if (log.level === "ERROR" || log.level === "FATAL") b.errorCount++;
  }
  return [...buckets.values()].sort((a, b) => a.time - b.time);
}

const median = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * method "zscore": (x - mean) / std
 * method "mad":    0.6745 * (x - median) / MAD   (robust against the spike itself)
 */
function detectAnomalies(timeline, { threshold = 3, method = "zscore" } = {}) {
  if (timeline.length < MIN_BUCKETS) return [];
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

  return timeline
    .map((t) => ({ time: t.time, errorCount: t.errorCount, zScore: +score(t.errorCount).toFixed(2) }))
    .filter((t) => t.zScore > threshold && t.errorCount > 0);
}

module.exports = { chooseBucketMs, buildTimeline, detectAnomalies, median, MIN_BUCKETS };
