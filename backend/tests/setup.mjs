import { beforeAll, afterEach, afterAll } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Expense = require("../models/Expense");
const Income = require("../models/Income");

beforeAll(async () => {
  await connectDB();
});

afterEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Expense.deleteMany({}),
    Income.deleteMany({}),
  ]);
});

afterAll(async () => {
  await mongoose.disconnect();
  global._mongooseCache = { conn: null, promise: null };
});
