// Replace the changing parts of a message so "Timeout for user 4821" and
// "Timeout for user 9937" count as the same error.
function normalizeMessage(msg) {
  return msg
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, "<UUID>")
    .replace(/\b\d{1,3}(\.\d{1,3}){3}\b/g, "<IP>")
    .replace(/0x[0-9a-f]+/gi, "<HEX>")
    .replace(/\d+/g, "<N>")
    .replace(/\s+/g, " ")
    .trim();
}

const isError = (l) => l.level === "ERROR" || l.level === "FATAL";

function topErrors(logs, limit = 10) {
  const counts = new Map();
  for (const l of logs) {
    if (!isError(l)) continue;
    const key = normalizeMessage(l.message);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([pattern, count]) => ({ pattern, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function serviceErrors(logs) {
  const counts = new Map();
  for (const l of logs) if (isError(l)) counts.set(l.service, (counts.get(l.service) || 0) + 1);
  return [...counts.entries()]
    .map(([service, errorCount]) => ({ service, errorCount }))
    .sort((a, b) => b.errorCount - a.errorCount);
}

module.exports = { normalizeMessage, topErrors, serviceErrors, isError };
