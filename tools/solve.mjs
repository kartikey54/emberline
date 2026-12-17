// Headless solver: beam search over the real simulation to prove each level
// can be finished and to measure a fast route (used for par times).
// Usage: node tools/solve.mjs [levelIndex|all] [--beam 500] [--svg]
import { LEVELS } from '../src/levels.js';
import { P, createWorld, createPlayer, cloneState, step, canTarget } from '../src/sim.js';
import fs from 'node:fs';

const args = process.argv.slice(2);
const beamArg = args.indexOf('--beam');
const BEAM = beamArg >= 0 ? +args[beamArg + 1] : 500;
const SVG = args.includes('--svg');
const NOBURST = args.includes('--noburst');
const DEC = args.includes('--slow') ? 24 : 12; // steps per decision
const MAXT = 120;

function routeLen(route) {
  const segs = [];
  let acc = 0;
  for (let i = 0; i < route.length - 1; i++) {
    const [ax, ay] = route[i], [bx, by] = route[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    segs.push({ ax, ay, bx, by, len, acc });
    acc += len;
  }
  return { segs, total: acc };
}

function progress(R, x, y, hint) {
  let best = -Infinity, bi = 0;
  const lo = Math.max(0, (hint ?? 0) - 1), hi = Math.min(R.segs.length - 1, (hint ?? R.segs.length) + 2);
  for (let i = lo; i <= hi; i++) {
    const s = R.segs[i];
    const dx = s.bx - s.ax, dy = s.by - s.ay;
    let t = ((x - s.ax) * dx + (y - s.ay) * dy) / (s.len * s.len);
    t = Math.max(0, Math.min(1, t));
    const px = s.ax + dx * t, py = s.ay + dy * t;
    const d = Math.hypot(x - px, y - py);
    const v = s.acc + t * s.len - d * 0.6;
    if (v > best) { best = v; bi = i; }
  }
  return { v: best, seg: bi };
}

function actions(w, p, R) {
  const A = [];
  if (p.att >= 0) {
    for (const lx of [-1, 0, 1]) A.push({ lx, ly: 0, grabH: true });
    A.push({ lx: 0, ly: 1, grabH: true });
    A.push({ lx: 1, ly: 1, grabH: true });
    A.push({ lx: -1, ly: 1, grabH: true });
    A.push({ lx: 0, ly: -1, grabH: true });
    A.push({ lx: 0, grabH: false });
    A.push({ lx: 0, grabH: true, jumpP: true, jumpH: true });
    return A;
  }
  // Candidate lanterns: the ones furthest along the route.
  const cands = [];
  for (const l of w.lanterns) if (canTarget(w, p, l)) cands.push(l);
  cands.sort((a, b) => progress(R, b.x, b.y).v - progress(R, a.x, a.y).v);
  for (const l of cands.slice(0, 3)) A.push({ lx: 0, grabP: true, grabH: true, target: l.i });
  if (p.ground) {
    for (const lx of [-1, 1]) A.push({ lx });
    for (const lx of [-1, 0, 1]) A.push({ lx, jumpP: true, jumpH: true });
  } else {
    for (const lx of [-1, 0, 1]) A.push({ lx, jumpH: true });
    if (p.sparks > 0 && !NOBURST) {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        A.push({ lx: 0, jumpP: true, jumpH: true, burstDir: [Math.cos(a), Math.sin(a)] });
      }
    }
  }
  return A;
}

function runAction(st, a) {
  const { w, p } = st;
  const ev = [];
  for (let k = 0; k < DEC; k++) {
    const inp = {
      lx: a.lx, ly: a.ly || 0,
      jumpP: k === 0 && !!a.jumpP, jumpH: !!a.jumpH,
      grabP: k === 0 && !!a.grabP, grabH: !!a.grabH,
      ax: p.x, ay: p.y + 1, target: a.target, burstDir: a.burstDir,
    };
    step(w, p, inp, ev);
    if (!p.alive || w.finished) break;
  }
  return ev;
}

export function solve(L, beam = BEAM) {
  const R = routeLen(L.route);
  const w0 = createWorld(L), p0 = createPlayer(L);
  let frontier = [{ st: { w: w0, p: p0 }, score: 0, path: [], seg: 0 }];
  let bestProg = -Infinity;
  for (let d = 0; d < MAXT * 10; d++) {
    const next = new Map();
    for (const n of frontier) {
      for (const a of actions(n.st.w, n.st.p, R)) {
        const st = cloneState(n.st.w, n.st.p);
        const ev = runAction(st, a);
        if (ev.some((e) => e.e === 'death') || !st.p.alive) continue;
        const path = n.path.concat([a]);
        if (st.w.finished) return { ok: true, time: st.p.time, path, steps: path.length };
        const pr = progress(R, st.p.x, st.p.y, n.seg);
        const score = pr.v + (st.p.att >= 0 ? 0.3 : 0);
        if (pr.v > bestProg) bestProg = pr.v;
        const key = `${Math.round(st.p.x / 0.5)},${Math.round(st.p.y / 0.5)},${st.p.att},${Math.round(st.p.vx / 2.5)},${Math.round(st.p.vy / 2.5)},${st.p.sparks}`;
        const old = next.get(key);
        if (!old || old.score < score) next.set(key, { st, score, path, seg: pr.seg });
      }
    }
    frontier = [...next.values()].sort((a, b) => b.score - a.score).slice(0, beam);
    if (!frontier.length) break;
  }
  return { ok: false, bestProg, total: R.total };
}

