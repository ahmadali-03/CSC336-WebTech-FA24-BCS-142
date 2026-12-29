const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// GET / — Homepage: list all products from DB
router.get("/", async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: 1 });
    res.render("index", { title: "24S Store", products });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
