'use strict';

const { test: base, expect } = require('@playwright/test');
const { USERS, PRODUCTS, ORDERS, ADDRESSES } = require('../data/constants');

const test = base.extend({
  // APIRequestContext with the customer user header pre-set (for REQUIRE_AUTH=false mode).
  // Tests receive a real APIRequestContext- .get(), .post(), etc. work identically.
  customerRequest: async ({ playwright, baseURL }, use) => {
    const ctx = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: { 'x-mock-user-id': USERS.CUSTOMER.id },
    });
    await use(ctx);
    await ctx.dispose();
  },

  // APIRequestContext with both the JWT bearer token and the customer user header.
  authedRequest: async ({ playwright, baseURL, authToken }, use) => {
    const ctx = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: {
        'Authorization':  `Bearer ${authToken}`,
        // Required when REQUIRE_AUTH=false (default): the gateway skips JWT validation
        // entirely, so it never extracts x-user-id from token claims. Without this header
        // downstream services receive no user identity. When REQUIRE_AUTH=true the gateway
        // sets x-user-id from payload.sub itself, making this header redundant but harmless.
        'x-mock-user-id': USERS.CUSTOMER.id,
      },
    });
    await use(ctx);
    await ctx.dispose();
  },

  // Logs in once per test and yields the raw JWT string.
  authToken: async ({ request }, use) => {
    const res = await request.post('/api/auth/login', {
      data: { email: USERS.CUSTOMER.email, password: USERS.CUSTOMER.password },
    });
    const { accessToken } = await res.json();
    await use(accessToken);
  },

  // Test-data constants injected as fixtures so specs never import from two places.
  USERS:     async ({}, use) => { await use(USERS);     },
  PRODUCTS:  async ({}, use) => { await use(PRODUCTS);  },
  ORDERS:    async ({}, use) => { await use(ORDERS);    },
  ADDRESSES: async ({}, use) => { await use(ADDRESSES); },
});

module.exports = { test, expect };
