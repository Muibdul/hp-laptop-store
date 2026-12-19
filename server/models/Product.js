import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    series: {
      type: String,
      required: true,
      enum: [
        "Pavilion",
        "EliteBook",
        "ProBook",
        "Victus",
        "Omen",
        "Spectre",
        "Envy",
        "ZBook",
        "HP 15",
      ],
    },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 }, // in Naira
    stock: { type: Number, required: true, min: 0, default: 0 },
    images: [{ type: String }],
    featured: { type: Boolean, default: false },

    specs: {
      processor: { type: String, required: true },
      ram: { type: Number, required: true }, // GB
      storage: { type: Number, required: true }, // GB
      storageType: { type: String, enum: ["SSD", "HDD"], default: "SSD" },
      screenSize: { type: Number, required: true }, // inches
      gpu: { type: String, default: "Integrated" },
      os: { type: String, default: "Windows 11" },
      battery: String,
      weight: String,
    },

    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Makes text search possible later
productSchema.index({ name: "text", description: "text", series: "text" });

export default mongoose.model("Product", productSchema);