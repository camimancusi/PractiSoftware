import { expect, type Page } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  get searchField() {
    return this.page.getByTestId('search-query');
  }

  get searchSubmitButton() {
    return this.page.getByTestId('search-submit');
  }

  get searchResetButton() {
    return this.page.getByTestId('search-reset');
  }

  get productNames() {
    return this.page.getByTestId('product-name');
  }

  get noResultsMessage() {
    return this.page.getByText(/No products found|No se encontraron productos/i);
  }

  async open() {
    await this.gotoAndWaitForCatalog();
  }

  async expectLoaded() {
    await expect(this.searchField).toBeVisible();
    await expect(this.productNames.first()).toBeVisible();
  }

  async goToCatalogPage(pageNumber: number) {
    const previousNames = await this.getVisibleProductNames();
    const paginationTarget = this.page
      .locator(`[aria-label="Page-${pageNumber}"]`)
      .first();

    await paginationTarget.click({ force: true });
    await expect.poll(async () => this.getVisibleProductNames()).not.toEqual(previousNames);
  }

  async openPowerToolsFromHeader() {
    await this.page.getByTestId('nav-categories').press('Enter');
    await expect(this.page.getByTestId('nav-power-tools')).toBeVisible();
    await this.page.getByTestId('nav-power-tools').press('Enter');
  }

  async searchFor(query: string) {
    await this.searchField.fill(query);
    await this.searchSubmitButton.click();
  }

  async resetSearch() {
    await this.searchResetButton.click();
  }

  async filterByCategory(label: string) {
    await this.page.getByRole('checkbox', { name: label, exact: true }).check();
  }

  async filterByBrand(label: string) {
    await this.page.getByRole('checkbox', { name: label, exact: true }).check();
  }

  async enableEcoFilter() {
    await this.page.getByTestId('eco-friendly-filter').check();
  }

  async openProductByName(productName: string) {
    const productCard = this.page
      .locator('a[data-test^="product-"]')
      .filter({ has: this.page.getByRole('heading', { name: productName, exact: true }) })
      .first();

    await productCard.focus();
    await productCard.press('Enter');
    await expect(this.page).toHaveURL(/\/product\//);
    await expect(this.page.getByRole('heading', { name: productName, exact: true })).toBeVisible();
  }

  async getVisibleProductNames() {
    return this.productNames.allInnerTexts();
  }

  async getVisibleProductCount() {
    return this.productNames.count();
  }

  private async gotoAndWaitForCatalog() {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      await this.page.goto('/', { waitUntil: 'domcontentloaded' });

      try {
        await this.expectLoaded();
        return;
      } catch {
        if (attempt === 2) {
          throw new Error('Catalog home page did not finish loading.');
        }
      }
    }
  }
}
