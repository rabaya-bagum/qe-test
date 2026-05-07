# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\shipping.spec.js >> Shipping endpoints >> GET /api/shipping/rates without postalCode returns 400
- Location: tests\api\shipping.spec.js:20:3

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
  5  | test.describe('Shipping endpoints', () => {
  6  |   test('GET /api/shipping/rates returns available rates', async ({ customerRequest, ADDRESSES }) => {
  7  |     const res  = await customerRequest.get(`/api/shipping/rates?postalCode=${ADDRESSES.TORONTO.postalCode}`);
  8  |     expect(res.status()).toBe(200);
  9  | 
  10 |     const body = await res.json();
  11 |     expect(Array.isArray(body.rates)).toBe(true);
  12 |     expect(body.rates.length).toBeGreaterThan(0);
  13 | 
  14 |     const rate = body.rates[0];
  15 |     expect(rate).toHaveProperty('carrier');
  16 |     expect(rate).toHaveProperty('amount');
  17 |     expect(rate).toHaveProperty('estimatedDeliveryDays');
  18 |   });
  19 | 
  20 |   test('GET /api/shipping/rates without postalCode returns 400', async ({ customerRequest }) => {
  21 |     const res = await customerRequest.get('/api/shipping/rates');
> 22 |     expect(res.status()).toBe(400);
     |                          ^ Error: expect(received).toBe(expected) // Object.is equality
  23 |   });
  24 | 
  25 |   test('POST /api/shipping/shipments creates a shipment', async ({ customerRequest, ORDERS, ADDRESSES }) => {
  26 |     const res = await customerRequest.post('/api/shipping/shipments', {
  27 |       data: {
  28 |         orderId:      ORDERS.EXISTING_ID,
  29 |         shippingRate: { carrier: 'Canada Post', serviceLevel: 'regular' },
  30 |         address:      ADDRESSES.TORONTO,
  31 |       },
  32 |     });
  33 |     expect([200, 201]).toContain(res.status());
  34 | 
  35 |     const body = await res.json();
  36 |     expect(body).toHaveProperty('shipmentId');
  37 |     expect(body).toHaveProperty('trackingNumber');
  38 |   });
  39 | });
  40 | 
```