import { test, expect } from '@fixtures/test.fixture';

test.describe('TASK 3 - Add Product To Cart', () => {
  test(
    'TC-CART-01: add 2 products and verify name, quantity and price in the cart',
    { tag: ['@smoke', '@cart'] },
    async ({ page, productsPage, cartPage }) => {
      // Precondition: guest session with an empty cart (each test gets a fresh browser session)

      await productsPage.open();

      // Expected values are read from the product list page, NOT hard-coded,
      // so the test does not break when the site changes product names or prices
      const first = await productsPage.getProductInfo(0);
      const second = await productsPage.getProductInfo(1);

      await test.step('Add the first product and keep shopping', async () => {
        await productsPage.addToCart(0);
        await productsPage.continueShopping();
      });

      await test.step('Add the second product and open the cart', async () => {
        await productsPage.addToCart(1);
        await productsPage.viewCartFromModal();
        await expect(page).toHaveURL(/\/view_cart$/);
      });

      await test.step('Verify cart content: name, price, quantity, total', async () => {
        await expect(cartPage.rows).toHaveCount(2);
        const items = await cartPage.getItems();

        for (const [index, expected] of [first, second].entries()) {
          const actual = items[index];
          expect(actual.name, `row ${index + 1} name`).toBe(expected.name);
          expect(actual.priceText, `row ${index + 1} price`).toBe(expected.priceText);
          expect(actual.quantity, `row ${index + 1} quantity`).toBe(1);
          expect(actual.total, `row ${index + 1} total`).toBe(expected.unitPrice * 1);
        }
      });
    },
  );

  test(
    'TC-CART-02: adding the same product twice increases quantity and total',
    { tag: ['@regression', '@cart'] },
    async ({ productsPage, cartPage }) => {
      // Precondition: guest session with an empty cart

      await productsPage.open();
      const product = await productsPage.getProductInfo(0);

      await productsPage.addToCart(0);
      await productsPage.continueShopping();
      await productsPage.addToCart(0);
      await productsPage.viewCartFromModal();

      await expect(cartPage.rows).toHaveCount(1);
      const [item] = await cartPage.getItems();
      expect(item.name).toBe(product.name);
      expect(item.quantity).toBe(2);
      expect(item.total).toBe(product.unitPrice * 2);
    },
  );

  test(
    'TC-CART-03: removing the only product leaves the cart empty',
    { tag: ['@regression', '@cart'] },
    async ({ productsPage, cartPage }) => {
      // Precondition: guest session with an empty cart

      await productsPage.open();
      await productsPage.addToCart(0);
      await productsPage.viewCartFromModal();
      await expect(cartPage.rows).toHaveCount(1);

      await cartPage.removeItem(0);

      await expect(cartPage.emptyCartMessage).toBeVisible();
      await expect(cartPage.emptyCartMessage).toContainText('Cart is empty!');
    },
  );
});
