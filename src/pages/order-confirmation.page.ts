import type { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';

/** Page /payment_done/<amount> - confirmation of successful order. */
export class OrderConfirmationPage extends BasePage {
  readonly title: Locator;
  readonly confirmationMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('order-placed');
    this.confirmationMessage = page.getByText(/Congratulations! Your order has been confirmed!/i);
  }
}
