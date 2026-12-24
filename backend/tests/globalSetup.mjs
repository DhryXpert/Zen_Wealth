import { MongoMemoryServer } from "mongodb-memory-server";

let mongod;

export async function setup() {
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri();
  process.env.NODE_ENV = "test";
  process.env.LOG_LEVEL = "silent";
  process.env.JWT_SECRET = "vitest_access_secret_key";
  process.env.JWT_REFRESH_SECRET = "vitest_refresh_secret_key";
  process.env.GEMINI_API_KEY = "vitest_gemini_api_key";
  process.env.CLIENT_URL = "http://localhost:5173";
}

export async function teardown() {
  if (mongod) {
    await mongod.stop();
  }
}
