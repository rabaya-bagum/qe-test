# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**ecommerce-api-gateway**- A Node.js/Express API gateway that fronts 8 mock ecommerce microservices. Useful for testing API gateway patterns, middleware composition, and service aggregation locally.

## Commands

```bash
# Install
npm install

# Development
npm run dev          # Gateway only (port 9090, watch mode)
npm run dev:all      # Gateway + all 8 services (watch mode, uses concurrently)
npm run dev:auth     # Gateway + auth service only
# Other service variants: dev:customers, dev:catalog, dev:inventory,
#                         dev:cart, dev:orders, dev:payments, dev:shipping

# Production
npm start            # Gateway only
npm run start:all    # All services

# Tests
npm test             # Node.js native test runner (test/ directory is currently empty)

# Generate a JWT for manual testing
bash utils/generate.jwt.token.sh
```

## Architecture

```
src/           # API gateway application
services/      # 8 standalone mock microservices + shared helpers
test/          # Test directory (empty; supertest is installed)
utils/         # Dev scripts
```

### Gateway (`src/`)

- **server.js**- HTTP server, graceful SIGINT/SIGTERM shutdown
- **app.js**- Express wiring: helmet, CORS, rate limiting, morgan, middleware chain, route mounting
- **config/index.js**- Single config object built from env vars: gateway settings, all service URLs, JWT params, public-route rules
- **middleware/request-context.js**- Stamps every request with a unique `x-request-id`
- **middleware/authenticate.js**- Optional JWT validation; skips routes marked public in config
- **middleware/error-handler.js**- Global 404 and error handlers returning JSON
- **proxy/create-service-proxy.js**- Native `fetch`-based proxy; strips hop-by-hop headers, 5s timeout, forwards request ID
- **routes/health.js**- `GET /health`- gateway status + service URL list
- **routes/storefront.js**- `GET /api/storefront/products/:productId`- aggregates catalog + inventory in parallel
- **lib/http.js**- `buildUrl()` and `fetchJson()` helpers used by aggregating routes

### Public vs. protected routes

Configured in `config/index.js`. By default `REQUIRE_AUTH=false` disables auth entirely. When enabled, these prefixes bypass JWT:
- `GET /health`
- `ANY /api/auth/*`
- `GET /api/catalog/*`
- `GET /api/inventory/*`
- `GET /api/storefront/*`

### Mock Services (`services/`)

All 8 services are thin Express apps launched by `services/run-service.js` (reads `process.argv[2]` for the service name). They share:

- **shared/mock-data.js**- In-memory data store (products, customers, inventory, carts, orders, payments) with simple accessor functions. No persistence.
- **shared/resolve-service-binding.js**- Host/port helpers
- **shared/resolve-user-id.js**- Reads `x-user-id` / `x-mock-user-id` headers

| Service   | Local port |
|-----------|-----------|
| Gateway   | 9090      |
| Auth      | 9091      |
| Customers | 9092      |
| Catalog   | 9093      |
| Inventory | 9094      |
| Cart      | 9095      |
| Orders    | 9096      |
| Payments  | 9097      |
| Shipping  | 9098      |

### Environment Variables

Copy `.env.example` to `.env` and adjust:

```
PORT / HOST                  # Gateway bind address (default 0.0.0.0:9090)
REQUIRE_AUTH=false           # Set true to enforce JWT on protected routes
JWT_SECRET / JWT_ISSUER / JWT_AUDIENCE
AUTH_SERVICE_URL … SHIPPING_SERVICE_URL   # Override if running services remotely
RATE_LIMIT_WINDOW_MS / RATE_LIMIT_MAX     # Rate limiting tuning
CORS_ORIGIN                  # Allowed origins
```

## Testing Notes

- `supertest` is available but no tests exist yet. Write integration tests against the gateway in `test/`.
- The `npm test` command uses Node.js's built-in test runner- no Jest or Mocha config needed.
- Mock services use in-memory state that resets on restart; useful for predictable test fixtures.
