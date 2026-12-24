import { test, expect } from "@playwright/test";

test("full user happy path: login, dashboard, add expense, AI chat, delete expense", async ({
  page,
}) => {
  const expenses = [
    {
      _id: "exp-1",
      category: "Groceries",
      amount: 1200,
      date: "2026-12-10T00:00:00.000Z",
      icon: "🛒",
    },
  ];
  const incomes = [
    {
      _id: "inc-1",
      source: "Salary",
      amount: 50000,
      date: "2026-12-01T00:00:00.000Z",
      icon: "💼",
    },
  ];

  await page.route("**/api/v1/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    const method = req.method();

    if (path === "/api/v1/auth/login" && method === "POST") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "u1",
          token: "e2e_access_token",
          user: { _id: "u1", fullName: "Alice Demo", email: "alice@example.com" },
        }),
      });
    }

    if (path === "/api/v1/auth/getUser" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          _id: "u1",
          fullName: "Alice Demo",
          email: "alice@example.com",
        }),
      });
    }

    if (path === "/api/v1/dashboard" && method === "GET") {
      const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
      const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          totalBalance: totalIncome - totalExpenses,
          totalIncome,
          totalExpenses,
          last30DaysExpenses: { total: totalExpenses, transactions: expenses },
          last60DaysIncome: { total: totalIncome, transactions: incomes },
          recentTransactions: [
            ...expenses.map((e) => ({ ...e, type: "expense" })),
            ...incomes.map((i) => ({ ...i, type: "income" })),
          ],
        }),
      });
    }

    if (path === "/api/v1/expense/get" && method === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(expenses),
      });
    }

    if (path === "/api/v1/expense/add" && method === "POST") {
      const body = req.postDataJSON();
      const created = {
        _id: `exp-${Date.now()}`,
        category: body.category,
        amount: Number(body.amount),
        date: new Date(body.date).toISOString(),
        icon: body.icon || "☕",
      };
      expenses.unshift(created);
      return route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify(created),
      });
    }

    if (path.startsWith("/api/v1/expense/") && method === "DELETE") {
      const id = path.split("/").pop();
      const idx = expenses.findIndex((e) => e._id === id);
      if (idx !== -1) expenses.splice(idx, 1);
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ message: "Expense deleted successfully" }),
      });
    }

    if (path === "/api/v1/chat/sync" && method === "POST") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ message: "Sync complete", synced: 0, remaining: 0 }),
      });
    }

    if (path === "/api/v1/chat/message" && method === "POST") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          reply: "Your top expense is **Groceries** at ₹1,200.",
        }),
      });
    }

    return route.fulfill({ status: 404, body: JSON.stringify({ message: "Not mocked" }) });
  });

  await page.goto("/login");
  await page.getByLabel("Email Address").fill("alice@example.com");
  await page.getByLabel("Password", { exact: true }).fill("password123");
  await page.getByRole("button", { name: "LOGIN" }).click();

  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText("₹48,800").first()).toBeVisible();

  await page.getByRole("button", { name: "Expense" }).click();
  await expect(page).toHaveURL(/\/expense/);
  await expect(page.getByText("Expense Overview")).toBeVisible();
  await expect(page.getByText("Groceries")).toBeVisible();

  await page.getByRole("button", { name: "Add Expense" }).click();
  await page.getByLabel("Category").fill("Coffee");
  await page.getByLabel("Amount").fill("250");
  await page.getByLabel("Date").fill("2026-12-20");
  await page.getByRole("dialog").getByRole("button", { name: "Add Expense" }).click();

  await expect(page.getByText("Coffee")).toBeVisible();

  await page.getByRole("button", { name: "Talk with AI" }).click();
  await expect(page).toHaveURL(/\/ai-chat/);
  await page.getByPlaceholder("Ask me anything about your finances...").fill("Analyze spending");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Your top expense is")).toBeVisible();

  await page.getByRole("button", { name: "Expense" }).click();
  await expect(page).toHaveURL(/\/expense/);
  await expect(page.getByText("Expense Overview")).toBeVisible();
  await page.getByRole("button", { name: "Delete Coffee" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Coffee")).not.toBeVisible();
});
