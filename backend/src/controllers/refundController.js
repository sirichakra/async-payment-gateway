const crypto = require("crypto");
const pool = require("../db/postgres");
const { enqueueRefundJob } = require("../jobs/refundJob");

function generateRefundId() {
  return "rfnd_" + crypto.randomBytes(8).toString("hex");
}

async function createRefund(req, res) {

  const merchant = req.merchant;
  const paymentId = req.params.payment_id;

  const { amount, reason } = req.body;

  try {

    const paymentResult = await pool.query(
      "SELECT * FROM payments WHERE id=$1",
      [paymentId]
    );

    if (paymentResult.rows.length === 0) {
      return res.status(404).json({
        error: { code: "NOT_FOUND", description: "Payment not found" }
      });
    }

    const payment = paymentResult.rows[0];

    if (payment.status !== "success") {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST_ERROR",
          description: "Payment not refundable"
        }
      });
    }

    const refundId = generateRefundId();

    const result = await pool.query(
      `INSERT INTO refunds
       (id,payment_id,merchant_id,amount,reason,status)
       VALUES ($1,$2,$3,$4,$5,'pending')
       RETURNING *`,
      [
        refundId,
        paymentId,
        merchant.id,
        amount,
        reason
      ]
    );

    await enqueueRefundJob(refundId);

    res.status(201).json(result.rows[0]);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: {
        code: "SERVER_ERROR",
        description: "Refund creation failed"
      }
    });

  }
}

async function getRefund(req, res) {

  const refundId = req.params.refund_id;

  const result = await pool.query(
    "SELECT * FROM refunds WHERE id=$1",
    [refundId]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      error: { code: "NOT_FOUND", description: "Refund not found" }
    });
  }

  res.json(result.rows[0]);
}

module.exports = {
  createRefund,
  getRefund
};