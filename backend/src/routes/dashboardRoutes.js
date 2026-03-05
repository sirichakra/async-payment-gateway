const express = require("express");
const router = express.Router();
const pool = require("../db/postgres");
const authenticate = require("../utils/auth");

router.get("/dashboard/payments", authenticate, async (req, res) => {

  const merchant = req.merchant;

  const result = await pool.query(
    "SELECT * FROM payments WHERE merchant_id=$1 ORDER BY created_at DESC",
    [merchant.id]
  );

  res.json(result.rows);

});

module.exports = router;