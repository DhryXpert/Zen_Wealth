const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  registerUser,
  loginUser,
  getUserInfo,
} = require("../controllers/authController");
const {
  handleImageUpload,
  uploadBufferToCloudinary,
} = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/register", handleImageUpload("image"), registerUser);
router.post("/login", loginUser);
router.get("/getUser", protect, getUserInfo);

router.post(
  "/upload-image",
  protect,
  handleImageUpload("image"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    try {
      const { imageUrl } = await uploadBufferToCloudinary(req.file.buffer);
      res.status(200).json({ imageUrl });
    } catch (err) {
      res
        .status(500)
        .json({ message: "Failed to upload image", error: err.message });
    }
  },
);

module.exports = router;
