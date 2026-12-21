const { parseLogs } = require("./parser");
const { chooseBucketMs, buildTimeline, detectAnomalies } = require("./anomaly");
const { topErrors, serviceErrors } = require("./grouping");
const { buildSummary } = require("./summary");

// Pure function (no database) so it can be tested on its own
function analyzeFile(fileName, buffer) {
  const { logs, skipped } = parseLogs(fileName, buffer);
  if (!logs.length) {
    return { error: "No valid log rows found. Expected columns: timestamp, level, message (service is optional)." };
  }

  const severityCounts = { INFO: 0, WARN: 0, ERROR: 0, FATAL: 0 };
  for (const l of logs) severityCounts[l.level]++;

  const bucketMs = chooseBucketMs(logs);
  const timeline = buildTimeline(logs, bucketMs);
  const anomalies = detectAnomalies(timeline, { threshold: 3, method: "zscore" });

  return {
    fileName,
    totalLogs: logs.length,
    skippedRows: skipped,
    bucketMs,
    severityCounts,
    timeline,
    anomalies,
    topErrors: topErrors(logs),
    serviceErrors: serviceErrors(logs),
    summary: buildSummary({ logs, timeline, anomalies, bucketMs }),
  };
}

module.exports = { analyzeFile };
