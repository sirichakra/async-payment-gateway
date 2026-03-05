require("dotenv").config();

const express = require("express");
const cors = require("cors");

const pool = require("./db/postgres");
const redis = require("./config/redis");
const jobRoutes = require("./routes/jobRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const refundRoutes = require("./routes/refundRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

app.use(cors());
app.use(express.json());

/*
Health check endpoint
*/
app.get("/", (req, res) => {
  res.json({
    message: "Async Payment Gateway API running 🚀",
  });
});

/*
Database test endpoint
*/
app.get("/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      database_time: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({
      error: "Database connection failed",
    });
  }
});

const PORT = process.env.PORT || 8000;

app.use("/api/v1", jobRoutes);
app.use("/api/v1", paymentRoutes);
app.use("/api/v1", refundRoutes);
app.use("/api/v1", dashboardRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});