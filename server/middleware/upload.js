import multer from "multer";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 6 }, // 5MB each, 6 per request
  fileFilter: (req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) return cb(null, true);
    const err = new Error("Only JPG, PNG or WebP images are allowed");
    err.statusCode = 400;
    cb(err);
  },
});

export default upload;