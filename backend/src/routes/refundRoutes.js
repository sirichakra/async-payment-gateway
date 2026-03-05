const express = require("express");
const router = express.Router();

const authenticate = require("../utils/auth");

const {
  createRefund,
  getRefund
} = require("../controllers/refundController");

router.post(
  "/payments/:payment_id/refunds",
  authenticate,
  createRefund
);

router.get(
  "/refunds/:refund_id",
  authenticate,
  getRefund
);

module.exports = router;