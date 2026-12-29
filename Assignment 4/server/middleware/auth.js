const jwt = require("jsonwebtoken");

// Custom middleware that protects private routes (like POST /api/orders)
// Expects header: "Authorization: Bearer <token>"
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  // Reject immediately if the Authorization header is missing or malformed
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Unauthorized: No token provided." });
  }

  // Extract the token string after "Bearer "
  const token = authHeader.split(" ")[1];

  try {
    // Verify the token signature and expiration using JWT_SECRET from .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the logged-in user's info to req.user so routes can use it
    req.user = { id: decoded.id, name: decoded.name, email: decoded.email };

    // Token is valid — allow the request to proceed to the route handler
    next();
  } catch (error) {
    // Token was tampered with or expired
    return res
      .status(401)
      .json({ message: "Unauthorized: Invalid or expired token." });
  }
}

module.exports = requireAuth;
