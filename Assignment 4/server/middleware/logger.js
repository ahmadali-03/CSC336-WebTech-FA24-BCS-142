// Custom middleware that logs every incoming HTTP request and how long it took
function requestLogger(req, res, next) {
  const start = Date.now(); // Record start time

  // Wait until Express finishes sending the response so we know the final status code
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`,
    );
  });

  // Pass control to the next middleware or route handler
  next();
}

module.exports = requestLogger;
