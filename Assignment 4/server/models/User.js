const mongoose = require("mongoose");

// Stores ONLY the Product ObjectId reference + variant/qty (never duplicates full product info)
const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    color: { type: String, default: "Default" },
    size: { type: String, default: "One Size" },
    qty: { type: Number, required: true, min: 1, default: 1 },
    selected: { type: Boolean, default: true },
  },
  { _id: false },
);

// Schema for registered user accounts
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    // Per-user cart (ObjectId refs to Product)
    cart: { type: [cartItemSchema], default: [] },
    // Per-user favorites / wishlist (ObjectId refs to Product)
    favorites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
