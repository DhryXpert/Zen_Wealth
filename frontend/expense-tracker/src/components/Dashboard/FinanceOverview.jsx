import CustomPieChart from "../Charts/CustomPieChart";
import { formatCurrency } from "../../utils/helper";

const COLORS = ["#22C55E", "#FA2C37"];

const FinanceOverview = ({ totalBalance, totalIncome, totalExpense }) => {
  const balanceData = [
    { name: "Total Income", amount: totalIncome || 0 },
    { name: "Total Expenses", amount: totalExpense || 0 },
  ];

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <h5 className="text-lg font-medium">Financial Overview</h5>
      </div>

      <CustomPieChart
        data={balanceData}
        label="Total Balance"
        totalAmount={formatCurrency(totalBalance)}
        colors={COLORS}
        showTextAnchor
      />
    </div>
  );
};

export default FinanceOverview;
