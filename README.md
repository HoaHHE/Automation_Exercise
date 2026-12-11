# AutomationExercise - Playwright + TypeScript E2E Suite

![Playwright E2E](https://github.com/HoaHHE/Automation_Exercise/actions/workflows/playwright.yml/badge.svg)

End-to-end UI tests for [automationexercise.com](https://automationexercise.com), built with **Playwright + TypeScript** using the **Page Object Model** and custom fixtures.

**Latest run:** 15 tests (13 UI + 2 unit), 15 passed, 0 failed, 0 flaky, Chromium. Details: [`reports/latest/execution-summary.md`](./reports/latest/execution-summary.md).

## What is covered

The five required tasks, plus a few extra cases:

- **Task 1 - Register User:** `TC-REG-01` (register, verify account created, logout). Extra: `TC-REG-02` (duplicate email).
- **Task 2 - Login User:** `TC-E2E-01` (register, logout, login with the same new account, logout) and `TC-LOGIN-01` (login, verify username, logout). Extra: `TC-LOGIN-02` (session persists).
- **Task 3 - Add Product To Cart:** `TC-CART-01` (add 2 products, verify name, quantity, price). Extra: `TC-CART-02`, `TC-CART-03`.
- **Task 4 - Checkout Flow:** `TC-CHK-01` (login, add product, checkout, verify address, place order, verify order placed). Extra: `TC-CHK-02`.
- **Task 5 - Negative Test:** `TC-LOGIN-NEG-01` (wrong password, verify error message). Extra: `TC-LOGIN-NEG-02`, `TC-LOGIN-NEG-03`.
- **Unit tests:** `UNIT-01`, `UNIT-02` for the price parsing helper.

The site shows **"Order Placed!"** after checkout, so that is the text the test asserts. Scope, risks and improvements are in [TEST_STRATEGY.md](./TEST_STRATEGY.md).

## Prerequisites

- Node.js 18.18 or newer (Node 20 LTS recommended, see `.nvmrc`)
- Git
- Internet access to https://automationexercise.com

## Setup

```bash
git clone https://github.com/HoaHHE/Automation_Exercise.git
cd Automation_Exercise
npm install
npx playwright install chromium
```

Linux or CI only: use `npx playwright install --with-deps chromium` to install system libraries as well.

## Run the tests

```bash
npm test                  # all tests, Chromium, headless
npm run test:smoke        # the 5 main tasks
npm run test:negative     # negative cases only
npm run test:headed       # watch the browser
npm run test:ui           # Playwright UI mode
npm run test:debug        # step-by-step debugger
```

Run a single test:

```bash
npx playwright test -g "TC-CHK-01" --project=chromium
```

Windows PowerShell: if `npm` is blocked by the execution policy, use `npm.cmd` and `npx.cmd` instead, and quote tags, for example `--grep "@smoke"`.

## Reports

Open the HTML report of the last run:

```bash
npm run report
```

Generate the execution report (summary table with Pass/Fail/Time and a copy of the HTML report):

```bash
npm test
npm run report:publish
```

Output is written to `reports/latest/`:

- `execution-summary.md` - result and duration of every test
- `html-report/` - HTML report (open with `npx playwright show-report reports/latest/html-report`)
- `screenshots/` - screenshots of the report

## CI

GitHub Actions workflow: [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml). It runs on push, pull request, manually, and daily. Steps: install, type check, format check, run tests, build summary, upload the HTML report as an artifact.

## Project structure

```
.
├── .github/workflows/     # CI pipeline
├── reports/latest/        # Execution report
├── scripts/               # Report publishing script
├── src/
│   ├── api/               # Create/delete user through the site API (setup and cleanup)
│   ├── components/        # Shared UI parts (header)
│   ├── data/              # Test data factories
│   ├── fixtures/          # Custom Playwright fixtures
│   ├── models/            # TypeScript types
│   ├── pages/             # Page Objects (locators and actions, no assertions)
│   └── utils/             # Price parser, ad blocker
├── tests/
│   ├── auth/              # Register, login, negative login
│   ├── cart/              # Add to cart
│   ├── checkout/          # Checkout
│   └── unit/              # Logic tests, no browser
├── playwright.config.ts
├── README.md
└── TEST_STRATEGY.md
```

## Design notes

- **Stable locators:** `data-qa` test ids, roles and ids first, then short CSS. No absolute XPath.
- **Assertions:** web-first, covering URL, text and data. Expected values are not hard-coded: product data is read from the product page and compared with the cart, and the checkout address is compared with the user that was just created.
- **Independent tests:** each test gets its own random user (created through the API and deleted afterwards), so tests can run in any order.
- **No fixed sleeps:** only Playwright auto-waiting.
- **Ads blocked:** the site shows full-screen ads that block clicks, so ad requests are blocked in a shared fixture.

## Troubleshooting

- `Executable doesn't exist`: run `npx playwright install chromium`.
- Timeouts or "heavy load (queue full)": the public site is sometimes slow. The config uses one worker and retries; wait a few minutes and run again.
- A locator no longer matches after a site change: fix it in the related Page Object under `src/pages/`; the tests do not need to change.
