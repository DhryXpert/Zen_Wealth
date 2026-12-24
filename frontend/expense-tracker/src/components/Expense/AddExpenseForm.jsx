import { useState } from "react";
import Input from "../Inputs/Input";
import EmojiPickerPopup from "../EmojiPickerPopup";
import { formatInputDate } from "../../utils/helper";

const AddExpenseForm = ({ onSubmit, initialData = null }) => {
  const [expense, setExpense] = useState({
    category: initialData?.category || "",
    amount: initialData?.amount != null ? String(initialData.amount) : "",
    date: formatInputDate(initialData?.date) || "",
    icon: initialData?.icon || "",
  });
  const [loading, setLoading] = useState(false);

  const isEditMode = Boolean(initialData?._id);

  const handleChange = (key, value) =>
    setExpense((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await onSubmit(expense);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <EmojiPickerPopup
        icon={expense.icon}
        onSelect={(selectedIcon) => handleChange("icon", selectedIcon)}
      />

      <Input
        value={expense.category}
        onChange={({ target }) => handleChange("category", target.value)}
        label="Category"
        placeholder="Rent, Groceries, etc."
        type="text"
      />

      <Input
        value={expense.amount}
        onChange={({ target }) => handleChange("amount", target.value)}
        label="Amount"
        placeholder="Enter your expense amount"
        type="number"
        step="any"
        min="0.01"
      />

      <Input
        value={expense.date}
        onChange={({ target }) => handleChange("date", target.value)}
        label="Date"
        type="date"
      />

      <div className="flex justify-end mt-6">
        <button
          type="submit"
          className="add-btn add-btn-fill disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={loading}
        >
          {loading
            ? isEditMode
              ? "Updating..."
              : "Adding..."
            : isEditMode
              ? "Update Expense"
              : "Add Expense"}
        </button>
      </div>
    </form>
  );
};

export default AddExpenseForm;
