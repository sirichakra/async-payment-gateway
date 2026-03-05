const express = require("express");
const router = express.Router();

const { paymentQueue } = require("../config/queue");

router.get("/test/jobs/status", async (req, res) => {
  const pending = await paymentQueue.getWaitingCount();
  const processing = await paymentQueue.getActiveCount();
  const completed = await paymentQueue.getCompletedCount();
  const failed = await paymentQueue.getFailedCount();

  res.json({
    pending,
    processing,
    completed,
    failed,
    worker_status: "running",
  });
});

module.exports = router;