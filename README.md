# LogLens: Intelligent Log Analyzer

Upload an application log (CSV or JSON). LogLens buckets it by time, flags unusual error spikes,
groups recurring errors, writes a plain-English incident summary and saves every analysis in MongoDB.

**Stack:** React (Vite) + Recharts · Node + Express · MongoDB + Mongoose · Multer · csv-parse

## Run it

Prerequisites: Node.js 20.19.0+ and MongoDB running locally (or an Atlas URI).

```bash
npm run install:all          # installs server and client packages
npm run sample               # creates sample-data/sample-logs.csv and .json
npm run server               # terminal 1: API on http://localhost:5000
npm run client               # terminal 2: UI  on http://localhost:5173
```

Edit `server/.env` if your MongoDB is not at `mongodb://127.0.0.1:27017/loglens`.

Try the analysis and parser regression checks without a database: `npm --prefix server run test:analysis`.
Verify configured MongoDB Atlas connectivity and analysis create/read/delete operations with `node server/scripts/atlasSmokeTest.js`.

## How spike detection works

1. Logs are grouped into time buckets (1, 5, 15 or 60 minutes, chosen from the file's time span).
2. Each bucket's error count (ERROR + FATAL) is scored against the rest.
   - **Z-score:** `(count - mean) / standard deviation`. Above 3 is treated as a spike.
   - **Median / MAD:** `0.6745 * (count - median) / MAD`. Better when the spike itself inflates the average.
3. Files with fewer than 10 buckets are not scored (too little data for a reliable baseline).
4. The dashboard's sensitivity slider and method switch re-run the scoring in the browser, instantly.

## Recurring errors

Numbers, IPs, UUIDs and hex values are replaced with placeholders, so
`Timeout for user 4821` and `Timeout for user 9937` count as one pattern: `Timeout for user <N>`.

## API

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/analyses` | Upload `file` (multipart), analyze, save, return result |
| GET | `/api/analyses` | List past analyses |
| GET | `/api/analyses/:id` | One full analysis |
| DELETE | `/api/analyses/:id` | Delete an analysis |

Only computed results are stored, not raw log lines, so the database stays small.

## Accepted input

Columns or keys: `timestamp` (ISO, or epoch seconds/ms), `level`, `message`, optional `service`.
JSON can be an array, `{ "logs": [...] }`, or one JSON object per line. Rows that can't be read are skipped and counted.

## Ideas to extend

- Stream very large files instead of reading them into memory.
- Filter the dashboard by service (per-service timelines).
- Optional LLM-written incident summary (the template summary is the fallback).
- Auth and per-user history.
