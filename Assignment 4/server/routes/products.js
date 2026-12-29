const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

// GET /api/products — list all products (optional ?category= filter)
router.get("/", async (req, res) => {
  try {
    const filter = req.query.category ? { category: req.query.category } : {};
    const products = await Product.find(filter).sort({ createdAt: 1 });
    res.status(200).json(products);
  } catch (error) {
    console.error("Error fetching products:", error.message);
    res.status(500).json({ message: "Server error while fetching products." });
  }
});

// GET /api/products/:id — fetch one product by MongoDB _id OR by URL slug
router.get("/:id", async (req, res) => {
  try {
    const param = req.params.id;
    let product;

    // If param looks like a valid MongoDB ObjectId, search by _id
    if (mongoose.Types.ObjectId.isValid(param)) {
      product = await Product.findById(param);
    }

    // Otherwise (or if not found), search by slug
    if (!product) {
      product = await Product.findOne({ slug: param });
    }

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    res.status(200).json(product);
  } catch (error) {
    console.error("Error fetching product:", error.message);
    res.status(500).json({ message: "Server error while fetching product." });
  }
});

module.exports = router;
