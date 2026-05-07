'use strict';

const { test, expect } = require('../fixtures');

const SERVICES = ['auth', 'customers', 'catalog', 'inventory', 'cart', 'orders', 'payments', 'shipping'];

test.describe('GET /health', () => {
  test('returns 200 with gateway status', async ({ request }) => {
    const res = await request.get('/health');
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body).toHaveProperty('status');
    expect(body).toHaveProperty('services');
  });

  test('services object includes all 8 microservice URLs', async ({ request }) => {
    const res  = await request.get('/health');
    const body = await res.json();

    for (const key of SERVICES) {
      expect(body.services).toHaveProperty(key);
      expect(typeof body.services[key]).toBe('string');
    }
  });
});
