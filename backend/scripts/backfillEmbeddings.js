/**
 * One-time CLI script to backfill 768-dimensional Gemini embeddings
 * for Expense and Income documents missing stored vectors.
 *
 * Prerequisite in MongoDB Atlas:
 * Ensure a Vector Search index named "transaction_vector_index" exists
 * on BOTH the `expenses` and `incomes` collections with:
 * {
 *   "fields": [
 *     { "type": "vector", "path": "embedding", "numDimensions": 768, "similarity": "cosine" },
 *     { "type": "filter", "path": "userId" }
 *   ]
 * }
 *
 * Usage:
 *   cd backend
 *   node scripts/backfillEmbeddings.js
 */

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Expense = require("../models/Expense");
const Income = require("../models/Income");
const { addTransactionEmbedding } = require("../config/vectorStore");

const BATCH_SIZE = 10;
const BATCH_DELAY_MS = 500;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function backfillCollection(Model, type) {
  const query = {
    $or: [
      { embedding: { $exists: false } },
      { embedding: null },
      { embedding: { $size: 0 } },
    ],
  };

  const docs = await Model.find(query).sort({ createdAt: -1 });
  console.log(`[Backfill] Found ${docs.length} ${type} records needing embeddings.`);

  let succeeded = 0;
  let failed = 0;

  for (let i = 0; i < docs.length; i += BATCH_SIZE) {
    const batch = docs.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(
      batch.map((doc) => addTransactionEmbedding(doc, type)),
    );

    results.forEach((ok) => {
      if (ok) succeeded += 1;
      else failed += 1;
    });

    console.log(
      `[Backfill] ${type}: processed ${Math.min(i + BATCH_SIZE, docs.length)}/${docs.length}`,
    );

    if (i + BATCH_SIZE < docs.length) {
      await sleep(BATCH_DELAY_MS);
    }
  }

  return { total: docs.length, succeeded, failed };
}

async function run() {
  if (!process.env.MONGO_URI || !process.env.GEMINI_API_KEY) {
    console.error("[Backfill] MONGO_URI and GEMINI_API_KEY must be set in backend/.env");
    process.exit(1);
  }

  await connectDB();

  try {
    const expenseStats = await backfillCollection(Expense, "expense");
    const incomeStats = await backfillCollection(Income, "income");

    console.log("\n[Backfill Complete]");
    console.log("Expenses:", expenseStats);
    console.log("Incomes:", incomeStats);
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error("[Backfill] Fatal error:", err);
  process.exit(1);
});
