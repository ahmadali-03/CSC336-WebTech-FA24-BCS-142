const mongoose = require("mongoose");

// Sub-schema for a single color swatch option on a product
// { _id: false } prevents MongoDB from generating extra IDs for each color object
const colorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // e.g. "Chocolate Melange"
    hex: { type: String, required: true }, // e.g. "#8b7765"
  },
  { _id: false },
);

// Main schema matching your Assignment 3 products.json structure
const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    category: { type: String, required: true },
    brand: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    colors: [colorSchema], // Array of { name, hex } objects
    sizes: [String], // Array of size strings (e.g. ["S", "M", "L"])
    image: { type: String, required: true },
    altImage: { type: String, required: true },
    description: { type: String, required: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
