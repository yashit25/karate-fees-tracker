const express = require("express");
const router = express.Router();
const {
  exportBackup,
  restoreBackup
} = require("../backup/backupController");

router.get("/export", exportBackup);
router.post("/restore", restoreBackup);

module.exports = router;
