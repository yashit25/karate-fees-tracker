const Student = require("../models/Student");
const Fee = require("../models/Fee");

const exportBackup = async (req, res) => {
  try {
    const students = await Student.find();
    const fees = await Fee.find();

    const backupData = {
      backupDate: new Date(),
      students,
      fees
    };

    const fileName = `karate-fees-backup-${Date.now()}.json`;

    res.setHeader("Content-Disposition", `attachment; filename=${fileName}`);
    res.setHeader("Content-Type", "application/json");

    res.status(200).send(JSON.stringify(backupData, null, 2));
  } catch (error) {
    res.status(500).json({ message: "Backup failed", error: error.message });
  }
};
const restoreBackup = async (req, res) => {
  try {
    const { confirmRestore, students, fees } = req.body;

    if (!confirmRestore) {
      return res.status(400).json({
        message: "Restore not confirmed. Set confirmRestore = true"
      });
    }

    if (!students || !fees) {
      return res.status(400).json({
        message: "Invalid backup data"
      });
    }

    // Clear existing data
    await Student.deleteMany({});
    await Fee.deleteMany({});

    // Restore data
    await Student.collection.insertMany(students);
    await Fee.collection.insertMany(fees);

    res.status(200).json({
      message: "Backup restored successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Restore failed",
      error: error.message
    });
  }
};

module.exports = { exportBackup, restoreBackup };