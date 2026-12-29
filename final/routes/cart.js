const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const { Q, T } = require("../config/constants");

// ---------- GET /cart — Cart page (one DB query via $in) ----------
router.get("/", async (req, res, next) => {
  try {
    const cart = req.session.cart || [];

    if (cart.length === 0) {
      return res.render("cart", {
        title: "Your Cart | 24S",
        items: [],
        subtotal: 0,
        shipping: 0,
        grandTotal: 0,
        remainingForFree: 0,
        empty: true,
      });
    }

    // Fetch all cart products in ONE query
    const ids = cart.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: ids } });

    // Drop orphaned items (products deleted from DB) — safe against crash
    const foundIds = new Set(products.map((p) => String(p._id)));
    const missing = cart.filter((i) => !foundIds.has(String(i.productId)));
    if (missing.length > 0) {
      req.session.cart = cart.filter((i) => foundIds.has(String(i.productId)));
      req.flash(
        "error",
        "Some items were removed — product no longer available",
      );
      return res.redirect("/cart");
    }

    // Build line items + server-side totals
    const items = cart.map((c) => {
      const product = products.find(
        (p) => String(p._id) === String(c.productId),
      );
      return { product, qty: c.qty, lineTotal: product.price * c.qty };
    });
    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const shipping = subtotal >= T ? 0 : 200;
    const grandTotal = subtotal + shipping;
    const remainingForFree = subtotal < T ? T - subtotal : 0;

    res.render("cart", {
      title: "Your Cart | 24S",
      items,
      subtotal,
      shipping,
      grandTotal,
      remainingForFree,
      empty: false,
    });
  } catch (err) {
    next(err);
  }
});

// ---------- POST /cart/add/:id — Add one product ----------
router.post("/add/:id", async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      req.flash("error", "Product not found");
      return res.redirect(req.get("referer") || "/");
    }
    if (product.stock <= 0) {
      req.flash("error", `${product.name} is out of stock`);
      return res.redirect(req.get("referer") || "/");
    }

    const requestedQty = Math.max(1, parseInt(req.body.qty) || 1);
    if (!req.session.cart) req.session.cart = [];

    const existing = req.session.cart.find(
      (i) => String(i.productId) === String(req.params.id),
    );
    const currentQty = existing ? existing.qty : 0;
    const newQty = currentQty + requestedQty;
    const maxAllowed = Math.min(Q, product.stock);

    // Enforce limit — flash error names the limit (spec requirement)
    if (newQty > maxAllowed) {
      req.flash("error", `Cannot add more — maximum quantity is ${maxAllowed}`);
      return res.redirect(req.get("referer") || "/");
    }

    if (existing) existing.qty = newQty;
    else
      req.session.cart.push({
        productId: String(req.params.id),
        qty: requestedQty,
      });

    req.flash("success", `${product.name} added to cart`);
    res.redirect(req.get("referer") || "/");
  } catch (err) {
    next(err);
  }
});

// ---------- POST /cart/update/:id — Update qty (0 or less removes) ----------
router.post("/update/:id", async (req, res, next) => {
  try {
    if (!req.session.cart) req.session.cart = [];
    const item = req.session.cart.find(
      (i) => String(i.productId) === String(req.params.id),
    );
    if (!item) {
      req.flash("error", "Item not in cart");
      return res.redirect("/cart");
    }

    const qty = parseInt(req.body.qty);
    // 0 or less → remove item
    if (isNaN(qty) || qty <= 0) {
      req.session.cart = req.session.cart.filter(
        (i) => String(i.productId) !== String(req.params.id),
      );
      req.flash("success", "Item removed from cart");
      return res.redirect("/cart");
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      req.session.cart = req.session.cart.filter(
        (i) => String(i.productId) !== String(req.params.id),
      );
      req.flash("error", "Product no longer available — removed from cart");
      return res.redirect("/cart");
    }

    const maxAllowed = Math.min(Q, product.stock);
    if (qty > maxAllowed) {
      req.flash("error", `Cannot set quantity above ${maxAllowed}`);
      return res.redirect("/cart");
    }

    item.qty = qty;
    req.flash("success", "Quantity updated");
    res.redirect("/cart");
  } catch (err) {
    next(err);
  }
});

// ---------- POST /cart/remove/:id ----------
router.post("/remove/:id", (req, res) => {
  if (req.session.cart) {
    req.session.cart = req.session.cart.filter(
      (i) => String(i.productId) !== String(req.params.id),
    );
  }
  req.flash("success", "Item removed from cart");
  res.redirect("/cart");
});

// ---------- POST /cart/clear ----------
router.post("/clear", (req, res) => {
  req.session.cart = [];
  req.flash("success", "Cart cleared");
  res.redirect("/cart");
});

module.exports = router;
