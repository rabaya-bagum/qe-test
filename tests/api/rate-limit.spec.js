'use strict';

const { test, expect } = require('../fixtures');

test.describe('Rate limiting', () => {
  test('responses include standard RateLimit headers', async ({ request }) => {
    const res = await request.get('/health');
    expect(res.status()).toBe(200);

    const headers = res.headers();
    // express-rate-limit v7 with standardHeaders:true, legacyHeaders:false
    // emits draft-7 lowercase header names
    expect(headers).toHaveProperty('ratelimit-limit');
    expect(headers).toHaveProperty('ratelimit-remaining');
    expect(Number(headers['ratelimit-limit'])).toBeGreaterThan(0);
    expect(Number(headers['ratelimit-remaining'])).toBeGreaterThanOrEqual(0);
  });

  test('ratelimit-remaining decrements across requests', async ({ request }) => {
    const first  = await request.get('/health');
    const second = await request.get('/health');

    const remainingAfterFirst  = Number(first.headers()['ratelimit-remaining']);
    const remainingAfterSecond = Number(second.headers()['ratelimit-remaining']);

    expect(remainingAfterSecond).toBeLessThan(remainingAfterFirst);
  });

  // Requires RATE_LIMIT_MAX set to a small number (e.g. RATE_LIMIT_MAX=5).
  // Run with: RATE_LIMIT_MAX=5 npx playwright test tests/api/rate-limit.spec.js
  test('returns 429 with error body when limit is exceeded', async ({ request }) => {
    const max = Number(process.env.RATE_LIMIT_MAX ?? 200);
    test.skip(max > 20, 'Set RATE_LIMIT_MAX=5 and restart the gateway to run this test');

    const responses = await Promise.all(
      Array.from({ length: max + 1 }, () => request.get('/health'))
    );

    const statuses = responses.map(r => r.status());
    expect(statuses).toContain(429);

    const limited = responses.find(r => r.status() === 429);
    const body    = await limited.json();
    expect(body).toHaveProperty('error', 'Rate limit exceeded');
    expect(body).toHaveProperty('requestId');
  });
});
