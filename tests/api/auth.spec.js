'use strict';

const { test, expect } = require('../fixtures');

test.describe('Auth endpoints', () => {
  test('valid credentials return accessToken', async ({ request, USERS }) => {
    const res = await request.post('/api/auth/login', {
      data: { email: USERS.CUSTOMER.email, password: USERS.CUSTOMER.password },
    });
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(typeof body.accessToken).toBe('string');
    expect(body.accessToken.length).toBeGreaterThan(0);
  });

  test('wrong password returns 401', async ({ request, USERS }) => {
    const res = await request.post('/api/auth/login', {
      data: { email: USERS.CUSTOMER.email, password: 'wrong-password' },
    });
    expect(res.status()).toBe(401);
  });

  test('unknown email returns 401', async ({ request }) => {
    const res = await request.post('/api/auth/login', {
      data: { email: 'nobody@example.com', password: 'any' },
    });
    expect(res.status()).toBe(401);
  });

  test('JWT from login is accepted on protected routes', async ({ authedRequest, USERS }) => {
    const res  = await authedRequest.get('/api/customers/me');
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body).toHaveProperty('id', USERS.CUSTOMER.id);
    expect(body).toHaveProperty('email', USERS.CUSTOMER.email);
  });

  // Requires REQUIRE_AUTH=true in .env and gateway restart.
  test('protected route without token returns 401', async ({ request }) => {
    test.skip(
      process.env.REQUIRE_AUTH !== 'true',
      'Set REQUIRE_AUTH=true in .env and restart the gateway to enable this test'
    );

    const res = await request.get('/api/customers/me');
    expect(res.status()).toBe(401);
  });
});
