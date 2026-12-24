const { logger } = require("../config/logger");

const notFoundHandler = (req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, _req, res, _next) => {
  const isProd = process.env.NODE_ENV === "production";

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Origin not allowed by CORS" });
  }

  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return res.status(400).json({ message: "Malformed JSON request body" });
  }

  if (err.name === "ValidationError") {
    const firstMsg = Object.values(err.errors || {})[0]?.message;
    return res.status(400).json({
      message: firstMsg || "Database validation failed",
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid identifier format" });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: "Duplicate record already exists" });
  }

  if (
    err.name === "JsonWebTokenError" ||
    err.name === "TokenExpiredError"
  ) {
    return res.status(401).json({ message: "Not authorized, invalid token" });
  }

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ message: "Uploaded file exceeds size limit" });
  }

  const statusCode =
    Number.isInteger(err.statusCode) && err.statusCode >= 400
      ? err.statusCode
      : 500;

  if (statusCode >= 500) {
    logger.error({ err, statusCode }, "Unhandled server error");
  }

  res.status(statusCode).json({
    message:
      statusCode >= 500 && isProd
        ? "Internal server error"
        : err.message || "Internal server error",
    ...(!isProd && statusCode >= 500 ? { stack: err.stack } : {}),
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
