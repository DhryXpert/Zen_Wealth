import { useState } from "react";
import Input from "../Inputs/Input";
import EmojiPickerPopup from "../EmojiPickerPopup";
import { formatInputDate } from "../../utils/helper";

const AddIncomeForm = ({ onSubmit, initialData = null }) => {
  const [income, setIncome] = useState({
    source: initialData?.source || "",
    amount: initialData?.amount != null ? String(initialData.amount) : "",
    date: formatInputDate(initialData?.date) || "",
    icon: initialData?.icon || "",
  });
  const [loading, setLoading] = useState(false);

  const isEditMode = Boolean(initialData?._id);

  const handleChange = (key, value) =>
    setIncome((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await onSubmit(income);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <EmojiPickerPopup
        icon={income.icon}
        onSelect={(selectedIcon) => handleChange("icon", selectedIcon)}
      />

      <Input
        value={income.source}
        onChange={({ target }) => handleChange("source", target.value)}
        label="Income Source"
        placeholder="Freelancing, Salary, etc."
        type="text"
      />

      <Input
        value={income.amount}
        onChange={({ target }) => handleChange("amount", target.value)}
        label="Income Amount"
        placeholder="Enter your income amount"
        type="number"
        step="any"
        min="0.01"
      />

      <Input
        value={income.date}
        onChange={({ target }) => handleChange("date", target.value)}
        label="Income Date"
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
              ? "Update Income"
              : "Add Income"}
        </button>
      </div>
    </form>
  );
};

export default AddIncomeForm;
