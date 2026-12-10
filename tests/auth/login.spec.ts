import { test, expect } from '@fixtures/test.fixture';

test.describe('TASK 2 - Login User', () => {
  test(
    'TC-LOGIN-01: login with a valid account, verify username is shown, then logout',
    { tag: ['@smoke', '@auth'] },
    async ({ page, loginPage, registeredUser }) => {
      // Precondition: registeredUser was created via API beforehand (deleted after the test)

      await test.step('Open the login page', async () => {
        await loginPage.open();
        await expect(loginPage.loginHeading).toBeVisible();
      });

      await test.step('Login with the account', async () => {
        await loginPage.login(registeredUser.email, registeredUser.password);
      });

      await test.step('Verify login succeeded and the username is displayed', async () => {
        await expect(page).toHaveURL((url) => url.pathname === '/');
        await expect(loginPage.header.loggedInAs).toBeVisible();
        await expect(loginPage.header.loggedInUsername).toHaveText(registeredUser.name);
        await expect(loginPage.header.logoutLink).toBeVisible();
        await expect(loginPage.header.signupLoginLink).toBeHidden();
      });

      await test.step('Logout and verify the session ended', async () => {
        await loginPage.logout();
        await expect(page).toHaveURL(/\/login$/);
        await expect(loginPage.header.loggedInAs).toBeHidden();
        await expect(loginPage.header.signupLoginLink).toBeVisible();
      });
    },
  );

  test(
    'TC-LOGIN-02: session persists after reload and navigation',
    { tag: ['@regression', '@auth'] },
    async ({ page, loginPage, productsPage, registeredUser }) => {
      // Precondition: registeredUser was created via API beforehand (deleted after the test)

      await loginPage.open();
      await loginPage.login(registeredUser.email, registeredUser.password);
      await expect(loginPage.header.loggedInUsername).toHaveText(registeredUser.name);

      await page.reload();
      await expect(loginPage.header.loggedInUsername).toHaveText(registeredUser.name);

      await productsPage.open();
      await expect(page).toHaveURL(/\/products$/);
      await expect(productsPage.header.loggedInUsername).toHaveText(registeredUser.name);
    },
  );
});
