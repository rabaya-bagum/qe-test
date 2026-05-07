'use strict';

const { test, expect } = require('../fixtures');

test.describe('Catalog endpoints', () => {
  test('GET /api/catalog/products returns product list', async ({ request }) => {
    const res  = await request.get('/api/catalog/products');
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(Array.isArray(body.items)).toBe(true);
    expect(body.items.length).toBeGreaterThan(0);
    expect(body).toHaveProperty('count');
  });

  test('GET /api/catalog/products/:id returns a single product', async ({ request, PRODUCTS }) => {
    const res  = await request.get(`/api/catalog/products/${PRODUCTS.KEYBOARD}`);
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body).toHaveProperty('id', PRODUCTS.KEYBOARD);
    expect(body).toHaveProperty('name');
    expect(body).toHaveProperty('price');
  });

  test('GET /api/catalog/products/:id returns 404 for unknown product', async ({ request }) => {
    const res = await request.get('/api/catalog/products/does-not-exist');
    expect(res.status()).toBe(404);
  });

  test('GET /api/catalog/products?category= filters results', async ({ request }) => {
    const res  = await request.get('/api/catalog/products?category=electronics');
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(Array.isArray(body.items)).toBe(true);
  });

  test('GET /api/catalog/products?q= searches by keyword', async ({ request }) => {
    const res  = await request.get('/api/catalog/products?q=keyboard');
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body.items.some(p => p.name.toLowerCase().includes('keyboard'))).toBe(true);
  });
});
