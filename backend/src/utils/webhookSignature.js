const crypto = require("crypto");

function generateWebhookSignature(payload, secret) {

  const signature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  return signature;
}

module.exports = generateWebhookSignature;