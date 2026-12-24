import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const request = require("supertest");
const app = require("../server");
const Expense = require("../models/Expense");
const Income = require("../models/Income");

async function createAuthUser(name, email) {
  const res = await request(app).post("/api/v1/auth/register").send({
    fullName: name,
    email,
    password: "Password123",
  });
  return { token: res.body.token, userId: res.body.id };
}

describe("Security regression tests", () => {
  it("prevents IDOR on expense and income delete/update across users", async () => {
    const userA = await createAuthUser("User A", "usera@example.com");
    const userB = await createAuthUser("User B", "userb@example.com");

    const expRes = await request(app)
      .post("/api/v1/expense/add")
      .set("Authorization", `Bearer ${userA.token}`)
      .send({ category: "Rent", amount: 15000, date: "2026-12-01" });
    expect(expRes.status).toBe(201);

    const incRes = await request(app)
      .post("/api/v1/income/add")
      .set("Authorization", `Bearer ${userA.token}`)
      .send({ source: "Salary", amount: 80000, date: "2026-12-01" });
    expect(incRes.status).toBe(201);

    const updExpB = await request(app)
      .put(`/api/v1/expense/${expRes.body._id}`)
      .set("Authorization", `Bearer ${userB.token}`)
      .send({ amount: 1 });
    expect(updExpB.status).toBe(404);

    const delExpB = await request(app)
      .delete(`/api/v1/expense/${expRes.body._id}`)
      .set("Authorization", `Bearer ${userB.token}`);
    expect(delExpB.status).toBe(404);

    const updIncB = await request(app)
      .put(`/api/v1/income/${incRes.body._id}`)
      .set("Authorization", `Bearer ${userB.token}`)
      .send({ amount: 1 });
    expect(updIncB.status).toBe(404);

    const delIncB = await request(app)
      .delete(`/api/v1/income/${incRes.body._id}`)
      .set("Authorization", `Bearer ${userB.token}`);
    expect(delIncB.status).toBe(404);

    const stillExp = await Expense.findById(expRes.body._id);
    const stillInc = await Income.findById(incRes.body._id);
    expect(stillExp.amount).toBe(15000);
    expect(stillInc.amount).toBe(80000);
  });

  it("blocks unauthenticated image upload and enforces MIME & 2MB size limits", async () => {
    const unauthRes = await request(app).post("/api/v1/auth/upload-image");
    expect(unauthRes.status).toBe(401);

    const user = await createAuthUser("Uploader", "uploader@example.com");

    const badMimeRes = await request(app)
      .post("/api/v1/auth/upload-image")
      .set("Authorization", `Bearer ${user.token}`)
      .attach("image", Buffer.from("not an image"), {
        filename: "script.txt",
        contentType: "text/plain",
      });
    expect(badMimeRes.status).toBe(400);

    const bigBuffer = Buffer.alloc(2 * 1024 * 1024 + 64, 0xff);
    const bigRes = await request(app)
      .post("/api/v1/auth/upload-image")
      .set("Authorization", `Bearer ${user.token}`)
      .attach("image", bigBuffer, {
        filename: "huge.png",
        contentType: "image/png",
      });
    expect(bigRes.status).toBe(413);
  });

  it("reports readiness status on GET /health and API info on GET /", async () => {
    const rootRes = await request(app).get("/");
    expect(rootRes.status).toBe(200);
    expect(rootRes.body.service).toBe("Zen Wealth API");

    const healthRes = await request(app).get("/health");
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.status).toBe("ok");
    expect(healthRes.body.db).toBe("connected");
    expect(typeof healthRes.body.uptime).toBe("number");
  });

  it("enforces strict CORS while supporting normalized CLIENT_URL and rejecting unknown origins", async () => {
    const allowedRes = await request(app)
      .options("/api/v1/auth/login")
      .set("Origin", "http://localhost:5173")
      .set("Access-Control-Request-Method", "POST");
    expect(allowedRes.status).toBe(204);
    expect(allowedRes.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173",
    );

    const blockedRes = await request(app)
      .options("/api/v1/auth/login")
      .set("Origin", "https://evil-attacker.com")
      .set("Access-Control-Request-Method", "POST");
    expect(blockedRes.status).toBe(403);

    const prevVercel = process.env.VERCEL;
    process.env.VERCEL = "1";
    try {
      const vercelRes = await request(app)
        .options("/api/v1/auth/login")
        .set("Origin", "https://zen-wealth-v1.vercel.app")
        .set("Access-Control-Request-Method", "POST");
      expect(vercelRes.status).toBe(204);
      expect(vercelRes.headers["access-control-allow-origin"]).toBe(
        "https://zen-wealth-v1.vercel.app",
      );
      expect(vercelRes.headers["access-control-allow-credentials"]).toBe("true");

      const otherVercelRes = await request(app)
        .options("/api/v1/auth/login")
        .set("Origin", "https://attacker.vercel.app")
        .set("Access-Control-Request-Method", "POST");
      expect(otherVercelRes.status).toBe(403);
    } finally {
      if (prevVercel === undefined) delete process.env.VERCEL;
      else process.env.VERCEL = prevVercel;
    }
  });
});
