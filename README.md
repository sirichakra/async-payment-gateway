# Async Payment Gateway

A production-style payment gateway built using **Node.js, PostgreSQL, Redis, BullMQ and Docker**.
This project demonstrates scalable backend architecture with asynchronous processing, webhooks, retries, and idempotent APIs.

---

# Features

### Async Payment Processing

Payments are processed in background workers using Redis job queues.

### Webhook System

Merchants receive payment events via webhooks with **HMAC-SHA256 signature verification**.

### Webhook Retry Mechanism

Failed webhooks retry automatically with exponential backoff.

### Refund Management

Supports asynchronous refund processing with validation.

### Idempotency Keys

Prevents duplicate payment creation during network retries.

### Embeddable Checkout SDK

A simple JavaScript SDK allows merchants to embed a payment modal.

### Test Merchant Server

A webhook receiver verifies webhook signatures and prints events.

---

# Tech Stack

* Node.js
* Express.js
* PostgreSQL
* Redis
* BullMQ
* Docker

---

# System Architecture

```
Client Request
      │
      ▼
API Server (Express)
      │
      ▼
Redis Job Queue
      │
      ▼
Worker Services
 ├─ Payment Worker
 ├─ Webhook Worker
 └─ Refund Worker
      │
      ▼
PostgreSQL Database
```

---

# Setup Instructions

## 1 Clone Repository

```
git clone <repo-url>
cd async-payment-gateway
```

---

## 2 Start Services

```
docker compose up -d --build
```

This starts:

* PostgreSQL
* Redis
* API server
* Worker service

---

## 3 Run Test Merchant

```
cd test-merchant
node webhook-receiver.js
```

Webhook server runs on

```
http://localhost:4000/webhook
```

---

# API Examples

## Create Payment

```
POST /api/v1/payments
```

Headers

```
X-Api-Key: key_test_abc123
X-Api-Secret: secret_test_xyz789
Idempotency-Key: unique_request_123
```

Body

```
{
 "order_id": "order_test123",
 "amount": 50000,
 "method": "upi",
 "vpa": "user@upi"
}
```

Response

```
{
 "id": "pay_xxxxx",
 "status": "pending"
}
```

---

## Create Refund

```
POST /api/v1/payments/{payment_id}/refunds
```

Body

```
{
 "amount": 50000,
 "reason": "Customer requested refund"
}
```

---

## Get Refund

```
GET /api/v1/refunds/{refund_id}
```

---

## Job Queue Status

```
GET /api/v1/test/jobs/status
```

Response

```
{
 "pending": 0,
 "processing": 0,
 "completed": 3,
 "failed": 0,
 "worker_status": "running"
}
```

---

# SDK Usage

Include script in merchant website

```
<script src="checkout.js"></script>
```

Example

```
const checkout = new PaymentGateway({
  key: "key_test_abc123",
  amount: 50000,
  handler: function(response){
    console.log(response.payment_id);
  }
});

checkout.open();
```

---

# Screenshots

See `screenshots/` folder.

* Docker containers running
* Payment API response
* Worker processing logs
* Webhook verification
* Refund processing
* Checkout SDK popup

---

# Author

Async Payment Gateway Project
Backend Architecture Deliverable
