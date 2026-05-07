# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\payments.spec.js >> Payments endpoints >> POST /api/payments/authorize without orderId returns 400
- Location: tests\api\payments.spec.js:17:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 400
Received: 401
```

# Test source

```ts
  1  | 'use strict';
  2  | 
  3  | const { test, expect } = require('../fixtures');
  4  | 
  5  | test.describe('Payments endpoints', () => {
  6  |   test('POST /api/payments/authorize authorizes a payment', async ({ customerRequest, ORDERS }) => {
  7  |     const res = await customerRequest.post('/api/payments/authorize', {
  8  |       data: { orderId: ORDERS.EXISTING_ID, amount: 79.99, currency: 'CAD' },
  9  |     });
  10 |     expect(res.status()).toBe(200);
  11 | 
  12 |     const body = await res.json();
  13 |     expect(body).toHaveProperty('paymentId');
  14 |     expect(body).toHaveProperty('status', 'authorized');
  15 |   });
  16 | 
  17 |   test('POST /api/payments/authorize without orderId returns 400', async ({ customerRequest }) => {
  18 |     const res = await customerRequest.post('/api/payments/authorize', {
  19 |       data: { amount: 79.99, currency: 'CAD' },
  20 |     });
> 21 |     expect(res.status()).toBe(400);
     |                          ^ Error: expect(received).toBe(expected) // Object.is equality
  22 |   });
  23 | });
  24 | 
```