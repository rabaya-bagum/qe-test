'use strict';

const { test, expect } = require('../fixtures');

// Verifies the shape the gateway adds to its own error responses.
async function expectGatewayErrorShape(res) {
  const body = await res.json();
  expect(body).toHaveProperty('error');
  expect(typeof body.error).toBe('string');
  // requestId is injected by gateway middleware- present on gateway-generated errors only.
  expect(body).toHaveProperty('requestId');
  expect(typeof body.requestId).toBe('string');
  return body;
}

test.describe('Error propagation', () => {
  test('unknown gateway route returns 404 with gateway error shape', async ({ request }) => {
    const res = await request.get('/api/no-such-route');
    expect(res.status()).toBe(404);
    await expectGatewayErrorShape(res);
  });

  test('downstream 404 is forwarded unchanged', async ({ request }) => {
    // The proxy forwards the catalog service response verbatim- status and body
    // come from the downstream service, not from gateway middleware.
    const res  = await request.get('/api/catalog/products/does-not-exist');
    expect(res.status()).toBe(404);

    const body = await res.json();
    expect(body).toHaveProperty('error');
  });

  test('downstream 400 is forwarded unchanged', async ({ customerRequest }) => {
    // Shipping service requires postalCode; its 400 body has only { error }.
    // The proxy does not append requestId to forwarded downstream responses.
    const res  = await customerRequest.get('/api/shipping/rates');
    expect(res.status()).toBe(400);

    const body = await res.json();
    expect(body).toHaveProperty('error');
  });

  test('storefront returns 502 with gateway error shape when catalog fails', async ({ request }) => {
    // The storefront route generates its own 502 (not proxied), so it includes
    // the full gateway error shape plus a downstream context object.
    const res = await request.get('/api/storefront/products/does-not-exist');
    expect(res.status()).toBe(502);

    const body = await expectGatewayErrorShape(res);
    expect(body).toHaveProperty('downstream');
  });

  test('gateway-generated errors always carry requestId', async ({ request, customerRequest }) => {
    // Only errors produced by gateway middleware carry requestId.
    // Proxied downstream errors are forwarded verbatim and do not.
    const cases = [
      request.get('/api/no-such-route'),                      // notFoundHandler → 404
      request.get('/api/storefront/products/does-not-exist'), // storefront route → 502
    ];

    const responses = await Promise.all(cases);
    for (const res of responses) {
      const body = await res.json();
      expect(body).toHaveProperty('requestId');
      expect(typeof body.requestId).toBe('string');
    }
  });
});
