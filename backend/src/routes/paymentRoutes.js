const express = require("express");
const router = express.Router();

const authenticate = require("../utils/auth");
const { createPayment } = require("../controllers/paymentController");

router.post("/payments", authenticate, createPayment);

module.exports = router;