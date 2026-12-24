const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authLimiter } = require("../middleware/rateLimitMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const {
  registerBodySchema,
  loginBodySchema,
} = require("../validators/authValidator");
const {
  registerUser,
  loginUser,
  refreshToken,
  logoutUser,
  getUserInfo,
} = require("../controllers/authController");
const {
  handleImageUpload,
  uploadBufferToCloudinary,
} = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post(
  "/register",
  authLimiter,
  handleImageUpload("image"),
  validate({ body: registerBodySchema }),
  registerUser,
);
router.post("/login", authLimiter, validate({ body: loginBodySchema }), loginUser);
router.post("/refresh", refreshToken);
router.post("/logout", logoutUser);
router.get("/getUser", protect, getUserInfo);

router.post(
  "/upload-image",
  protect,
  handleImageUpload("image"),
  async (req, res, next) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    try {
      const { imageUrl } = await uploadBufferToCloudinary(req.file.buffer);
      res.status(200).json({ imageUrl });
    } catch (err) {
      next(err);
    }
  },
);

module.exports = router;
