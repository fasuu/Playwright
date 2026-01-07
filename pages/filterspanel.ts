import { Page, Locator, expect } from '@playwright/test';

export type FilterInput = {
  produktart?: string;   // e.g., "Eau de Parfum", "Eau de Toilette"
  marke?: string;        // e.g., "DIOR", "Hugo Boss", "BYREDO"
  fuerwen?: string;      // e.g., "Weiblich", "Männlich", "Unisex"
};

export class FiltersPanel {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Applies a combination of filters in a clean state.
   */
  async apply(filters: FilterInput) {

    // Produktart
    if (filters.produktart) {
      await this.selectFacetOption('Produktart', filters.produktart);
    }

    // Marke
    if (filters.marke) {
      await this.selectFacetOption('Marke', filters.marke);
    }

    // Für Wen
    if (filters.fuerwen) {
      await this.selectFacetOption('Für Wen', filters.fuerwen);
    }
  }

  /**
   * Resets filters to a clean state.
   * Tries a "reset" button; falls back to reloading the PLP.
   */
  async clickonallfilter() {
    const acceptCookiesButton = this.page.getByTestId('uc-accept-all-button');
    if (await acceptCookiesButton.isVisible()) {
      await acceptCookiesButton.click();
    }

    const parfum = this.page.locator('(//a[text()="Parfum"])[1]');
    const resetBtn = this.page.locator('//*[text()="alle Filter"]');

    await parfum.click();
    await this.page.waitForTimeout(3000);
    await resetBtn.click();

    expect(this.page.locator('//span[text()="Geschenk für"]')).toBeVisible();
  }

  /**
   * Opens a facet and selects an option.
   */
  private async selectFacetOption(facetLabel: string, optionLabel: string) {
    await this.openFacet(facetLabel);

    const checkbox = this.page.getByRole('checkbox', {
      name: optionLabel,
      exact: false,
    });

    if (await checkbox.count()) {
      await checkbox.first().check({ force: true });
    } else {
      const radio = this.page.getByRole('radio', {
        name: optionLabel,
        exact: false,
      });

      if (await radio.count()) {
        await radio.first().check({ force: true });
      } else {
        // Fallback: clickable list item/chip by text
        await this.page
          .locator('li, div, button, a')
          .filter({ hasText: optionLabel })
          .first()
          .click();
      }
    }

    // Wait for product list refresh
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Opens a facet group (collapsible button/heading).
   */
  private async openFacet(facetLabel: string) {
    const facetButton = this.page.getByRole('button', {
      name: new RegExp(facetLabel, 'i'),
    });

    if (await facetButton.count()) {
      await facetButton.first().click();
      return;
    }

    const facetHeading = this.page.getByRole('heading', {
      name: new RegExp(facetLabel, 'i'),
    });

    if (await facetHeading.count()) {
      await facetHeading.first().click();
      return;
    }

    // Last resort: text-based facet opener
    await this.page.getByText(facetLabel, { exact: false }).first().click();
  }
}