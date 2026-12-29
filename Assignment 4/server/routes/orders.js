const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// POST /api/orders — [PROTECTED]
// Security: total and item snapshots are built from DB prices,
// never from whatever the client sends. Client-supplied prices are ignored.
router.post("/", requireAuth, async (req, res) => {
  try {
    const { items, shippingInfo } = req.body;

    // ---- 1. Shape checks ----
    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ message: "Order must contain at least one item." });
    }
    if (
      !shippingInfo?.fullName ||
      !shippingInfo?.email ||
      !shippingInfo?.phone ||
      !shippingInfo?.address
    ) {
      return res
        .status(400)
        .json({ message: "Complete shipping information is required." });
    }

    // ---- 2. Validate product IDs ----
    const ids = items.map((i) => String(i.id || i.productId || i._id));
    if (ids.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({ message: "Invalid product ID in order." });
    }

    // ---- 3. Fetch real products from DB ----
    const dbProducts = await Product.find({ _id: { $in: ids } });
    if (dbProducts.length !== items.length) {
      return res
        .status(400)
        .json({ message: "One or more products are no longer available." });
    }
    const priceMap = new Map(dbProducts.map((p) => [String(p._id), p]));

    // ---- 4. Build order snapshot using DB prices ----
    const orderItems = items.map((item) => {
      const id = String(item.id || item.productId || item._id);
      const p = priceMap.get(id);
      return {
        productId: p._id,
        slug: p.slug,
        brand: p.brand,
        name: p.name,
        price: p.price, // ← DB price, NOT client-supplied
        color: item.color || "Default",
        size: item.size || "One Size",
        qty: Math.max(1, Number(item.qty) || 1),
        image: p.image || "",
      };
    });

    const serverTotal = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);

    // ---- 5. Persist the order ----
    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      total: serverTotal,
      shippingInfo,
    });

    // ---- 6. Remove ONLY the ordered variants from user.cart ----
    // Variant key = productId|color|size so buying "bag-black" doesn't
    // wipe "bag-chocolate" from the cart.
    const orderedKeys = new Set(
      orderItems.map((i) => `${String(i.productId)}|${i.color}|${i.size}`),
    );
    const user = await User.findById(req.user.id).select("cart");
    if (user && Array.isArray(user.cart)) {
      user.cart = user.cart.filter((entry) => {
        const key = `${String(entry.product)}|${entry.color || "Default"}|${entry.size || "One Size"}`;
        return !orderedKeys.has(key);
      });
      await user.save();
    }

    res.status(201).json({
      message: "Order placed successfully!",
      orderId: order._id,
      total: order.total,
      status: order.status,
    });
  } catch (error) {
    console.error("Order creation error:", error.message);
    res.status(500).json({ message: "Server error while placing order." });
  }
});

module.exports = router;
