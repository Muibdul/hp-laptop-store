import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

const DAY = 24 * 60 * 60 * 1000;

// "2026-12-28" in Nigerian time
const dayKey = (date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

// GET /api/admin/stats
export const getStats = asyncHandler(async (req, res) => {
  const since = new Date(Date.now() - 7 * DAY);

  const [revenueAgg, paidOrders, toFulfil, totalProducts, outOfStock, lowStock, customers, recentOrders, dailyAgg] =
    await Promise.all([
      Order.aggregate([
        { $match: { paymentStatus: "paid" } },
        { $group: { _id: null, total: { $sum: "$totalPrice" } } },
      ]),
      Order.countDocuments({ paymentStatus: "paid" }),
      Order.countDocuments({ paymentStatus: "paid", status: "processing" }),
      Product.countDocuments(),
      Product.countDocuments({ stock: 0 }),
      Product.find({ stock: { $gt: 0, $lte: 3 } })
        .select("name slug stock images")
        .sort({ stock: 1 })
        .limit(8),
      User.countDocuments({ role: "customer" }),
      Order.find().sort({ createdAt: -1 }).limit(5).populate("user", "name email"),
      Order.aggregate([
        { $match: { paymentStatus: "paid", paidAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$paidAt", timezone: "Africa/Lagos" } },
            revenue: { $sum: "$totalPrice" },
            orders: { $sum: 1 },
          },
        },
      ]),
    ]);

  // Always return 7 days, including the quiet ones
  const byDay = new Map(dailyAgg.map((d) => [d._id, d]));
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const key = dayKey(new Date(Date.now() - (6 - i) * DAY));
    return { date: key, revenue: byDay.get(key)?.revenue || 0, orders: byDay.get(key)?.orders || 0 };
  });

  res.json({
    revenue: revenueAgg[0]?.total || 0,
    paidOrders,
    toFulfil,
    totalProducts,
    outOfStock,
    customers,
    lowStock,
    recentOrders,
    last7Days,
  });
});

// GET /api/admin/orders?status=&payment=&page=&limit=
export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, payment } = req.query;
  const pageNum = Math.max(Number(req.query.page) || 1, 1);
  const limitNum = Math.min(Math.max(Number(req.query.limit) || 15, 1), 50);

  const filter = {};
  if (status) filter.status = String(status);
  if (payment) filter.paymentStatus = String(payment);

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate("user", "name email"),
    Order.countDocuments(filter),
  ]);

  res.json({ orders, page: pageNum, pages: Math.ceil(total / limitNum), total });
});

const FULFIL_STATUSES = ["processing", "shipped", "delivered"];

// PATCH /api/admin/orders/:id/status   body: { status }
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const status = String(req.body.status || "");
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });

  if (status === "cancelled") {
    if (order.paymentStatus === "paid") {
      return res.status(400).json({ message: "Paid orders can't be cancelled here. Refund the payment on Paystack first." });
    }
  } else if (!FULFIL_STATUSES.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  } else if (order.paymentStatus !== "paid") {
    return res.status(400).json({ message: "Only paid orders can be processed" });
  }

  order.status = status;
  await order.save();
  res.json(order);
});