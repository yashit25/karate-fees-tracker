const express = require("express");
const router = express.Router();

const {
  addMonthlyFee,
  getFeesByStudent,
  addPayment,
  getAllFees
} = require("../controllers/feeController");

router.post("/add", addMonthlyFee);
router.get("/", getAllFees);
router.get("/student/:studentId", getFeesByStudent);
router.post("/pay", addPayment);

module.exports = router;
