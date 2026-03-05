require("dotenv").config();

const { enqueueWebhookJob } = require("../jobs/webhookJob");
const { Worker } = require("bullmq");
const IORedis = require("ioredis");
const axios = require("axios");

const pool = require("../db/postgres");
const generateSignature = require("../utils/webhookSignature");

const connection = new IORedis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null
});

console.log("🚀 Payment Worker Started");

const paymentWorker = new Worker(
  "paymentQueue",
  async (job) => {
    const { paymentId } = job.data;

    console.log("⚙ Processing payment:", paymentId);

    // fetch payment
    const result = await pool.query(
      "SELECT * FROM payments WHERE id=$1",
      [paymentId]
    );

    if (result.rows.length === 0) {
      throw new Error("Payment not found");
    }

    const payment = result.rows[0];

    // simulate processing delay
    let delay = Math.floor(Math.random() * 5000) + 5000;

    if (process.env.TEST_MODE === "true") {
      delay = parseInt(process.env.TEST_PROCESSING_DELAY || "1000");
    }

    await new Promise((resolve) => setTimeout(resolve, delay));

    // determine success
    let successRate = 0.9;

    if (payment.method === "card") {
      successRate = 0.95;
    }

    let success;

    if (process.env.TEST_MODE === "true") {
      success = process.env.TEST_PAYMENT_SUCCESS !== "false";
    } else {
      success = Math.random() < successRate;
    }

    if (success) {

      await pool.query(
        `UPDATE payments
         SET status='success', updated_at=NOW()
         WHERE id=$1`,
        [paymentId]
      );

      console.log("✅ Payment SUCCESS:", paymentId);
      await enqueueWebhookJob(
  payment.merchant_id,
  "payment.success",
  { payment }
);

    } else {

      await pool.query(
        `UPDATE payments
         SET status='failed',
         error_code='PAYMENT_FAILED',
         error_description='Payment declined',
         updated_at=NOW()
         WHERE id=$1`,
        [paymentId]
      );

      console.log("❌ Payment FAILED:", paymentId);
      await enqueueWebhookJob(
  payment.merchant_id,
  "payment.failed",
  { payment }
);

    }

  },
  { connection }
);

paymentWorker.on("completed", (job) => {
  console.log(`🎉 Job completed: ${job.id}`);
});

paymentWorker.on("failed", (job, err) => {
  console.error(`💥 Job failed: ${job.id}`, err);
});


const webhookWorker = new Worker(
  "webhookQueue",
  async (job) => {

    const { merchantId, event, payload } = job.data;

    const merchantResult = await pool.query(
      "SELECT * FROM merchants WHERE id=$1",
      [merchantId]
    );

    const merchant = merchantResult.rows[0];

    if (!merchant.webhook_url) {
      console.log("⚠ Merchant has no webhook URL");
      return;
    }

    const body = JSON.stringify({
      event,
      timestamp: Date.now(),
      data: payload
    });

    const signature = generateSignature(body, merchant.webhook_secret);

    try {

      const response = await axios.post(
        merchant.webhook_url,
        body,
        {
          headers: {
            "Content-Type": "application/json",
            "X-Webhook-Signature": signature
          },
          timeout: 5000
        }
      );

      await pool.query(
        `INSERT INTO webhook_logs
         (merchant_id,event,payload,status,response_code,last_attempt_at)
         VALUES ($1,$2,$3,'success',$4,NOW())`,
        [merchantId,event,payload,response.status]
      );

      console.log("📡 Webhook delivered:", event);

    } catch (err) {

      console.log("⚠ Webhook delivery failed");

      await pool.query(
        `INSERT INTO webhook_logs
         (merchant_id,event,payload,status,attempts,last_attempt_at)
         VALUES ($1,$2,$3,'pending',1,NOW())`,
        [merchantId,event,payload]
      );

      throw err;

    }

  },
  { connection }
);

const refundWorker = new Worker(
  "refundQueue",
  async (job) => {

    const { refundId } = job.data;

    console.log("💸 Processing refund:", refundId);

    const result = await pool.query(
      "SELECT * FROM refunds WHERE id=$1",
      [refundId]
    );

    const refund = result.rows[0];

    await new Promise(r => setTimeout(r,3000));

    await pool.query(
      `UPDATE refunds
       SET status='processed',
       processed_at=NOW()
       WHERE id=$1`,
      [refundId]
    );

    console.log("✅ Refund processed:", refundId);

  },
  { connection }
);