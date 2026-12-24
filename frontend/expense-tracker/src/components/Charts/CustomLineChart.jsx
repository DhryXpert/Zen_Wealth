import { useId } from "react";
import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";
import { LuTrendingUp } from "react-icons/lu";
import { formatCurrency } from "../../utils/helper";
import EmptyState from "../States/EmptyState";

const LineChartTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    return (
      <div className="bg-[var(--surface-card)] shadow-lg rounded-lg p-2.5 border border-[var(--border-default)]">
        <p className="text-xs font-semibold text-primary mb-1">
          {item.category || item.source || item.displayMonth || item.month}
        </p>
        <p className="text-sm text-[var(--text-muted)]">
          Amount:{" "}
          <span className="text-sm font-semibold text-[var(--text-main)]">
            {formatCurrency(item.amount)}
          </span>
        </p>
        {item.displayMonth && (
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {item.displayMonth}
          </p>
        )}
      </div>
    );
  }
  return null;
};

const CustomLineChart = ({ data = [] }) => {
  const gradientId = useId();

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={LuTrendingUp}
        title="No spending trend yet"
        description="Add expenses to see your spending curve over time."
      />
    );
  }

  return (
    <div className="bg-transparent">
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#875cf5" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#875cf5" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid stroke="none" />
          <XAxis
            dataKey="month"
            tickFormatter={(value) => String(value || "").split(" • ")[0]}
            tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
            stroke="none"
          />
          <YAxis
            tick={{ fontSize: 12, fill: "var(--chart-axis)" }}
            stroke="none"
          />
          <Tooltip content={<LineChartTooltip />} />

          <Area
            type="monotone"
            dataKey="amount"
            stroke="#875cf5"
            fill={`url(#${gradientId})`}
            strokeWidth={3}
            dot={{ r: 3, fill: "#ab8df8" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CustomLineChart;
