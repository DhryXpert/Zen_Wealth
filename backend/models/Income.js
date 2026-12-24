const mongoose = require("mongoose");

const IncomeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    icon: { type: String, trim: true, maxlength: 255 },
    source: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    amount: {
      type: Number,
      required: true,
      min: [0.01, "Amount must be greater than 0"],
    },
    date: { type: Date, default: Date.now },
    embedding: {
      type: [Number],
      select: false,
    },
  },
  { timestamps: true },
);

IncomeSchema.index({ userId: 1, date: -1 });
IncomeSchema.index({ userId: 1, source: 1, date: -1 });

module.exports = mongoose.model("Income", IncomeSchema);
