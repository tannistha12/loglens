// Runs the analysis on the sample file without MongoDB.
const fs = require("fs");
const path = require("path");
const { analyzeFile } = require("../services/pipeline");

const file = path.join(__dirname, "..", "..", "sample-data", "sample-logs.csv");
const r = analyzeFile("sample-logs.csv", fs.readFileSync(file));
console.log("logs:", r.totalLogs, "| skipped:", r.skippedRows, "| buckets:", r.timeline.length);
console.log("anomalies:", r.anomalies.length);
console.log("top error:", r.topErrors[0]);
console.log("summary:", r.summary);
if (!r.anomalies.length) { console.error("FAIL: expected the injected spike to be detected"); process.exit(1); }
console.log("OK");
