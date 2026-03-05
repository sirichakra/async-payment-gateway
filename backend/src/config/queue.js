const { Queue } = require("bullmq");
const IORedis = require("ioredis");

const connection = new IORedis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null
});

const paymentQueue = new Queue("paymentQueue", {
  connection,
});

const webhookQueue = new Queue("webhookQueue", {
  connection,
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: "exponential",
      delay: process.env.WEBHOOK_RETRY_INTERVALS_TEST === "true"
        ? 5000
        : 60000
    }
  }
});

const refundQueue = new Queue("refundQueue", {
  connection,
});

module.exports = {
  paymentQueue,
  webhookQueue,
  refundQueue,
  connection,
};