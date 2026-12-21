require("dotenv").config();
const assert = require("assert");
const { randomUUID } = require("crypto");
const mongoose = require("mongoose");
const Analysis = require("../models/Analysis");

async function main() {
  const uri = process.env.MONGO_URI;
  if (!uri || !uri.startsWith("mongodb+srv://")) {
    throw new Error("A MongoDB Atlas mongodb+srv URI must be configured.");
  }

  let doc;
  try {
    await mongoose.connect(uri);
    const marker = `atlas-smoke-${randomUUID()}`;
    doc = await Analysis.create({
      fileName: marker,
      totalLogs: 1,
      skippedRows: 0,
      bucketMs: 60_000,
      severityCounts: { INFO: 1, WARN: 0, ERROR: 0, FATAL: 0 },
      timeline: [],
      anomalies: [],
      topErrors: [],
      serviceErrors: [],
      summary: "Atlas connectivity smoke test",
    });

    const found = await Analysis.findById(doc._id).lean();
    assert(found && found.fileName === marker, "Atlas read did not return the inserted analysis.");
    const result = await Analysis.deleteOne({ _id: doc._id });
    assert(result.deletedCount === 1, "Atlas delete did not remove the inserted analysis.");
    doc = null;
    console.log("Atlas connectivity and Analysis create/read/delete: OK");
  } finally {
    if (doc) await Analysis.deleteOne({ _id: doc._id });
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
}

main().catch(() => {
  console.error("Atlas smoke test failed; connection details were redacted.");
  process.exitCode = 1;
});
