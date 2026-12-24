import { createElement } from "react";
import { LuInbox } from "react-icons/lu";

const EmptyState = ({
  icon = LuInbox,
  title = "No records found",
  description = "Add your first entry to see insights here.",
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)]/60">
      <div className="w-12 h-12 rounded-full bg-violet-100 dark:bg-violet-500/15 text-primary flex items-center justify-center mb-3">
        {createElement(icon, { size: 22 })}
      </div>
      <h6 className="text-sm font-semibold text-[var(--text-main)]">{title}</h6>
      <p className="text-xs text-[var(--text-muted)] max-w-xs mt-1 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 px-4 py-2 text-xs font-medium rounded-lg bg-primary text-white hover:bg-violet-600 transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
