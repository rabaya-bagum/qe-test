# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\cart.spec.js >> Cart endpoints >> POST /api/cart/items without productId returns 400
- Location: tests\api\cart.spec.js:27:3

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
  5  | test.describe('Cart endpoints', () => {
  6  |   test('GET /api/cart/items returns cart for the user', async ({ customerRequest }) => {
  7  |     const res  = await customerRequest.get('/api/cart/items');
  8  |     expect(res.status()).toBe(200);
  9  | 
  10 |     const body = await res.json();
  11 |     expect(Array.isArray(body.items)).toBe(true);
  12 |     expect(body).toHaveProperty('summary');
  13 |   });
  14 | 
  15 |   test('POST /api/cart/items adds a product', async ({ customerRequest, PRODUCTS }) => {
  16 |     const res = await customerRequest.post('/api/cart/items', {
  17 |       data: { productId: PRODUCTS.DOCK, quantity: 2 },
  18 |     });
  19 |     expect([200, 201]).toContain(res.status());
  20 | 
  21 |     const body  = await res.json();
  22 |     const added = body.items.find(i => i.productId === PRODUCTS.DOCK);
  23 |     expect(added).toBeDefined();
  24 |     expect(added.quantity).toBeGreaterThanOrEqual(2);
  25 |   });
  26 | 
  27 |   test('POST /api/cart/items without productId returns 400', async ({ customerRequest }) => {
  28 |     const res = await customerRequest.post('/api/cart/items', {
  29 |       data: { quantity: 1 },
  30 |     });
> 31 |     expect(res.status()).toBe(400);
     |                          ^ Error: expect(received).toBe(expected) // Object.is equality
  32 |   });
  33 | });
  34 | 
```