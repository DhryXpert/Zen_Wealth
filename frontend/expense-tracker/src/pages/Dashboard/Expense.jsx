import { useEffect, useState, useCallback } from "react";
import { toast } from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import ExpenseOverview from "../../components/Expense/ExpenseOverview";
import ExpenseList from "../../components/Expense/ExpenseList";
import Modal from "../../components/Modal";
import AddExpenseForm from "../../components/Expense/AddExpenseForm";
import DeleteAlert from "../../components/DeleteAlert";
import { TransactionPageSkeleton } from "../../components/States/Skeletons";
import ErrorState from "../../components/States/ErrorState";

const Expense = () => {
  const [expenseData, setExpenseData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    show: false,
    data: null,
  });
  const [openAddExpenseModal, setOpenAddExpenseModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const fetchExpenseDetails = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await axiosInstance.get(
        API_PATHS.EXPENSE.GET_ALL_EXPENSE,
      );
      if (response.data) {
        setExpenseData(response.data);
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load expense records. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const validateExpensePayload = (expense) => {
    const { category, amount, date } = expense;
    if (!category?.trim()) {
      toast.error("Category is required");
      return false;
    }
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      toast.error("Amount should be a valid number greater than 0");
      return false;
    }
    if (!date) {
      toast.error("Date is required");
      return false;
    }
    return true;
  };

  const handleAddExpense = async (expense) => {
    if (!validateExpensePayload(expense)) return;

    try {
      await axiosInstance.post(API_PATHS.EXPENSE.ADD_EXPENSE, {
        category: expense.category.trim(),
        amount: Number(expense.amount),
        date: expense.date,
        icon: expense.icon,
      });

      setOpenAddExpenseModal(false);
      toast.success("Expense added successfully");
      fetchExpenseDetails();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to add expense. Please try again.",
      );
    }
  };

  const handleUpdateExpense = async (expense) => {
    if (!editingExpense?._id || !validateExpensePayload(expense)) return;

    try {
      await axiosInstance.put(
        API_PATHS.EXPENSE.UPDATE_EXPENSE(editingExpense._id),
        {
          category: expense.category.trim(),
          amount: Number(expense.amount),
          date: expense.date,
          icon: expense.icon,
        },
      );

      setEditingExpense(null);
      toast.success("Expense updated successfully");
      fetchExpenseDetails();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to update expense. Please try again.",
      );
    }
  };

  const deleteExpense = async (id) => {
    if (!id || isDeleting) return;
    setIsDeleting(true);

    try {
      await axiosInstance.delete(API_PATHS.EXPENSE.DELETE_EXPENSE(id));
      setOpenDeleteAlert({ show: false, data: null });
      toast.success("Expense deleted successfully");
      fetchExpenseDetails();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to delete expense. Please try again.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownloadExpenseDetails = async () => {
    try {
      const response = await axiosInstance.get(
        API_PATHS.EXPENSE.DOWNLOAD_EXPENSE,
        { responseType: "blob" },
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "expense_details.xlsx");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to download expense details. Please try again.");
    }
  };

  useEffect(() => {
    fetchExpenseDetails();
  }, [fetchExpenseDetails]);

  return (
    <DashboardLayout activeMenu="Expense">
      {loading ? (
        <TransactionPageSkeleton />
      ) : error ? (
        <div className="my-5">
          <ErrorState
            title="Could not load expense records"
            message={error}
            onRetry={fetchExpenseDetails}
          />
        </div>
      ) : (
        <div className="my-5 mx-auto">
          <div className="grid grid-cols-1 gap-6">
            <ExpenseOverview
              transactions={expenseData}
              onAddExpense={() => setOpenAddExpenseModal(true)}
            />

            <ExpenseList
              transactions={expenseData}
              onEdit={(expense) => setEditingExpense(expense)}
              onDelete={(id) => {
                setOpenDeleteAlert({ show: true, data: id });
              }}
              onDownload={handleDownloadExpenseDetails}
              onAddNew={() => setOpenAddExpenseModal(true)}
            />
          </div>

          <Modal
            isOpen={openAddExpenseModal}
            onClose={() => setOpenAddExpenseModal(false)}
            title="Add Expense"
          >
            <AddExpenseForm onSubmit={handleAddExpense} />
          </Modal>

          <Modal
            isOpen={Boolean(editingExpense)}
            onClose={() => setEditingExpense(null)}
            title="Edit Expense"
          >
            {editingExpense && (
              <AddExpenseForm
                key={editingExpense._id}
                initialData={editingExpense}
                onSubmit={handleUpdateExpense}
              />
            )}
          </Modal>

          <Modal
            isOpen={openDeleteAlert.show}
            onClose={() => setOpenDeleteAlert({ show: false, data: null })}
            title="Delete Expense"
          >
            <DeleteAlert
              content="Are you sure you want to delete this expense record?"
              isDeleting={isDeleting}
              onCancel={() => setOpenDeleteAlert({ show: false, data: null })}
              onDelete={() => deleteExpense(openDeleteAlert.data)}
            />
          </Modal>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Expense;
