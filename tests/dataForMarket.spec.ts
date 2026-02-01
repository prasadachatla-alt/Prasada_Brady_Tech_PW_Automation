import { test, expect } from '@playwright/test';
import fs from 'fs';

test('Scrape EPEX market data and save to CSV', async ({ browser }) => {
  // Create context with SSL handling (BEST PRACTICE)
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
  });

  const page = await context.newPage();

  // Get yesterday's date (YYYY-MM-DD)
  const date = new Date();
  date.setDate(date.getDate() - 1);
  const yesterday = date.toISOString().split('T')[0];

  // EPEX market data URL
  const url = `https://www.epexspot.com/en/market-data?delivery_date=${yesterday}`;

  // Navigate and wait for all network calls to finish
  await page.goto(url, { waitUntil: 'networkidle', timeout: 30_000 });

  // Handle cookie banner if present (non-blocking)
  const acceptCookies = page.locator('button:has-text("Accept")');
  if (await acceptCookies.isVisible().catch(() => false)) {
    await acceptCookies.click();
  }

  // Wait specifically for table rows (not just table)
  const rowsLocator = page.locator('table tbody tr');

  // If no data is available, exit gracefully
  if (await rowsLocator.count() === 0) {
    console.log(`No market data available for ${yesterday}`);
    return;
  }

  const rows = await rowsLocator.all();

  const csvData: string[] = [];
  csvData.push('Low,High,Last,Weighted Avg');

  for (const row of rows) {
    const cells = await row.locator('td').allTextContents();

    if (cells.length >= 4) {
      const low = cells[0].trim();
      const high = cells[1].trim();
      const last = cells[2].trim();
      const weightedAvg = cells[3].trim();

      csvData.push(`${low},${high},${last},${weightedAvg}`);
    }
  }

  // Write CSV file
  fs.writeFileSync(`market-data-${yesterday}.csv`, csvData.join('\n'));

  console.log(`CSV file created: market-data-${yesterday}.csv`);

  await context.close();
});
