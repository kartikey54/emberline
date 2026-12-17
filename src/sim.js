// Emberline simulation core. Pure and deterministic: the game and the
// headless solver both run this exact code.

export const P = {
  dt: 1 / 120,
  g: 34,
  r: 0.32,
  runAcc: 80,
  airAcc: 34,
  maxRun: 7.5,
  groundFric: 18,
  jumpV: 12.6,
  jumpCut: 2.0,
  range: 11.5,
  minRope: 1.4,
  reel: 8,
  softRope: 7.5,
  pump: 11,
  pumpMax: 12,
  maxSpeed: 28,
  airDrag: 7,
  burst: 13.5,
  coyote: 0.1,
  buffer: 0.13,
  fragileHold: 0.9,
  fragileRespawn: 2.6,
  respawnDelay: 0.75,
};

// Level format (see levels.js):
// solids: [x, y, w, h] (bottom-left origin, y up)
// lanterns: [x, y, opts?] opts: {t:'fragile'|'beacon', cp:true, mx, my, per, ph}
// shades: [x, y, r, {mx, my, per, ph}]
// winds: [x, y, w, h, fx, fy]
export function createWorld(L) {
  const lanterns = L.lanterns.map((a, i) => {
    const o = a[2] || {};
    return {
      i, bx: a[0], by: a[1], x: a[0], y: a[1], vx: 0, vy: 0,
      type: o.t || 'lamp', cp: !!o.cp,
      mx: o.mx || 0, my: o.my || 0, per: o.per || 4, ph: o.ph || 0,
      lit: false, broken: 0, hold: 0,
    };
  });
  const shades = (L.shades || []).map((a) => {
    const o = a[3] || {};
    return { bx: a[0], by: a[1], x: a[0], y: a[1], r: a[2], mx: o.mx || 0, my: o.my || 0, per: o.per || 4, ph: o.ph || 0 };
  });
  return {
    L,
    solids: L.solids.map((s) => ({ x: s[0], y: s[1], w: s[2], h: s[3] })),
    lanterns,
    shades,
    winds: (L.winds || []).map((w) => ({ x: w[0], y: w[1], w: w[2], h: w[3], fx: w[4], fy: w[5] })),
    killY: L.killY ?? -12,
    rise: L.rise || 0,
    chase: L.chase || null,
    chaseX: L.chase ? L.start[0] - L.chase.gap : -1e9,
    riseDelay: L.riseDelay ?? 2,
    t: 0,
    finished: false,
  };
}

export function createPlayer(L) {
  return {
    x: L.start[0], y: L.start[1], vx: 0, vy: 0,
    ground: false, coyote: 0, buffer: 0,
    att: -1, rope: 0, sparks: 1, maxSparks: 1,
    alive: true, deadT: 0, facing: 1,
    cpx: L.start[0], cpy: L.start[1], cpKill: L.killY ?? -12, cpT: 0,
    time: 0, deaths: 0, wind: 0, attT: 0, burstT: 0, lastRefill: -1, cpL: -1, hang: false,
  };
}

export function cloneState(w, p) {
  return {
    w: {
      ...w,
      lanterns: w.lanterns.map((l) => ({ ...l })),
      shades: w.shades.map((s) => ({ ...s })),
    },
    p: { ...p },
  };
}

function posAt(o, t) {
  if (!o.mx && !o.my) return;
  const k = (Math.PI * 2) / o.per;
  const s = Math.sin(t * k + o.ph);
  const c = Math.cos(t * k + o.ph);
  o.x = o.bx + o.mx * s;
  o.y = o.by + o.my * s;
  o.vx = o.mx * c * k;
  o.vy = o.my * c * k;
}

// Segment vs axis-aligned rect, slightly shrunk so ropes may graze edges.
function segHitsRect(ax, ay, bx, by, s) {
  const e = 0.05;
  const minx = s.x + e, maxx = s.x + s.w - e, miny = s.y + e, maxy = s.y + s.h - e;
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dy = by - ay;
  const p = [-dx, dx, -dy, dy];
  const q = [ax - minx, maxx - ax, ay - miny, maxy - ay];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) { if (q[i] < 0) return false; continue; }
    const r = q[i] / p[i];
    if (p[i] < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
    else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  return true;
}

export function lineClear(w, ax, ay, bx, by) {
  for (const s of w.solids) if (segHitsRect(ax, ay, bx, by, s)) return false;
  return true;
}

export function canTarget(w, p, l) {
  if (l.broken > 0) return false;
  const dx = l.x - p.x, dy = l.y - p.y;
  if (dx * dx + dy * dy > P.range * P.range) return false;
  return lineClear(w, p.x, p.y, l.x, l.y);
}

