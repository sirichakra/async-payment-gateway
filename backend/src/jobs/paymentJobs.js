const { paymentQueue } = require("../config/queue");

async function enqueuePaymentJob(paymentId) {
  await paymentQueue.add("processPayment", {
    paymentId,
  });

  console.log("📩 Payment job added:", paymentId);
}

module.exports = {
  enqueuePaymentJob,
};