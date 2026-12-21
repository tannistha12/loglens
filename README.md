# LogLens

**LogLens turns application logs into a focused incident view.** Upload a CSV, JSON, or JSONL file to inspect error volume over time, identify statistically unusual spikes, group recurring error messages, and retain the analysis in MongoDB for later review.

## CodeZero Usage

See [CodeZero Usage Documentation](CODEZERO_USAGE.md)
for the four documented activities, implementation
decisions, verification results, and outcomes.

This project was built for the **Frigga Cloud Software Developer Intern assessment**. It addresses a common observability problem: large, noisy log exports make it difficult to spot when errors increased, which patterns repeat, and which services are affected.

## Features

- Upload logs through the browser file picker or drag-and-drop. Accepted extensions are `.csv`, `.json`, `.jsonl`, and `.ndjson`; uploads are limited to 25 MB.
- Normalize timestamps, severity names, messages, and optional service names from supported log records.
- Show event counts, error counts, severity distribution, error timeline, detected spike intervals, recurring error patterns, and errors by service.
- Adjust dashboard spike sensitivity and choose Z-score or Median / MAD scoring interactively.
- Review, search, open, and delete saved analyses in the history view.
- Store computed analysis results in MongoDB; raw uploaded log lines are not persisted.
- Use a responsive dark observability interface.

## Technology

| Area | Technologies |
|---|---|
| Frontend | React 18, React Router 7, Vite 6, Recharts, Axios |
| Backend | Node.js, Express 4, Multer 2, csv-parse 7 |
| Persistence | MongoDB with Mongoose 9 |
| Local development | Vite development server proxying `/api` requests to Express |

Node.js **20.19.0 or later** is required by the current package manifests and Mongoose dependency.

## Architecture

```mermaid
flowchart LR
    User[User] --> UI[React UI<br/>Upload, dashboard, history]
    UI -->|HTTP /api| API[Express API]
    API --> Upload[Multer memory upload<br/>25 MB maximum]
    Upload --> Parse[CSV / JSON / JSONL parser]
    Parse --> Analyze[Normalization, bucketing,<br/>anomaly and summary analysis]
    Analyze -->|computed results| DB[(MongoDB)]
    API --> DB
    DB -->|saved analysis| API
    API --> UI
```

The browser development server runs on port `5173` and proxies API requests to the backend on port `5000`. The backend connects to the configured MongoDB database before listening.

## Repository structure

```text
.
├── client/
│   ├── src/
│   │   ├── components/       # Dashboard cards, charts, icons, anomaly list
│   │   ├── pages/            # Upload, analysis dashboard, history
│   │   ├── api.js            # Browser API client
│   │   ├── detect.js         # Interactive client-side anomaly scoring
│   │   └── styles.css        # Dark responsive UI
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── controllers/          # Analysis endpoint handlers
│   ├── models/               # Mongoose Analysis schema
│   ├── routes/               # API routes and upload limits
│   ├── scripts/              # Sample generator and verification scripts
│   ├── services/             # Parsing, pipeline, anomaly, grouping, summary
│   ├── index.js              # Express app and MongoDB startup
│   └── package.json
├── sample-data/              # Generated CSV and JSON sample logs
├── package.json              # Root convenience commands
└── README.md
```

## Installation and local setup

Prerequisites:

- Node.js 20.19.0+
- npm
- MongoDB running locally, or a MongoDB Atlas connection URI

Install the frontend and backend dependencies from the repository root:

```bash
npm run install:all
```

### Configure the backend

Create `server/.env` using the example file as a guide. Set `MONGO_URI` to your own local MongoDB or Atlas URI and `PORT` if you need a non-default backend port. Do not commit `.env` or paste real credentials into project documentation.

Example with placeholders:

```dotenv
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/<database>?retryWrites=true&w=majority
```

For local MongoDB, the application defaults to `mongodb://127.0.0.1:27017/loglens` when `MONGO_URI` is unset. `server/.env.example` currently shows this local default.

### Generate sample data

From the repository root:

```bash
npm run sample
```

The generator writes `sample-data/sample-logs.csv` and `sample-data/sample-logs.json`. It creates a four-hour synthetic dataset with normal traffic and an injected error spike; generated values vary between runs.

### Run the application

Start the backend and frontend in separate terminals from the repository root:

```bash
npm run server
```

```bash
npm run client
```

The backend defaults to `http://localhost:5000`; the Vite UI defaults to `http://localhost:5173`. These are local development addresses, not hosted deployment URLs.

## API

All analysis routes are mounted under `/api/analyses`. Uploads use multipart form data with a single field named `file`.

| Method | Path | Behavior |
|---|---|---|
| `GET` | `/api/health` | Returns `{ "ok": true }` when the backend is listening. |
| `POST` | `/api/analyses` | Parses and analyzes an uploaded file, saves computed results, and returns the created analysis (`201`). Missing files return `400`; files with no valid log rows return `422`. |
| `GET` | `/api/analyses` | Lists saved analyses, newest first, with summary fields and anomaly count. |
| `GET` | `/api/analyses/:id` | Returns the full saved analysis; missing or invalid IDs are reported as not found. |
| `DELETE` | `/api/analyses/:id` | Deletes the analysis and returns `{ "deleted": true }`. |