// Choose the lantern the player means: the one closest in angle to the aim
// direction, with a small preference for nearer and higher lanterns.
export function pickTarget(w, p, ax, ay) {
  let dx = ax - p.x, dy = ay - p.y;
  const dl = Math.hypot(dx, dy) || 1;
  dx /= dl; dy /= dl;
  let best = -1, bs = Infinity;
  for (const l of w.lanterns) {
    if (!canTarget(w, p, l)) continue;
    const lx = l.x - p.x, ly = l.y - p.y;
    const d = Math.hypot(lx, ly) || 1;
    if (d < 0.6) continue;
    const cos = (lx * dx + ly * dy) / d;
    if (cos < 0.2) continue;
    // Cursor sitting right on a lantern wins outright.
    const near = Math.hypot(l.x - ax, l.y - ay);
    let s = (1 - cos) * 6 + d * 0.05 - (ly > 0 ? 0.15 : 0);
    if (near < 1.6) s -= 5;
    if (s < bs) { bs = s; best = l.i; }
  }
  return best;
}

function circleRect(p, s) {
  const cx = Math.max(s.x, Math.min(p.x, s.x + s.w));
  const cy = Math.max(s.y, Math.min(p.y, s.y + s.h));
  let dx = p.x - cx, dy = p.y - cy;
  const d2 = dx * dx + dy * dy;
  if (d2 >= P.r * P.r) return null;
  if (d2 > 1e-9) {
    const d = Math.sqrt(d2);
    return { nx: dx / d, ny: dy / d, pen: P.r - d };
  }
  // Center inside the rect: push out along the shallowest side.
  const l = p.x - s.x, r = s.x + s.w - p.x, b = p.y - s.y, t = s.y + s.h - p.y;
  const m = Math.min(l, r, b, t);
  if (m === t) return { nx: 0, ny: 1, pen: t + P.r };
  if (m === b) return { nx: 0, ny: -1, pen: b + P.r };
  if (m === l) return { nx: -1, ny: 0, pen: l + P.r };
  return { nx: 1, ny: 0, pen: r + P.r };
}

function die(w, p, ev, cause) {
  if (!p.alive) return;
  p.alive = false;
  p.deadT = P.respawnDelay;
  p.deaths++;
  p.att = -1;
  ev.push({ e: 'death', x: p.x, y: p.y, cause });
}

export function attach(w, p, idx, ev) {
  const l = w.lanterns[idx];
  p.att = idx;
  p.attT = 0;
  p.rope = Math.max(P.minRope, Math.hypot(p.x - l.x, p.y - l.y));
  if (p.lastRefill !== idx) { p.sparks = p.maxSparks; p.lastRefill = idx; }
  l.hold = 0;
  ev.push({ e: 'attach', i: idx });
  if (!l.lit) {
    l.lit = true;
    ev.push({ e: 'ignite', i: idx, x: l.x, y: l.y });
  }
  if (l.cp) {
    p.cpx = l.x; p.cpy = l.y - 2; p.cpKill = w.killY; p.cpT = w.t; p.cpL = idx;
    ev.push({ e: 'checkpoint', i: idx });
  }
  if (l.type === 'beacon' && !w.finished) {
    w.finished = true;
    ev.push({ e: 'finish' });
  }
}

function release(p, ev, hop) {
  if (p.att < 0) return;
  p.att = -1;
  const sp = Math.hypot(p.vx, p.vy);
  // A clean release after a real swing gets a small kick.
  if (sp > 3 && sp < 16 && p.attT > 0.35) { p.vx *= 1.1; p.vy *= 1.1; }
  if (p.vy > 0) p.vy += 1.5;
  if (hop) p.vy = Math.max(p.vy + 2, 4);
  ev.push({ e: 'release', hop: !!hop });
}

