const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { logger } = require("../config/logger");

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const error = new Error(
        "Invalid file type. Only JPG, PNG, and WebP images are allowed.",
      );
      error.statusCode = 400;
      return cb(error);
    }
    cb(null, true);
  },
});

const handleImageUpload =
  (fieldName = "image") =>
  (req, res, next) => {
    upload.single(fieldName)(req, res, (err) => {
      if (!err) return next();

      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res
            .status(413)
            .json({ message: "Image size must not exceed 2 MB." });
        }
        return res.status(400).json({ message: err.message });
      }

      return res.status(err.statusCode || 400).json({
        message: err.message || "Invalid file upload.",
      });
    });
  };

const uploadBufferToCloudinary = (buffer, folder = "Expense") => {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return Promise.reject(new Error("Cloudinary credentials are not configured."));
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          imageUrl: result.secure_url,
          publicId: result.public_id,
        });
      },
    );
    stream.end(buffer);
  });
};

const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch (err) {
    logger.error({ err, publicId }, "Cloudinary cleanup failed");
  }
};

module.exports = {
  upload,
  handleImageUpload,
  uploadBufferToCloudinary,
  deleteFromCloudinary,
};
