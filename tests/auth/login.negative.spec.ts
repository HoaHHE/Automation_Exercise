import { test, expect } from '@fixtures/test.fixture';

test.describe('TASK 5 - Negative login', () => {
  test(
    'TC-LOGIN-NEG-01: login with a wrong password shows an error message',
    { tag: ['@smoke', '@negative', '@auth'] },
    async ({ page, loginPage, registeredUser }) => {
      // Precondition: registeredUser was created via API beforehand (deleted after the test)

      await loginPage.open();
      await loginPage.login(registeredUser.email, `${registeredUser.password}_wrong`);

      await expect(loginPage.loginError).toBeVisible();
      await expect(loginPage.loginError).toHaveText('Your email or password is incorrect!');
      // Not logged in and remaining on the login page
      await expect(page).toHaveURL(/\/login$/);
      await expect(loginPage.header.loggedInAs).toBeHidden();
    },
  );

  test(
    'TC-LOGIN-NEG-02: login with an email that is not registered shows an error message',
    { tag: ['@negative', '@auth'] },
    async ({ page, loginPage }) => {
      // Precondition: the email used below does not exist on the site (unique per run)

      await loginPage.open();
      await loginPage.login(`not.registered.${Date.now()}@example.com`, 'Whatever@123');

      await expect(loginPage.loginError).toBeVisible();
      await expect(page).toHaveURL(/\/login$/);
      await expect(loginPage.header.loggedInAs).toBeHidden();
    },
  );

  test(
    'TC-LOGIN-NEG-03: submitting an empty login form is blocked by required-field validation',
    { tag: ['@negative', '@auth'] },
    async ({ page, loginPage }) => {
      // Precondition: none (no account is needed for this test)

      await loginPage.open();
      await loginPage.loginButton.click();
      // The email field is flagged as "required but empty" by the browser's own validation
      const emailMissing = await loginPage.loginEmail.evaluate(
        (el) => (el as HTMLInputElement).validity.valueMissing,
      );
      expect(emailMissing).toBe(true);
      await expect(page).toHaveURL(/\/login$/);
      await expect(loginPage.loginError).toBeHidden();
    },
  );
});