// inp: {lx (-1..1), ly (-1..1), jumpP, jumpH, grabP, grabH, ax, ay, target?, burstDir?}
export function step(w, p, inp, ev = []) {
  const dt = P.dt;
  w.t += dt;
  for (const l of w.lanterns) {
    posAt(l, w.t);
    if (l.broken > 0) l.broken = Math.max(0, l.broken - dt);
  }
  for (const s of w.shades) posAt(s, w.t);
  if (w.rise && w.t > w.riseDelay) w.killY += w.rise * dt;
  if (w.chase && w.t > w.chase.delay && p.alive && !w.finished) {
    // The dark sweeps in from the left, faster over time, never too far behind.
    const sp = Math.min(w.chase.max, w.chase.v0 + (w.t - w.chase.delay) * w.chase.acc);
    w.chaseX = Math.max(w.chaseX + sp * dt, p.x - w.chase.lag);
  }

  if (!p.alive) {
    p.deadT -= dt;
    if (p.deadT <= 0) {
      p.alive = true;
      p.x = p.cpx; p.y = p.cpy; p.vx = 0; p.vy = 0; p.att = -1;
      p.sparks = p.maxSparks;
      // Respawn dangling from the checkpoint lantern until the player acts.
      if (p.cpL >= 0) { p.att = p.cpL; p.rope = 2; p.hang = true; p.attT = 0; w.lanterns[p.cpL].hold = 0; }
      if (w.rise) w.killY = Math.min(w.killY, p.cpKill, p.cpy - 9);
      ev.push({ e: 'respawn' });
    }
    return ev;
  }
  if (w.finished) {
    // Hang on the beacon; the game shows the finale.
    p.vx *= 0.9; p.vy *= 0.9;
    return ev;
  }
  p.time += dt;

  // Grapple.
  if (inp.grabP && (p.att < 0 || p.hang)) {
    const idx = inp.target ?? pickTarget(w, p, inp.ax, inp.ay);
    if (p.hang) {
      // Hanging after a respawn: a click on another lantern swaps to it.
      p.hang = false;
      if (idx >= 0 && idx !== p.att && canTarget(w, p, w.lanterns[idx])) { p.att = -1; attach(w, p, idx, ev); }
    } else if (idx >= 0 && canTarget(w, p, w.lanterns[idx])) attach(w, p, idx, ev);
    else ev.push({ e: 'miss' });
  }
  if (p.hang && (inp.grabP || inp.jumpP || p.att < 0)) p.hang = false;
  if (p.att >= 0 && !inp.grabH && !p.hang) release(p, ev, false);
  if (p.att >= 0) {
    const l = w.lanterns[p.att];
    p.attT += dt;
    // A line that stays cut by a rooftop gives way instead of pinning you to the wall.
    if (!lineClear(w, p.x, p.y, l.x, l.y)) p.blockT = (p.blockT || 0) + dt; else p.blockT = 0;
    if (p.blockT > 0.15 && !p.hang) { p.blockT = 0; release(p, ev, false); ev.push({ e: 'cut', x: p.x, y: p.y }); }
    if (p.att >= 0 && l.type === 'fragile') {
      l.hold += dt;
      if (l.hold >= P.fragileHold) {
        l.broken = P.fragileRespawn;
        release(p, ev, false);
        ev.push({ e: 'snap', i: l.i, x: l.x, y: l.y });
      }
    }
  }

  // Jump and spark burst.
  if (inp.jumpP) p.buffer = P.buffer;
  else p.buffer = Math.max(0, p.buffer - dt);
  if (p.ground) p.coyote = P.coyote;
  else p.coyote = Math.max(0, p.coyote - dt);

  if (p.buffer > 0) {
    if (p.att >= 0) {
      release(p, ev, true);
      p.buffer = 0;
    } else if (p.coyote > 0) {
      p.vy = P.jumpV;
      p.ground = false; p.coyote = 0; p.buffer = 0;
      ev.push({ e: 'jump' });
    } else if (inp.jumpP && p.sparks > 0) {
      let bx, by;
      if (inp.burstDir) { bx = inp.burstDir[0]; by = inp.burstDir[1]; }
      else { bx = inp.ax - p.x; by = inp.ay - p.y; }
      const bl = Math.hypot(bx, by) || 1;
      bx /= bl; by /= bl;
      p.vx = p.vx * 0.25 + bx * P.burst;
      p.vy = Math.max(p.vy, 0) * 0.25 + by * P.burst;
      p.sparks--;
      p.burstT = 0.3;
      p.buffer = 0;
      ev.push({ e: 'burst', x: p.x, y: p.y, dx: bx, dy: by });
    }
  }

  // Forces.
  let gy = -P.g;
  if (p.att < 0 && p.vy > 0 && !inp.jumpH && !(p.burstT > 0)) gy *= P.jumpCut;
  if (p.burstT > 0) p.burstT -= dt;
  p.vy += gy * dt;
  p.wind = 0;
  for (const z of w.winds) {
    if (p.x > z.x && p.x < z.x + z.w && p.y > z.y && p.y < z.y + z.h) {
      p.vx += z.fx * dt; p.vy += z.fy * dt; p.wind = 1;
    }
  }

  const ix = inp.lx || 0;
  if (ix) p.facing = ix > 0 ? 1 : -1;
  if (p.att >= 0) {
    const l = w.lanterns[p.att];
    const dx = p.x - l.x, dy = p.y - l.y;
    const d = Math.hypot(dx, dy) || 1;
    // Tangent pointing "right" around the anchor when hanging below it.
    let tx = -dy / d, ty = dx / d;
    if (tx < 0) { tx = -tx; ty = -ty; }
    const vt = (p.vx - l.vx) * tx + (p.vy - l.vy) * ty;
    // Pumping helps build a swing, but cannot push past a natural speed.
    if (ix && vt * ix < P.pumpMax) { p.vx += tx * ix * P.pump * dt; p.vy += ty * ix * P.pump * dt; }
    const ly = inp.ly || 0;
    if (ly > 0.3) p.rope = Math.max(P.minRope, p.rope - P.reel * dt);
    else if (ly < -0.3) p.rope = Math.min(P.range, p.rope + P.reel * dt);
    // Long lines draw in to a comfortable swing length unless you let them out.
    else if (p.rope > P.softRope) p.rope = Math.max(P.softRope, p.rope - P.reel * 0.9 * dt);
  } else if (p.ground) {
    if (ix) {
      if (p.vx * ix > P.maxRun) {
        // Carrying extra speed from a swing: bleed it off.
        p.vx -= ix * Math.min(p.vx * ix - P.maxRun, P.groundFric * dt);
      } else {
        // Turning around is snappier than speeding up.
        const acc = p.vx * ix < 0 ? P.runAcc * 1.6 : P.runAcc;
        p.vx += ix * acc * dt;
        if (p.vx * ix > P.maxRun) p.vx = ix * P.maxRun;
      }
    } else {
      const f = P.groundFric * dt;
      p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f;
    }
  } else {
    if (ix && p.vx * ix < P.maxRun) p.vx += ix * P.airAcc * dt;
    // Gentle drag above running speed so momentum fades instead of stacking.
    const ax = Math.abs(p.vx);
    if (ax > P.maxRun + 2) p.vx -= Math.sign(p.vx) * Math.min(ax - P.maxRun - 2, P.airDrag * dt);
  }

  const sp = Math.hypot(p.vx, p.vy);
  if (sp > P.maxSpeed) { p.vx *= P.maxSpeed / sp; p.vy *= P.maxSpeed / sp; }

  p.x += p.vx * dt;
  p.y += p.vy * dt;

  if (p.att >= 0) {
    const l = w.lanterns[p.att];
    const dx = p.x - l.x, dy = p.y - l.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > p.rope) {
      const nx = dx / d, ny = dy / d;
      p.x = l.x + nx * p.rope; p.y = l.y + ny * p.rope;
      const rvx = p.vx - l.vx, rvy = p.vy - l.vy;
      const vr = rvx * nx + rvy * ny;
      if (vr > 0) { p.vx -= nx * vr; p.vy -= ny * vr; }
    }
  }

  const wasGround = p.ground;
  p.ground = false;
  for (let k = 0; k < 2; k++) {
    for (const s of w.solids) {
      if (p.x + P.r < s.x || p.x - P.r > s.x + s.w || p.y + P.r < s.y || p.y - P.r > s.y + s.h) continue;
      const c = circleRect(p, s);
      if (!c) continue;
      p.x += c.nx * c.pen; p.y += c.ny * c.pen;
      const vn = p.vx * c.nx + p.vy * c.ny;
      if (vn < 0) { p.vx -= c.nx * vn; p.vy -= c.ny * vn; }
      if (c.ny > 0.6) p.ground = true;
    }
  }
  if (p.ground) {
    p.sparks = p.maxSparks;
    p.lastRefill = -1;
    if (!wasGround && p.att < 0) ev.push({ e: 'land', v: -Math.min(0, p.vy) });
  }

  for (const s of w.shades) {
    const dx = p.x - s.x, dy = p.y - s.y, rr = s.r + P.r * 0.6;
    if (dx * dx + dy * dy < rr * rr) { die(w, p, ev, 'shade'); return ev; }
  }
  if (p.y < w.killY) { die(w, p, ev, 'fall'); return ev; }
  if (p.x < w.chaseX) { die(w, p, ev, 'dark'); return ev; }

  const b = w.lanterns.find((l) => l.type === 'beacon');
  if (b && !w.finished && Math.hypot(p.x - b.x, p.y - b.y) < 1.2) {
    if (!b.lit) { b.lit = true; ev.push({ e: 'ignite', i: b.i, x: b.x, y: b.y }); }
    w.finished = true;
    ev.push({ e: 'finish' });
  }
  return ev;
}

export function stars(L, w, p) {
  const total = w.lanterns.length;
  const lit = w.lanterns.filter((l) => l.lit).length;
  return {
    done: true,
    all: lit >= total,
    par: p.time <= L.par,
    lit, total,
  };
}
