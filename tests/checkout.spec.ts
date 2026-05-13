import { expect, test } from '@playwright/test';

import { CheckoutPage } from '../pages/checkout.page';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { ProductPage } from '../pages/product.page';
import { catalogProducts, checkoutAddress, demoUser } from '../test-data/demo-data';

test.describe('Checkout flow', () => {
  test.describe.configure({ mode: 'serial' });

  test('@smoke completes a stable checkout path with the demo user', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const productPage = new ProductPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.open();
    await loginPage.login(demoUser);
    await loginPage.expectSuccessfulLogin();

    await checkoutPage.clearCart();

    await homePage.open();
    await homePage.openProductByName(catalogProducts.featured);
    await productPage.expectLoaded(catalogProducts.featured);
    await productPage.addToCart();
    await productPage.expectAddedToCart();

    await checkoutPage.open();
    await checkoutPage.expectProductInCart(catalogProducts.featured);

    await checkoutPage.proceedFromCart();
    await checkoutPage.completeLoginStep(demoUser);
    await checkoutPage.completeBillingAddress(checkoutAddress);
    await checkoutPage.selectCashOnDelivery();
    await checkoutPage.confirmOrder();
    await checkoutPage.expectPaymentSuccess();
  });

  test('keeps the final confirmation disabled until a payment method is selected', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const productPage = new ProductPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.open();
    await loginPage.login(demoUser);
    await loginPage.expectSuccessfulLogin();

    await checkoutPage.clearCart();

    await homePage.open();
    await homePage.openProductByName(catalogProducts.featured);
    await productPage.expectLoaded(catalogProducts.featured);
    await productPage.addToCart();
    await productPage.expectAddedToCart();

    await checkoutPage.open();
    await checkoutPage.proceedFromCart();
    await checkoutPage.completeLoginStep(demoUser);
    await checkoutPage.completeBillingAddress(checkoutAddress);
    await checkoutPage.expectPaymentSelectionRequired();

    await checkoutPage.open();
    await checkoutPage.clearCart();
    await expect(checkoutPage.cartRows).toHaveCount(0);
  });

  test('blocks checkout login step when credentials are invalid', async ({ page }) => {
    const homePage = new HomePage(page);
    const productPage = new ProductPage(page);
    const checkoutPage = new CheckoutPage(page);

    await checkoutPage.clearCart();

    await homePage.open();
    await homePage.openProductByName(catalogProducts.featured);
    await productPage.expectLoaded(catalogProducts.featured);
    await productPage.addToCart();
    await productPage.expectAddedToCart();

    await checkoutPage.open();
    await checkoutPage.proceedFromCart();
    await checkoutPage.loginWithInvalidCredentials({
      email: demoUser.email,
      password: 'wrongpass',
    });
    await checkoutPage.expectInvalidCredentialsError();
    await expect(checkoutPage.email).toBeVisible();

    await checkoutPage.open();
    await checkoutPage.clearCart();
    await expect(checkoutPage.cartRows).toHaveCount(0);
  });
});
