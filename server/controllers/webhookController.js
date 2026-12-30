import crypto from "crypto";
import Order from "../models/Order.js";
import asyncHandler from "../utils/asyncHandler.js";
import { settlePayment } from "../utils/payments.js";

// POST /api/webhooks/paystack   (req.body is the RAW body here)
export const paystackWebhook = asyncHandler(async (req, res) => {
  const signature = String(req.headers["x-paystack-signature"] || "");
  const expected = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
    .update(req.body)
    .digest("hex");

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.sendStatus(401);
  }

  const event = JSON.parse(req.body.toString("utf8"));

  if (event.event === "charge.success") {
    const order = await Order.findOne({ paymentReference: event.data?.reference });
    // settlePayment re-checks with Paystack, so a forged event can't mark anything paid
    if (order && order.paymentStatus !== "paid") await settlePayment(order);
  }

  res.sendStatus(200);
});