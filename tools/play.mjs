// Playwright playtest: boots the game, takes screenshots, drives input.
import { chromium } from '/Users/zach/tools-pw/node_modules/playwright/index.mjs';
const url = process.argv[2] || 'http://127.0.0.1:8811/';
const out = new URL('./shots/', import.meta.url).pathname;
const W = +(process.env.W || 1280), H = +(process.env.H || 720);
const b = await chromium.launch({ args: (process.env.GL || '--use-angle=metal,--enable-gpu,--ignore-gpu-blocklist').split(',') });
const pg = await b.newPage({ viewport: { width: W, height: H } });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
await pg.goto(url);
await pg.waitForTimeout(2500);
await pg.screenshot({ path: out + 'title.png' });
const steps = (process.env.STEPS || '').split('|').filter(Boolean);
for (const s of steps) {
  const [cmd, ...a] = s.split(' ');
  if (cmd === 'click') await pg.click(a.join(' '));
  else if (cmd === 'key') await pg.keyboard.press(a[0]);
  else if (cmd === 'down') await pg.keyboard.down(a[0]);
  else if (cmd === 'up') await pg.keyboard.up(a[0]);
  else if (cmd === 'wait') await pg.waitForTimeout(+a[0]);
  else if (cmd === 'shot') await pg.screenshot({ path: out + a[0] + '.png' });
  else if (cmd === 'evalf') console.log(JSON.stringify(await pg.evaluate((await import('node:fs')).readFileSync(a[0], 'utf8'))));
  else if (cmd === 'eval') console.log(JSON.stringify(await pg.evaluate(a.join(' '))));
  else if (cmd === 'mouse') { await pg.mouse.move(+a[0], +a[1]); }
  else if (cmd === 'mdown') await pg.mouse.down();
  else if (cmd === 'mup') await pg.mouse.up();
}
const fps = await pg.evaluate(() => new Promise((r) => { let n = 0; const t0 = performance.now(); function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(n / 2); } requestAnimationFrame(f); }));
console.log('fps(headless swiftshader)', fps);
console.log(errs.slice(0, 20).join('\n') || 'no console errors');
await b.close();
