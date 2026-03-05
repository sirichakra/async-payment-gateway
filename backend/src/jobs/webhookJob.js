const { webhookQueue } = require("../config/queue");

async function enqueueWebhookJob(merchantId, event, payload) {

  await webhookQueue.add("deliverWebhook", {
    merchantId,
    event,
    payload
  });

}

module.exports = {
  enqueueWebhookJob
};