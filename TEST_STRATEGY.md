# Test Strategy

System under test: [automationexercise.com](https://automationexercise.com) (public demo e-commerce site).
Tooling: **Playwright + TypeScript**, Page Object Model, custom fixtures, GitHub Actions CI.

## 1. Automation scope

Focus: the core shop flow **account → cart → checkout**. These flows hurt most when broken and change least, so they give the best return on automation.

- **Account:** register, login, logout, duplicate email, wrong credentials.
- **Cart:** add several products, verify name, quantity, price and total, add the same product twice, remove a product.
- **Checkout:** full order (login, add product, checkout, verify address, pay, confirm), and a guest being asked to register or login.
- **Unit:** the price parsing helper.

Test types: positive, negative and regression UI tests, plus unit tests. The site API is used only to **create and delete test users** (setup and cleanup), not as a test target.

Browser: Chromium by default (also used in CI). Firefox and WebKit are configured and can be run with `npm run test:cross-browser`.

**Latest result:** 15 tests, 15 passed, 0 failed, 0 flaky, about 110 seconds. See `reports/latest/`.

## 2. Test cases

### Covered

Required tasks:

- **Task 1:** `TC-REG-01` register a new account, verify it is created, logout.
- **Task 2:** `TC-E2E-01` register, logout, login with the same new account, logout. `TC-LOGIN-01` login, verify username, logout.
- **Task 3:** `TC-CART-01` add 2 products, verify name, quantity and price in the cart.
- **Task 4:** `TC-CHK-01` login, add product, checkout, verify address, place order, verify the order is placed.
- **Task 5:** `TC-LOGIN-NEG-01` login with a wrong password, verify the error message.

Extra cases:

- `TC-REG-02` register with an existing email (negative).
- `TC-LOGIN-02` session persists after reload and navigation.
- `TC-LOGIN-NEG-02` login with an unregistered email (negative).
- `TC-LOGIN-NEG-03` submit an empty login form (boundary).
- `TC-CART-02` same product added twice gives quantity 2 and the correct total.
- `TC-CART-03` removing the only product leaves an empty cart.
- `TC-CHK-02` a guest who proceeds to checkout is asked to register or login.
- `UNIT-01`, `UNIT-02` price parsing, valid and invalid input.

Every test asserts **URL, text and data** where they apply (for example URL `/checkout`, the text "Account Created!", and cart data compared with the product page).

Note: the site shows **"Order Placed!"** with "Congratulations! Your order has been confirmed!", not the exact phrase "Order Placed Successfully" from the task. The test asserts the real site text. Worth confirming with the assignment author if the exact phrase matters.

### Not covered

Left out on purpose because of the 48-hour limit and to keep the suite stable:

- Product search, category and brand filters, product detail page, product reviews
- Contact Us (file upload), newsletter subscription, invoice download
- Invalid registration data (bad email format, empty required fields, short password)
- Deleting an account through the UI (cleanup uses the API)
- Mobile and responsive layouts, accessibility, performance, security
- API testing as a test target, visual regression
- Payment with an invalid card (the demo site does not validate cards)

## 3. Automation risks

- **Ads and overlays block clicks (flaky tests).** Ad requests are blocked in a shared fixture. A new ad domain may still get through.
- **Public site is outside our control** (slow pages, "queue full" overload, layout changes). Seen during development. Mitigated with `workers: 1`, retries, long timeouts and traces. A long outage still fails the run.
- **Product data changes.** No hard-coded values; data is read from the product page and compared with the cart.
- **Test data collisions.** Each test uses a random user, created and deleted through the API.
- **API used for setup may change.** The result code in the response body is checked; cleanup never throws.
- **Locators break on UI changes.** `data-qa`, roles and ids first, no absolute XPath, locators only in Page Objects. Cart and product cards use short CSS selectors.
- **Task text differs from the site** ("Order Placed Successfully" vs "Order Placed!"). Documented in section 2.

## 4. Improvements with more time

1. Cover the "not covered" list, starting with search, registration validation and invoice download.
2. Run Firefox and WebKit in a CI matrix, and add a mobile viewport.
3. Reuse login state (`storageState`) to speed up tests.
4. Add ESLint with `eslint-plugin-playwright` and a pre-commit hook.
5. Add API tests, visual regression, accessibility and performance checks.
6. Add sharding, flaky-test trend reporting and CI notifications.

## 5. Conventions

- **Locators:** `getByTestId` (`data-qa`), then `getByRole`, then id, then short CSS. No absolute XPath.
- **Assertions:** web-first and auto-waiting. No fixed sleeps.
- **Structure:** Page Objects hold locators and actions; assertions stay in the tests.
- **Naming:** `TC-<GROUP>-<NUMBER>: expected behaviour`, with tags (`@smoke`, `@negative`, `@regression`, `@unit`) for filtering.
- **Reporting:** HTML report, `execution-summary.md`, JUnit XML; CI uploads the report as an artifact.
