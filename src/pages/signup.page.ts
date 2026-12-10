import type { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';
import type { User } from '@models/models';

/** /signup page - "Enter Account Information" form. */
export class SignupPage extends BasePage {
  readonly heading: Locator;
  readonly createAccountButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: /Enter Account Information/i });
    this.createAccountButton = page.getByTestId('create-account');
  }

  async fillAccountInformation(user: User): Promise<void> {
    const p = this.page;

    await p.locator(user.title === 'Mr' ? '#id_gender1' : '#id_gender2').check();
    await p.locator('#password').fill(user.password);
    await p.locator('#days').selectOption(user.birthDate.day);
    await p.locator('#months').selectOption(user.birthDate.month);
    await p.locator('#years').selectOption(user.birthDate.year);
    await p.locator('#newsletter').check();
    await p.locator('#optin').check();

    await p.locator('#first_name').fill(user.firstName);
    await p.locator('#last_name').fill(user.lastName);
    await p.locator('#company').fill(user.company);
    await p.locator('#address1').fill(user.address1);
    await p.locator('#address2').fill(user.address2);
    await p.locator('#country').selectOption(user.country);
    await p.locator('#state').fill(user.state);
    await p.locator('#city').fill(user.city);
    await p.locator('#zipcode').fill(user.zipcode);
    await p.locator('#mobile_number').fill(user.mobileNumber);
  }

  async submit(): Promise<void> {
    await this.createAccountButton.click();
  }

  async register(user: User): Promise<void> {
    await this.fillAccountInformation(user);
    await this.submit();
  }
}
