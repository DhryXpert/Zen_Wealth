import { useMemo } from "react";
import CustomPieChart from "../Charts/CustomPieChart";
import { formatCurrency } from "../../utils/helper";

const COLORS = ["#875CF5", "#22C55E", "#FF6900", "#3B82F6", "#EC4899", "#64748B"];

const RecentIncomeWithChart = ({ data = [], totalIncome = 0 }) => {
  const chartData = useMemo(() => {
    const grouped = {};
    data?.forEach((item) => {
      const source = item?.source || "Other";
      grouped[source] = (grouped[source] || 0) + (Number(item?.amount) || 0);
    });

    const sorted = Object.entries(grouped)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount);

    if (sorted.length <= 5) {
      return sorted;
    }

    const topFive = sorted.slice(0, 5);
    const otherAmount = sorted
      .slice(5)
      .reduce((acc, item) => acc + item.amount, 0);

    return [...topFive, { name: "Other", amount: otherAmount }];
  }, [data]);

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <h5 className="text-lg font-medium">Last 60 Days Income</h5>
      </div>

      <CustomPieChart
        data={chartData}
        label="60-Day Income"
        totalAmount={formatCurrency(totalIncome)}
        showTextAnchor
        colors={COLORS}
      />
    </div>
  );
};

export default RecentIncomeWithChart;
