import type { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';

/** The /checkout page - review the address and order, then place the order. */
export class CheckoutPage extends BasePage {
  readonly deliveryAddress: Locator;
  readonly billingAddress: Locator;
  readonly commentBox: Locator;
  readonly placeOrderLink: Locator;

  constructor(page: Page) {
    super(page);
    this.deliveryAddress = page.locator('#address_delivery');
    this.billingAddress = page.locator('#address_invoice');
    this.commentBox = page.locator('textarea[name="message"]');
    this.placeOrderLink = page.getByRole('link', { name: 'Place Order' });
  }

  /** The product row in the "Review Your Order" section, found by product name. */
  reviewItem(productName: string): Locator {
    return this.page.locator('.cart_description').filter({ hasText: productName });
  }

  async addComment(comment: string): Promise<void> {
    await this.commentBox.fill(comment);
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderLink.click();
  }
}
