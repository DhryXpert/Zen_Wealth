const express = require("express");
const {
  addIncome,
  getAllIncome,
  updateIncome,
  deleteIncome,
  downloadIncomeExcel,
} = require("../controllers/incomeController");
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validateMiddleware");
const {
  objectIdParamSchema,
  incomeBodySchema,
  incomeUpdateBodySchema,
} = require("../validators/transactionValidator");

const router = express.Router();

router.post("/add", protect, validate({ body: incomeBodySchema }), addIncome);
router.get("/get", protect, getAllIncome);
router.get("/downloadexcel", protect, downloadIncomeExcel);
router.put(
  "/:id",
  protect,
  validate({ params: objectIdParamSchema, body: incomeUpdateBodySchema }),
  updateIncome,
);
router.patch(
  "/:id",
  protect,
  validate({ params: objectIdParamSchema, body: incomeUpdateBodySchema }),
  updateIncome,
);
router.delete(
  "/:id",
  protect,
  validate({ params: objectIdParamSchema }),
  deleteIncome,
);

module.exports = router;
