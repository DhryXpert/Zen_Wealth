const mongoose = require("mongoose");
const ExcelJS = require("exceljs");
const Expense = require("../models/Expense");
const { addTransactionEmbedding } = require("../config/vectorStore");
const { logger } = require("../config/logger");

function dispatchEmbeddingAsync(doc, type) {
  setImmediate(() => {
    void addTransactionEmbedding(doc, type);
  });
}

function sanitizeSpreadsheetCell(value) {
  if (typeof value !== "string") return value;
  return /^[=+\-@\t\r]/.test(value.trimStart()) ? `'${value}` : value;
}

// Add Expense
exports.addExpense = async (req, res) => {
  const userId = req.user.id;

  try {
    const { icon, category, amount, date } = req.body;

    const newExpense = new Expense({
      userId,
      icon,
      category,
      amount,
      date: new Date(date),
    });

    await newExpense.save();
    dispatchEmbeddingAsync(newExpense, "expense");
    res.status(201).json(newExpense);
  } catch (error) {
    logger.error({ err: error }, "Add Expense Error");
    res.status(500).json({ message: "Server Error" });
  }
};

// Get All Expenses
exports.getAllExpense = async (req, res) => {
  const userId = req.user.id;

  try {
    const expenses = await Expense.find({ userId }).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    logger.error({ err: error }, "Get Expenses Error");
    res.status(500).json({ message: "Server Error" });
  }
};

// Update Expense (ownership verified)
exports.updateExpense = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid expense ID" });
    }

    const updates = {};
    if (req.body.category !== undefined) updates.category = req.body.category;
    if (req.body.amount !== undefined) updates.amount = req.body.amount;
    if (req.body.date !== undefined) updates.date = new Date(req.body.date);
    if (req.body.icon !== undefined) updates.icon = req.body.icon;

    const updatedExpense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: updates },
      { returnDocument: "after", runValidators: true },
    );

    if (!updatedExpense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    if (
      updates.category !== undefined ||
      updates.amount !== undefined ||
      updates.date !== undefined ||
      updates.icon !== undefined
    ) {
      dispatchEmbeddingAsync(updatedExpense, "expense");
    }

    res.status(200).json(updatedExpense);
  } catch (error) {
    logger.error({ err: error }, "Update Expense Error");
    res.status(500).json({ message: "Server Error" });
  }
};

// Delete Expense (ownership verified)
exports.deleteExpense = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid expense ID" });
    }

    const deletedExpense = await Expense.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deletedExpense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    logger.error({ err: error }, "Delete Expense Error");
    res.status(500).json({ message: "Server Error" });
  }
};

// Download Excel (ExcelJS + Formula Injection Protection)
exports.downloadExpenseExcel = async (req, res) => {
  const userId = req.user.id;
  try {
    const expenses = await Expense.find({ userId }).sort({ date: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Expenses");

    worksheet.columns = [
      { header: "Category", key: "category", width: 28 },
      { header: "Amount", key: "amount", width: 16 },
      { header: "Date", key: "date", width: 16 },
    ];

    expenses.forEach((item) => {
      worksheet.addRow({
        category: sanitizeSpreadsheetCell(item.category),
        amount: item.amount,
        date: new Date(item.date).toISOString().split("T")[0],
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader(
      "Content-Disposition",
      "attachment; filename=expense_details.xlsx",
    );
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );

    res.send(Buffer.from(buffer));
  } catch (error) {
    logger.error({ err: error }, "Download Expense Excel Error");
    res.status(500).json({ message: "Server Error" });
  }
};
