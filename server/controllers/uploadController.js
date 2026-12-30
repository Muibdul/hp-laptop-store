import asyncHandler from "../utils/asyncHandler.js";
import { cloudinaryReady, uploadImageBuffer } from "../utils/cloudinary.js";

// POST /api/admin/upload   (multipart field name: "images")
export const uploadImages = asyncHandler(async (req, res) => {
  if (!cloudinaryReady()) {
    return res
      .status(500)
      .json({ message: "Image uploads aren't set up on the server yet (missing Cloudinary keys)." });
  }
  if (!req.files?.length) {
    return res.status(400).json({ message: "Choose at least one image" });
  }

  const results = await Promise.all(req.files.map((file) => uploadImageBuffer(file.buffer)));
  res.json({ urls: results.map((r) => r.secure_url) });
});