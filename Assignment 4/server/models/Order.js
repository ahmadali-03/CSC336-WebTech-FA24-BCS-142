const mongoose = require("mongoose");

// Sub-schema representing one line item inside a placed order
const orderItemSchema = new mongoose.Schema(
  {
    // Links back to the Product document in MongoDB
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    slug: { type: String, required: true },
    brand: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    color: { type: String, default: "Default" },
    size: { type: String, default: "One Size" },
    qty: { type: Number, required: true, min: 1 },
    image: { type: String },
  },
  { _id: false },
);

// Main order schema tied to the logged-in user
const orderSchema = new mongoose.Schema(
  {
    // Reference to the User document who placed this order
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [orderItemSchema],
    total: { type: Number, required: true },
    shippingInfo: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
    },
    status: { type: String, default: "Confirmed" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Order", orderSchema);
