import { useState, useEffect, useCallback } from "react";
import { toast } from "react-hot-toast";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import IncomeOverview from "../../components/Income/IncomeOverview";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import Modal from "../../components/Modal";
import AddIncomeForm from "../../components/Income/AddIncomeForm";
import IncomeList from "../../components/Income/IncomeList";
import DeleteAlert from "../../components/DeleteAlert";
import { TransactionPageSkeleton } from "../../components/States/Skeletons";
import ErrorState from "../../components/States/ErrorState";

const Income = () => {
  const [incomeData, setIncomeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [openDeleteAlert, setOpenDeleteAlert] = useState({
    show: false,
    data: null,
  });
  const [openAddIncomeModal, setOpenAddIncomeModal] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);

  const fetchIncomeDetails = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await axiosInstance.get(API_PATHS.INCOME.GET_ALL_INCOME);
      if (response.data) {
        setIncomeData(response.data);
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load income records. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const validateIncomePayload = (income) => {
    const { source, amount, date } = income;
    if (!source?.trim()) {
      toast.error("Source is required");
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

  const handleAddIncome = async (income) => {
    if (!validateIncomePayload(income)) return;

    try {
      await axiosInstance.post(API_PATHS.INCOME.ADD_INCOME, {
        source: income.source.trim(),
        amount: Number(income.amount),
        date: income.date,
        icon: income.icon,
      });

      setOpenAddIncomeModal(false);
      toast.success("Income added successfully");
      fetchIncomeDetails();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to add income. Please try again.",
      );
    }
  };

  const handleUpdateIncome = async (income) => {
    if (!editingIncome?._id || !validateIncomePayload(income)) return;

    try {
      await axiosInstance.put(API_PATHS.INCOME.UPDATE_INCOME(editingIncome._id), {
        source: income.source.trim(),
        amount: Number(income.amount),
        date: income.date,
        icon: income.icon,
      });

      setEditingIncome(null);
      toast.success("Income updated successfully");
      fetchIncomeDetails();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to update income. Please try again.",
      );
    }
  };

  const deleteIncome = async (id) => {
    if (!id || isDeleting) return;
    setIsDeleting(true);

    try {
      await axiosInstance.delete(API_PATHS.INCOME.DELETE_INCOME(id));
      setOpenDeleteAlert({ show: false, data: null });
      toast.success("Income deleted successfully");
      fetchIncomeDetails();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to delete income. Please try again.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownloadIncomeDetails = async () => {
    try {
      const response = await axiosInstance.get(
        API_PATHS.INCOME.DOWNLOAD_INCOME,
        { responseType: "blob" },
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "income_details.xlsx");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to download income details. Please try again.");
    }
  };

  useEffect(() => {
    fetchIncomeDetails();
  }, [fetchIncomeDetails]);

  return (
    <DashboardLayout activeMenu="Income">
      {loading ? (
        <TransactionPageSkeleton />
      ) : error ? (
        <div className="my-5">
          <ErrorState
            title="Could not load income records"
            message={error}
            onRetry={fetchIncomeDetails}
          />
        </div>
      ) : (
        <div className="my-5 mx-auto">
          <div className="grid grid-cols-1 gap-6">
            <IncomeOverview
              transactions={incomeData}
              onAddIncome={() => setOpenAddIncomeModal(true)}
            />

            <IncomeList
              transactions={incomeData}
              onEdit={(income) => setEditingIncome(income)}
              onDelete={(id) => {
                setOpenDeleteAlert({ show: true, data: id });
              }}
              onDownload={handleDownloadIncomeDetails}
              onAddNew={() => setOpenAddIncomeModal(true)}
            />
          </div>

          <Modal
            isOpen={openAddIncomeModal}
            onClose={() => setOpenAddIncomeModal(false)}
            title="Add Income"
          >
            <AddIncomeForm onSubmit={handleAddIncome} />
          </Modal>

          <Modal
            isOpen={Boolean(editingIncome)}
            onClose={() => setEditingIncome(null)}
            title="Edit Income"
          >
            {editingIncome && (
              <AddIncomeForm
                key={editingIncome._id}
                initialData={editingIncome}
                onSubmit={handleUpdateIncome}
              />
            )}
          </Modal>

          <Modal
            isOpen={openDeleteAlert.show}
            onClose={() => setOpenDeleteAlert({ show: false, data: null })}
            title="Delete Income"
          >
            <DeleteAlert
              content="Are you sure you want to delete this income record?"
              isDeleting={isDeleting}
              onCancel={() => setOpenDeleteAlert({ show: false, data: null })}
              onDelete={() => deleteIncome(openDeleteAlert.data)}
            />
          </Modal>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Income;
