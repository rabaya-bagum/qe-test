# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\orders.spec.js >> Orders endpoints >> GET /api/orders/:orderId returns 404 for unknown order
- Location: tests\api\orders.spec.js:24:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 404
Received: 401
```

# Test source

```ts
  1  | 'use strict';
  2  | 
  3  | const { test, expect } = require('../fixtures');
  4  | 
  5  | test.describe('Orders endpoints', () => {
  6  |   test('GET /api/orders/ returns a list of orders', async ({ customerRequest }) => {
  7  |     const res  = await customerRequest.get('/api/orders/');
  8  |     expect(res.status()).toBe(200);
  9  | 
  10 |     const body = await res.json();
  11 |     expect(Array.isArray(body.items)).toBe(true);
  12 |   });
  13 | 
  14 |   test('GET /api/orders/:orderId returns a specific order', async ({ customerRequest, ORDERS }) => {
  15 |     const res  = await customerRequest.get(`/api/orders/${ORDERS.EXISTING_ID}`);
  16 |     expect(res.status()).toBe(200);
  17 | 
  18 |     const body = await res.json();
  19 |     expect(body).toHaveProperty('orderId', ORDERS.EXISTING_ID);
  20 |     expect(body).toHaveProperty('status');
  21 |     expect(Array.isArray(body.items)).toBe(true);
  22 |   });
  23 | 
  24 |   test('GET /api/orders/:orderId returns 404 for unknown order', async ({ customerRequest }) => {
  25 |     const res = await customerRequest.get('/api/orders/nonexistent-order');
> 26 |     expect(res.status()).toBe(404);
     |                          ^ Error: expect(received).toBe(expected) // Object.is equality
  27 |   });
  28 | 
  29 |   test('POST /api/orders/ creates a new order', async ({ customerRequest }) => {
  30 |     const res = await customerRequest.post('/api/orders/', {
  31 |       data: { cartId: 'cart-123', shippingAddressId: 'addr-1', paymentMethodId: 'pm-1' },
  32 |     });
  33 |     expect([200, 201]).toContain(res.status());
  34 | 
  35 |     const body = await res.json();
  36 |     expect(body).toHaveProperty('orderId');
  37 |     expect(body).toHaveProperty('status');
  38 |   });
  39 | });
  40 | 
```