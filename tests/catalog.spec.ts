import { expect, test } from '@playwright/test';

import { HomePage } from '../pages/home.page';
import { catalogProducts, negativeSearchTerm } from '../test-data/demo-data';

test.describe('Catalog, search and filters', () => {
  test('@smoke navigates the catalog through pagination and category shortcuts', async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.open();
    await expect(homePage.productNames.first()).toContainText(catalogProducts.featured);

    await homePage.goToCatalogPage(2);
    await expect
      .poll(async () => homePage.getVisibleProductNames())
      .toContain(catalogProducts.pageTwo);

    await homePage.openPowerToolsFromHeader();
    await expect
      .poll(async () => homePage.getVisibleProductNames())
      .toContain(catalogProducts.powerTool);
  });

  test('supports search, stacked filters and empty-result feedback', async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.open();

    await homePage.filterByBrand('ForgeFlex Tools');
    await expect
      .poll(async () => homePage.getVisibleProductNames())
      .toContain(catalogProducts.featured);
    await expect(page.getByRole('checkbox', { name: 'ForgeFlex Tools', exact: true })).toBeChecked();

    await homePage.searchFor('Pliers');
    await expect
      .poll(async () => {
        const visibleNames = await homePage.getVisibleProductNames();
        return (
          visibleNames.includes(catalogProducts.featured) &&
          visibleNames.length > 0 &&
          visibleNames.every((name) => name.includes('Pliers'))
        );
      })
      .toBe(true);

    await homePage.open();
    await homePage.searchFor(negativeSearchTerm);
    await expect(homePage.noResultsMessage).toBeVisible();
  });

  test('restores the catalog after resetting a no-results search', async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.open();
    await homePage.searchFor(negativeSearchTerm);
    await expect(homePage.noResultsMessage).toBeVisible();

    await homePage.resetSearch();
    await expect(homePage.searchField).toHaveValue('');
    await expect(homePage.noResultsMessage).toHaveCount(0);
    await expect
      .poll(async () => homePage.getVisibleProductNames())
      .toContain(catalogProducts.featured);
  });
});
