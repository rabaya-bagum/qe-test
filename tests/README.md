# Test Suite- Ecommerce API Gateway

This document covers the Playwright test suite for the ecommerce API gateway described in [README.md](./README.md).

---

## Test approach

The suite uses **Playwright's `APIRequestContext`** to test the gateway as a black box over HTTP. No internal modules are imported- every assertion is made against real HTTP responses exactly as a client would see them.

### What is tested

| Area | File |
|---|---|
| Gateway health and service registry | `tests/api/health.spec.js` |
| Auth- login, bad credentials, JWT acceptance | `tests/api/auth.spec.js` |
| Catalog- list, get by ID, search, filter | `tests/api/catalog.spec.js` |
| Inventory- availability, unknown product | `tests/api/inventory.spec.js` |
| Storefront- aggregated catalog + inventory response | `tests/api/storefront.spec.js` |
| Cart- read, add item, validation | `tests/api/cart.spec.js` |
| Orders- list, get, 404, create | `tests/api/orders.spec.js` |
| Payments- authorize, validation | `tests/api/payments.spec.js` |
| Shipping- rates, missing param, create shipment | `tests/api/shipping.spec.js` |
| Header propagation- `x-request-id`, JWT claims → downstream | `tests/api/request-propagation.spec.js` |
| Rate limiting- standard headers, decrement, 429 | `tests/api/rate-limit.spec.js` |
| End-to-end checkout flow | `tests/api/e2e-flow.spec.js` |
| Error propagation- gateway vs downstream error shapes | `tests/api/error-propagation.spec.js` |

### Assumptions

- All tests run against the gateway on `http://localhost:9090`. The gateway and all 8 mock services must be running before tests start.
- Mock services use in-memory state that resets on restart. Tests are written against the seeded data (products `sku-123 / sku-456 / sku-789`, order `12345`, users `user-123` and `user-admin`).
- The default configuration (`REQUIRE_AUTH=false`) is assumed unless stated otherwise. Two tests are explicitly gated behind environment flags and skip themselves when those conditions are not met.
- Tests call concrete endpoint paths through the gateway; they do not call downstream services directly.

---

## Install dependencies

```bash
npm install
npx playwright install chromium
```

> `chromium` is retained as a dependency by Playwright even though no browser tests exist. Installing it avoids config warnings.

---

## Run the tests

### Single command- default mode (`REQUIRE_AUTH=false`)

Start all services, then run the suite:

```bash
npm run start:all
```

In a second terminal:

```bash
npm run test:e2e
```

**Expected result:** 38 tests pass, 2 skipped.

---

### Run with auth enforcement enabled (`REQUIRE_AUTH=true`)

1. Edit `.env`- set `REQUIRE_AUTH=true`
2. Restart services (gateway picks up the change):
   ```bash
   npm run start:all
   ```
3. Run tests, passing the flag so the skipped test activates:
   ```bash
   REQUIRE_AUTH=true npm run test:e2e
   ```

**Expected result:** 39 tests pass, 1 skipped.

---

### Run with rate limit enforcement enabled

1. Edit `.env`- set `RATE_LIMIT_MAX=5`
2. Restart the gateway
3. Run tests:
   ```bash
   RATE_LIMIT_MAX=5 npm run test:e2e
   ```

**Expected result:** 39 tests pass, 1 skipped.

---

### Run a single spec

```bash
npx playwright test tests/api/e2e-flow.spec.js --reporter=list
```

### View the HTML report after any run

```bash
npx playwright show-report
```

---

## Test design

All specs import `{ test, expect }` from `tests/fixtures/index.js` instead of `@playwright/test` directly. The fixture layer provides:

| Fixture | What it gives the test |
|---|---|
| `customerRequest` | `APIRequestContext` with `x-mock-user-id: user-123` pre-set- used for protected endpoints in `REQUIRE_AUTH=false` mode |
| `authedRequest` | `APIRequestContext` with `Authorization: Bearer <token>` and `x-mock-user-id`- used to test JWT acceptance |
| `authToken` | Raw JWT string obtained by logging in once per test |
| `USERS / PRODUCTS / ORDERS / ADDRESSES` | Typed test-data constants from `tests/data/constants.js` |

All test data (user IDs, product IDs, credentials, addresses) lives in one file- `tests/data/constants.js`. Changing a seed value there updates every spec automatically.

---

## Skipped tests and how to activate them

| Test | File | How to activate |
|---|---|---|
| `protected route without token returns 401` | `auth.spec.js` | Set `REQUIRE_AUTH=true` in `.env`, restart gateway, run with `REQUIRE_AUTH=true npm run test:e2e` |
| `returns 429 with error body when limit is exceeded` | `rate-limit.spec.js` | Set `RATE_LIMIT_MAX=5` in `.env`, restart gateway, run with `RATE_LIMIT_MAX=5 npm run test:e2e` |

---

## Limitations and known gaps

**Mock services reset on restart.**
All downstream services use in-memory state. Tests that create orders or add cart items leave state behind for the duration of the process. Running the suite repeatedly in a single server session may see accumulated cart/order state. Restart `npm run start:all` between runs for a clean slate.

**Payment mock only resolves seeded orders.**
The payments service can only authorize the pre-seeded order (`12345`). The end-to-end flow test creates a real order but then authorizes payment against the seed ID, since the payments mock has no access to dynamically created orders.

**No negative auth tests for individual downstream services.**
Auth enforcement (`REQUIRE_AUTH`) is a gateway concern. The mock services themselves do not validate tokens- they trust whatever headers the gateway forwards. Tests confirm the gateway blocks unauthenticated requests; they do not test what would happen if a client bypassed the gateway.

**No service-unavailability tests.**
The test suite does not simulate a downstream service going down mid-run. The storefront 502 test covers one known failure path (unknown product), but arbitrary network failures to downstream services are not tested.

**Rate limit window is shared across the test run.**
All tests share the same rate limit window. If `RATE_LIMIT_MAX` is set very low, non-rate-limit tests may start receiving 429s. Keep `RATE_LIMIT_MAX` ≥ 50 for normal test runs.

**`REQUIRE_AUTH=true` requires a gateway restart.**
The gateway reads `REQUIRE_AUTH` at startup from `.env`. Changing it requires restarting the gateway process- it is not reloaded at runtime.
