import { Page, expect } from '@playwright/test';

export type Product = {
  title: string;
  price?: string;
};

export class ProductList {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Returns up to max products with basic fields (title/price) from the PLP.
   */
  async list(max = 20): Promise<Product[]> {

    // Douglas PLP product tiles commonly render as articles or product tile components.
    // We match robust patterns and extract title + price.
    const cards = this.page.locator(
      'article:has(a[href*="/de/p/"]), div[data-testid="product"], div[data-component="ProductTile"]'
    );

    const count = await cards.count();
    expect(count, 'No products visible after filters').toBeGreaterThan(0);

    const items: Product[] = [];

    for (let i = 0; i < Math.min(count, max); i++) {
      const card = cards.nth(i);

      const title =
        (await card
          .getByRole('link')
          .first()
          .innerText()
          .catch(() => '')) ||
        (await card
          .locator('h3, h2, .product-title, [data-testid="title"]')
          .first()
          .innerText()
          .catch(() => ''));

      const price =
        (await card
          .locator('[data-testid="price"], .price, [class*="price"], [aria-label*="Preis"]')
          .first()
          .innerText()
          .catch(() => '')) || undefined;

      items.push({
        title: title.trim(),
        price: price?.trim(),
      });
    }

    return items;
  }
}