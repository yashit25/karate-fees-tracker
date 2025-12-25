const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// ✅ CORS FIX (THIS LINE IS THE KEY)
app.use(cors({
  origin: "http://localhost:3000"
}));

app.use(express.json());

// Connect MongoDB
connectDB();

// Routes
app.use("/api/students", require("./routes/studentRoutes"));
app.use("/api/fees", require("./routes/feeRoutes"));
app.use("/api/backup", require("./routes/backupRoutes"));

app.get("/", (req, res) => {
  res.send("Backend running");
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
