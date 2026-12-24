const crypto = require("crypto");
const pino = require("pino");
const pinoHttp = require("pino-http");

const logger = pino({
  level:
    process.env.LOG_LEVEL ||
    (process.env.NODE_ENV === "test" ? "silent" : "info"),
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "*.password",
      "*.token",
      "*.refreshToken",
    ],
    remove: true,
  },
});

const httpLogger = pinoHttp({
  logger,
  genReqId: (req) => req.headers["x-request-id"] || crypto.randomUUID(),
  customProps: (req, res) => ({
    requestId: req.id,
    userId: req.user?.id || null,
    route: req.originalUrl,
    durationMs:
      res[Symbol.for("pino-http.responseTime")] ?? res.responseTime ?? undefined,
  }),
  autoLogging: {
    ignore: (req) => req.url === "/health",
  },
});

module.exports = {
  logger,
  httpLogger,
};
