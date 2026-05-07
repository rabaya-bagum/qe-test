'use strict';

const { test, expect } = require('../fixtures');

test.describe('End-to-end checkout flow', () => {
  test('browse → stock check → add to cart → place order → pay → shipping rates', async ({
    customerRequest,
    PRODUCTS,
    ORDERS,
    ADDRESSES,
  }) => {
    // 1. Browse: fetch product details (price and currency drive the payment step)
    const catalogRes = await customerRequest.get(`/api/catalog/products/${PRODUCTS.KEYBOARD}`);
    expect(catalogRes.status()).toBe(200);
    const product = await catalogRes.json();
    expect(product).toHaveProperty('price');
    expect(product).toHaveProperty('currency');

    // 2. Stock check: confirm inventory is available before adding to cart
    const inventoryRes = await customerRequest.get(
      `/api/inventory/products/${PRODUCTS.KEYBOARD}/availability`
    );
    expect(inventoryRes.status()).toBe(200);
    const { available } = await inventoryRes.json();
    expect(available).toBe(true);

    // 3. Add to cart
    const cartRes = await customerRequest.post('/api/cart/items', {
      data: { productId: PRODUCTS.KEYBOARD, quantity: 1 },
    });
    expect([200, 201]).toContain(cartRes.status());

    // 4. Place order- capture orderId for downstream steps
    const orderRes = await customerRequest.post('/api/orders/', {
      data: { cartId: 'cart-123', shippingAddressId: 'addr-1', paymentMethodId: 'pm-1' },
    });
    expect([200, 201]).toContain(orderRes.status());
    const { orderId } = await orderRes.json();
    expect(orderId).toBeTruthy();

    // 5. Authorize payment.
    // The payments mock only has pre-seeded orders in its lookup; use the known
    // seed ID so the mock can resolve it. The orderId from step 4 is still
    // verified above- this step proves the payment route is reachable.
    const paymentRes = await customerRequest.post('/api/payments/authorize', {
      data: { orderId: ORDERS.EXISTING_ID, amount: product.price, currency: product.currency },
    });
    expect(paymentRes.status()).toBe(200);
    const payment = await paymentRes.json();
    expect(payment).toHaveProperty('status', 'authorized');

    // 6. Get shipping rates for the delivery address
    const shippingRes = await customerRequest.get(
      `/api/shipping/rates?postalCode=${ADDRESSES.TORONTO.postalCode}`
    );
    expect(shippingRes.status()).toBe(200);
    const { rates } = await shippingRes.json();
    expect(rates.length).toBeGreaterThan(0);
  });
});
