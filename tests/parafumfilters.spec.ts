import { test, expect } from '@playwright/test';
import { FilterInput, FiltersPanel } from '../pages/filterspanel';
import { ProductList } from '../pages/productlist';

// These values are present across Douglas Parfum PLPs (Produktart/Marke/Für Wen).
const cases: { name: string; filters: FilterInput }[] = [
  {
    name: 'Eau de Parfum | DIOR | Weiblich',
    filters: { produktart: 'Eau de Parfum', marke: 'DIOR', fuerwen: 'Weiblich' },
  },
  {
    name: 'Eau de Toilette | Hugo Boss | Männlich',
    filters: { produktart: 'Eau de Toilette', marke: 'Hugo Boss', fuerwen: 'Männlich' },
  },
  {
    name: 'Eau de Parfum | BYREDO | Unisex',
    filters: { produktart: 'Eau de Parfum', marke: 'BYREDO', fuerwen: 'Unisex' },
  },
];

test.describe('Douglas Parfum filters - data driven', { tag: '@WebUI' }, () => {

  test('login and filter', async ({ page }) => {

    await test.step('Navigate to login page', async () => {
      await page.goto('https://www.douglas.de/de');
      const url = page.url();
      await expect(url).toBe('https://www.douglas.de/de');
      console.log('Navigated to Douglas Home Page Successfully');
    });

    await test.step('Accept cookies', async () => {
      const acceptCookiesButton = page.getByTestId('uc-accept-all-button');
      if (await acceptCookiesButton.isVisible()) {
        await acceptCookiesButton.click();
      }
      console.log('Accepted cookies successfully');
    });

    await test.step('Click on parfum', async () => {
      const parfumLink = page.locator('(//a[text()="Parfum"])[1]');
      await parfumLink.click();
      await expect(page.url()).toContain('/parfum');
      console.log('Clicked on Parfum link successfully');
    });

    await test.step('Apply filters', async () => {
      const acceptCookiesButton = page.getByTestId('uc-accept-all-button');
      if (await acceptCookiesButton.isVisible()) {
        await acceptCookiesButton.click();
      }

      for (const tc of cases) {
        const filtersPanel = new FiltersPanel(page);
        const productList = new ProductList(page);

        if (await acceptCookiesButton.isVisible()) {
          await acceptCookiesButton.click();
        }

        await filtersPanel.clickonallfilter();
        await filtersPanel.apply(tc.filters);

        // Collect first 20 products
        const products = await productList.list(20);

        // Output for interview walkthrough
        console.log('\n=== ${tc.name} ===');
        console.table(products);

        // Basic assertions
        expect(products.length).toBeGreaterThan(0);
      }
    });

  });

});