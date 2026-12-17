// A simple human-like policy that plays a level with real mouse + keyboard events.
import { chromium } from '/Users/zach/tools-pw/node_modules/playwright/index.mjs';
const lvl = +(process.argv[2] || 0);
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [];
pg.on('pageerror', (e) => errs.push(e.message));
await pg.goto('http://127.0.0.1:8811/');
await pg.waitForTimeout(1200);
await pg.evaluate((i) => window.__emberline.startLevel(i), lvl);
await pg.waitForTimeout(800);
const get = () => pg.evaluate(() => {
  const E = window.__emberline, p = E.p, w = E.w;
  return { p: { x: p.x, y: p.y, vx: p.vx, vy: p.vy, att: p.att, ground: p.ground, alive: p.alive, time: p.time, deaths: p.deaths },
    L: w.lanterns.map((l) => ({ x: l.x, y: l.y, lit: l.lit, t: l.type, s: E.project(l.x, l.y) })), fin: w.finished, state: E.state, target: E.target, S: w.solids.map((q) => ({ x: q.x, y: q.y, w: q.w, h: q.h })) };
});
let holding = false, right = false, shots = 0, last = null, t0 = Date.now();
async function setRight(v) { if (v !== right) { right = v; v ? await pg.keyboard.down('KeyD') : await pg.keyboard.up('KeyD'); } }
while (Date.now() - t0 < 40000) {
  const s = await get();
  if (s.fin || s.state !== 'play') { console.log('FINISHED', s.p.time.toFixed(2), 'deaths', s.p.deaths); break; }
  const p = s.p;
  if (process.env.DBG) console.log('st', p.x.toFixed(2), p.y.toFixed(2), p.ground, holding, s.S.length);
  if (p.deaths !== globalThis.ld) { globalThis.ld = p.deaths; console.log('death/respawn', p.deaths, 'at', globalThis.lp); }
  globalThis.lp = [p.x.toFixed(1), p.y.toFixed(1), p.att, holding].join(',');
  // Next lantern: nearest unlit/any lantern ahead (x greater than player) within 11.
  const ahead = s.L.map((l, i) => ({ ...l, i })).filter((l) => l.x > p.x + 1.5 && Math.hypot(l.x - p.x, l.y - p.y) < 11).sort((a, b) => a.x - b.x);
  if (!holding) {
    await setRight(true);
    const nxt = ahead[0];
    if (nxt && (!p.ground || nxt.x - p.x < 8) && !(p.att >= 0)) {
      await pg.mouse.move(nxt.s.x, nxt.s.y);
      await pg.waitForTimeout(30);
      await pg.mouse.down(); holding = true; last = nxt.i;
    } else if (p.ground) {
      const edge = s.S.find((q) => p.x >= q.x && p.x <= q.x + q.w && Math.abs(q.y + q.h - (p.y - 0.32)) < 0.2);
      const wall = s.S.find((q) => q.x > p.x && q.x - p.x < 1.2 && q.y + q.h > p.y);
      if ((edge && edge.x + edge.w - p.x < 0.9) || wall) { console.log('jump at', p.x.toFixed(2), p.y.toFixed(2)); await pg.keyboard.down('Space'); await pg.waitForTimeout(260); await pg.keyboard.up('Space'); }
    }
  } else {
    if (p.att < 0) { await pg.mouse.up(); holding = false; }
    else {
      const l = s.L[p.att];
      // Release on the upswing past the anchor.
      if ((p.x > l.x + Math.hypot(p.x - l.x, p.y - l.y) * 0.55 && p.vx > 1) || (p.x > l.x + 0.5 && p.vx < 1.5 && p.vx > -0.5)) { await pg.mouse.up(); holding = false; }
    }
  }
  if (shots < 6 && Math.random() < 0.05) await pg.screenshot({ path: `tools/shots/h${lvl}-${shots++}.png` });
  await pg.waitForTimeout(25);
}
if (process.env.GHOST) {
  await pg.waitForTimeout(3500);
  console.log('ghost saved', await pg.evaluate(() => { const g = JSON.parse(localStorage.getItem('emberline.ghost.1-1') || 'null'); return g && [g.s.length, g.t]; }));
  await pg.evaluate((i) => window.__emberline.startLevel(i), lvl);
  await pg.waitForTimeout(1000);
  // Do nothing; let the ghost run.
  await pg.waitForTimeout(12000);
  console.log('ghost replay', await pg.evaluate(() => { const g = window.__emberline.ghost; return g && { done: g.done, fin: g.w.finished, t: g.p.time, deaths: g.p.deaths }; }));
}
const s = await get();
console.log('end', JSON.stringify(s.p), 'errors', errs);
await b.close();
