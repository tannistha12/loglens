// Creates a 4-hour log file with normal traffic and one injected error spike.
const fs = require("fs");
const path = require("path");

const services = ["auth-api", "payments", "orders", "gateway"];
const infoMsgs = ["User login successful", "Order 48{n} created", "Cache hit for key {n}", "Request completed in {n}ms"];
const warnMsgs = ["Slow query took {n}ms", "Retrying request {n}", "Memory usage at {n}%"];
const errMsgs = ["Payment declined for order {n}", "Upstream 502 from 10.0.{n}.12", "Failed to parse payload {n}"];

const rnd = (n) => Math.floor(Math.random() * n);
const fill = (s) => s.replace("{n}", rnd(900) + 100);
const pick = (a) => a[rnd(a.length)];

const start = Date.parse("2026-12-20T08:00:00Z");
const rows = [];
for (let minute = 0; minute < 240; minute++) {
  const t0 = start + minute * 60_000;
  const spike = minute >= 150 && minute < 160;
  const total = 15 + rnd(10);
  for (let i = 0; i < total; i++) {
    const ts = new Date(t0 + rnd(60_000)).toISOString();
    const r = Math.random();
    let level = "INFO", msg = pick(infoMsgs), service = pick(services);
    if (r > 0.97) { level = "ERROR"; msg = pick(errMsgs); }
    else if (r > 0.88) { level = "WARN"; msg = pick(warnMsgs); }
    rows.push({ timestamp: ts, level, service, message: fill(msg) });
  }
  if (spike) {
    for (let i = 0; i < 50 + rnd(15); i++) {
      rows.push({
        timestamp: new Date(t0 + rnd(60_000)).toISOString(),
        level: Math.random() > 0.9 ? "FATAL" : "ERROR",
        service: "auth-api",
        message: `DB connection timeout for user ${rnd(9000) + 1000}`,
      });
    }
  }
}
rows.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

const dir = path.join(__dirname, "..", "..", "sample-data");
fs.mkdirSync(dir, { recursive: true });
const esc = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
fs.writeFileSync(
  path.join(dir, "sample-logs.csv"),
  "timestamp,level,service,message\n" + rows.map((r) => [r.timestamp, r.level, r.service, esc(r.message)].join(",")).join("\n")
);
fs.writeFileSync(path.join(dir, "sample-logs.json"), JSON.stringify(rows, null, 1));
console.log(`Wrote ${rows.length} logs to sample-data/ (spike injected at 10:30-10:40 UTC)`);
