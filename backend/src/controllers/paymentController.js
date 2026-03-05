const crypto = require("crypto");
const pool = require("../db/postgres");
const { enqueuePaymentJob } = require("../jobs/paymentJobs");

function generatePaymentId() {
  return "pay_" + crypto.randomBytes(8).toString("hex");
}

async function createPayment(req, res) {

  const merchant = req.merchant;

  const idempotencyKey = req.headers["idempotency-key"];

  const { order_id, amount, currency = "INR", method, vpa } = req.body;

  if (!order_id || !amount || !method) {
    return res.status(400).json({
      error: {
        code: "BAD_REQUEST_ERROR",
        description: "Missing required fields"
      }
    });
  }

  try {

    // 🔹 Idempotency check
    if (idempotencyKey) {

      const existing = await pool.query(
        `SELECT * FROM payments
         WHERE merchant_id=$1
         AND idempotency_key=$2`,
        [merchant.id, idempotencyKey]
      );

      if (existing.rows.length > 0) {
        return res.status(200).json(existing.rows[0]);
      }

    }

    const paymentId = generatePaymentId();

    const result = await pool.query(
      `INSERT INTO payments
      (id, order_id, merchant_id, amount, currency, method, vpa, status, idempotency_key)
      VALUES ($1,$2,$3,$4,$5,$6,$7,'pending',$8)
      RETURNING *`,
      [
        paymentId,
        order_id,
        merchant.id,
        amount,
        currency,
        method,
        vpa,
        idempotencyKey
      ]
    );

    const payment = result.rows[0];

    await enqueuePaymentJob(payment.id);

    res.status(201).json({
      id: payment.id,
      order_id: payment.order_id,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method,
      vpa: payment.vpa,
      status: payment.status,
      created_at: payment.created_at
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: {
        code: "SERVER_ERROR",
        description: "Payment creation failed"
      }
    });

  }
}

module.exports = {
  createPayment
};