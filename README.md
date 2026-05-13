# PractiSoftware E2E

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Status](https://img.shields.io/badge/status-in%20development-yellow)

Practice Playwright end-to-end test suite for `https://practicesoftwaretesting.com/`, built with Node.js and TypeScript for QA engineers and developers who want stable examples of browser automation.

Stack: Node.js, TypeScript, Playwright. Audience: people practicing or reviewing E2E automation patterns. Status: in development. Interface: CLI test suite.

## Why / Problem it solves

This project exists to practice real browser automation against a public demo shop without needing to build a sample app first. It gives you a small but realistic Playwright suite with page objects, reusable test data, and coverage for login, catalog browsing, cart behavior, and checkout. It is a practice project, not a production checkout system or a reusable npm library.

## Quickstart

You should be able to clone the repo and see a passing smoke flow in under five minutes.

```bash
npm install
npx playwright install chromium
npm run test:e2e:smoke
```

That runs the smoke coverage in Chromium against the public demo site.

[SCREENSHOT]

Useful follow-up commands:

```bash
npm run typecheck
npm run test:e2e:report
```

## Real usage examples

Run the smoke suite to verify the main user journeys:

```bash
npm run test:e2e:smoke
```

Run only the checkout coverage in WebKit when you want to validate the trickiest flow in another browser:

```bash
npx playwright test tests/checkout.spec.ts --project=webkit
```

Run a single spec in headed mode while debugging selectors or page timing:

```bash
npx playwright test tests/product-cart.spec.ts --headed
```

Open the interactive Playwright UI when you want to inspect tests step by step:

```bash
npm run test:e2e:ui
```

## Configuration

No project-specific environment variables are required for the default setup.

| Variable | Required | Default | What it does |
| --- | --- | --- | --- |
| `CI` | No | unset | When set, Playwright uses CI-safe behavior such as stricter `forbidOnly` and one retry. |

Demo account used by the suite:

| Setting | Value |
| --- | --- |
| Email | `customer@practicesoftwaretesting.com` |
| Password | `welcome01` |

## How to contribute

1. Keep this as a practice repo: prefer readable, stable tests over clever abstractions.
2. Reuse the existing page objects in `pages/` before adding new selectors directly in specs.
3. Add or update test data in `test-data/` instead of hardcoding values in multiple tests.
4. Run `npm run typecheck` and `npx playwright test` before opening a change.
5. Document any new flow, assumption, or known flake in this README.

## License

No license file is included in this repository yet.
