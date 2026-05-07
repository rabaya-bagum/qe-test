# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\error-propagation.spec.js >> Error propagation >> unknown gateway route returns 404 with gateway error shape
- Location: tests\api\error-propagation.spec.js:17:3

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
  5  | // Verifies the shape the gateway adds to its own error responses.
  6  | async function expectGatewayErrorShape(res) {
  7  |   const body = await res.json();
  8  |   expect(body).toHaveProperty('error');
  9  |   expect(typeof body.error).toBe('string');
  10 |   // requestId is injected by gateway middleware- present on gateway-generated errors only.
  11 |   expect(body).toHaveProperty('requestId');
  12 |   expect(typeof body.requestId).toBe('string');
  13 |   return body;
  14 | }
  15 | 
  16 | test.describe('Error propagation', () => {
  17 |   test('unknown gateway route returns 404 with gateway error shape', async ({ request }) => {
  18 |     const res = await request.get('/api/no-such-route');
> 19 |     expect(res.status()).toBe(404);
     |                          ^ Error: expect(received).toBe(expected) // Object.is equality
  20 |     await expectGatewayErrorShape(res);
  21 |   });
  22 | 
  23 |   test('downstream 404 is forwarded unchanged', async ({ request }) => {
  24 |     // The proxy forwards the catalog service response verbatim- status and body
  25 |     // come from the downstream service, not from gateway middleware.
  26 |     const res  = await request.get('/api/catalog/products/does-not-exist');
  27 |     expect(res.status()).toBe(404);
  28 | 
  29 |     const body = await res.json();
  30 |     expect(body).toHaveProperty('error');
  31 |   });
  32 | 
  33 |   test('downstream 400 is forwarded unchanged', async ({ customerRequest }) => {
  34 |     // Shipping service requires postalCode; its 400 body has only { error }.
  35 |     // The proxy does not append requestId to forwarded downstream responses.
  36 |     const res  = await customerRequest.get('/api/shipping/rates');
  37 |     expect(res.status()).toBe(400);
  38 | 
  39 |     const body = await res.json();
  40 |     expect(body).toHaveProperty('error');
  41 |   });
  42 | 
  43 |   test('storefront returns 502 with gateway error shape when catalog fails', async ({ request }) => {
  44 |     // The storefront route generates its own 502 (not proxied), so it includes
  45 |     // the full gateway error shape plus a downstream context object.
  46 |     const res = await request.get('/api/storefront/products/does-not-exist');
  47 |     expect(res.status()).toBe(502);
  48 | 
  49 |     const body = await expectGatewayErrorShape(res);
  50 |     expect(body).toHaveProperty('downstream');
  51 |   });
  52 | 
  53 |   test('gateway-generated errors always carry requestId', async ({ request, customerRequest }) => {
  54 |     // Only errors produced by gateway middleware carry requestId.
  55 |     // Proxied downstream errors are forwarded verbatim and do not.
  56 |     const cases = [
  57 |       request.get('/api/no-such-route'),                      // notFoundHandler → 404
  58 |       request.get('/api/storefront/products/does-not-exist'), // storefront route → 502
  59 |     ];
  60 | 
  61 |     const responses = await Promise.all(cases);
  62 |     for (const res of responses) {
  63 |       const body = await res.json();
  64 |       expect(body).toHaveProperty('requestId');
  65 |       expect(typeof body.requestId).toBe('string');
  66 |     }
  67 |   });
  68 | });
  69 | 
```