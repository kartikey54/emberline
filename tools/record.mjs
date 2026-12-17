// Records gameplay clips at 1920x1080 with the real GPU (solver routes via ?demo=N).
import { chromium } from '/Users/zach/tools-pw/node_modules/playwright/index.mjs';
const out = process.env.OUT || '/tmp/emb-rec1';
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const segs = JSON.parse(process.argv[2]);
for (const [name, url, ms] of segs) {
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, recordVideo: { dir: out + '/' + name, size: { width: 1920, height: 1080 } } });
  const pg = await ctx.newPage();
  await pg.goto(url);
  await pg.waitForTimeout(ms);
  await ctx.close();
}
await b.close();
