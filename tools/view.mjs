import { chromium } from '/Users/zach/tools-pw/node_modules/playwright/index.mjs';
const [,, url, out] = process.argv;
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1600, height: 400 } });
await p.goto(url); await p.waitForFunction(() => document.title.startsWith('done'), null, { timeout: 30000 });
console.log(await p.title()); await p.screenshot({ path: out }); await b.close();
