import { expect, test } from '@playwright/test';

import { CheckoutPage } from '../pages/checkout.page';
import { HomePage } from '../pages/home.page';
import { ProductPage } from '../pages/product.page';
import { catalogProducts } from '../test-data/demo-data';

test.describe('Product detail and cart management', () => {
  test('@smoke opens a product detail and adds multiple units to the cart', async ({ page }) => {
    const homePage = new HomePage(page);
    const productPage = new ProductPage(page);
    const checkoutPage = new CheckoutPage(page);

    await homePage.open();
    await homePage.openProductByName(catalogProducts.featured);

    await productPage.expectLoaded(catalogProducts.featured);
    await expect(page.getByTestId('product-specs')).toContainText(catalogProducts.detailSpec);

    await productPage.setQuantity(2);
    await productPage.addToCart();
    await productPage.expectAddedToCart();
    await expect(checkoutPage.cartQuantityBadge).toHaveText('2');
  });

  test('updates quantities and removes items from the cart', async ({ page }) => {
    const homePage = new HomePage(page);
    const productPage = new ProductPage(page);
    const checkoutPage = new CheckoutPage(page);

    await homePage.open();
    await homePage.openProductByName(catalogProducts.featured);
    await productPage.expectLoaded(catalogProducts.featured);
    await productPage.addToCart();
    await productPage.expectAddedToCart();

    await checkoutPage.open();
    await checkoutPage.expectProductInCart(catalogProducts.featured);

    const unitPrice = await checkoutPage.getUnitPrice(catalogProducts.featured);
    const expectedLinePrice = Number((unitPrice * 2).toFixed(2));

    await checkoutPage.updateQuantity(catalogProducts.featured, 2);
    await expect.poll(async () => checkoutPage.getLinePrice(catalogProducts.featured)).toBe(expectedLinePrice);
    await expect(checkoutPage.cartQuantityBadge).toHaveText('2');

    await checkoutPage.removeProduct(catalogProducts.featured);
    await expect(checkoutPage.cartRows).toHaveCount(0);
  });

  test('preserves cart contents after navigating away and reopening checkout', async ({ page }) => {
    const homePage = new HomePage(page);
    const productPage = new ProductPage(page);
    const checkoutPage = new CheckoutPage(page);

    await homePage.open();
    await homePage.openProductByName(catalogProducts.featured);
    await productPage.expectLoaded(catalogProducts.featured);

    await productPage.setQuantity(2);
    await productPage.addToCart();
    await productPage.expectAddedToCart();

    await homePage.open();
    await homePage.searchFor('Drill');

    await checkoutPage.open();
    await checkoutPage.expectProductInCart(catalogProducts.featured);
    await expect(checkoutPage.cartQuantityBadge).toHaveText('2');
  });
});
