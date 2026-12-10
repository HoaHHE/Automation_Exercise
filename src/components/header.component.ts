import type { Locator, Page } from '@playwright/test';

/**
 * Navigation bar shared by every page. Extracted into a component so that Page Objects
 * do not repeat the header locators.
 * Locators use href because it is more stable than text/icons (the text contains extra
 * whitespace and the links carry icons).
 */
export class HeaderComponent {
  readonly root: Locator;
  readonly homeLink: Locator;
  readonly productsLink: Locator;
  readonly cartLink: Locator;
  readonly signupLoginLink: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  /** The "Logged in as <username>" link. */
  readonly loggedInAs: Locator;
  /** The bold username part inside "Logged in as". */
  readonly loggedInUsername: Locator;

  constructor(page: Page) {
    this.root = page.locator('#header, header').first();
    this.homeLink = this.root.locator('a[href="/"]').first();
    this.productsLink = this.root.locator('a[href="/products"]');
    this.cartLink = this.root.locator('a[href="/view_cart"]').first();
    this.signupLoginLink = this.root.locator('a[href="/login"]');
    this.logoutLink = this.root.locator('a[href="/logout"]');
    this.deleteAccountLink = this.root.locator('a[href="/delete_account"]');
    this.loggedInAs = this.root.locator('a', { hasText: /Logged in as/i });
    this.loggedInUsername = this.loggedInAs.locator('b');
  }
}
