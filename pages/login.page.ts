import { expect, type Page } from '@playwright/test';

type Credentials = {
  email: string;
  password: string;
};

export class LoginPage {
  constructor(private readonly page: Page) {}

  get email() {
    return this.page.getByTestId('email');
  }

  get password() {
    return this.page.getByTestId('password');
  }

  get submit() {
    return this.page.getByTestId('login-submit');
  }

  get invalidCredentialsMessage() {
    return this.page.getByText(/Invalid email or password/i);
  }

  async open() {
    await this.page.goto('/auth/login');
    await expect(this.email).toBeVisible();
  }

  async login(credentials: Credentials) {
    await this.email.fill(credentials.email);
    await this.password.fill(credentials.password);
    await this.submit.click();
  }

  async expectLoginPage() {
    await expect(this.page).toHaveURL(/\/auth\/login$/);
    await expect(this.email).toBeVisible();
    await expect(this.password).toBeVisible();
  }

  async expectSuccessfulLogin() {
    await expect(this.page).toHaveURL(/\/account$/);
  }

  async expectInvalidCredentialsError() {
    await expect(this.invalidCredentialsMessage).toBeVisible();
  }
}
