const { GoogleGenAI } = require("@google/genai");
const mongoose = require("mongoose");
const Expense = require("../models/Expense");
const Income = require("../models/Income");
const { logger } = require("./logger");

const DEFAULT_MIN_SIMILARITY_SCORE = 0.65;
const DEFAULT_EMBEDDING_MODEL = "gemini-embedding-001";
let genAIClientFactory = null;

function setGenAIClientFactory(factory) {
  genAIClientFactory = typeof factory === "function" ? factory : null;
}

function getGenAIClient() {
  if (genAIClientFactory) {
    return genAIClientFactory();
  }
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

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
  const ai = getGenAIClient();
  const model = process.env.GEMINI_EMBEDDING_MODEL || DEFAULT_EMBEDDING_MODEL;

  const response = await ai.models.embedContent({
    model,
    contents: text,
    config: {
      outputDimensionality: 768,
    },
  });

  const values = response?.embeddings?.[0]?.values;
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error("Failed to generate embedding vector");
  }
  return values;
}

async function addTransactionEmbedding(transaction, type) {
  try {
    const text = formatTransactionText(transaction, type);
    const embedding = await generateEmbedding(text);

    const Model = type === "expense" ? Expense : Income;
    await Model.findByIdAndUpdate(transaction._id, { $set: { embedding } });
    return true;
  } catch (err) {
    logger.error({ err, type }, "Failed to embed transaction");
    return false;
  }
}

// ── Similarity search via MongoDB Atlas Vector Search ─────────────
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

    return [
      ...expenseResults.map((r) => ({ ...r, type: "expense" })),
      ...incomeResults.map((r) => ({ ...r, type: "income" })),
    ]
      .filter((r) => typeof r.score === "number" && r.score >= minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, k);
  } catch (err) {
    logger.error({ err }, "Vector similarity search failed");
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
    logger.error({ err }, "VectorStore fallback fetch failed");
    return [];
  }
}

// ── Sync existing transactions (on-demand) ─────────────────────────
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
    logger.error({ err }, "VectorStore sync failed");
    return { synced: 0, remaining: 0 };
  }
}

module.exports = {
  setGenAIClientFactory,
  getGenAIClient,
  formatTransactionText,
  generateEmbedding,
  addTransactionEmbedding,
  similaritySearch,
  fallbackFetchRecentTransactions,
  syncUserTransactions,
};
