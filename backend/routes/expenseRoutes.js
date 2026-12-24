const express = require("express");
const {
  addExpense,
  getAllExpense,
  updateExpense,
  deleteExpense,
  downloadExpenseExcel,
} = require("../controllers/expenseController");
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const {
  objectIdParamSchema,
  expenseBodySchema,
  expenseUpdateBodySchema,
} = require("../validators/transactionValidator");

const router = express.Router();

router.post("/add", protect, validate({ body: expenseBodySchema }), addExpense);
router.get("/get", protect, getAllExpense);
router.get("/downloadexcel", protect, downloadExpenseExcel);
router.put(
  "/:id",
  protect,
  validate({ params: objectIdParamSchema, body: expenseUpdateBodySchema }),
  updateExpense,
);
router.patch(
  "/:id",
  protect,
  validate({ params: objectIdParamSchema, body: expenseUpdateBodySchema }),
  updateExpense,
);
router.delete(
  "/:id",
  protect,
  validate({ params: objectIdParamSchema }),
  deleteExpense,
);

module.exports = router;
