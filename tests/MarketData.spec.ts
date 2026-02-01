
import { test } from '@playwright/test';
import { MarketDataPage } from '../pages/MarketDataPage';
import { getYesterdayDate } from '../utils/dateUtil';
import { writeMarketDataToCSV } from '../utils/csvUtil';

test('Scrape market data using POM framework', async ({ page }) => {
  const marketPage = new MarketDataPage(page);

  const date = getYesterdayDate();
  await page.waitForTimeout(1000);

  await marketPage.navigateToMarketData(date);
  await page.waitForTimeout(2000);

  const data = await marketPage.getMarketTableData();
  writeMarketDataToCSV(data);
});
