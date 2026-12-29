const express = require("express");
const path = require("path");
const fs = require("fs");

const router = express.Router();

// Read menu.json once at server startup so header.ejs can render the navbar instantly
const menuPath = path.join(__dirname, "../../public/menu.json");
const menuItems = fs.existsSync(menuPath)
  ? JSON.parse(fs.readFileSync(menuPath, "utf-8"))
  : [];

// GET / — Homepage
router.get("/", (req, res) => {
  res.render("index", { title: "24S Store", menuItems, footerType: "full" });
});

// GET /product/:slug — Product Detail Page
router.get("/product/:slug", (req, res) => {
  res.render("product", {
    title: "Product | 24S",
    menuItems,
    slug: req.params.slug,
    footerType: "trimmed",
  });
});

// GET /cart — Shopping Bag & Checkout Page
router.get("/cart", (req, res) => {
  res.render("cart", {
    title: "Your Shopping Bag | 24S",
    menuItems,
    footerType: "minimal",
  });
});

// GET /favorites — Favorites Page (NEW)
router.get("/favorites", (req, res) => {
  res.render("favorites", {
    title: "My Favorites | 24S",
    menuItems,
    footerType: "minimal",
  });
});

// GET /login — Login Page
router.get("/login", (req, res) => {
  res.render("login", {
    title: "Sign In | 24S",
    menuItems,
    footerType: "minimal",
  });
});

// GET /register — Register Page
router.get("/register", (req, res) => {
  res.render("register", {
    title: "Create Account | 24S",
    menuItems,
    footerType: "minimal",
  });
});

module.exports = router;
