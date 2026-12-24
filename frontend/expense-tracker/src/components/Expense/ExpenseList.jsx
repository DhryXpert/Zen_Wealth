import { LuDownload, LuReceipt } from "react-icons/lu";
import TransactionInfoCard from "../Cards/TransactionInfoCard";
import { formatDate } from "../../utils/helper";
import EmptyState from "../States/EmptyState";

const ExpenseList = ({
  transactions = [],
  onDelete,
  onEdit,
  onDownload,
  onAddNew,
}) => {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h5 className="text-lg font-medium">Expense Transactions</h5>

        <button
          type="button"
          className="card-btn disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={onDownload}
          disabled={transactions.length === 0}
        >
          <LuDownload className="text-base" /> Download
        </button>
      </div>

      {transactions.length === 0 ? (
        <EmptyState
          icon={LuReceipt}
          title="No expenses recorded yet"
          description="Start logging your daily expenses to analyze spending habits."
          actionLabel="Add Expense"
          onAction={onAddNew}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          {transactions.map((expense) => (
            <TransactionInfoCard
              key={expense._id}
              title={expense.category}
              icon={expense.icon}
              date={formatDate(expense.date)}
              amount={expense.amount}
              type="expense"
              onEdit={() => onEdit?.(expense)}
              onDelete={() => onDelete(expense._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ExpenseList;
