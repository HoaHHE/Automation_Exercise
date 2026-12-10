import type { Page } from '@playwright/test';
import { HeaderComponent } from '@components/header.component';

/**
 * Parent class of every Page Object.
 * Project convention: a Page Object contains only LOCATORS and ACTIONS.
 * All assertions (expect) live in the test files so the intent of each test is easy to read.
 */
export abstract class BasePage {
  readonly header: HeaderComponent;

  constructor(protected readonly page: Page) {
    this.header = new HeaderComponent(page);
  }

  protected async goto(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async logout(): Promise<void> {
    await this.header.logoutLink.click();
  }
}
