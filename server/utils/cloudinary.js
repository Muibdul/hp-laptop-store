import { v2 as cloudinary } from "cloudinary";

export const cloudinaryReady = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

export const uploadImageBuffer = (buffer) => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "hp-laptop-store/products",
        resource_type: "image",
        transformation: [{ width: 1400, crop: "limit" }], // never store huge originals
      },
      (error, result) => {
        if (error || !result) {
          console.error("Cloudinary error:", error?.message || error);
          const err = new Error("Image upload failed. Please try again.");
          err.statusCode = 502;
          return reject(err);
        }
        resolve(result);
      }
    );
    stream.end(buffer);
  });
};