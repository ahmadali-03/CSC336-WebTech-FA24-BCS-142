require("dotenv").config(); // loads MONGO_URI, JWT_SECRET from .env
const express = require("express");
const path = require("path");
const cors = require("cors");

const connectDB = require("./config/db");
const requestLogger = require("./middleware/logger");

// Route modules
const pageRoutes = require("./routes/pages");
const productRoutes = require("./routes/products");
const authRoutes = require("./routes/auth");
const orderRoutes = require("./routes/orders");
const cartRoutes = require("./routes/cart");
const favoriteRoutes = require("./routes/favorites");

// Fail fast at boot if required env vars are missing.
// Without this mongoose/jwt would throw cryptic errors at runtime
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error("Missing MONGO_URI or JWT_SECRET in .env — aborting.");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "../views"));

app.use(cors());

// Logger goes BEFORE body parsers so even malformed-JSON requests get logged
app.use(requestLogger);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static assets — /css, /js, /videos, /menu.json served from public/
app.use(express.static(path.join(__dirname, "../public")));

// ---------- REST API ----------
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/favorites", favoriteRoutes);

// ---------- EJS pages ----------
app.use("/", pageRoutes);

// Catch-all 404 (JSON — covers both unknown /api routes and unknown pages)
app.use((req, res) => {
  res.status(404).json({ message: "Not found." });
});

// Global error handler. Express 5 auto-forwards async errors here,
// so a route that throws without try/catch still returns clean JSON.
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  res
    .status(err.status || 500)
    .json({ message: err.message || "Server error." });
});

// Wait for DB before listening so no requests hit before mongoose is ready.
connectDB().then(() => {
  app.listen(PORT, () =>
    console.log(`24S Server running at http://localhost:${PORT}`),
  );
});
