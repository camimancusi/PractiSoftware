import { expect, type Page } from '@playwright/test';

type ProfileExpectation = {
  firstName: string;
  lastName: string;
  email: string;
  street: string;
  city: string;
  country: string;
};

export class AccountPage {
  constructor(private readonly page: Page) {}

  get firstName() {
    return this.page.getByTestId('first-name');
  }

  get lastName() {
    return this.page.getByTestId('last-name');
  }

  get email() {
    return this.page.getByTestId('email');
  }

  get street() {
    return this.page.getByTestId('street');
  }

  get city() {
    return this.page.getByTestId('city');
  }

  get country() {
    return this.page.getByTestId('country');
  }

  get twoFactorAlert() {
    return this.page.getByText(/Access denied: If you want to configure TOTP, please create your own account\./i);
  }

  async openProfile() {
    await this.page.goto('/account/profile');
    await expect(this.page).toHaveURL(/\/account\/profile$/);
  }

  async expectProfileData(profile: ProfileExpectation) {
    await expect(this.firstName).toHaveValue(profile.firstName);
    await expect(this.lastName).toHaveValue(profile.lastName);
    await expect(this.email).toHaveValue(profile.email);
    await expect(this.street).toHaveValue(profile.street);
    await expect(this.city).toHaveValue(profile.city);
    await expect(this.country).toHaveValue(profile.country);
  }

  async expectTwoFactorRestriction() {
    await expect(this.twoFactorAlert).toBeVisible();
  }
}
