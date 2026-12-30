import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { verifyTransaction } from "./paystack.js";

const markOrderPaid = async (order) => {
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, paymentStatus: { $ne: "paid" } },
    { paymentStatus: "paid", paidAt: new Date(), status: "processing" },
    { returnDocument: "after" }
  );

  // null means another request already did this
  if (!updated) return Order.findById(order._id);

  for (const item of updated.items) {
    const result = await Product.updateOne(
      { _id: item.product, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
    if (result.modifiedCount === 0) {
      console.warn(`Stock shortfall for "${item.name}" on order ${updated._id}`);
    }
  }
  return updated;
};

// Asks Paystack what really happened, then updates the order
export const settlePayment = async (order) => {
  const tx = await verifyTransaction(order.paymentReference);

  if (tx.status === "failed") {
    await Order.updateOne({ _id: order._id, paymentStatus: "pending" }, { paymentStatus: "failed" });
    return { paid: false, status: "failed", order: await Order.findById(order._id) };
  }

  if (tx.status !== "success") {
    return { paid: false, status: tx.status, order };
  }

  // Never trust a payment that doesn't match the order exactly
  if (tx.currency !== "NGN" || tx.amount !== Math.round(order.totalPrice * 100)) {
    console.warn(`Amount mismatch on order ${order._id}: paid ${tx.amount} ${tx.currency}`);
    return { paid: false, status: "amount_mismatch", order };
  }

  return { paid: true, status: "success", order: await markOrderPaid(order) };
};