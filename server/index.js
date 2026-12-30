import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import productRoutes from "./routes/productRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import webhookRoutes from "./routes/webhookRoutes.js";
import { STATES } from "./data/shipping.js";
import { apiLimiter } from "./middleware/rateLimiters.js";
import { blockOperators } from "./middleware/sanitize.js";
import { checkEnv } from "./utils/env.js";

dotenv.config();
checkEnv();

const app = express();
const isProd = process.env.NODE_ENV === "production";

// Behind Render's proxy, this makes req.ip the visitor's real address,
// which the rate limiter needs. Never enable it when there's no proxy.
if (isProd) app.set("trust proxy", 1);

app.use(helmet());

// CLIENT_URL can hold several addresses separated by commas
app.use(cors({ origin: process.env.CLIENT_URL.split(",").map((url) => url.trim()) }));

app.use(morgan(isProd ? "combined" : "dev"));

// Health check first, so monitoring pings never count toward the limit
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Must come BEFORE express.json(): Paystack signs the raw request body
app.use("/api/webhooks", webhookRoutes);

app.use("/api", apiLimiter);
app.use(express.json({ limit: "50kb" }));
app.use(blockOperators);

app.get("/api/shipping", (req, res) => {
  res.json(STATES);
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

// 404 for unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);

  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }
  if (err.code === 11000) {
    return res.status(400).json({ message: "Duplicate value: that record already exists" });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID" });
  }
  if (err.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Each image must be under 5MB"
        : err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE"
        ? "You can upload up to 6 images at a time"
        : err.message;
    return res.status(400).json({ message });
  }
  if (err.statusCode) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  res.status(500).json({ message: "Server error" });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });