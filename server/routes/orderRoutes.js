import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { orderLimiter } from "../middleware/rateLimiters.js";
import {
  createOrder,
  payOrder,
  verifyPayment,
  getMyOrders,
  getOrder,
} from "../controllers/orderController.js";

const router = express.Router();

router.use(protect);

router.post("/", orderLimiter, createOrder);
router.get("/mine", getMyOrders); // before /:id
router.get("/verify/:reference", verifyPayment); // before /:id
router.post("/:id/pay", orderLimiter, payOrder);
router.get("/:id", getOrder);

export default router;