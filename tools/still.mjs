// node tools/still.mjs <url> <out.png> <ms> [w h]
import { chromium } from '/Users/zach/tools-pw/node_modules/playwright/index.mjs';
const [,, url, out, ms, w = 1920, h = 1080] = process.argv;
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(url); await p.waitForTimeout(+ms);
await p.screenshot({ path: out }); console.log('errors', JSON.stringify(errs)); await b.close();
