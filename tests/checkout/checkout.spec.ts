import { test, expect } from '@fixtures/test.fixture';
import { buildPaymentCard } from '@data/payment.data';

test.describe('TASK 4 - Checkout Flow', () => {
  test(
    'TC-CHK-01: login, add product, checkout, verify address and place order',
    { tag: ['@smoke', '@checkout'] },
    async ({
      page,
      loginPage,
      productsPage,
      cartPage,
      checkoutPage,
      paymentPage,
      orderConfirmationPage,
      registeredUser: user,
    }) => {
      // Precondition: registeredUser was created via API beforehand (deleted after the test), and the cart is empty

      await test.step('Login', async () => {
        await loginPage.open();
        await loginPage.login(user.email, user.password);
        await expect(loginPage.header.loggedInUsername).toHaveText(user.name);
      });

      // Expected product values are read from the product list page, not hard-coded
      await productsPage.open();
      const product = await productsPage.getProductInfo(0);

      await test.step('Add a product and go to the cart', async () => {
        await productsPage.addToCart(0);
        await productsPage.viewCartFromModal();
        await expect(page).toHaveURL(/\/view_cart$/);
        await expect(cartPage.rows).toHaveCount(1);
      });

      await test.step('Proceed to checkout', async () => {
        await cartPage.proceedToCheckout();
        await expect(page).toHaveURL(/\/checkout$/);
      });

      await test.step('Verify delivery & billing address match the registered account', async () => {
        for (const address of [checkoutPage.deliveryAddress, checkoutPage.billingAddress]) {
          await expect(address).toContainText(user.firstName);
          await expect(address).toContainText(user.lastName);
          await expect(address).toContainText(user.company);
          await expect(address).toContainText(user.address1);
          await expect(address).toContainText(user.address2);
          await expect(address).toContainText(user.city);
          await expect(address).toContainText(user.state);
          await expect(address).toContainText(user.zipcode);
          await expect(address).toContainText(user.country);
          await expect(address).toContainText(user.mobileNumber);
        }
      });

      await test.step('Verify the order review lists the selected product', async () => {
        await expect(checkoutPage.reviewItem(product.name)).toBeVisible();
      });

      await test.step('Add a comment and place the order', async () => {
        await checkoutPage.addComment('Automated order - please do not ship.');
        await checkoutPage.placeOrder();
        await expect(page).toHaveURL(/\/payment$/);
      });

      await test.step('Pay with a test card', async () => {
        await paymentPage.payAndConfirm(buildPaymentCard(`${user.firstName} ${user.lastName}`));
      });

      await test.step('Verify the order is placed successfully', async () => {
        await expect(page).toHaveURL(/\/payment_done\//);
        await expect(orderConfirmationPage.title).toHaveText(/Order Placed!/i);
        await expect(orderConfirmationPage.confirmationMessage).toBeVisible();
      });
    },
  );

  test(
    'TC-CHK-02: a guest who proceeds to checkout is asked to register or login',
    { tag: ['@regression', '@checkout'] },
    async ({ page, productsPage, cartPage }) => {
      // Precondition: guest session (not logged in) with an empty cart

      await productsPage.open();
      await productsPage.addToCart(0);
      await productsPage.viewCartFromModal();

      await cartPage.proceedToCheckout();

      await expect(cartPage.checkoutModal).toBeVisible();
      await cartPage.registerLoginLink.click();
      await expect(page).toHaveURL(/\/login$/);
    },
  );
});
