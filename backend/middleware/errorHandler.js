function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, _next) {
  const status = err.statusCode || err.status || 500;
  console.error(`${req.method} ${req.originalUrl} -> ${status}:`, err.message);

  res.status(status).json({
    ok: false,
    error: err.message || "Internal server error",
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
