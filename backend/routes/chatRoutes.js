const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { chatLimiter } = require("../middleware/rateLimitMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const { chatMessageBodySchema } = require("../validators/chatValidator");
const {
  sendMessage,
  syncTransactions,
} = require("../controllers/chatController");

const router = express.Router();

router.post(
  "/message",
  protect,
  chatLimiter,
  validate({ body: chatMessageBodySchema }),
  sendMessage,
);
router.post("/sync", protect, chatLimiter, syncTransactions);

module.exports = router;
