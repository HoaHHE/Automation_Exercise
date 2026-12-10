import type { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';

/** The /account_created page. */
export class AccountCreatedPage extends BasePage {
  readonly title: Locator;
  readonly confirmationMessage: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('account-created');
    this.confirmationMessage = page.getByText(
      'Congratulations! Your new account has been successfully created!',
    );
    this.continueButton = page.getByTestId('continue-button');
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }
}
