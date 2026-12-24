const mongoose = require("mongoose");
const ExcelJS = require("exceljs");
const Income = require("../models/Income");
const { addTransactionEmbedding } = require("../config/vectorStore");

function dispatchEmbeddingAsync(doc, type) {
  setImmediate(() => {
    void addTransactionEmbedding(doc, type);
  });
}

function sanitizeSpreadsheetCell(value) {
  if (typeof value !== "string") return value;
  return /^[=+\-@\t\r]/.test(value.trimStart()) ? `'${value}` : value;
}

// Add Income
exports.addIncome = async (req, res) => {
  const userId = req.user.id;

  try {
    const { icon, source, amount, date } = req.body;

    const newIncome = new Income({
      userId,
      icon,
      source,
      amount,
      date: new Date(date),
    });

    await newIncome.save();
    dispatchEmbeddingAsync(newIncome, "income");
    res.status(201).json(newIncome);
  } catch (error) {
    console.error("Add Income Error:", error.message);
    res.status(500).json({ message: "Server Error" });
  }
};

// Get All Income
exports.getAllIncome = async (req, res) => {
  const userId = req.user.id;

  try {
    const income = await Income.find({ userId }).sort({ date: -1 });
    res.json(income);
  } catch (error) {
    console.error("Get Income Error:", error.message);
    res.status(500).json({ message: "Server Error" });
  }
};

// Update Income (ownership verified)
exports.updateIncome = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid income ID" });
    }

    const updates = {};
    if (req.body.source !== undefined) updates.source = req.body.source;
    if (req.body.amount !== undefined) updates.amount = req.body.amount;
    if (req.body.date !== undefined) updates.date = new Date(req.body.date);
    if (req.body.icon !== undefined) updates.icon = req.body.icon;

    const updatedIncome = await Income.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!updatedIncome) {
      return res.status(404).json({ message: "Income not found" });
    }

    if (
      updates.source !== undefined ||
      updates.amount !== undefined ||
      updates.date !== undefined ||
      updates.icon !== undefined
    ) {
      dispatchEmbeddingAsync(updatedIncome, "income");
    }

    res.status(200).json(updatedIncome);
  } catch (error) {
    console.error("Update Income Error:", error.message);
    res.status(500).json({ message: "Server Error" });
  }
};

// Delete Income (ownership verified)
exports.deleteIncome = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid income ID" });
    }

    const deletedIncome = await Income.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deletedIncome) {
      return res.status(404).json({ message: "Income not found" });
    }

    res.json({ message: "Income deleted successfully" });
  } catch (error) {
    console.error("Delete Income Error:", error.message);
    res.status(500).json({ message: "Server Error" });
  }
};

// Download Excel (ExcelJS + Formula Injection Protection)
exports.downloadIncomeExcel = async (req, res) => {
  const userId = req.user.id;
  try {
    const income = await Income.find({ userId }).sort({ date: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Income");

    worksheet.columns = [
      { header: "Source", key: "source", width: 28 },
      { header: "Amount", key: "amount", width: 16 },
      { header: "Date", key: "date", width: 16 },
    ];

    income.forEach((item) => {
      worksheet.addRow({
        source: sanitizeSpreadsheetCell(item.source),
        amount: item.amount,
        date: new Date(item.date).toISOString().split("T")[0],
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();

    res.setHeader(
      "Content-Disposition",
      "attachment; filename=income_details.xlsx",
    );
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );

    res.send(Buffer.from(buffer));
  } catch (error) {
    console.error("Download Error:", error.message);
    res.status(500).json({ message: "Server Error" });
  }
};
