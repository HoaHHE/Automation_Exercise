import type { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';
import type { CartItem } from '@models/models';
import { parsePrice } from '@utils/price';

/** The /view_cart page. */
export class CartPage extends BasePage {
  readonly rows: Locator;
  readonly emptyCartMessage: Locator;
  readonly proceedToCheckoutButton: Locator;
  /** Modal shown when a guest (not logged in) clicks Proceed To Checkout. */
  readonly checkoutModal: Locator;
  readonly registerLoginLink: Locator;

  constructor(page: Page) {
    super(page);
    this.rows = page.locator('#cart_info_table tbody tr');
    this.emptyCartMessage = page.locator('#empty_cart');
    this.proceedToCheckoutButton = page.getByText('Proceed To Checkout');
    this.checkoutModal = page.locator('#checkoutModal');
    this.registerLoginLink = this.checkoutModal.getByRole('link', { name: /Register \/ Login/i });
  }

  async open(): Promise<void> {
    await this.goto('/view_cart');
  }

  /** Reads every cart row into typed data so tests can compare it. */
  async getItems(): Promise<CartItem[]> {
    const count = await this.rows.count();
    const items: CartItem[] = [];

    for (let i = 0; i < count; i++) {
      const row = this.rows.nth(i);
      const name = (await row.locator('.cart_description h4 a').innerText()).trim();
      const priceText = (await row.locator('.cart_price p').innerText()).trim();
      const quantity = Number((await row.locator('.cart_quantity button').innerText()).trim());
      const totalText = (await row.locator('.cart_total_price').innerText()).trim();

      items.push({
        name,
        priceText,
        unitPrice: parsePrice(priceText),
        quantity,
        totalText,
        total: parsePrice(totalText),
      });
    }
    return items;
  }

  async removeItem(index: number): Promise<void> {
    await this.page.waitForLoadState('load');
    await this.rows.nth(index).locator('.cart_quantity_delete').click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.page.waitForLoadState('load');
    await this.proceedToCheckoutButton.click();
  }
}
