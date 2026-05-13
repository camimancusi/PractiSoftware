import { expect, type Page } from '@playwright/test';

export class ProductPage {
  constructor(private readonly page: Page) {}

  get productName() {
    return this.page.getByTestId('product-name');
  }

  get unitPrice() {
    return this.page.getByTestId('unit-price');
  }

  get description() {
    return this.page.getByTestId('product-description');
  }

  get quantity() {
    return this.page.getByTestId('quantity');
  }

  get addToCartButton() {
    return this.page.getByTestId('add-to-cart');
  }

  get specRows() {
    return this.page.getByTestId('spec-row');
  }

  get cartQuantityBadge() {
    return this.page.getByTestId('cart-quantity');
  }

  async expectLoaded(productName: string) {
    await expect(this.page).toHaveURL(/\/product\//);
    await expect(this.productName).toHaveText(productName);
    await expect(this.unitPrice).toHaveText(/^\d/);
    await expect(this.description).toHaveText(/.+/);
    await expect(this.specRows.first()).toBeVisible();
    await expect(this.addToCartButton).toBeVisible();
  }

  async setQuantity(value: number) {
    await this.quantity.fill(String(value));
  }

  async addToCart() {
    const previousQuantity = await this.getCartQuantity();

    await expect(this.addToCartButton).toBeVisible();
    await expect(this.addToCartButton).toBeEnabled();
    await this.addToCartButton.click({ force: true });
    await expect.poll(async () => this.getCartQuantity()).toBeGreaterThan(previousQuantity);
  }

  async expectAddedToCart() {
    await expect.poll(async () => this.getCartQuantity()).toBeGreaterThan(0);
  }

  private async getCartQuantity() {
    const badgeCount = await this.cartQuantityBadge.count();

    if (badgeCount === 0) {
      return 0;
    }

    const rawValue = (await this.cartQuantityBadge.first().textContent()) ?? '0';
    const parsed = Number(rawValue.trim());
    return Number.isNaN(parsed) ? 0 : parsed;
  }
}
