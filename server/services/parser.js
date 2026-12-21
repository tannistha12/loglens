const { parse } = require("csv-parse/sync");

const LEVEL_MAP = {
  INFO: "INFO", INFORMATION: "INFO", DEBUG: "INFO", TRACE: "INFO", NOTICE: "INFO",
  WARN: "WARN", WARNING: "WARN",
  ERROR: "ERROR", ERR: "ERROR", SEVERE: "ERROR",
  FATAL: "FATAL", CRITICAL: "FATAL", CRIT: "FATAL", EMERG: "FATAL",
};

// Accept different header spellings
const pick = (row, names) => {
  for (const key of Object.keys(row)) {
    if (names.includes(key.trim().toLowerCase())) return row[key];
  }
  return undefined;
};

function normalizeRow(row) {
  const rawTime = pick(row, ["timestamp", "time", "ts", "date", "@timestamp", "datetime"]);
  const rawLevel = pick(row, ["level", "severity", "loglevel", "lvl"]);
  const message = pick(row, ["message", "msg", "text", "log"]);
  const service = pick(row, ["service", "app", "component", "source", "logger"]);
  if (rawTime === undefined || rawLevel === undefined || message === undefined) return null;

  // Numeric timestamps: seconds or milliseconds since epoch
  let date = /^\d{10,13}$/.test(String(rawTime).trim())
    ? new Date(String(rawTime).length === 10 ? Number(rawTime) * 1000 : Number(rawTime))
    : new Date(rawTime);
  if (isNaN(date.getTime())) return null;

  const level = LEVEL_MAP[String(rawLevel).trim().toUpperCase()];
  if (!level) return null;

  return {
    timestamp: date.toISOString(), // always UTC
    level,
    message: String(message),
    service: service ? String(service) : "unknown",
  };
}

function parseRows(fileName, buffer) {
  const text = buffer.toString("utf8").replace(/^\uFEFF/, "");
  if (/\.csv$/i.test(fileName)) {
    return parse(text, { columns: true, skip_empty_lines: true, trim: true, relax_column_count: true });
  }
  const trimmed = text.trim();
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const data = JSON.parse(trimmed);
      if (Array.isArray(data)) return data;
      if (Array.isArray(data.logs)) return data.logs;
    } catch (_) {
      /* fall through to line-delimited JSON */
    }
  }
  return trimmed.split(/\r?\n/).filter(Boolean).map((line) => {
    try { return JSON.parse(line); } catch (_) { return {}; }
  });
}

function parseLogs(fileName, buffer) {
  let rows;
  try {
    rows = parseRows(fileName, buffer);
  } catch (e) {
    throw Object.assign(new Error("Could not read the file: " + e.message), { status: 422 });
  }
  const logs = [];
  let skipped = 0;
  for (const row of rows) {
    const n = row && typeof row === "object" ? normalizeRow(row) : null;
    n ? logs.push(n) : skipped++;
  }
  return { logs, skipped };
}

module.exports = { parseLogs };
