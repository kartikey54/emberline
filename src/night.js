// Night Run: a procedurally built street, new every day. The dark chases you
// from the left. Generated with spacing rules that keep every gap swingable.
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const roof = (x0, x1, top) => [x0, top - 40, x1 - x0, 40];

export function daySeed(d = new Date()) {
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

export function makeNightRun(seed, length = 520) {
  const R = rng(seed * 2654435761);
  const solids = [roof(-8, 6, 0)];
  const lanterns = [];
  const shades = [];
  const winds = [];
  let x = 6, y = 8;
  let k = 0;
  while (x < length) {
    const diff = Math.min(1, x / length);
    const kind = R();
    if (kind < 0.16 && k > 2) {
      // A rooftop to land on, with a lantern above its far end.
      const w = 6 + R() * 6;
      const top = Math.max(-1, Math.min(4, y - 8 + (R() - 0.5) * 2));
      const gx = x + 3 + R() * 2;
      solids.push(roof(gx, gx + w, top));
      x = gx + w;
      y = top + 8 + R() * 2;
      lanterns.push([x + 2.5, y, {}]);
      x += 2.5;
    } else {
      const dx = 6.5 + R() * (1.5 + diff * 1.5);
      const ny = Math.max(6, Math.min(13, y + (R() - 0.5) * 4));
      x += dx; y = ny;
      const o = {};
      const r2 = R();
      if (diff > 0.15 && r2 < 0.12 + diff * 0.15) o.t = 'fragile';
      else if (diff > 0.3 && r2 < 0.3 + diff * 0.2) { o.mx = 1.5 + R() * 1.5; o.per = 2.6 + R(); o.ph = R() * 6; }
      lanterns.push([x, y, o]);
      // Occasional soot wraith patrolling well below the swing line.
      if (diff > 0.2 && R() < 0.18 + diff * 0.2) shades.push([x - dx / 2, y - 9.5, 0.9, { my: 1.6, per: 2.2 + R(), ph: R() * 6 }]);
      if (diff > 0.25 && R() < 0.08) winds.push([x - dx, -10, dx, 30, 0, 16 + R() * 10]);
    }
    k++;
  }
  solids.push(roof(x + 4, x + 18, 2));
  lanterns.push([x + 12, 5, { t: 'beacon' }]);
  return {
    id: 'NR', name: 'Night Run', d: seed % 3, endless: true, seed,
    start: [0, 0.4], killY: -7,
    chase: { gap: 14, delay: 2.5, v0: 4.5, acc: 0.06, max: 9.5, lag: 26 },
    solids, lanterns, shades, winds,
    signs: [[0, 3.5, 'run', 'The dark is coming. Keep swinging.']],
    route: [[0, 1], ...lanterns.map((l) => [l[0], l[1] - 6])],
    par: 9999,
  };
}
