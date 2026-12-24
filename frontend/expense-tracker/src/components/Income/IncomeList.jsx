import { LuDownload, LuWalletMinimal } from "react-icons/lu";
import TransactionInfoCard from "../Cards/TransactionInfoCard";
import { formatDate } from "../../utils/helper";
import EmptyState from "../States/EmptyState";

const IncomeList = ({
  transactions = [],
  onDelete,
  onEdit,
  onDownload,
  onAddNew,
}) => {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h5 className="text-lg font-medium">Income Sources</h5>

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
          icon={LuWalletMinimal}
          title="No income records yet"
          description="Add your salary, freelance earnings, or investments to track inflows."
          actionLabel="Add Income"
          onAction={onAddNew}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          {transactions.map((income) => (
            <TransactionInfoCard
              key={income._id}
              title={income.source}
              icon={income.icon}
              date={formatDate(income.date)}
              amount={income.amount}
              type="income"
              onEdit={() => onEdit?.(income)}
              onDelete={() => onDelete(income._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default IncomeList;
