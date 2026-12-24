import {
  LuUtensils,
  LuTrendingUp,
  LuTrendingDown,
  LuTrash2,
  LuPencil,
} from "react-icons/lu";
import { formatCurrency } from "../../utils/helper";

const TransactionInfoCard = ({
  title,
  icon,
  date,
  amount,
  type,
  hideDeleteBtn,
  onDelete,
  onEdit,
}) => {
  const isIncome = type === "income";
  const amountBadgeStyle = isIncome
    ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
    : "bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400";

  const isImageUrl = typeof icon === "string" && icon.startsWith("http");

  return (
    <div className="group relative flex items-center gap-4 mt-2 p-3 rounded-xl hover:bg-[var(--surface-subtle)] transition-colors">
      <div className="w-12 h-12 shrink-0 flex items-center justify-center text-2xl text-[var(--text-main)] bg-[var(--surface-subtle)] rounded-full border border-[var(--border-default)]">
        {icon ? (
          isImageUrl ? (
            <img src={icon} alt={title} className="w-6 h-6 object-contain" />
          ) : (
            <span role="img" aria-label={title}>
              {icon}
            </span>
          )
        ) : (
          <LuUtensils className="text-lg text-[var(--text-muted)]" />
        )}
      </div>

      <div className="flex-1 min-w-0 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-[var(--text-main)] font-medium truncate">
            {title}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">{date}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!hideDeleteBtn && onEdit && (
            <button
              type="button"
              aria-label={`Edit ${title}`}
              title="Edit"
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-primary hover:bg-violet-500/10 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity cursor-pointer"
              onClick={onEdit}
            >
              <LuPencil size={16} />
            </button>
          )}

          {!hideDeleteBtn && onDelete && (
            <button
              type="button"
              aria-label={`Delete ${title}`}
              title="Delete"
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity cursor-pointer"
              onClick={onDelete}
            >
              <LuTrash2 size={16} />
            </button>
          )}

          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${amountBadgeStyle}`}
          >
            <h6 className="text-xs font-semibold whitespace-nowrap">
              {isIncome ? "+" : "-"} {formatCurrency(amount)}
            </h6>
            {isIncome ? <LuTrendingUp size={14} /> : <LuTrendingDown size={14} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionInfoCard;
