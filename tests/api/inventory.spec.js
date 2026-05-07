'use strict';

const { test, expect } = require('../fixtures');

test.describe('Inventory endpoints', () => {
  test('returns availability for a known product', async ({ request, PRODUCTS }) => {
    const res  = await request.get(`/api/inventory/products/${PRODUCTS.KEYBOARD}/availability`);
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body).toHaveProperty('productId', PRODUCTS.KEYBOARD);
    expect(typeof body.available).toBe('boolean');
    expect(typeof body.quantity).toBe('number');
  });

  test('returns 404 for unknown product', async ({ request }) => {
    const res = await request.get('/api/inventory/products/does-not-exist/availability');
    expect(res.status()).toBe(404);
  });
});
