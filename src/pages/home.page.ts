import type { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';

export class HomePage extends BasePage {
  /** Banner/slider appears only on the homepage -> an indicator that the homepage has loaded. */
  readonly slider: Locator;

  constructor(page: Page) {
    super(page);
    this.slider = page.locator('#slider');
  }

  async open(): Promise<void> {
    await this.goto('/');
  }

  async goToSignupLogin(): Promise<void> {
    await this.header.signupLoginLink.click();
  }
}