// Replay a path to get the trajectory (for svg and the attract mode).
export function trace(L, path) {
  const w = createWorld(L), p = createPlayer(L);
  const pts = [], inputs = [];
  for (const a of path) {
    for (let k = 0; k < DEC; k++) {
      const inp = {
        lx: a.lx, ly: a.ly || 0, jumpP: k === 0 && !!a.jumpP, jumpH: !!a.jumpH,
        grabP: k === 0 && !!a.grabP, grabH: !!a.grabH, ax: p.x, ay: p.y + 1,
        target: a.target, burstDir: a.burstDir,
      };
      inputs.push(inp);
      step(w, p, inp, []);
      pts.push([p.x, p.y, p.att]);
      if (w.finished) return { pts, inputs, w };
    }
  }
  return { pts, inputs, w };
}

function svg(L, pts, file) {
  let minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
  const ext = (x, y) => { minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); };
  for (const l of L.lanterns) ext(l[0], l[1]);
  ext(L.start[0], L.start[1]);
  for (const s of L.solids) { ext(s[0], Math.max(s[1], (L.killY ?? -12) - 2)); ext(s[0] + s[2], s[1] + s[3]); }
  for (const p of pts) ext(p[0], p[1]);
  minx -= 3; maxx += 3; miny = Math.max(miny, (L.killY ?? -12) - 3); maxy += 3;
  const S = 14, W = (maxx - minx) * S, H = (maxy - miny) * S;
  const X = (x) => ((x - minx) * S).toFixed(1), Y = (y) => ((maxy - y) * S).toFixed(1);
  let o = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" style="background:#0b1020">`;
  for (let gx = Math.ceil(minx / 5) * 5; gx < maxx; gx += 5) o += `<line x1="${X(gx)}" y1="0" x2="${X(gx)}" y2="${H}" stroke="#1a2236"/><text x="${X(gx)}" y="12" fill="#456" font-size="10">${gx}</text>`;
  for (let gy = Math.ceil(miny / 5) * 5; gy < maxy; gy += 5) o += `<line x1="0" y1="${Y(gy)}" x2="${W}" y2="${Y(gy)}" stroke="#1a2236"/><text x="2" y="${Y(gy)}" fill="#456" font-size="10">${gy}</text>`;
  for (const s of L.solids) o += `<rect x="${X(s[0])}" y="${Y(s[1] + s[3])}" width="${s[2] * S}" height="${s[3] * S}" fill="#334"/>`;
  for (const z of L.winds || []) o += `<rect x="${X(z[0])}" y="${Y(z[1] + z[3])}" width="${z[2] * S}" height="${z[3] * S}" fill="#3af2" stroke="#3af6"/>`;
  o += `<line x1="0" y1="${Y(L.killY ?? -12)}" x2="${W}" y2="${Y(L.killY ?? -12)}" stroke="#f44"/>`;
  for (const sh of L.shades || []) o += `<circle cx="${X(sh[0])}" cy="${Y(sh[1])}" r="${sh[2] * S}" fill="#a3f8"/>`;
  L.lanterns.forEach((l, i) => {
    const t = (l[2] || {}).t;
    o += `<circle cx="${X(l[0])}" cy="${Y(l[1])}" r="5" fill="${t === 'beacon' ? '#fff' : t === 'fragile' ? '#7cf' : '#fb4'}"/><text x="${X(l[0]) * 1 + 6}" y="${Y(l[1])}" fill="#fb4" font-size="10">${i}</text>`;
    o += `<circle cx="${X(l[0])}" cy="${Y(l[1])}" r="${P.range * S}" fill="none" stroke="#fb41" />`;
  });
  o += `<polyline fill="none" stroke="#4f8" stroke-width="2" points="${pts.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>`;
  o += `<polyline fill="none" stroke="#f0f6" stroke-dasharray="4" points="${L.route.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>`;
  o += '</svg>';
  fs.writeFileSync(file, o);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const which = args[0] ?? 'all';
  const idxs = which === 'all' ? LEVELS.map((_, i) => i) : which.split(',').map(Number);
  const solPath = new URL('./solutions.json', import.meta.url);
  const out = fs.existsSync(solPath) ? JSON.parse(fs.readFileSync(solPath)) : {};
  let fail = 0;
  for (const i of idxs) {
    const L = LEVELS[i];
    const t0 = Date.now();
    const r = solve(L);
    const ms = Date.now() - t0;
    if (r.ok) {
      const tr = trace(L, r.path);
      console.log(`${i} ${L.name}: OK ${r.time.toFixed(2)}s (par ${L.par}) solved in ${ms}ms`);
      out[i] = { time: +r.time.toFixed(2), path: r.path };
      if (SVG) svg(L, tr.pts, `/tmp/emberline-${i}.svg`);
    } else {
      fail++;
      console.log(`${i} ${L.name}: FAIL progress ${r.bestProg?.toFixed(1)} / ${r.total.toFixed(1)} (${ms}ms)`);
      if (SVG) svg(L, [], `/tmp/emberline-${i}.svg`);
    }
  }
  if (!NOBURST && DEC === 12) {
    fs.writeFileSync(solPath, JSON.stringify(out));
    // Par = a comfortable multiple of the solver's route (it plays like a speedrunner).
    const pars = {};
    for (const [i, r] of Object.entries(out)) pars[LEVELS[i].id] = Math.ceil(r.time * 2.5 + 8);
    fs.writeFileSync(new URL('../src/pars.json', import.meta.url), JSON.stringify(pars, null, 1));
  }
  process.exit(fail ? 1 : 0);
}
