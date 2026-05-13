import { test } from '@playwright/test';

import { AccountPage } from '../pages/account.page';
import { LoginPage } from '../pages/login.page';
import { demoProfile, demoUser } from '../test-data/demo-data';

test.describe('Authentication and account validation', () => {
  test('redirects unauthenticated users to login before showing profile data', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await page.goto('/account/profile');

    await loginPage.expectLoginPage();
  });

  test('@smoke logs in with the public demo user and validates core profile data', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const accountPage = new AccountPage(page);

    await loginPage.open();
    await loginPage.login(demoUser);
    await loginPage.expectSuccessfulLogin();

    await accountPage.openProfile();
    await accountPage.expectProfileData({
      ...demoUser,
      ...demoProfile,
    });
    await accountPage.expectTwoFactorRestriction();
  });

  test('shows a clear error for invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.open();
    await loginPage.login({
      email: demoUser.email,
      password: 'wrongpass',
    });
    await loginPage.expectInvalidCredentialsError();
  });
});
