import fs from "fs";
import path from "path";
import crypto from "crypto";
import express from "express";
import cors from "cors";
import multer from "multer";

const PORT = Number(process.env.PORT || 8787);
const UPLOAD_TOKEN = process.env.UPLOAD_TOKEN || "";
const RENDER_HOST = process.env.RENDER_EXTERNAL_HOSTNAME || "";
const BASE_URL = process.env.BASE_URL || (RENDER_HOST ? `https://${RENDER_HOST}` : "");
const CORS_ORIGIN = process.env.CORS_ORIGIN || "*";

const app = express();
app.set("trust proxy", 1);
app.use(cors({ origin: CORS_ORIGIN }));

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const safePrefix = (prefix = "") =>
  prefix.replace(/[^a-zA-Z0-9/_-]/g, "").replace(/\/{2,}/g, "/");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const rawPrefix = req.body?.pathPrefix || "";
    const prefix = safePrefix(rawPrefix);
    const targetDir = path.join(uploadsDir, prefix);
    fs.mkdirSync(targetDir, { recursive: true });
    cb(null, targetDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || "");
    const id = crypto.randomUUID();
    cb(null, `${Date.now()}_${id}${ext}`);
  },
});

const upload = multer({ storage });

app.post("/upload", upload.single("file"), (req, res) => {
  if (UPLOAD_TOKEN) {
    const token = req.header("x-upload-token");
    if (token !== UPLOAD_TOKEN) {
      return res.status(401).json({ error: "Unauthorized" });
    }
  }

  if (!req.file) {
    return res.status(400).json({ error: "Missing file" });
  }

  const rawPrefix = req.body?.pathPrefix || "";
  const prefix = safePrefix(rawPrefix);
  const publicPath = path.posix.join("uploads", prefix, req.file.filename);
  const origin = BASE_URL || `${req.protocol}://${req.get("host")}`;
  const url = `${origin}/${publicPath}`;

  return res.json({ url });
});

app.use("/uploads", express.static(uploadsDir));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Storage server listening on http://localhost:${PORT}`);
});
