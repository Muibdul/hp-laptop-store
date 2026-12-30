import crypto from "crypto";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import asyncHandler from "../utils/asyncHandler.js";
import { feeForState } from "../data/shipping.js";
import { initializeTransaction } from "../utils/paystack.js";
import { settlePayment } from "../utils/payments.js";

const clean = (value) => String(value ?? "").trim().slice(0, 200);

// POST /api/orders   body: { items: [{ productId, qty }], shippingAddress }
export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Your cart is empty" });
  }
  if (items.length > 20) {
    return res.status(400).json({ message: "Too many items in one order" });
  }

  const address = {
    fullName: clean(shippingAddress?.fullName),
    phone: clean(shippingAddress?.phone),
    street: clean(shippingAddress?.street),
    city: clean(shippingAddress?.city),
    state: clean(shippingAddress?.state),
  };
  for (const [field, value] of Object.entries(address)) {
    if (!value) return res.status(400).json({ message: `Delivery ${field} is required` });
  }

  const deliveryFee = feeForState(address.state);
  if (deliveryFee === null) {
    return res.status(400).json({ message: "Please choose a valid delivery state" });
  }

  // Merge duplicates and validate every line
  const wanted = new Map();
  for (const item of items) {
    const id = String(item?.productId);
    const qty = Number(item?.qty);
    if (!mongoose.isValidObjectId(id) || !Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: "Invalid cart item" });
    }
    wanted.set(id, (wanted.get(id) || 0) + qty);
  }

  // Prices come from OUR database, never from the browser
  const products = await Product.find({ _id: { $in: [...wanted.keys()] } });
  if (products.length !== wanted.size) {
    return res.status(400).json({ message: "Some items in your cart are no longer available" });
  }

  const orderItems = [];
  let itemsPrice = 0;
  for (const p of products) {
    const quantity = wanted.get(String(p._id));
    if (p.stock < quantity) {
      return res.status(400).json({
        message: p.stock === 0 ? `${p.name} is out of stock` : `Only ${p.stock} of ${p.name} left`,
      });
    }
    orderItems.push({ product: p._id, name: p.name, image: p.images?.[0], price: p.price, quantity });
    itemsPrice += p.price * quantity;
  }

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress: address,
    itemsPrice,
    deliveryFee,
    totalPrice: itemsPrice + deliveryFee,
  });

  res.status(201).json(order);
});

// POST /api/orders/:id/pay  -> starts a Paystack payment
export const payOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.paymentStatus === "paid") {
    return res.status(400).json({ message: "This order is already paid" });
  }
  if (order.status === "cancelled") {
    return res.status(400).json({ message: "This order was cancelled" });
  }

  // A fresh reference per attempt, so retrying after a failed payment works
  const reference = `HPS-${crypto.randomBytes(8).toString("hex")}`;
  order.paymentReference = reference;
  order.paymentStatus = "pending";
  await order.save();

  const data = await initializeTransaction({
    email: req.user.email,
    amountKobo: Math.round(order.totalPrice * 100),
    reference,
    callbackUrl: `${process.env.CLIENT_URL}/checkout/verify`,
    metadata: { orderId: String(order._id) },
  });

  res.json({ authorizationUrl: data.authorization_url, reference });
});

// GET /api/orders/verify/:reference  -> called when the customer returns from Paystack
export const verifyPayment = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    paymentReference: String(req.params.reference),
    user: req.user._id,
  });
  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.paymentStatus === "paid") return res.json({ paid: true, status: "success", order });

  res.json(await settlePayment(order));
});

// GET /api/orders/mine
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// GET /api/orders/:id
export const getOrder = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin" ? { _id: req.params.id } : { _id: req.params.id, user: req.user._id };
  const order = await Order.findOne(filter);
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
});