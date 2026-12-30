import Product from "../models/Product.js";
import asyncHandler from "../utils/asyncHandler.js";
const slugify = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// GET /api/products
// Query: search, series, minPrice, maxPrice, minRam, minStorage,
//        screenSize, sort, page, limit
export const getProducts = async (req, res) => {
  const {
    search,
    series,
    minPrice,
    maxPrice,
    minRam,
    minStorage,
    screenSize,
    sort = "newest",
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {};

  // String() stops people sending objects like series[$ne]=x
  if (search) filter.$text = { $search: String(search) };

  if (series) {
    filter.series = { $in: String(series).split(",") };
  }

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (minRam) filter["specs.ram"] = { $gte: Number(minRam) };
  if (minStorage) filter["specs.storage"] = { $gte: Number(minStorage) };
  if (screenSize) filter["specs.screenSize"] = Number(screenSize);

  const sortOptions = {
    newest: { createdAt: -1 },
    "price-asc": { price: 1 },
    "price-desc": { price: -1 },
    rating: { rating: -1 },
  };

  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Math.max(Number(limit) || 12, 1), 50);

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortOptions[sort] || sortOptions.newest)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    products,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    total,
  });
};

// GET /api/products/featured
export const getFeaturedProducts = async (req, res) => {
  const products = await Product.find({ featured: true }).limit(8);
  res.json(products);
};

// GET /api/products/:slug
export const getProductBySlug = async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
};

// POST /api/products   (admin only, protected in Layer 3)
const ALLOWED_FIELDS = [
  "name", "slug", "series", "description", "price", "stock", "images", "featured", "specs",
];

const pickFields = (body) =>
  Object.fromEntries(
    ALLOWED_FIELDS.filter((key) => body[key] !== undefined).map((key) => [key, body[key]])
  );

// POST /api/products   (admin only)
export const createProduct = asyncHandler(async (req, res) => {
  const data = pickFields(req.body);
  data.slug = slugify(String(data.slug || data.name || ""));

  const product = await Product.create(data);
  res.status(201).json(product);
});

// PUT /api/products/:id   (admin only)
export const updateProduct = asyncHandler(async (req, res) => {
  const data = pickFields(req.body);
  delete data.slug; // keep existing links working

  const product = await Product.findByIdAndUpdate(req.params.id, data, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});

// DELETE /api/products/:id   (admin only)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json({ message: "Product deleted" });
});