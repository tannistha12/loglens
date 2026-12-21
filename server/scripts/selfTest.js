// Runs the analysis on the sample file without MongoDB.
const fs = require("fs");
const path = require("path");
const { analyzeFile } = require("../services/pipeline");
const { parseLogs } = require("../services/parser");

const row = { timestamp: "2026-12-20T08:00:00Z", level: "ERROR", message: "test error" };
const csv = parseLogs("test.csv", Buffer.from("timestamp,level,message\n2026-12-20T08:00:00Z,ERROR,test error\n"));
const json = parseLogs("test.json", Buffer.from(JSON.stringify([row])));
const jsonl = parseLogs("test.jsonl", Buffer.from(`${JSON.stringify(row)}\nnot-json\n`));
const empty = parseLogs("empty.jsonl", Buffer.from(""));
if (csv.logs.length !== 1 || csv.skipped !== 0) throw new Error("CSV parser regression failed");
if (json.logs.length !== 1 || json.skipped !== 0) throw new Error("JSON parser regression failed");
if (jsonl.logs.length !== 1 || jsonl.skipped !== 1) throw new Error("JSONL parser regression failed");
if (empty.logs.length !== 0 || empty.skipped !== 0) throw new Error("Empty-file parser regression failed");
console.log("parser formats: CSV, JSON, JSONL, empty/malformed OK");

const file = path.join(__dirname, "..", "..", "sample-data", "sample-logs.csv");
const r = analyzeFile("sample-logs.csv", fs.readFileSync(file));
console.log("logs:", r.totalLogs, "| skipped:", r.skippedRows, "| buckets:", r.timeline.length);
console.log("anomalies:", r.anomalies.length);
console.log("top error:", r.topErrors[0]);
console.log("summary:", r.summary);
if (!r.anomalies.length) { console.error("FAIL: expected the injected spike to be detected"); process.exit(1); }
console.log("OK");
