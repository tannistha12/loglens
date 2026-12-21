const mongoose = require("mongoose");

const AnalysisSchema = new mongoose.Schema({
  fileName: String,
  uploadedAt: { type: Date, default: Date.now },
  totalLogs: Number,
  skippedRows: { type: Number, default: 0 },
  bucketMs: Number,
  severityCounts: { INFO: Number, WARN: Number, ERROR: Number, FATAL: Number },
  timeline: [{ _id: false, time: Date, errorCount: Number, totalCount: Number }],
  anomalies: [{ _id: false, time: Date, errorCount: Number, zScore: Number }],
  topErrors: [{ _id: false, pattern: String, count: Number }],
  serviceErrors: [{ _id: false, service: String, errorCount: Number }],
  summary: String,
});

module.exports = mongoose.model("Analysis", AnalysisSchema);
