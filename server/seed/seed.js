import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/Product.js";
import catalog from "../data/catalog.js";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMAGE_DIR = path.resolve(__dirname, "../../client/public/products");
const files = fs.existsSync(IMAGE_DIR) ? fs.readdirSync(IMAGE_DIR) : [];

const slugify = (text) =>
  text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Finds key.png, key-1.png, key-2.png ... (png, jpg, jpeg or webp)
const findImages = (key) => {
  const re = new RegExp(`^${escapeRegex(key)}(?:-(\\d+))?\\.(png|jpe?g|webp)$`, "i");

  const found = files
    .map((file) => {
      const match = file.match(re);
      return match ? { file, order: match[1] ? Number(match[1]) : 0 } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.order - b.order)
    .map((item) => `/products/${item.file}`);

  // No image yet: point at the expected name, the site shows the placeholder
  return found.length ? found : [`/products/${key}.png`];
};
catalog.forEach((c) => console.log(`  ${c.key}.png`));

const products = catalog.map(({ key, ...item }) => ({
  ...item,
  slug: slugify(item.name),
  images: findImages(key),
  specs: { storageType: "SSD", os: "Windows 11", ...item.specs },
}));

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existing = await Product.countDocuments();
    if (existing > 0 && !process.argv.includes("--reset")) {
      console.log(`There are already ${existing} products, and seeding would delete them all.`);
      console.log('Run "npm run seed -- --reset" if you really want to wipe and reseed.');
      process.exit(0);
    }

    await Product.deleteMany();
    await Product.insertMany(products);

    console.log(`Seeded ${products.length} products\n`);
    console.log("Images found per product:");
    catalog.forEach((c, i) => {
      const imgs = products[i].images;
      const missing = !files.some((f) => f.toLowerCase().startsWith(c.key));
      console.log(`  ${missing ? "✗" : "✓"} ${c.key}: ${missing ? "no image yet" : imgs.length}`);
    });
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exit(1);
  }
};

seed();