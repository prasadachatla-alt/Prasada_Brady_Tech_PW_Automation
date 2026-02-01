import { Page } from '@playwright/test';

export class MarketDataPage {
  constructor(private page: Page) {}

  async navigateToMarketData(date: string) {
    const url = `https://www.epexspot.com/en/market-data?delivery_date=${date}`;
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector('table');
  }

  async getMarketTableData(): Promise<string[][]> {
    const rows = await this.page.locator('table tbody tr').all();
    const data: string[][] = [];

    for (const row of rows) {
      const cells = await row.locator('td').allTextContents();
      if (cells.length >= 4) {
        data.push([
          cells[0].trim(),
          cells[1].trim(),
          cells[2].trim(),
          cells[3].trim()
        ]);
      }
      await this.page.waitForTimeout(1000); // slow execution
    }

    return data;
  }
}
