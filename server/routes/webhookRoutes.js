import express from "express";
import { paystackWebhook } from "../controllers/webhookController.js";

const router = express.Router();

// express.raw keeps the body untouched, which the signature check needs
router.post("/paystack", express.raw({ type: "application/json" }), paystackWebhook);

export default router;