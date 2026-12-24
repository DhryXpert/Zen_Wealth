import { describe, it, expect, vi, afterEach } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const request = require("supertest");
const ExcelJS = require("exceljs");
const app = require("../server");
const vectorStore = require("../config/vectorStore");

async function createAuthToken(email) {
  const res = await request(app).post("/api/v1/auth/register").send({
    fullName: "Tester",
    email,
    password: "Password123",
  });
  return res.body.token;
}

describe("Transactions & Dashboard API tests", () => {
  afterEach(() => {
    vectorStore.setGenAIClientFactory(null);
    vi.restoreAllMocks();
  });

  it("rejects negative, zero, NaN amounts and invalid dates with 400", async () => {
    const token = await createAuthToken("val@example.com");

    const payloads = [
      { category: "Food", amount: -100, date: "2026-12-10" },
      { category: "Food", amount: 0, date: "2026-12-10" },
      { category: "Food", amount: "not-a-number", date: "2026-12-10" },
      { category: "Food", amount: 100, date: "invalid-date" },
      { category: "", amount: 100, date: "2026-12-10" },
    ];

    for (const payload of payloads) {
      const res = await request(app)
        .post("/api/v1/expense/add")
        .set("Authorization", `Bearer ${token}`)
        .send(payload);
      expect(res.status).toBe(400);
    }
  });

  it("updates expense and re-triggers embedding generation asynchronously", async () => {
    const embedMock = vi.fn().mockResolvedValue({
      embeddings: [{ values: new Array(768).fill(0.25) }],
    });
    vectorStore.setGenAIClientFactory(() => ({
      models: { embedContent: embedMock },
    }));

    const token = await createAuthToken("update@example.com");

    const addRes = await request(app)
      .post("/api/v1/expense/add")
      .set("Authorization", `Bearer ${token}`)
      .send({
        category: "Groceries",
        amount: 500,
        date: "2026-12-10",
        icon: "🛒",
      });
    expect(addRes.status).toBe(201);

    await new Promise((r) => setTimeout(r, 40));
    expect(embedMock).toHaveBeenCalledTimes(1);

    const updRes = await request(app)
      .put(`/api/v1/expense/${addRes.body._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ category: "Supermarket", amount: 750 });
    expect(updRes.status).toBe(200);
    expect(updRes.body.category).toBe("Supermarket");
    expect(updRes.body.amount).toBe(750);

    await new Promise((r) => setTimeout(r, 40));
    expect(embedMock).toHaveBeenCalledTimes(2);
  });

  it("computes dashboard totals accurately and caps recentTransactions at 5", async () => {
    const token = await createAuthToken("dash@example.com");
    const today = new Date();

    for (let i = 0; i < 4; i++) {
      const d = new Date(today.getTime() - i * 86400000).toISOString();
      await request(app)
        .post("/api/v1/income/add")
        .set("Authorization", `Bearer ${token}`)
        .send({ source: `Salary ${i}`, amount: 10000, date: d });
    }

    for (let i = 0; i < 4; i++) {
      const d = new Date(today.getTime() - i * 86400000).toISOString();
      await request(app)
        .post("/api/v1/expense/add")
        .set("Authorization", `Bearer ${token}`)
        .send({ category: `Food ${i}`, amount: 1000, date: d });
    }

    const dashRes = await request(app)
      .get("/api/v1/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(dashRes.status).toBe(200);
    expect(dashRes.body.totalIncome).toBe(40000);
    expect(dashRes.body.totalExpenses).toBe(4000);
    expect(dashRes.body.totalBalance).toBe(36000);
    expect(dashRes.body.recentTransactions).toHaveLength(5);
  });

  it("exports ExcelJS spreadsheets with formula injection escaping", async () => {
    const token = await createAuthToken("excel@example.com");

    await request(app)
      .post("/api/v1/expense/add")
      .set("Authorization", `Bearer ${token}`)
      .send({ category: "=1+1", amount: 250, date: "2026-12-12" });

    const xlRes = await request(app)
      .get("/api/v1/expense/downloadexcel")
      .set("Authorization", `Bearer ${token}`)
      .buffer(true)
      .parse((res, cb) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => cb(null, Buffer.concat(chunks)));
      });

    expect(xlRes.status).toBe(200);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(xlRes.body);
    const ws = wb.getWorksheet("Expenses");
    expect(ws.getRow(1).getCell(1).value).toBe("Category");
    expect(ws.getRow(2).getCell(1).value).toBe("'=1+1");
    expect(ws.getRow(2).getCell(3).value).toBe("2026-12-12");
  });
});
