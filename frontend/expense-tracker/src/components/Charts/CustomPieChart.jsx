import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { LuChartPie } from "react-icons/lu";
import CustomTooltip from "./CustomTooltip";
import CustomLegend from "./CustomLegend";
import EmptyState from "../States/EmptyState";

const CustomPieChart = ({
  data = [],
  label,
  totalAmount,
  colors = ["#875CF5", "#22C55E", "#FA2C37", "#FF6900"],
  showTextAnchor,
}) => {
  const hasPositiveSlice = data.some((item) => Number(item?.amount) > 0);

  if (!data || data.length === 0 || !hasPositiveSlice) {
    return (
      <div className="mt-6">
        <EmptyState
          icon={LuChartPie}
          title="No breakdown available"
          description="Record income or expenses to populate this overview chart."
        />
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={380}>
      <PieChart margin={{ top: 20, bottom: 20 }}>
        <Pie
          data={data}
          dataKey="amount"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={110}
          innerRadius={80}
          labelLine={false}
          paddingAngle={5}
          cornerRadius={10}
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${entry.name || index}`}
              fill={colors[index % colors.length]}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend content={<CustomLegend />} verticalAlign="bottom" align="center" />

        {showTextAnchor && (
          <>
            <text
              x="50%"
              y="47%"
              dy={-10}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="var(--text-muted)"
              fontSize="13px"
            >
              {label}
            </text>
            <text
              x="50%"
              y="47%"
              dy={16}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="var(--text-main)"
              fontSize="21px"
              fontWeight="700"
            >
              {totalAmount}
            </text>
          </>
        )}
      </PieChart>
    </ResponsiveContainer>
  );
};

export default CustomPieChart;
