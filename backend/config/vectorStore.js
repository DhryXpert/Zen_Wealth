const { GoogleGenerativeAI } = require("@google/generative-ai");
const mongoose = require("mongoose");
const Expense = require("../models/Expense");
const Income = require("../models/Income");

const DEFAULT_MIN_SIMILARITY_SCORE = 0.65;

function getEmbeddingModel() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model: "gemini-embedding-001" });
}

// ── Text representation ───────────────────────────────────────────
// Format: "TYPE | DATE | CATEGORY_OR_SOURCE | AMOUNT | DESCRIPTION"
// Strips legacy CDN URLs so image paths never pollute semantic embeddings.
function formatTransactionText(transaction, type) {
  const date = new Date(transaction.date).toISOString().split("T")[0];
  const categoryOrSource =
    type === "expense" ? transaction.category : transaction.source;

  const rawIcon =
    typeof transaction.icon === "string" ? transaction.icon.trim() : "";
  const description =
    rawIcon && !rawIcon.startsWith("http://") && !rawIcon.startsWith("https://")
      ? rawIcon
      : "";

  return [type.toUpperCase(), date, categoryOrSource, transaction.amount, description]
    .filter((part) => part !== undefined && part !== null && part !== "")
    .join(" | ");
}

// ── Generate embedding vector ─────────────────────────────────────
async function generateEmbedding(text) {
  const embeddingModel = getEmbeddingModel();
  const result = await embeddingModel.embedContent({
    content: { parts: [{ text }] },
    outputDimensionality: 768,
  });
  return result.embedding.values;
}

// ── Add transaction embedding to MongoDB doc ──────────────────────
// Updates the saved doc in-place with its 768-dim embedding vector.
// Returns true on success, false on failure (non-fatal to CRUD).
async function addTransactionEmbedding(transaction, type) {
  try {
    const text = formatTransactionText(transaction, type);
    const embedding = await generateEmbedding(text);

    const Model = type === "expense" ? Expense : Income;
    await Model.findByIdAndUpdate(transaction._id, { $set: { embedding } });
    return true;
  } catch (err) {
    console.error(`[VectorStore] Failed to embed ${type}:`, err.message);
    return false;
  }
}

// ── Similarity search via MongoDB Atlas Vector Search ─────────────
// Requires a Vector Search index named "transaction_vector_index"
// on BOTH the incomes and expenses collections:
// { "fields": [
//   { "type": "vector", "path": "embedding", "numDimensions": 768, "similarity": "cosine" },
//   { "type": "filter", "path": "userId" }
// ] }
async function similaritySearch(
  userId,
  queryText,
  k = 10,
  minScore = DEFAULT_MIN_SIMILARITY_SCORE,
) {
  try {
    const queryEmbedding = await generateEmbedding(queryText);

    const vectorSearchStage = (embedding, userIdObj) => [
      {
        $vectorSearch: {
          index: "transaction_vector_index",
          path: "embedding",
          queryVector: embedding,
          numCandidates: 100,
          limit: k,
          filter: { userId: userIdObj },
        },
      },
      {
        $project: {
          _id: 1,
          category: 1,
          source: 1,
          amount: 1,
          date: 1,
          icon: 1,
          score: { $meta: "vectorSearchScore" },
        },
      },
    ];

    const userIdObj = new mongoose.Types.ObjectId(userId);

    const [expenseResults, incomeResults] = await Promise.all([
      Expense.aggregate(vectorSearchStage(queryEmbedding, userIdObj)),
      Income.aggregate(vectorSearchStage(queryEmbedding, userIdObj)),
    ]);

    const combined = [
      ...expenseResults.map((r) => ({ ...r, type: "expense" })),
      ...incomeResults.map((r) => ({ ...r, type: "income" })),
    ]
      .filter((r) => typeof r.score === "number" && r.score >= minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, k);

    return combined;
  } catch (err) {
    console.error("[VectorStore] Similarity search failed:", err.message);
    return [];
  }
}

// ── Fallback: fetch recent transactions from MongoDB directly ──────
async function fallbackFetchRecentTransactions(userId, days = 30) {
  try {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [expenses, incomes] = await Promise.all([
      Expense.find({ userId, date: { $gte: since } })
        .sort({ date: -1 })
        .limit(50),
      Income.find({ userId, date: { $gte: since } })
        .sort({ date: -1 })
        .limit(50),
    ]);

    return [
      ...expenses.map((e) => ({ ...e.toObject(), type: "expense" })),
      ...incomes.map((i) => ({ ...i.toObject(), type: "income" })),
    ];
  } catch (err) {
    console.error("[VectorStore] Fallback fetch failed:", err.message);
    return [];
  }
}

// ── Sync existing transactions (on-demand, first chat use) ─────────
async function syncUserTransactions(userId, limit = 5) {
  try {
    const unsyncedFilter = {
      userId,
      $or: [
        { embedding: { $exists: false } },
        { embedding: null },
        { embedding: { $size: 0 } },
      ],
    };

    const [expenses, incomes] = await Promise.all([
      Expense.find(unsyncedFilter),
      Income.find(unsyncedFilter),
    ]);

    const allUnsynced = [
      ...expenses.map((e) => ({ doc: e, type: "expense" })),
      ...incomes.map((i) => ({ doc: i, type: "income" })),
    ];

    const totalUnsynced = allUnsynced.length;
    if (totalUnsynced === 0) return { synced: 0, remaining: 0 };

    const toSync = allUnsynced.slice(0, limit);
    const results = await Promise.all(
      toSync.map(({ doc, type }) => addTransactionEmbedding(doc, type)),
    );

    const synced = results.filter(Boolean).length;
    const remaining = Math.max(0, totalUnsynced - synced);

    return { synced, remaining };
  } catch (err) {
    console.error("[VectorStore] Sync failed:", err.message);
    return { synced: 0, remaining: 0 };
  }
}

module.exports = {
  formatTransactionText,
  generateEmbedding,
  addTransactionEmbedding,
  similaritySearch,
  fallbackFetchRecentTransactions,
  syncUserTransactions,
};
