require("dotenv").config();
const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");
const mongoose = require("mongoose");
const path = require("path");

// Route modules
const indexRoutes = require("./routes/index");
const productRoutes = require("./routes/products");
const cartRoutes = require("./routes/cart");

// All custom middleware from one file
const {
  requestLogger,
  localsMiddleware,
  notFoundHandler,
  errorHandler,
} = require("./middleware");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- View engine & static files ----------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

// ---------- Session & flash ----------
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev_secret",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 1000 },
  }),
);
app.use(flash());

// ---------- Custom middleware (before route mounts) ----------
app.use(requestLogger); // logs every request
app.use(localsMiddleware); // cart count + flash for every view

// ---------- Routes ----------
app.use("/", indexRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);

// ---------- 404 catch-all (after all routes) ----------
app.use(notFoundHandler);

// ---------- Error handler (4-arg — registered LAST) ----------
app.use(errorHandler);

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
