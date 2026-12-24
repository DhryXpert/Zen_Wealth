import { describe, it, expect } from "vitest";
import {
  getInitials,
  validateEmail,
  addThousandSeparator,
  formatCurrency,
  prepareExpenseBarChartData,
  prepareIncomeBarChartData,
} from "../helper";

describe("helper utilities", () => {
  it("computes initials safely even with extra whitespace", () => {
    expect(getInitials("John Doe")).toBe("JD");
    expect(getInitials("  Alice   Marie  Smith  ")).toBe("AM");
    expect(getInitials("Dhairya")).toBe("D");
    expect(getInitials("")).toBe("");
    expect(getInitials(null)).toBe("");
  });

  it("validates email formats", () => {
    expect(validateEmail("user@example.com")).toBe(true);
    expect(validateEmail("  user.name+tag@sub.domain.co ")).toBe(true);
    expect(validateEmail("invalid-email")).toBe(false);
    expect(validateEmail("user@")).toBe(false);
  });

  it("formats numbers with thousand separators and INR currency", () => {
    expect(addThousandSeparator(12500)).toBe("12,500");
    expect(addThousandSeparator(null)).toBe("0");
    expect(formatCurrency(125000)).toBe("₹1,25,000");
    expect(formatCurrency(0)).toBe("₹0");
  });

  it("prepares sorted bar chart data with disambiguated same-day labels", () => {
    const expenses = [
      { category: "Dinner", amount: 500, date: "2026-12-10" },
      { category: "Coffee", amount: 150, date: "2026-12-10" },
      { category: "Rent", amount: 10000, date: "2026-12-01" },
    ];
    const result = prepareExpenseBarChartData(expenses);
    expect(result).toHaveLength(3);
    expect(result[0].category).toBe("Rent");
    expect(result[1].month).toContain("• 2");
    expect(result[2].month).toContain("• 3");

    const incomes = [
      { source: "Salary", amount: 50000, date: "2026-12-05" },
      { source: "Bonus", amount: 5000, date: "2026-12-05" },
    ];
    const incomeChart = prepareIncomeBarChartData(incomes);
    expect(incomeChart[0].month).not.toBe(incomeChart[1].month);
  });
});
