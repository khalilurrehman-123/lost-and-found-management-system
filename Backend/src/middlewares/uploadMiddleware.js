import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

// ─── 1. Define Cloudinary Storage ───────────────────────────────────────────
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder:          "lost_and_found/items",  // folder in your Cloudinary account
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation:  [{ width: 800, height: 800, crop: "limit", quality: "auto" }],
    public_id:       `item_${Date.now()}`,    // unique filename
  }),
});

// ─── 2. File Filter — Validate MIME Type ────────────────────────────────────
const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);   // ✅ accept file
  } else {
    cb(new Error("Only JPG, PNG, and WEBP images are allowed."), false); // ❌ reject
  }
};

// ─── 3. Multer Instance ──────────────────────────────────────────────────────
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});

export default upload;