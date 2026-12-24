const { rateLimit } = require("express-rate-limit");

const createLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message },
  });

const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  message: "Too many authentication attempts. Please try again later.",
});

const chatLimiter = createLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 20,
  message: "Too many AI chat requests. Please wait a minute and try again.",
});

const apiLimiter = createLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: "Too many requests. Please try again later.",
});

module.exports = {
  authLimiter,
  chatLimiter,
  apiLimiter,
};
