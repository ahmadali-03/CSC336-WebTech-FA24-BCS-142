const mongoose = require("mongoose");

// Product schema — matches exam spec fields
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ["bags", "coats", "skirts", "accessories"],
    },
    image: { type: String },
    description: { type: String },
    stock: { type: Number, min: 0, default: 10 },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", productSchema);
