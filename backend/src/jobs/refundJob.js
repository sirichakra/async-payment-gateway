const { refundQueue } = require("../config/queue");

async function enqueueRefundJob(refundId) {

  await refundQueue.add("processRefund", {
    refundId
  });

  console.log("💸 Refund job added:", refundId);
}

module.exports = {
  enqueueRefundJob
};