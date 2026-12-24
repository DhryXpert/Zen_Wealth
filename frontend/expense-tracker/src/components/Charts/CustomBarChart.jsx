import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { LuChartBar } from "react-icons/lu";
import { formatCurrency } from "../../utils/helper";
import EmptyState from "../States/EmptyState";

const BarChartTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    return (
      <div className="bg-[var(--surface-card)] shadow-lg rounded-lg p-2.5 border border-[var(--border-default)]">
        <p className="text-xs font-semibold text-primary mb-1">
          {item.displayMonth || item.month || item.category}
        </p>
        <p className="text-sm text-[var(--text-muted)]">
          Amount:{" "}
          <span className="text-sm font-semibold text-[var(--text-main)]">
            {formatCurrency(item.amount)}
          </span>
        </p>
        {(item.source || item.category) && (
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {item.source ? `Source: ${item.source}` : `Category: ${item.category}`}
          </p>
        )}
      </div>
    );
  }
  return null;
};

const CustomBarChart = ({ data = [] }) => {
  const getBarColor = (index) => (index % 2 === 0 ? "#875cf5" : "#cfbefb");

  if (!data || data.length === 0) {
    return (
      <div className="mt-6">
        <EmptyState
          icon={LuChartBar}
          title="No chart data yet"
          description="Add transactions to visualize trends over time."
        />
      </div>
    );
  }

  return (
    <div className="bg-transparent mt-6">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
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

          <Tooltip content={<BarChartTooltip />} cursor={{ fill: "rgba(135, 92, 245, 0.08)" }} />

          <Bar dataKey="amount" radius={[10, 10, 0, 0]}>
            {data.map((_, index) => (
              <Cell key={`bar-${index}`} fill={getBarColor(index)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CustomBarChart;
