require("dotenv").config();
const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");
const mongoose = require("mongoose");
const path = require("path");

const indexRoutes = require("./routes/index");
const productRoutes = require("./routes/products");
const cartRoutes = require("./routes/cart");
const { Q, T } = require("./config/constants");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- View engine & static files ----------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

// Parse HTML form bodies (needed for POST /cart/...)
app.use(express.urlencoded({ extended: true }));

// ---------- Session & flash ----------
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 1000, // 1 hour
    },
  }),
);
app.use(flash());

// ---------- Custom logger middleware (own — no morgan) ----------
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    console.log(
      `${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`,
    );
  });
  next();
});

// ---------- res.locals middleware — cart count + flash available in every view ----------
app.use((req, res, next) => {
  const cart = req.session.cart || [];
  res.locals.cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.Q = Q;
  res.locals.T = T;
  next();
});

// ---------- Routes ----------
app.use("/", indexRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);

// ---------- 404 catch-all ----------
app.use((req, res) => {
  res.status(404).render("404", { title: "Not Found | 24S" });
});

// ---------- 4-argument error handler (LAST) ----------
app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(500).render("500", { title: "Error | 24S" });
});

// ---------- Connect to MongoDB then start server ----------
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () =>
      console.log(`Server running at http://localhost:${PORT}`),
    );
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });
