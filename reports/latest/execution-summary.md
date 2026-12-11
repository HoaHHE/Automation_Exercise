# Execution Summary

- Generated: 2026-12-11T05:42:27.910Z
- Base URL: https://automationexercise.com
- Total: **15** | Passed: **15** | Failed: **0** | Flaky: **0** | Skipped: **0**
- Wall-clock duration: **110.0s**

| # | Test | Project | Result | Time | Retries |
|---|------|---------|--------|------|---------|
| 1 | auth\login.negative.spec.ts › TASK 5 - Negative login › TC-LOGIN-NEG-01: login with a wrong password shows an error message | chromium | PASS | 8.1s | 0 |
| 2 | auth\login.negative.spec.ts › TASK 5 - Negative login › TC-LOGIN-NEG-02: login with an email that is not registered shows an error message | chromium | PASS | 3.2s | 0 |
| 3 | auth\login.negative.spec.ts › TASK 5 - Negative login › TC-LOGIN-NEG-03: submitting an empty login form is blocked by required-field validation | chromium | PASS | 2.1s | 0 |
| 4 | auth\login.spec.ts › TASK 2 - Login User › TC-LOGIN-01: login with a valid account, verify username is shown, then logout | chromium | PASS | 11.3s | 0 |
| 5 | auth\login.spec.ts › TASK 2 - Login User › TC-LOGIN-02: session persists after reload and navigation | chromium | PASS | 10.0s | 0 |
| 6 | auth\register-login.spec.ts › TASK 1 + 2 - Register then login with the new account › TC-E2E-01: register a new account, logout, then login with that same account | chromium | PASS | 16.2s | 0 |
| 7 | auth\register.spec.ts › TASK 1 - Register User › TC-REG-01: register a new account, verify it is created, then logout | chromium | PASS | 11.1s | 0 |
| 8 | auth\register.spec.ts › TASK 1 - Register User › TC-REG-02: signing up with an already registered email shows an error | chromium | PASS | 4.3s | 0 |
| 9 | cart\add-to-cart.spec.ts › TASK 3 - Add Product To Cart › TC-CART-01: add 2 products and verify name, quantity and price in the cart | chromium | PASS | 8.4s | 0 |
| 10 | cart\add-to-cart.spec.ts › TASK 3 - Add Product To Cart › TC-CART-02: adding the same product twice increases quantity and total | chromium | PASS | 5.5s | 0 |
| 11 | cart\add-to-cart.spec.ts › TASK 3 - Add Product To Cart › TC-CART-03: removing the only product leaves the cart empty | chromium | PASS | 5.4s | 0 |
| 12 | checkout\checkout.spec.ts › TASK 4 - Checkout Flow › TC-CHK-01: login, add product, checkout, verify address and place order | chromium | PASS | 13.0s | 0 |
| 13 | checkout\checkout.spec.ts › TASK 4 - Checkout Flow › TC-CHK-02: a guest who proceeds to checkout is asked to register or login | chromium | PASS | 6.1s | 0 |
| 14 | unit\price.spec.ts › parsePrice helper › UNIT-01: parses plain and formatted prices | chromium | PASS | 0.0s | 0 |
| 15 | unit\price.spec.ts › parsePrice helper › UNIT-02: throws a clear error for text without digits | chromium | PASS | 0.0s | 0 |
