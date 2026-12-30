import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";
import { getStats, getAllOrders, updateOrderStatus } from "../controllers/adminController.js";
import { uploadImages } from "../controllers/uploadController.js";

const router = express.Router();

// Every route below needs a valid login AND the admin role
router.use(protect, adminOnly);

router.get("/stats", getStats);
router.get("/orders", getAllOrders);
router.patch("/orders/:id/status", updateOrderStatus);
router.post("/upload", upload.array("images", 6), uploadImages);

export default router;