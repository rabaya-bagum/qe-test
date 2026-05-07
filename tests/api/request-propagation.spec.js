'use strict';

const { test, expect } = require('../fixtures');

test.describe('Request propagation', () => {
  test('gateway sets x-request-id on every response', async ({ request }) => {
    const res = await request.get('/health');
    expect(res.status()).toBe(200);

    const requestId = res.headers()['x-request-id'];
    expect(requestId).toBeTruthy();
    // UUID v4 pattern
    expect(requestId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  });

  test('client-supplied x-request-id is echoed back in the response', async ({ request }) => {
    const clientId = '550e8400-e29b-41d4-a716-446655440000';

    const res = await request.get('/health', {
      headers: { 'x-request-id': clientId },
    });

    expect(res.headers()['x-request-id']).toBe(clientId);
  });

  test('JWT claims flow through to downstream: /api/customers/me returns the token subject', async ({ authedRequest, USERS }) => {
    // The proxy reads payload.sub from the verified JWT, writes it as x-user-id,
    // and the customers service uses that header to resolve the profile.
    const res  = await authedRequest.get('/api/customers/me');
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body).toHaveProperty('id', USERS.CUSTOMER.id);
    expect(body).toHaveProperty('email', USERS.CUSTOMER.email);
  });
});
