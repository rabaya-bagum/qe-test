'use strict';

const { test, expect } = require('../fixtures');

test.describe('Payments endpoints', () => {
  test('POST /api/payments/authorize authorizes a payment', async ({ customerRequest, ORDERS }) => {
    const res = await customerRequest.post('/api/payments/authorize', {
      data: { orderId: ORDERS.EXISTING_ID, amount: 79.99, currency: 'CAD' },
    });
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body).toHaveProperty('paymentId');
    expect(body).toHaveProperty('status', 'authorized');
  });

  test('POST /api/payments/authorize without orderId returns 400', async ({ customerRequest }) => {
    const res = await customerRequest.post('/api/payments/authorize', {
      data: { amount: 79.99, currency: 'CAD' },
    });
    expect(res.status()).toBe(400);
  });
});
