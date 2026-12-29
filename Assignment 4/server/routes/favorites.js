const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");
const requireAuth = require("../middleware/auth");

const router = express.Router();

// GET /api/favorites — [PROTECTED] return IDs + populated products
router.get("/", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("favorites")
      .populate("favorites");
    if (!user) return res.status(404).json({ message: "User not found." });

    res.set("Cache-Control", "no-store");
    const items = (user.favorites || []).filter(Boolean);
    res.status(200).json({
      ids: items.map((p) => String(p._id)),
      favorites: items,
    });
  } catch (error) {
    console.error("Get favorites error:", error.message);
    res.status(500).json({ message: "Server error while loading favorites." });
  }
});

// POST /api/favorites/toggle — [PROTECTED] add OR remove a product from favorites
router.post("/toggle", requireAuth, async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ message: "productId is required." });
    }
    // Validate format so we return 400 for garbage IDs instead of CastError 500
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }
    // Ensure the product exists before storing a reference
    if (!(await Product.exists({ _id: productId }))) {
      return res.status(404).json({ message: "Product not found." });
    }

    const user = await User.findById(req.user.id).select("favorites");
    if (!user) return res.status(404).json({ message: "User not found." });

    const target = String(productId);
    const isFav = user.favorites.some((id) => String(id) === target);
    user.favorites = isFav
      ? user.favorites.filter((id) => String(id) !== target)
      : [...user.favorites, productId];

    await user.save();

    res.status(200).json({
      favorited: !isFav,
      ids: user.favorites.map((id) => String(id)),
    });
  } catch (error) {
    console.error("Toggle favorite error:", error.message);
    res.status(500).json({ message: "Server error while updating favorites." });
  }
});

module.exports = router;
