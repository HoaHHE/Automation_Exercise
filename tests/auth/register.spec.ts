import { test, expect } from '@fixtures/test.fixture';

test.describe('TASK 1 - Register User', () => {
  test(
    'TC-REG-01: register a new account, verify it is created, then logout',
    { tag: ['@smoke', '@auth'] },
    async ({ page, homePage, loginPage, signupPage, accountCreatedPage, newUser }) => {
      // Precondition: newUser's email is not registered yet (the account is deleted after the test)

      await test.step('Open the home page', async () => {
        await homePage.open();
        await expect(page).toHaveTitle(/Automation Exercise/);
        await expect(homePage.slider).toBeVisible();
      });

      await test.step('Click Signup / Login', async () => {
        await homePage.goToSignupLogin();
        await expect(page).toHaveURL(/\/login$/);
        await expect(loginPage.newUserSignupHeading).toBeVisible();
      });

      await test.step('Enter name + email and continue to the account form', async () => {
        await loginPage.startSignup(newUser.name, newUser.email);
        await expect(page).toHaveURL(/\/signup$/);
        await expect(signupPage.heading).toBeVisible();
      });

      await test.step('Fill account information and create the account', async () => {
        await signupPage.register(newUser);
      });

      await test.step('Verify the account is created', async () => {
        await expect(page).toHaveURL(/\/account_created$/);
        await expect(accountCreatedPage.title).toHaveText(/Account Created!/i);
        await expect(accountCreatedPage.confirmationMessage).toBeVisible();
      });

      await test.step('Continue and verify the user is logged in', async () => {
        await accountCreatedPage.continue();
        await expect(page).toHaveURL((url) => url.pathname === '/');
        await expect(homePage.header.loggedInUsername).toHaveText(newUser.name);
      });

      await test.step('Logout and verify the user is back on the login page', async () => {
        await homePage.logout();
        await expect(page).toHaveURL(/\/login$/);
        await expect(homePage.header.loggedInAs).toBeHidden();
        await expect(loginPage.loginHeading).toBeVisible();
      });
    },
  );

  test(
    'TC-REG-02: signing up with an already registered email shows an error',
    { tag: ['@negative', '@auth'] },
    async ({ page, loginPage, registeredUser }) => {
      // Precondition: registeredUser was created via API beforehand, so this email already exists

      await loginPage.open();
      await loginPage.startSignup('Another Name', registeredUser.email);

      await expect(loginPage.signupError).toBeVisible();
      // The page must stay on login/signup and must not move on to the account form
      await expect(page).toHaveURL(/\/signup$/);
    },
  );
});
