const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// Flatten populated cart entries into the shape the frontend expects.
// Filters out entries whose referenced product was deleted.
function formatCart(populatedCart = []) {
  return populatedCart
    .filter((entry) => entry.product)
    .map((entry) => ({
      id: String(entry.product._id),
      productId: String(entry.product._id),
      slug: entry.product.slug,
      brand: entry.product.brand,
      name: entry.product.name,
      price: entry.product.price,
      image: entry.product.image,
      color: entry.color || "Default",
      size: entry.size || "One Size",
      qty: entry.qty,
      selected: entry.selected !== false,
    }));
}

// GET /api/cart — [PROTECTED] return user's populated cart
router.get("/", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("cart")
      .populate("cart.product");
    if (!user) return res.status(404).json({ message: "User not found." });

    res.set("Cache-Control", "no-store"); // prevent stale cache
    res.status(200).json({ cart: formatCart(user.cart) });
  } catch (error) {
    console.error("Get cart error:", error.message);
    res.status(500).json({ message: "Server error while loading cart." });
  }
});

// PUT /api/cart — [PROTECTED] replace user.cart with a validated array
router.put("/", requireAuth, async (req, res) => {
  try {
    const { cart } = req.body;
    if (!Array.isArray(cart)) {
      return res.status(400).json({ message: "Cart must be an array." });
    }

    // Sanitize + validate IDs up front so an invalid one returns 400,
    // not a Mongoose CastError (which would surface as 500).
    const sanitized = [];
    for (const item of cart) {
      const rawId = item.id || item.productId || item._id;
      if (!rawId) continue;
      const productId = String(rawId);
      if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res
          .status(400)
          .json({ message: `Invalid product ID: ${productId}` });
      }
      sanitized.push({
        product: productId,
        color: item.color || "Default",
        size: item.size || "One Size",
        qty: Math.max(1, Number(item.qty) || 1),
        selected: item.selected !== false,
      });
    }

    // Ensure every referenced product actually exists in DB.
    if (sanitized.length > 0) {
      const ids = sanitized.map((i) => i.product);
      const found = await Product.find({ _id: { $in: ids } }).select("_id");
      const foundIds = new Set(found.map((p) => String(p._id)));
      const missing = ids.filter((id) => !foundIds.has(id));
      if (missing.length > 0) {
        return res
          .status(400)
          .json({ message: "One or more products do not exist." });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { cart: sanitized } },
      { new: true, runValidators: true },
    )
      .select("cart")
      .populate("cart.product");
    if (!user) return res.status(404).json({ message: "User not found." });

    res.status(200).json({ cart: formatCart(user.cart) });
  } catch (error) {
    console.error("Save cart error:", error.message);
    res.status(500).json({ message: "Server error while saving cart." });
  }
});

// DELETE /api/cart — [PROTECTED] empty the cart
router.delete("/", requireAuth, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { $set: { cart: [] } });
    res.status(200).json({ message: "Cart cleared.", cart: [] });
  } catch (error) {
    console.error("Clear cart error:", error.message);
    res.status(500).json({ message: "Server error while clearing cart." });
  }
});

module.exports = router;
