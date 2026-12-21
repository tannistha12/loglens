const router = require("express").Router();
const multer = require("multer");
const ctrl = require("../controllers/analysisController");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 1,
    fields: 0,
    parts: 1,
    fieldArrayIndexLimit: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ok = /\.(csv|json|jsonl|ndjson)$/i.test(file.originalname);
    cb(ok ? null : Object.assign(new Error("Only .csv or .json files are supported."), { status: 400 }), ok);
  },
});

router.post("/", upload.single("file"), ctrl.create);
router.get("/", ctrl.list);
router.get("/:id", ctrl.getOne);
router.delete("/:id", ctrl.remove);

module.exports = router;
