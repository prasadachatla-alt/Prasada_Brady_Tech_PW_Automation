import fs from 'fs';

export function writeMarketDataToCSV(data: string[][]) {
  const header = 'Low,High,Last,Weighted Avg\n';
  const rows = data.map(row => row.join(',')).join('\n');

  fs.writeFileSync('market-data.csv', header + rows);
}
