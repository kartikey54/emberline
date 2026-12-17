import { chromium } from '/Users/zach/tools-pw/node_modules/playwright/index.mjs';
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1600, height: 900 } });
for (const f of process.argv.slice(2)) {
  await pg.goto('file://' + f);
  await pg.screenshot({ path: f.replace('.svg', '.png'), fullPage: true });
}
await b.close();
