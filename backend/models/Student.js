const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      minlength: [2, "Name must be at least 2 characters"]
    },
    age: {
      type: Number,
      required: [true, "Age is required"],
      min: [1, "Age must be at least 1"],
      max: [100, "Age cannot exceed 100"]
    },
    belt: {
      type: String,
      enum: ["White", "Yellow", "Orange", "Green", "Blue", "Purple", "Red", "Brown", "Black"],
      default: "White"
    },
    trainerName: {
      type: String,
      required: [true, "Trainer name is required"],
      minlength: [2, "Trainer name must be at least 2 characters"]
    },
    standard: {
      type: String,
      required: [true, "Standard is required"]
    },
    schoolName: {
      type: String,
      required: false, // Optional, so it doesn't break old records
      default: ''
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      match: [/^\d{10}$/, "Phone number must be exactly 10 digits"]
    },
    joinDate: {
      type: Date,
      default: Date.now
    },
    monthlyFee: {
      type: Number,
      required: [true, "Monthly fee is required"],
      min: [1, "Monthly fee must be at least 1"]
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Student", studentSchema);
