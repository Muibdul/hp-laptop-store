import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/Product.js";

dotenv.config();

const img = (text) =>
  `https://placehold.co/800x600/1e293b/ffffff?text=${encodeURIComponent(text)}`;

const products = [
  {
    name: "HP Pavilion 15 (Core i5, 8GB, 512GB SSD)",
    slug: "hp-pavilion-15-i5-8gb-512gb",
    series: "Pavilion",
    description:
      "A reliable everyday laptop for school, work, and streaming, with a crisp Full HD display.",
    price: 650000,
    stock: 12,
    featured: true,
    images: [img("HP Pavilion 15")],
    specs: { processor: "Intel Core i5 12th Gen", ram: 8, storage: 512, storageType: "SSD", screenSize: 15.6, gpu: "Intel Iris Xe", battery: "Up to 8 hours", weight: "1.7 kg" },
  },
  {
    name: "HP Pavilion 14 (Core i7, 16GB, 512GB SSD)",
    slug: "hp-pavilion-14-i7-16gb-512gb",
    series: "Pavilion",
    description:
      "Compact and powerful, great for multitasking and light creative work.",
    price: 890000,
    stock: 7,
    images: [img("HP Pavilion 14")],
    specs: { processor: "Intel Core i7 12th Gen", ram: 16, storage: 512, storageType: "SSD", screenSize: 14, gpu: "Intel Iris Xe", battery: "Up to 9 hours", weight: "1.4 kg" },
  },
  {
    name: "HP EliteBook 840 G9 (Core i7, 16GB, 512GB SSD)",
    slug: "hp-elitebook-840-g9-i7-16gb-512gb",
    series: "EliteBook",
    description:
      "Premium business laptop with a durable build, strong security features, and an excellent keyboard.",
    price: 1450000,
    stock: 5,
    featured: true,
    images: [img("HP EliteBook 840")],
    specs: { processor: "Intel Core i7 12th Gen", ram: 16, storage: 512, storageType: "SSD", screenSize: 14, gpu: "Intel Iris Xe", battery: "Up to 13 hours", weight: "1.4 kg" },
  },
  {
    name: "HP ProBook 450 G9 (Core i5, 8GB, 256GB SSD)",
    slug: "hp-probook-450-g9-i5-8gb-256gb",
    series: "ProBook",
    description:
      "Dependable and affordable business laptop built for daily office work.",
    price: 720000,
    stock: 10,
    images: [img("HP ProBook 450")],
    specs: { processor: "Intel Core i5 12th Gen", ram: 8, storage: 256, storageType: "SSD", screenSize: 15.6, gpu: "Intel Iris Xe", battery: "Up to 10 hours", weight: "1.7 kg" },
  },
  {
    name: "HP Victus 16 (Ryzen 5, 16GB, 512GB SSD, RTX 3050)",
    slug: "hp-victus-16-ryzen5-16gb-512gb-rtx3050",
    series: "Victus",
    description:
      "Entry-level gaming laptop with a dedicated RTX graphics card and a fast 144Hz display.",
    price: 980000,
    stock: 6,
    featured: true,
    images: [img("HP Victus 16")],
    specs: { processor: "AMD Ryzen 5 7640HS", ram: 16, storage: 512, storageType: "SSD", screenSize: 16.1, gpu: "NVIDIA RTX 3050 6GB", battery: "Up to 7 hours", weight: "2.3 kg" },
  },
  {
    name: "HP Omen 16 (Core i7, 32GB, 1TB SSD, RTX 4060)",
    slug: "hp-omen-16-i7-32gb-1tb-rtx4060",
    series: "Omen",
    description:
      "High-performance gaming and creator laptop with serious cooling and a high-refresh display.",
    price: 2100000,
    stock: 3,
    images: [img("HP Omen 16")],
    specs: { processor: "Intel Core i7 13th Gen", ram: 32, storage: 1024, storageType: "SSD", screenSize: 16.1, gpu: "NVIDIA RTX 4060 8GB", battery: "Up to 6 hours", weight: "2.3 kg" },
  },
  {
    name: "HP Spectre x360 14 (Core i7, 16GB, 1TB SSD)",
    slug: "hp-spectre-x360-14-i7-16gb-1tb",
    series: "Spectre",
    description:
      "Premium 2-in-1 convertible with an OLED touchscreen and a stunning aluminium design.",
    price: 2350000,
    stock: 2,
    featured: true,
    images: [img("HP Spectre x360")],
    specs: { processor: "Intel Core i7 13th Gen", ram: 16, storage: 1024, storageType: "SSD", screenSize: 13.5, gpu: "Intel Iris Xe", battery: "Up to 15 hours", weight: "1.4 kg" },
  },
  {
    name: "HP 15 (Core i3, 8GB, 256GB SSD)",
    slug: "hp-15-i3-8gb-256gb",
    series: "HP 15",
    description:
      "Budget-friendly laptop for students and basic daily tasks like browsing and documents.",
    price: 480000,
    stock: 20,
    images: [img("HP 15")],
    specs: { processor: "Intel Core i3 12th Gen", ram: 8, storage: 256, storageType: "SSD", screenSize: 15.6, gpu: "Intel UHD", battery: "Up to 7 hours", weight: "1.7 kg" },
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany();
    await Product.insertMany(products);
    console.log(`Seeded ${products.length} products`);
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exit(1);
  }
};

seed();