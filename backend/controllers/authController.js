const User = require("../models/User");
const jwt = require("jsonwebtoken");
const {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} = require("../middleware/uploadMiddleware");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1h" });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  profileImageUrl: user.profileImageUrl ?? null,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// Register User API
exports.registerUser = async (req, res) => {
  const { fullName, email, password, profileImageUrl } = req.body || {};

  const trimmedName = typeof fullName === "string" ? fullName.trim() : "";
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!trimmedName || !normalizedEmail || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return res.status(400).json({ message: "Please provide a valid email address" });
  }

  if (password.length < 8) {
    return res
      .status(400)
      .json({ message: "Password must be at least 8 characters long" });
  }

  let uploadedAsset = null;

  try {
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use" });
    }

    let resolvedProfileImageUrl =
      typeof profileImageUrl === "string" && profileImageUrl.trim()
        ? profileImageUrl.trim()
        : null;

    if (req.file) {
      uploadedAsset = await uploadBufferToCloudinary(req.file.buffer);
      resolvedProfileImageUrl = uploadedAsset.imageUrl;
    }

    const user = await User.create({
      fullName: trimmedName,
      email: normalizedEmail,
      password,
      profileImageUrl: resolvedProfileImageUrl,
    });

    res.status(201).json({
      id: user._id,
      user: sanitizeUser(user),
      token: generateToken(user._id),
    });
  } catch (err) {
    if (uploadedAsset?.publicId) {
      await deleteFromCloudinary(uploadedAsset.publicId);
    }

    if (err.code === 11000) {
      return res.status(400).json({ message: "Email already in use" });
    }

    res
      .status(500)
      .json({ message: "Error registering user", error: err.message });
  }
};

// Login User API
exports.loginUser = async (req, res) => {
  const { email, password } = req.body || {};

  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!normalizedEmail || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password",
    );
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    res.status(200).json({
      id: user._id,
      user: sanitizeUser(user),
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: "Error logging in", error: err.message });
  }
};

// Get User Info API
exports.getUserInfo = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(sanitizeUser(user));
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching user info", error: err.message });
  }
};
