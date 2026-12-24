import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "../../context/ThemeContext";
import AddExpenseForm from "../Expense/AddExpenseForm";

describe("AddExpenseForm component", () => {
  it("prevents duplicate submissions while async submit is in flight", async () => {
    const user = userEvent.setup();
    let resolveSubmit;
    const onSubmit = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveSubmit = resolve;
        }),
    );

    render(
      <ThemeProvider>
        <AddExpenseForm onSubmit={onSubmit} />
      </ThemeProvider>,
    );

    await user.type(screen.getByLabelText("Category"), "Groceries");
    await user.type(screen.getByLabelText("Amount"), "450");
    await user.type(screen.getByLabelText("Date"), "2026-12-15");

    const submitBtn = screen.getByRole("button", { name: "Add Expense" });
    await user.click(submitBtn);
    await user.click(submitBtn);

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Adding..." })).toBeDisabled();

    resolveSubmit();
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Add Expense" })).toBeEnabled();
    });
  });

  it("prefills fields in Edit mode", () => {
    render(
      <ThemeProvider>
        <AddExpenseForm
          onSubmit={vi.fn()}
          initialData={{
            _id: "exp1",
            category: "Transport",
            amount: 320,
            date: "2026-12-10T00:00:00.000Z",
            icon: "🚕",
          }}
        />
      </ThemeProvider>,
    );

    expect(screen.getByLabelText("Category")).toHaveValue("Transport");
    expect(screen.getByLabelText("Amount")).toHaveValue(320);
    expect(screen.getByLabelText("Date")).toHaveValue("2026-12-10");
    expect(
      screen.getByRole("button", { name: "Update Expense" }),
    ).toBeInTheDocument();
  });
});
