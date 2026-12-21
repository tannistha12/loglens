const Analysis = require("../models/Analysis");
const { analyzeFile } = require("../services/pipeline");

exports.create = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Attach a .csv or .json file in the 'file' field." });
    const result = analyzeFile(req.file.originalname, req.file.buffer);
    if (result.error) return res.status(422).json({ error: result.error });
    const doc = await Analysis.create(result);
    res.status(201).json(doc);
  } catch (e) {
    next(e);
  }
};

exports.list = async (_req, res, next) => {
  try {
    const items = await Analysis.find({}, "fileName uploadedAt totalLogs severityCounts anomalies summary")
      .sort({ uploadedAt: -1 })
      .lean();
    res.json(items.map((i) => ({ ...i, anomalyCount: i.anomalies.length, anomalies: undefined })));
  } catch (e) {
    next(e);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const doc = await Analysis.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Analysis not found." });
    res.json(doc);
  } catch (e) {
    e.status = e.name === "CastError" ? 404 : 500;
    next(e);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await Analysis.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (e) {
    next(e);
  }
};
