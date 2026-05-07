'use strict';

const { test, expect } = require('../fixtures');

test.describe('Cart endpoints', () => {
  test('GET /api/cart/items returns cart for the user', async ({ customerRequest }) => {
    const res  = await customerRequest.get('/api/cart/items');
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(Array.isArray(body.items)).toBe(true);
    expect(body).toHaveProperty('summary');
  });

  test('POST /api/cart/items adds a product', async ({ customerRequest, PRODUCTS }) => {
    const res = await customerRequest.post('/api/cart/items', {
      data: { productId: PRODUCTS.DOCK, quantity: 2 },
    });
    expect([200, 201]).toContain(res.status());

    const body  = await res.json();
    const added = body.items.find(i => i.productId === PRODUCTS.DOCK);
    expect(added).toBeDefined();
    expect(added.quantity).toBeGreaterThanOrEqual(2);
  });

  test('POST /api/cart/items without productId returns 400', async ({ customerRequest }) => {
    const res = await customerRequest.post('/api/cart/items', {
      data: { quantity: 1 },
    });
    expect(res.status()).toBe(400);
  });
});
