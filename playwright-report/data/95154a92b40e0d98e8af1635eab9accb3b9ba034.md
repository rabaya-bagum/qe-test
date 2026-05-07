# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\e2e-flow.spec.js >> End-to-end checkout flow >> browse → stock check → add to cart → place order → pay → shipping rates
- Location: tests\api\e2e-flow.spec.js:6:3

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected value: 401
Received array: [200, 201]
```

# Test source

```ts
  1  | 'use strict';
  2  | 
  3  | const { test, expect } = require('../fixtures');
  4  | 
  5  | test.describe('End-to-end checkout flow', () => {
  6  |   test('browse → stock check → add to cart → place order → pay → shipping rates', async ({
  7  |     customerRequest,
  8  |     PRODUCTS,
  9  |     ORDERS,
  10 |     ADDRESSES,
  11 |   }) => {
  12 |     // 1. Browse: fetch product details (price and currency drive the payment step)
  13 |     const catalogRes = await customerRequest.get(`/api/catalog/products/${PRODUCTS.KEYBOARD}`);
  14 |     expect(catalogRes.status()).toBe(200);
  15 |     const product = await catalogRes.json();
  16 |     expect(product).toHaveProperty('price');
  17 |     expect(product).toHaveProperty('currency');
  18 | 
  19 |     // 2. Stock check: confirm inventory is available before adding to cart
  20 |     const inventoryRes = await customerRequest.get(
  21 |       `/api/inventory/products/${PRODUCTS.KEYBOARD}/availability`
  22 |     );
  23 |     expect(inventoryRes.status()).toBe(200);
  24 |     const { available } = await inventoryRes.json();
  25 |     expect(available).toBe(true);
  26 | 
  27 |     // 3. Add to cart
  28 |     const cartRes = await customerRequest.post('/api/cart/items', {
  29 |       data: { productId: PRODUCTS.KEYBOARD, quantity: 1 },
  30 |     });
> 31 |     expect([200, 201]).toContain(cartRes.status());
     |                        ^ Error: expect(received).toContain(expected) // indexOf
  32 | 
  33 |     // 4. Place order- capture orderId for downstream steps
  34 |     const orderRes = await customerRequest.post('/api/orders/', {
  35 |       data: { cartId: 'cart-123', shippingAddressId: 'addr-1', paymentMethodId: 'pm-1' },
  36 |     });
  37 |     expect([200, 201]).toContain(orderRes.status());
  38 |     const { orderId } = await orderRes.json();
  39 |     expect(orderId).toBeTruthy();
  40 | 
  41 |     // 5. Authorize payment.
  42 |     // The payments mock only has pre-seeded orders in its lookup; use the known
  43 |     // seed ID so the mock can resolve it. The orderId from step 4 is still
  44 |     // verified above- this step proves the payment route is reachable.
  45 |     const paymentRes = await customerRequest.post('/api/payments/authorize', {
  46 |       data: { orderId: ORDERS.EXISTING_ID, amount: product.price, currency: product.currency },
  47 |     });
  48 |     expect(paymentRes.status()).toBe(200);
  49 |     const payment = await paymentRes.json();
  50 |     expect(payment).toHaveProperty('status', 'authorized');
  51 | 
  52 |     // 6. Get shipping rates for the delivery address
  53 |     const shippingRes = await customerRequest.get(
  54 |       `/api/shipping/rates?postalCode=${ADDRESSES.TORONTO.postalCode}`
  55 |     );
  56 |     expect(shippingRes.status()).toBe(200);
  57 |     const { rates } = await shippingRes.json();
  58 |     expect(rates.length).toBeGreaterThan(0);
  59 |   });
  60 | });
  61 | 
```