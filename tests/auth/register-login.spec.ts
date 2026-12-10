import { test, expect } from '@fixtures/test.fixture';

test.describe('TASK 1 + 2 - Register then login with the new account', () => {
  test(
    'TC-E2E-01: register a new account, logout, then login with that same account',
    { tag: ['@smoke', '@auth'] },
    async ({ page, homePage, loginPage, signupPage, accountCreatedPage, newUser }) => {
      // Precondition: newUser's email is not registered yet (the account is deleted after the test)

      await test.step('Register a new account through the UI', async () => {
        await homePage.open();
        await homePage.goToSignupLogin();
        await loginPage.startSignup(newUser.name, newUser.email);
        await expect(signupPage.heading).toBeVisible();
        await signupPage.register(newUser);
        await expect(accountCreatedPage.title).toHaveText(/Account Created!/i);
        await accountCreatedPage.continue();
        await expect(homePage.header.loggedInUsername).toHaveText(newUser.name);
      });

      await test.step('Logout', async () => {
        await homePage.logout();
        await expect(page).toHaveURL(/\/login$/);
        await expect(homePage.header.loggedInAs).toBeHidden();
      });

      await test.step('Login with the account that was just created', async () => {
        await loginPage.login(newUser.email, newUser.password);
        // Longer timeout: the public site can be slow to respond after login
        await expect(page).toHaveURL((url) => url.pathname === '/', { timeout: 20_000 });
        await expect(loginPage.header.loggedInUsername).toHaveText(newUser.name);
      });

      await test.step('Logout again', async () => {
        await loginPage.logout();
        await expect(page).toHaveURL(/\/login$/);
        await expect(loginPage.header.loggedInAs).toBeHidden();
      });
    },
  );
});