The upload middleware accepts CSV, JSON, JSONL, or NDJSON filename extensions, permits one file and no multipart form fields, and limits the file to 25 MB. This API has no built-in authentication or per-user authorization; do not expose it to untrusted networks without adding appropriate access controls.

## Accepted log formats

Each record needs a timestamp, severity/level, and message. Service is optional and defaults to `unknown`.

Recognized field aliases include:

- Timestamp: `timestamp`, `time`, `ts`, `date`, `@timestamp`, `datetime`
- Severity: `level`, `severity`, `loglevel`, `lvl`
- Message: `message`, `msg`, `text`, `log`
- Service: `service`, `app`, `component`, `source`, `logger`

Timestamps may be ISO-compatible date strings, epoch seconds (10 digits), or epoch milliseconds (13 digits). Severity values are mapped to `INFO`, `WARN`, `ERROR`, or `FATAL`; supported aliases include `DEBUG`/`TRACE` to `INFO`, `WARNING` to `WARN`, `ERR`/`SEVERE` to `ERROR`, and `CRITICAL`/`CRIT`/`EMERG` to `FATAL`. Unreadable records are skipped and counted.

CSV uses the first row as headers. JSON supports an array, an object containing a `logs` array, or newline-delimited JSON objects (JSONL/NDJSON). Malformed JSONL lines are treated as unreadable rows; empty input produces no parsed records and is rejected by analysis because it has no valid log rows.

## Analysis methodology

1. Parsed records are normalized to UTC timestamps and canonical severity levels.
2. The service chooses a bucket size based on the time span: 1 minute up to 2 hours, 5 minutes up to 12 hours, 15 minutes up to 48 hours, otherwise 60 minutes.
3. Each populated time bucket records total events and `ERROR` + `FATAL` counts.
4. The server flags anomalies using population Z-score, with a default threshold of 3. Fewer than 10 populated buckets do not receive server-side anomaly scoring.
5. The dashboard can recompute displayed spike intervals in the browser with an adjustable threshold and either Z-score or Median / MAD. These controls affect the interactive chart/list; the saved server-generated summary remains based on the original analysis.
6. Recurring error grouping replaces UUIDs, IPv4-looking strings, hexadecimal values, and digit sequences with placeholders before counting patterns. The server also produces a template-generated incident summary and error counts by service.

## Testing and verification

### Automated regression test

Run from the repository root:

```bash
npm --prefix server run test:analysis
```

The verified run passes CSV, JSON, JSONL, malformed-line, and empty-input parser checks and reports **5,271 logs processed, 0 skipped logs, 48 buckets, and 2 anomalies** on the bundled sample. The generated sample data can vary; the recorded regression result above is from the verified run.

### Frontend production build

```bash
npm run build --prefix client
```

The verified Vite 6.4.6 build succeeds. It reports a non-blocking warning that the minified JavaScript chunk is **699.33 kB**, above Vite’s 500 kB advisory threshold.

### Dependency security audits

After upgrading the vulnerable dependencies, the full and production-only `npm audit` checks for both `server` and `client` each reported **zero vulnerabilities** in the verified run. These are point-in-time audit results and should be rerun as dependencies change.

The remediation upgraded csv-parse, Mongoose/MongoDB driver, Multer, React Router, Vite, and the Vite React plugin; it also raised the declared Node.js minimum to 20.19.0. Multipart upload limits were tightened. The frontend build and parser/anomaly regression test passed after the updates.

### Manual verification

The project owner reports successful manual checks for MongoDB Atlas connectivity, dashboard rendering, CSV upload and analysis, expected anomaly results, analysis history/persistence, and browser console behavior. The automated Atlas CRUD smoke script is also included at `server/scripts/atlasSmokeTest.js`; a prior automated attempt failed with sanitized output, so its successful result is **not** claimed here.

## Screenshots

- **Dashboard:** ![Dashboard](screenshots/dashboard.png)
- **Upload Screen:** ![Upload](screenshots/upload.png)
- **Analysis Screen:** ![Analysis](screenshots/analysis_1.png)
  ![Analysis](screenshots/analysis_2.png)
  ![Analysis](screenshots/analysis_3.png)
- **Analysis History:** ![Analysis History](screenshots/history.png)
- **MongoDB Atlas:** ![MongoDB](screenshots/mongo_atlas.png)
  ![MongoDB](screenshots/clusters.png)
  
## Known limitations and future improvements

- The API currently has no authentication, authorization, or per-user analysis isolation.
- Upload parsing and analysis run synchronously in memory; the 25 MB cap limits individual uploads, but very large workloads may need streaming or background jobs.
- Timelines contain populated buckets only; missing intervals are not synthesized as zero-count points.
- The default summary is generated from a template and is not recalculated when dashboard sensitivity/method controls change.
- History loads the complete list without pagination, which may become expensive as saved analyses accumulate.
- Error-pattern normalization does not redact all possible secrets or sensitive message contents. Avoid uploading logs containing credentials; add robust redaction and retention controls before handling sensitive production logs.
- The current self-test is a focused parser/analysis regression script, not a comprehensive API or browser automation suite.
- The Vite production bundle is above the advisory chunk-size threshold; route-level code splitting could reduce the initial download.
- There is no documented production deployment or hosted demo URL.

Potential next steps include authentication and per-user history, pagination and database indexing, safer sensitive-data redaction, zero-filled timeline intervals, broader API/UI integration tests, background processing for larger files, and bundle splitting.
