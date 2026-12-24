const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const {
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} = require("../middleware/uploadMiddleware");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL = "7d";
const REFRESH_COOKIE_NAME = "refreshToken";
const MAX_ACTIVE_REFRESH_SESSIONS = 5;

const getRefreshSecret = () =>
  process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;

const generateAccessToken = (id) =>
  jwt.sign({ id, type: "access" }, process.env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_TTL,
  });

const generateRefreshToken = (id) =>
  jwt.sign(
    { id, type: "refresh", jti: crypto.randomUUID() },
    getRefreshSecret(),
    { expiresIn: REFRESH_TOKEN_TTL },
  );

const hashToken = (token) =>
  crypto.createHash("sha256").update(String(token)).digest("hex");

const getRefreshCookieOptions = () => {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/api/v1/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};

const setRefreshCookie = (res, refreshToken) => {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());
};

const clearRefreshCookie = (res) => {
  const { maxAge: _maxAge, ...clearOpts } = getRefreshCookieOptions();
  res.clearCookie(REFRESH_COOKIE_NAME, clearOpts);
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

    const userId = new User()._id;
    const accessToken = generateAccessToken(userId);
    const refreshToken = generateRefreshToken(userId);
    const refreshHash = hashToken(refreshToken);

    const user = await User.create({
      _id: userId,
      fullName: trimmedName,
      email: normalizedEmail,
      password,
      profileImageUrl: resolvedProfileImageUrl,
      refreshTokenHashes: [refreshHash],
    });

    setRefreshCookie(res, refreshToken);

    res.status(201).json({
      id: user._id,
      user: sanitizeUser(user),
      token: accessToken,
    });
  } catch (err) {
    if (uploadedAsset?.publicId) {
      await deleteFromCloudinary(uploadedAsset.publicId);
    }

    if (err.code === 11000) {
      return res.status(409).json({ message: "Email already in use" });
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
      "+password +refreshTokenHashes",
    );
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    const refreshHash = hashToken(refreshToken);

    const existingHashes = Array.isArray(user.refreshTokenHashes)
      ? user.refreshTokenHashes
      : [];
    const updatedHashes = [...existingHashes, refreshHash].slice(
      -MAX_ACTIVE_REFRESH_SESSIONS,
    );

    await User.findByIdAndUpdate(user._id, {
      $set: { refreshTokenHashes: updatedHashes },
    });

    setRefreshCookie(res, refreshToken);

    res.status(200).json({
      id: user._id,
      user: sanitizeUser(user),
      token: accessToken,
    });
  } catch (err) {
    res.status(500).json({ message: "Error logging in", error: err.message });
  }
};

// Refresh Access Token API (rotating refresh token with reuse detection)
exports.refreshToken = async (req, res) => {
  const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];
  if (!incomingToken) {
    return res.status(401).json({ message: "Refresh token missing" });
  }

  try {
    const decoded = jwt.verify(incomingToken, getRefreshSecret());
    if (decoded.type !== "refresh" || !decoded.id) {
      clearRefreshCookie(res);
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const user = await User.findById(decoded.id).select("+refreshTokenHashes");
    if (!user) {
      clearRefreshCookie(res);
      return res.status(401).json({ message: "User no longer exists" });
    }

    const incomingHash = hashToken(incomingToken);
    const storedHashes = Array.isArray(user.refreshTokenHashes)
      ? user.refreshTokenHashes
      : [];

    if (!storedHashes.includes(incomingHash)) {
      // Reuse detection: revoke all sessions for this account
      await User.findByIdAndUpdate(user._id, {
        $set: { refreshTokenHashes: [] },
      });
      clearRefreshCookie(res);
      return res.status(401).json({ message: "Refresh token revoked or reused" });
    }

    const nextAccessToken = generateAccessToken(user._id);
    const nextRefreshToken = generateRefreshToken(user._id);
    const nextRefreshHash = hashToken(nextRefreshToken);

    const rotatedHashes = [
      ...storedHashes.filter((h) => h !== incomingHash),
      nextRefreshHash,
    ].slice(-MAX_ACTIVE_REFRESH_SESSIONS);

    await User.findByIdAndUpdate(user._id, {
      $set: { refreshTokenHashes: rotatedHashes },
    });

    setRefreshCookie(res, nextRefreshToken);

    res.status(200).json({
      token: nextAccessToken,
      user: sanitizeUser(user),
    });
  } catch (_err) {
    clearRefreshCookie(res);
    return res.status(401).json({ message: "Invalid or expired refresh token" });
  }
};

// Logout User API
exports.logoutUser = async (req, res) => {
  const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];

  if (incomingToken) {
    try {
      const decoded = jwt.verify(incomingToken, getRefreshSecret());
      if (decoded?.id) {
        const incomingHash = hashToken(incomingToken);
        await User.findByIdAndUpdate(decoded.id, {
          $pull: { refreshTokenHashes: incomingHash },
        });
      }
    } catch (_err) {
      // Expired or invalid cookie still gets cleared below
    }
  }

  clearRefreshCookie(res);
  res.status(200).json({ message: "Logged out successfully" });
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
