const pool = require("../db/postgres");

async function authenticate(req, res, next) {
  const apiKey = req.headers["x-api-key"];
  const apiSecret = req.headers["x-api-secret"];

  if (!apiKey || !apiSecret) {
    return res.status(401).json({
      error: {
        code: "AUTH_ERROR",
        description: "Missing API credentials"
      }
    });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM merchants WHERE api_key=$1 AND api_secret=$2",
      [apiKey, apiSecret]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: {
          code: "AUTH_ERROR",
          description: "Invalid API credentials"
        }
      });
    }

    req.merchant = result.rows[0];
    next();

  } catch (err) {
    res.status(500).json({
      error: {
        code: "SERVER_ERROR",
        description: "Authentication failed"
      }
    });
  }
}

module.exports = authenticate;