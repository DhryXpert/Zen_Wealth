if (process.env.NODE_ENV !== "test") {
  require("dotenv").config();
}
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { logger, httpLogger } = require("./config/logger");
const { apiLimiter } = require("./middleware/rateLimitMiddleware");
const { notFoundHandler, errorHandler } = require("./middleware/errorMiddleware");
const authRoutes = require("./routes/authRoutes");
const incomeRoutes = require("./routes/incomeRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();

app.set("trust proxy", 1);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use(httpLogger);

const normalizeOrigin = (value) =>
  String(value || "")
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .replace(/\/+$/, "");

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const isLocalDevOrigin = (origin) =>
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);

const isProjectVercelOrigin = (origin) =>
  /^https:\/\/zen-wealth(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = normalizeOrigin(origin);

      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      if (process.env.VERCEL && isProjectVercelOrigin(normalizedOrigin)) {
        return callback(null, true);
      }

      if (
        process.env.NODE_ENV !== "production" &&
        allowedOrigins.length === 0 &&
        isLocalDevOrigin(normalizedOrigin)
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/", (_req, res) => {
  res.status(200).json({
    service: "Zen Wealth API",
    status: "ok",
    health: "/health",
  });
});

app.get("/health", async (_req, res) => {
  if (mongoose.connection.readyState !== 1 && process.env.MONGO_URI) {
    try {
      await connectDB();
    } catch (err) {
      logger.warn({ err }, "Health check DB connection attempt failed");
    }
  }

  const isConnected = mongoose.connection.readyState === 1;
  res.status(isConnected ? 200 : 503).json({
    status: isConnected ? "ok" : "disconnected",
    db: isConnected ? "connected" : "disconnected",
    uptime: process.uptime(),
  });
});

// Ensure MongoDB connection is ready before any API route executes (cold-start safe on serverless)
app.use("/api", apiLimiter, async (_req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    logger.error({ err }, "Database connection middleware error");
    res.status(503).json({ message: "Database temporarily unavailable" });
  }
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/income", incomeRoutes);
app.use("/api/v1/expense", expenseRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/chat", chatRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Only listen on a port when executed directly and NOT running on Vercel
if (require.main === module && !process.env.VERCEL) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => logger.info({ port: PORT }, "Server running"));
    })
    .catch((err) => {
      logger.error({ err }, "Failed to connect to MongoDB on startup");
      process.exit(1);
    });
}

module.exports = app;
