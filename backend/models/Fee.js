const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
  amount: Number,
  date: { type: Date, default: Date.now }
});

const FeeSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  month: String,
  monthIndex: Number,
  year: Number,
  totalFee: Number,
  paidAmount: { type: Number, default: 0 },
  remainingAmount: Number,
  paymentHistory: [PaymentSchema]
}, { timestamps: true });

FeeSchema.index({ studentId: 1, monthIndex: 1, year: 1 }, { unique: true });

module.exports = mongoose.model("Fee", FeeSchema);
