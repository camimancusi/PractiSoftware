import { expect, type Locator, type Page } from '@playwright/test';

type Credentials = {
  email: string;
  password: string;
};

type CheckoutAddress = {
  country: string;
  postalCode: string;
  houseNumber: string;
  state: string;
};

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  get cartQuantityBadge() {
    return this.page.getByTestId('cart-quantity');
  }

  get proceedFromCartButton() {
    return this.page.getByTestId('proceed-1');
  }

  get proceedFromLoginStepButton() {
    return this.page.getByTestId('proceed-2');
  }

  get proceedToPaymentButton() {
    return this.page.getByTestId('proceed-3');
  }

  get paymentMethod() {
    return this.page.getByTestId('payment-method');
  }

  get finishButton() {
    return this.page.getByTestId('finish');
  }

  get email() {
    return this.page.getByTestId('email');
  }

  get password() {
    return this.page.getByTestId('password');
  }

  get loginSubmit() {
    return this.page.getByTestId('login-submit');
  }

  get invalidCredentialsMessage() {
    return this.page.getByText(/Invalid email or password/i);
  }

  get country() {
    return this.page.getByTestId('country');
  }

  get postalCode() {
    return this.page.getByTestId('postal_code');
  }

  get houseNumber() {
    return this.page.getByTestId('house_number');
  }

  get street() {
    return this.page.getByTestId('street');
  }

  get city() {
    return this.page.getByTestId('city');
  }

  get state() {
    return this.page.getByTestId('state');
  }

  get paymentSuccessMessage() {
    return this.page.getByText(/Payment was successful/i);
  }

  get paymentErrorMessage() {
    return this.page.getByText(/Unknown error/i);
  }

  get cartRows() {
    return this.page.locator('tbody tr').filter({ has: this.page.getByTestId('product-title') });
  }

  async open() {
    await this.page.goto('/checkout');
    await expect(this.page).toHaveURL(/\/checkout$/);
  }

  async clearCart() {
    await this.open();

    while ((await this.cartRows.count()) > 0) {
      const countBeforeDelete = await this.cartRows.count();
      await this.cartRows.nth(0).locator('a.btn-danger').click();
      await expect(this.cartRows).toHaveCount(countBeforeDelete - 1);
    }
  }

  getCartRow(productName: string) {
    return this.cartRows.filter({
      has: this.page.getByTestId('product-title').filter({ hasText: productName }),
    });
  }

  async expectProductInCart(productName: string) {
    await expect(this.getCartRow(productName)).toHaveCount(1);
  }

  async updateQuantity(productName: string, quantity: number) {
    const quantityInput = this.getCartRow(productName).getByTestId('product-quantity');
    await quantityInput.fill(String(quantity));
    await quantityInput.press('Tab');
    await expect(quantityInput).toHaveValue(String(quantity));
  }

  async removeProduct(productName: string) {
    const row = this.getCartRow(productName);
    await row.locator('a.btn-danger').click();
    await expect(row).toHaveCount(0);
  }

  async proceedFromCart() {
    await this.proceedFromCartButton.click();
  }

  async completeLoginStep(credentials: Credentials) {
    if (await this.isVisible(this.proceedFromLoginStepButton)) {
      await this.proceedFromLoginStepButton.click();
      return;
    }

    await this.email.fill(credentials.email);
    await this.password.fill(credentials.password);
    await this.loginSubmit.click();
    await expect(this.proceedFromLoginStepButton).toBeVisible();
    await this.proceedFromLoginStepButton.click();
  }

  async loginWithInvalidCredentials(credentials: Credentials) {
    await this.email.fill(credentials.email);
    await this.password.fill(credentials.password);
    await this.loginSubmit.click();
  }

  async completeBillingAddress(address: CheckoutAddress) {
    await this.country.selectOption({ label: address.country });
    await expect(this.country).toHaveValue(/.+/);

    await this.fillAddressLookupInput(this.postalCode, address.postalCode);
    await this.fillAddressLookupInput(this.houseNumber, address.houseNumber);
    await this.houseNumber.press('Tab');
    await this.page.waitForLoadState('networkidle');
    await expect(this.street).not.toHaveValue('');
    await expect(this.city).not.toHaveValue('');

    await this.fillAddressLookupInput(this.postalCode, address.postalCode);
    await this.fillAddressLookupInput(this.houseNumber, address.houseNumber);
    await this.fillStateUntilProceedIsEnabled(address.state);
    await expect(this.proceedToPaymentButton).toBeEnabled();
    await this.proceedToPaymentButton.click();
  }

  async expectPaymentSelectionRequired() {
    await expect(this.finishButton).toBeDisabled();
  }

  async expectInvalidCredentialsError() {
    await expect(this.invalidCredentialsMessage).toBeVisible();
    await expect(this.proceedFromLoginStepButton).toHaveCount(0);
  }

  async selectCashOnDelivery() {
    await this.paymentMethod.selectOption({ index: 2 });
  }

  async confirmOrder() {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      await expect(this.finishButton).toBeEnabled();
      await this.finishButton.click();

      const outcome = await this.waitForPaymentOutcome();

      if (outcome !== 'error') {
        return;
      }

      if (attempt < 2) {
        await this.page.waitForTimeout(1_000);
      }
    }
  }

  async expectPaymentSuccess() {
    await expect(this.paymentSuccessMessage).toBeVisible();
  }

  async getUnitPrice(productName: string) {
    return this.readMoney(this.getCartRow(productName).getByTestId('product-price'));
  }

  async getLinePrice(productName: string) {
    return this.readMoney(this.getCartRow(productName).getByTestId('line-price'));
  }

  private async readMoney(locator: Locator) {
    const rawText = (await locator.textContent()) ?? '';
    return Number(rawText.replace(/[^\d.]/g, ''));
  }

  private async fillStateUntilProceedIsEnabled(state: string) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      await this.ensureInputValue(this.state, state);
      await this.state.press('Tab');

      if (await this.proceedToPaymentButton.isEnabled()) {
        return;
      }
    }
  }

  private async ensureInputValue(locator: Locator, value: string) {
    await locator.fill('');
    await locator.fill(value);
    await expect(locator).toHaveValue(value);
  }

  private async fillAddressLookupInput(locator: Locator, value: string) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      await locator.click();
      await locator.fill('');
      await locator.fill(value);

      const currentValue = await locator.inputValue();
      if (currentValue === value || currentValue === '') {
        return;
      }
    }
  }

  private async waitForPaymentOutcome() {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      if (await this.paymentSuccessMessage.count()) {
        return 'success';
      }

      if (await this.paymentErrorMessage.count()) {
        return 'error';
      }

      await this.page.waitForTimeout(500);
    }

    return 'pending';
  }

  private async isVisible(locator: Locator) {
    try {
      await locator.waitFor({ state: 'visible', timeout: 1_500 });
      return true;
    } catch {
      return false;
    }
  }
}
