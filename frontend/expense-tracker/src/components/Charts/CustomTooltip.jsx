import { formatCurrency } from "../../utils/helper";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[var(--surface-card)] shadow-lg rounded-lg p-2.5 border border-[var(--border-default)]">
        <p className="text-xs font-semibold text-primary mb-1">
          {payload[0].name}
        </p>
        <p className="text-sm text-[var(--text-muted)]">
          Amount:{" "}
          <span className="text-sm font-semibold text-[var(--text-main)]">
            {formatCurrency(payload[0].value)}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

export default CustomTooltip;
