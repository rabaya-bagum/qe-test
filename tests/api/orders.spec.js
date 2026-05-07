'use strict';

const { test, expect } = require('../fixtures');

test.describe('Orders endpoints', () => {
  test('GET /api/orders/ returns a list of orders', async ({ customerRequest }) => {
    const res  = await customerRequest.get('/api/orders/');
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(Array.isArray(body.items)).toBe(true);
  });

  test('GET /api/orders/:orderId returns a specific order', async ({ customerRequest, ORDERS }) => {
    const res  = await customerRequest.get(`/api/orders/${ORDERS.EXISTING_ID}`);
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body).toHaveProperty('orderId', ORDERS.EXISTING_ID);
    expect(body).toHaveProperty('status');
    expect(Array.isArray(body.items)).toBe(true);
  });

  test('GET /api/orders/:orderId returns 404 for unknown order', async ({ customerRequest }) => {
    const res = await customerRequest.get('/api/orders/nonexistent-order');
    expect(res.status()).toBe(404);
  });

  test('POST /api/orders/ creates a new order', async ({ customerRequest }) => {
    const res = await customerRequest.post('/api/orders/', {
      data: { cartId: 'cart-123', shippingAddressId: 'addr-1', paymentMethodId: 'pm-1' },
    });
    expect([200, 201]).toContain(res.status());

    const body = await res.json();
    expect(body).toHaveProperty('orderId');
    expect(body).toHaveProperty('status');
  });
});
