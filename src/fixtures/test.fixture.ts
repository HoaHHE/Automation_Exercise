import { test as base, expect } from '@playwright/test';
import { AccountApi } from '@api/account.api';
import { buildUser } from '@data/user.factory';
import type { User } from '@models/models';
import { AccountCreatedPage } from '@pages/account-created.page';
import { CartPage } from '@pages/cart.page';
import { CheckoutPage } from '@pages/checkout.page';
import { HomePage } from '@pages/home.page';
import { LoginPage } from '@pages/login.page';
import { OrderConfirmationPage } from '@pages/order-confirmation.page';
import { PaymentPage } from '@pages/payment.page';
import { ProductsPage } from '@pages/products.page';
import { SignupPage } from '@pages/signup.page';
import { blockAds } from '@utils/ad-blocker';

interface Fixtures {
  homePage: HomePage;
  loginPage: LoginPage;
  signupPage: SignupPage;
  accountCreatedPage: AccountCreatedPage;
  productsPage: ProductsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  paymentPage: PaymentPage;
  orderConfirmationPage: OrderConfirmationPage;
  accountApi: AccountApi;
  /** A user that is ALREADY CREATED via the API and deleted after the test. Used for login/checkout. */
  registeredUser: User;
  /** A user that does NOT exist yet (for UI registration); cleaned up after the test if it was created. */
  newUser: User;
}

/**
 * Custom fixtures:
 *  - Overrides `page` to block ads in every test.
 *  - Provides ready-made Page Objects.
 *  - Provides independent test data for each test (no test depends on another).
 */
export const test = base.extend<Fixtures>({
  page: async ({ page }, use) => {
    await blockAds(page);
    await use(page);
  },

  homePage: async ({ page }, use) => use(new HomePage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signupPage: async ({ page }, use) => use(new SignupPage(page)),
  accountCreatedPage: async ({ page }, use) => use(new AccountCreatedPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  paymentPage: async ({ page }, use) => use(new PaymentPage(page)),
  orderConfirmationPage: async ({ page }, use) => use(new OrderConfirmationPage(page)),

  accountApi: async ({ request }, use) => use(new AccountApi(request)),

  registeredUser: async ({ accountApi }, use) => {
    const user = buildUser();
    await accountApi.createAccount(user);
    await use(user);
    await accountApi.deleteAccount(user);
  },

  newUser: async ({ accountApi }, use) => {
    const user = buildUser();
    await use(user);
    // Best-effort: delete the user if the test registered it, otherwise do nothing.
    await accountApi.deleteAccount(user);
  },
});

export { expect };
