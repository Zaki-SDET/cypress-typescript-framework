# Cypress + TypeScript | Order testing

[![Cypress](https://github.com/Zaki-SDET/cypress-typescript-framework/actions/workflows/tests.yml/badge.svg)](https://github.com/Zaki-SDET/cypress-typescript-framework/actions/workflows/tests.yml)

A small, runnable example of how I structure UI and API automation. The application is a fictional stationery store. Everything runs on loopback with synthetic orders, no accounts, credentials or third-party test services.

## Run locally

Use Node 22.15+ and npm. The first install downloads the Cypress binary.

```sh
git clone https://github.com/Zaki-SDET/cypress-typescript-framework.git
cd cypress-typescript-framework
npm ci
npm test
```

| Command | Purpose |
| --- | --- |
| `npm test` | Type-check, run Node service checks, then run all 23 cases in Electron |
| `npm run open` | Explore specs in the interactive Cypress runner |
| `npm run test:api` | Run 10 API cases |
| `npm run test:ui` | Run 3 checkout cases |
| `npm run test:chrome` | Run all suites in installed Chrome |
| `npm start` | Explore the store manually at http://127.0.0.1:4173 |

## Start with the retry scenario

[Checkout spec](cypress/e2e/ui/checkout.cy.ts) simulates a 503 on exactly one request. The test checks that the form keeps its quantity and shows an actionable error. On retry, the request reaches the local service and the receipt must show $25.98. The happy path also reads the saved order through the API so a convincing but incorrect UI cannot pass on its own.

[Order API spec](cypress/e2e/api/orders.cy.ts) checks both valid quantity boundaries, invalid types and ranges, missing products and orders, and a duplicate cancellation. Expected totals are explicit examples in cents, independent of the application’s pricing logic.

## Design decisions

- [Runner](runner.mjs) starts a fresh in-memory service on an OS-assigned port, waits for the listening event, and closes it on exit. Parallel runs use separate stores.
- [Order client and factory](cypress/support/orders.ts) create new data per test. Negative requests explicitly allow non-2xx responses and verify status and error codes. No test relies on execution order.
- [Checkout actions](cypress/support/checkout.ts) keep selectors and interactions together. Assertions stay in specs. The only global command is a typed query for stable data attributes.
- Network aliases and retryable DOM assertions replace fixed delays. Only the controlled outage is stubbed.
- [CI](.github/workflows/tests.yml) runs Electron and Chrome separately on pushes and pull requests. Download the matching results artifact for JUnit XML and failure screenshots. One headless retry is allowed. Skipped, pending, empty or failed runs fail the job.

## Extend it

Add a domain client and factory under `cypress/support`, then add a spec under `cypress/e2e/api` or `cypress/e2e/ui`. For a different application, replace the demo startup in the runner and update the client paths and selectors. The demo store is ephemeral and intended only for local testing.

Built by [Ahmad Zaki](https://github.com/Zaki-SDET) · [Portfolio](https://zaki-sdet.io)

## Performance and quality gates

Run `npm run perf:smoke` for five iterations or `npm run perf:load` for a 50-second ramp up to five virtual users and back down. Install k6 locally or use Docker with host networking on Linux. Leave port 4173 free. The script starts and stops its own server.

Each iteration creates, reads and cancels an order. Checks cover IDs, totals and state. The smoke run must complete at least one iteration with all checks passing, less than 1% failed HTTP requests, p95 request time below 500 ms and p95 lifecycle time below 1.2 seconds. These are example budgets for the local demo. They are not production benchmarks. Results go to `reports/k6-smoke.json` or `reports/k6-load.json`.

[CircleCI](.circleci/config.yml) defines independent Cypress and performance jobs. GitHub Actions runs the same smoke gate alongside the browser matrix. The longer profile is opt-in. No cloud recording key is needed.

## Choosing a suite

| Command | Scope |
| --- | --- |
| `npm run test:smoke` | Form readiness and service availability |
| `npm run test:sanity` | Focused recheck of quantity correction and duplicate submission |
| `npm run test:integration` | UI creation, API cancellation, persistence and order isolation |
| `npm run test:display` | Overflow, bounds and control sizes at 320, 768 and 1440 px |
| `npm run test:accessibility` | axe-core scans of initial and error states plus keyboard navigation |
| `npm run test:regression` | All seven Cypress suites in Electron |

Display checks assert geometry, without pixel baselines. Automated accessibility checks cover a subset of WCAG 2.1 A and AA. Manual keyboard, zoom and screen reader review remain important.
