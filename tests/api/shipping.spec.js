'use strict';

const { test, expect } = require('../fixtures');

test.describe('Shipping endpoints', () => {
  test('GET /api/shipping/rates returns available rates', async ({ customerRequest, ADDRESSES }) => {
    const res  = await customerRequest.get(`/api/shipping/rates?postalCode=${ADDRESSES.TORONTO.postalCode}`);
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(Array.isArray(body.rates)).toBe(true);
    expect(body.rates.length).toBeGreaterThan(0);

    const rate = body.rates[0];
    expect(rate).toHaveProperty('carrier');
    expect(rate).toHaveProperty('amount');
    expect(rate).toHaveProperty('estimatedDeliveryDays');
  });

  test('GET /api/shipping/rates without postalCode returns 400', async ({ customerRequest }) => {
    const res = await customerRequest.get('/api/shipping/rates');
    expect(res.status()).toBe(400);
  });

  test('POST /api/shipping/shipments creates a shipment', async ({ customerRequest, ORDERS, ADDRESSES }) => {
    const res = await customerRequest.post('/api/shipping/shipments', {
      data: {
        orderId:      ORDERS.EXISTING_ID,
        shippingRate: { carrier: 'Canada Post', serviceLevel: 'regular' },
        address:      ADDRESSES.TORONTO,
      },
    });
    expect([200, 201]).toContain(res.status());

    const body = await res.json();
    expect(body).toHaveProperty('shipmentId');
    expect(body).toHaveProperty('trackingNumber');
  });
});
