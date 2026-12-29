/* ============================================================
   CUSTOM MIDDLEWARE
   - requestLogger      : logs method, URL, status, duration
   - localsMiddleware   : sets res.locals (cartCount, flash, Q, T)
   - notFoundHandler    : 404 catch-all (regular middleware)
   - errorHandler       : 500 handler (4-arg middleware — Express detects error handlers by arg count)
   ============================================================ */

// ---------- 1. Custom request logger (Task 7 — no morgan) ----------
function requestLogger(req, res, next) {
  const start = Date.now();
  // "finish" fires after the response is fully sent — accurate timing + final status
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`,
    );
  });
  next();
}

// ---------- 2. res.locals setter (Task 7) ----------
// Makes cartCount + flash messages available in every EJS view
function localsMiddleware(req, res, next) {
  const cart = req.session.cart || [];
  res.locals.cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  // Personal numbers Q + T — used in views + cart route
  const { Q, T } = require("./config/constants");
  res.locals.Q = Q;
  res.locals.T = T;
  next();
}

// ---------- 3. 404 catch-all (Task 3) ----------
// Runs if no route matched — regular middleware (3 args or fewer)
function notFoundHandler(req, res) {
  res.status(404).render("404", { title: "Not Found | 24S" });
}

// ---------- 4. Global error handler (Task 3) ----------
// 4-argument middleware — Express recognizes error handlers by arg count
// Registered LAST in app.js, after all routes and the 404 handler
function errorHandler(err, req, res, next) {
  console.error("Error:", err.message);
  res.status(500).render("500", { title: "Error | 24S" });
}

module.exports = {
  requestLogger,
  localsMiddleware,
  notFoundHandler,
  errorHandler,
};
