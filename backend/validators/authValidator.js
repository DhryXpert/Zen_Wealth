const { z } = require("zod");

const registerBodySchema = z.object({
  fullName: z
    .string({ error: "Full name is required" })
    .trim()
    .min(1, "Full name is required")
    .max(80, "Full name must be at most 80 characters"),
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address"),
  password: z
    .string({ error: "Password is required" })
    .min(8, "Password must be at least 8 characters long")
    .max(128, "Password must be at most 128 characters"),
  profileImageUrl: z
    .union([
      z.string().trim().url("Profile image URL must be a valid URL"),
      z.literal(""),
      z.null(),
    ])
    .optional(),
});

const loginBodySchema = z.object({
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address"),
  password: z
    .string({ error: "Password is required" })
    .min(1, "Password is required")
    .max(128, "Password is too long"),
});

module.exports = {
  registerBodySchema,
  loginBodySchema,
};
