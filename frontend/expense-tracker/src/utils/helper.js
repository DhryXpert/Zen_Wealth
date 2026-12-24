import { format, isValid } from "date-fns";

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(String(email || "").trim());
};

export const getInitials = (name) => {
  const words = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "";

  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
};

export const formatDate = (dateValue, pattern = "do MMM yyyy") => {
  if (!dateValue) return "";
  const parsed = new Date(dateValue);
  return isValid(parsed) ? format(parsed, pattern) : "";
};

export const formatInputDate = (dateValue) => {
  if (!dateValue) return "";
  const parsed = new Date(dateValue);
  return isValid(parsed) ? format(parsed, "yyyy-MM-dd") : "";
};

export const addThousandSeparator = (num) => {
  if (num == null || isNaN(Number(num))) return "0";

  const [integerPart, fractionPart] = Number(num).toString().split(".");
  const formattedIntegerPart = integerPart.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ",",
  );

  return fractionPart
    ? `${formattedIntegerPart}.${fractionPart}`
    : formattedIntegerPart;
};

export const formatCurrency = (amount, currency = "INR") => {
  const numericAmount = Number(amount);
  const safeAmount = Number.isFinite(numericAmount) ? numericAmount : 0;

  try {
    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: Number.isInteger(safeAmount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `₹${addThousandSeparator(safeAmount)}`;
  }
};

export const prepareExpenseBarChartData = (data = []) => {
  const sortedData = [...data].sort(
    (a, b) => new Date(a.date) - new Date(b.date),
  );

  return sortedData.map((item, index) => {
    const displayMonth = formatDate(item?.date, "do MMM");
    return {
      month: `${displayMonth} • ${index + 1}`,
      displayMonth,
      category: item?.category,
      amount: item?.amount || 0,
    };
  });
};

export const prepareIncomeBarChartData = (data = []) => {
  const sortedData = [...data].sort(
    (a, b) => new Date(a.date) - new Date(b.date),
  );

  return sortedData.map((item, index) => {
    const displayMonth = formatDate(item?.date, "do MMM");
    return {
      month: `${displayMonth} • ${index + 1}`,
      displayMonth,
      amount: item?.amount || 0,
      source: item?.source,
    };
  });
};

export const prepareExpenseLineChartData = (data = []) => {
  const sortedData = [...data].sort(
    (a, b) => new Date(a.date) - new Date(b.date),
  );

  return sortedData.map((item, index) => {
    const displayMonth = formatDate(item?.date, "do MMM");
    return {
      month: `${displayMonth} • ${index + 1}`,
      displayMonth,
      amount: item?.amount || 0,
      category: item?.category,
    };
  });
};
