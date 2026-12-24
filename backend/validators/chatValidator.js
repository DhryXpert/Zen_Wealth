const { z } = require("zod");

const chatMessageBodySchema = z.object({
  message: z
    .string({ error: "Message is required" })
    .trim()
    .min(1, "Message is required")
    .max(2000, "Message must be at most 2000 characters"),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(4000),
      }),
    )
    .max(20, "Conversation history limit exceeded")
    .optional()
    .default([]),
});

module.exports = {
  chatMessageBodySchema,
};
