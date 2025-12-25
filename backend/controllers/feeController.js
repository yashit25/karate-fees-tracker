const Fee = require("../models/Fee");

// Add monthly fee for a student
const addMonthlyFee = async (req, res) => {
  try {
    const { studentId, month, monthIndex, year, totalFee } = req.body;

    let fee = await Fee.findOne({ studentId, monthIndex, year });

    if (fee) {
      return res.status(200).json(fee); // 👈 return existing
    }

    fee = new Fee({
      studentId,
      month,
      monthIndex,
      year,
      totalFee,
      paidAmount: 0,
      remainingAmount: totalFee,
      paymentHistory: []
    });

    await fee.save();
    res.status(201).json(fee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Get all fees for a student
const getFeesByStudent = async (req, res) => {
  try {
    const fees = await Fee.find({ studentId: req.params.studentId }).sort({
      createdAt: -1
    });
    res.status(200).json(fees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add payment to a fee record
const addPayment = async (req, res) => {
  try {
    const { feeId, amount } = req.body;

    const fee = await Fee.findById(feeId);
    if (!fee) {
      return res.status(404).json({ message: "Fee record not found" });
    }

    if (amount <= 0) {
      return res.status(400).json({ message: "Invalid payment amount" });
    }

    if (amount > fee.remainingAmount) {
      return res.status(400).json({ message: "Payment exceeds remaining fee" });
    }

    fee.paidAmount += amount;
    fee.remainingAmount -= amount;
    fee.paymentHistory.push({ amount });

    await fee.save();
    res.status(200).json(fee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all fee records
const getAllFees = async (req, res) => {
  try {
    const fees = await Fee.find();
    res.status(200).json(fees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  addMonthlyFee,
  getFeesByStudent,
  addPayment,
  getAllFees
};
