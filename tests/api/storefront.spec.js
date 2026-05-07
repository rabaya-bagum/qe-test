'use strict';

const { test, expect } = require('../fixtures');

test.describe('Storefront aggregation endpoint', () => {
  test('returns merged catalog + inventory data', async ({ request, PRODUCTS }) => {
    const res  = await request.get(`/api/storefront/products/${PRODUCTS.KEYBOARD}`);
    expect(res.status()).toBe(200);

    const body = await res.json();

    expect(body.product).toHaveProperty('id', PRODUCTS.KEYBOARD);
    expect(body.product).toHaveProperty('name');
    expect(body.product).toHaveProperty('price');

    expect(body.inventory).toHaveProperty('available');
    expect(body.inventory).toHaveProperty('quantity');
  });

  test('returns an error when product does not exist', async ({ request }) => {
    const res = await request.get('/api/storefront/products/does-not-exist');
    // Gateway returns 502 because the catalog service returns 404 and the
    // storefront route treats a non-OK catalog response as a downstream failure.
    expect([404, 502]).toContain(res.status());
  });
});
