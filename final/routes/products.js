const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Product = require("../models/Product");

// GET /products/:id — Product detail by _id
router.get("/:id", async (req, res, next) => {
  try {
    // Invalid ObjectId → styled 404 (don't crash with CastError)
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).render("404", { title: "Not Found | 24S" });
    }
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).render("404", { title: "Not Found | 24S" });
    }
    res.render("product", { title: `${product.name} | 24S`, product });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
