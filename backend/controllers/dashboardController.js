const Income = require("../models/Income");
const Expense = require("../models/Expense");
const { Types } = require("mongoose");
const { logger } = require("../config/logger");

// Dashboard Data
exports.getDashboardData = async (req, res) => {
  try {
    const userId = req.user.id;
    const userObjectId = new Types.ObjectId(String(userId));

    const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [[incomeFacet], [expenseFacet]] = await Promise.all([
      Income.aggregate([
        { $match: { userId: userObjectId } },
        {
          $facet: {
            totals: [{ $group: { _id: null, total: { $sum: "$amount" } } }],
            windowTransactions: [
              { $match: { date: { $gte: sixtyDaysAgo } } },
              { $sort: { date: -1 } },
              { $project: { embedding: 0 } },
            ],
            latest5: [
              { $sort: { date: -1 } },
              { $limit: 5 },
              { $project: { embedding: 0 } },
            ],
          },
        },
      ]),
      Expense.aggregate([
        { $match: { userId: userObjectId } },
        {
          $facet: {
            totals: [{ $group: { _id: null, total: { $sum: "$amount" } } }],
            windowTransactions: [
              { $match: { date: { $gte: thirtyDaysAgo } } },
              { $sort: { date: -1 } },
              { $project: { embedding: 0 } },
            ],
            latest5: [
              { $sort: { date: -1 } },
              { $limit: 5 },
              { $project: { embedding: 0 } },
            ],
          },
        },
      ]),
    ]);

    const totalIncome = incomeFacet?.totals?.[0]?.total || 0;
    const totalExpenses = expenseFacet?.totals?.[0]?.total || 0;

    const last60DaysIncomeTransactions = incomeFacet?.windowTransactions || [];
    const incomeLast60Days = last60DaysIncomeTransactions.reduce(
      (sum, txn) => sum + (txn.amount || 0),
      0,
    );

    const last30DaysExpenseTransactions = expenseFacet?.windowTransactions || [];
    const expensesLast30Days = last30DaysExpenseTransactions.reduce(
      (sum, txn) => sum + (txn.amount || 0),
      0,
    );

    const recentTransactions = [
      ...(incomeFacet?.latest5 || []).map((txn) => ({
        ...txn,
        type: "income",
      })),
      ...(expenseFacet?.latest5 || []).map((txn) => ({
        ...txn,
        type: "expense",
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    res.json({
      totalBalance: totalIncome - totalExpenses,
      totalIncome,
      totalExpenses,
      last30DaysExpenses: {
        total: expensesLast30Days,
        transactions: last30DaysExpenseTransactions,
      },
      last60DaysIncome: {
        total: incomeLast60Days,
        transactions: last60DaysIncomeTransactions,
      },
      recentTransactions,
    });
  } catch (error) {
    logger.error({ err: error }, "Dashboard Error");
    res.status(500).json({ message: "Server Error" });
  }
};
