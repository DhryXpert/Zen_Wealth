const { z } = require("zod");

const objectIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid transaction ID format"),
});

const validDateSchema = z.coerce
  .date({ error: "Please provide a valid date" })
  .refine((d) => !Number.isNaN(d.getTime()), "Please provide a valid date");

const amountSchema = z.coerce
  .number({ error: "Amount must be a valid number" })
  .finite("Amount must be finite")
  .positive("Amount must be greater than 0")
  .max(1e9, "Amount exceeds maximum allowed limit");

const iconSchema = z
  .string()
  .trim()
  .max(255, "Icon value is too long")
  .optional()
  .default("");

const expenseBodySchema = z.object({
  category: z
    .string({ error: "Category is required" })
    .trim()
    .min(1, "Category is required")
    .max(100, "Category must be at most 100 characters"),
  amount: amountSchema,
  date: validDateSchema,
  icon: iconSchema,
});

const expenseUpdateBodySchema = z
  .object({
    category: z
      .string()
      .trim()
      .min(1, "Category cannot be empty")
      .max(100, "Category must be at most 100 characters")
      .optional(),
    amount: amountSchema.optional(),
    date: validDateSchema.optional(),
    icon: z.string().trim().max(255).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "At least one field must be provided to update",
  });

const incomeBodySchema = z.object({
  source: z
    .string({ error: "Source is required" })
    .trim()
    .min(1, "Source is required")
    .max(100, "Source must be at most 100 characters"),
  amount: amountSchema,
  date: validDateSchema,
  icon: iconSchema,
});

const incomeUpdateBodySchema = z
  .object({
    source: z
      .string()
      .trim()
      .min(1, "Source cannot be empty")
      .max(100, "Source must be at most 100 characters")
      .optional(),
    amount: amountSchema.optional(),
    date: validDateSchema.optional(),
    icon: z.string().trim().max(255).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "At least one field must be provided to update",
  });

module.exports = {
  objectIdParamSchema,
  expenseBodySchema,
  expenseUpdateBodySchema,
  incomeBodySchema,
  incomeUpdateBodySchema,
};
