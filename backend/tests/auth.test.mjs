import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const request = require("supertest");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const app = require("../server");
const User = require("../models/User");

describe("Auth API integration tests", () => {
  it("registers user, normalizes email, omits password hash, and sets HttpOnly refresh cookie", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      fullName: "  Alice Doe  ",
      email: "  Alice@Example.com ",
      password: "Password123",
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe("alice@example.com");
    expect(res.body.user.fullName).toBe("Alice Doe");
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.user.refreshTokenHashes).toBeUndefined();

    const setCookie = res.headers["set-cookie"] || [];
    expect(
      setCookie.some(
        (c) => c.startsWith("refreshToken=") && c.includes("HttpOnly"),
      ),
    ).toBe(true);
  });

  it("rejects duplicate case-insensitive email registration", async () => {
    await request(app).post("/api/v1/auth/register").send({
      fullName: "Alice",
      email: "alice@example.com",
      password: "Password123",
    });

    const dupRes = await request(app).post("/api/v1/auth/register").send({
      fullName: "Alice Two",
      email: "ALICE@EXAMPLE.COM",
      password: "Password123",
    });

    expect([400, 409]).toContain(dupRes.status);
    expect(dupRes.body.message).toMatch(/already in use/i);
  });

  it("rejects weak password (< 8 characters)", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      fullName: "Bob",
      email: "bob@example.com",
      password: "short",
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/8 characters/i);
  });

  it("logs in user, strips password, rotates refresh token, and revokes on logout", async () => {
    const agent = request.agent(app);

    await agent.post("/api/v1/auth/register").send({
      fullName: "Charlie",
      email: "charlie@example.com",
      password: "Password123",
    });

    const loginRes = await agent.post("/api/v1/auth/login").send({
      email: "CHARLIE@example.com",
      password: "Password123",
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeTruthy();
    expect(loginRes.body.user.password).toBeUndefined();

    const refreshRes = await agent.post("/api/v1/auth/refresh");
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.token).toBeTruthy();

    const logoutRes = await agent.post("/api/v1/auth/logout");
    expect(logoutRes.status).toBe(200);

    const postLogoutRefresh = await agent.post("/api/v1/auth/refresh");
    expect(postLogoutRefresh.status).toBe(401);
  });

  it("returns 401 for JWT belonging to a deleted user", async () => {
    const regRes = await request(app).post("/api/v1/auth/register").send({
      fullName: "Temp User",
      email: "temp@example.com",
      password: "Password123",
    });

    const token = regRes.body.token;
    await User.findByIdAndDelete(regRes.body.id);

    const meRes = await request(app)
      .get("/api/v1/auth/getUser")
      .set("Authorization", `Bearer ${token}`);

    expect(meRes.status).toBe(401);

    const randomJwt = jwt.sign(
      { id: new mongoose.Types.ObjectId().toString(), type: "access" },
      process.env.JWT_SECRET,
    );
    const missingRes = await request(app)
      .get("/api/v1/auth/getUser")
      .set("Authorization", `Bearer ${randomJwt}`);
    expect(missingRes.status).toBe(401);
  });
});
