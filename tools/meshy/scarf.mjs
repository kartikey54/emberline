// Clean the scarf on the painted Wick: no red smear on the wax, no wax blotches on the scarf.
// Front projection (paint.mjs) copies the concept image straight back, so faces next to the
// scarf pick up a pink edge, and the back of the scarf inherits wax where the front image
// shows the body. This pass decides scarf or wax per vertex from position and colour:
//  - the neck band (y -0.25..0, where the radius steps out) is always scarf;
//  - the knot and hanging end below it keep the vertex's own call, smoothed by a neighbour vote;
//  - the tail (past the body on the left) is always scarf;
//  - everywhere else red-tinted wax goes back to wax. Flame and feet are left alone.
// Each vertex keeps its own brightness, so knit and drip shading survive.
// Run from z-axis/tools (it has the gltf-transform deps):
//   node ../emberline/tools/meshy/scarf.mjs ../emberline/models/wick.glb ../emberline/models/wick.glb
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const [,, inp, out] = process.argv;
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(inp);
const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const P = prim.getAttribute('POSITION'), C = prim.getAttribute('COLOR_0');
const n = P.getCount(), v = [0, 0, 0], c = [0, 0, 0, 0];
const X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), col = new Float32Array(n * 3);
const toS = (x) => Math.pow(Math.max(0, x), 1 / 2.2), toL = (x) => Math.pow(Math.max(0, Math.min(1, x)), 2.2);
for (let i = 0; i < n; i++) { P.getElement(i, v); C.getElement(i, c); X[i] = v[0]; Y[i] = v[1]; Z[i] = v[2]; col[i * 3] = toS(c[0]); col[i * 3 + 1] = toS(c[1]); col[i * 3 + 2] = toS(c[2]); }

// Body axis from a scarf-free slice above the scarf (measured: x 0.39, the tail trails to -x).
let x0 = 9, x1 = -9, z0 = 9, z1 = -9;
for (let i = 0; i < n; i++) if (Y[i] > 0.25 && Y[i] < 0.4) { x0 = Math.min(x0, X[i]); x1 = Math.max(x1, X[i]); z0 = Math.min(z0, Z[i]); z1 = Math.max(z1, Z[i]); }
const cx = (x0 + x1) / 2, bodyR = (x1 - x0) / 2;

const red = (i) => { const r = col[i * 3], g = col[i * 3 + 1], b = col[i * 3 + 2]; return r > 0.05 ? (r - Math.max(g, b)) / r : 0; };
const lum = (i) => 0.3 * col[i * 3] + 0.59 * col[i * 3 + 1] + 0.11 * col[i * 3 + 2];
// Reference colours: medians of clearly-scarf and clearly-wax vertices.
const med = (ids, k) => { const a = ids.map((i) => col[i * 3 + k]).sort((p, q) => p - q); return a[a.length >> 1]; };
const scarfIds = [], waxIds = [];
for (let i = 0; i < n; i++) { const t = red(i); if (t > 0.55 && Y[i] > -0.32 && Y[i] < -0.03) scarfIds.push(i); else if (t < 0.12 && Y[i] > 0.1 && Y[i] < 0.5 && lum(i) > 0.6) waxIds.push(i); }
const SCARF = [0, 1, 2].map((k) => med(scarfIds, k)), WAX = [0, 1, 2].map((k) => med(waxIds, k));
const lumOf = (a) => 0.3 * a[0] + 0.59 * a[1] + 0.11 * a[2];

// Non-indexed mesh: vertices at the same position are one point; neighbours via triangles.
const key = (i) => `${Math.round(X[i] * 4000)},${Math.round(Y[i] * 4000)},${Math.round(Z[i] * 4000)}`;
const pid = new Int32Array(n), pts = new Map();
for (let i = 0; i < n; i++) { const k = key(i); if (!pts.has(k)) pts.set(k, pts.size); pid[i] = pts.get(k); }
const np = pts.size, nb = Array.from({ length: np }, () => new Set());
const idx = prim.getIndices() ? prim.getIndices().getArray() : null;
const tri = (t) => (idx ? [idx[t], idx[t + 1], idx[t + 2]] : [t, t + 1, t + 2]);
const triCount = idx ? idx.length : n;
for (let t = 0; t < triCount; t += 3) { const [a, b, d] = tri(t).map((k) => pid[k]); nb[a].add(b).add(d); nb[b].add(a).add(d); nb[d].add(a).add(b); }

// Body radius per direction, from a scarf-free slice above the scarf. At the band edges a face
// only counts as scarf if it stands out from the body (the scarf is a ring on top of the wax).
const cz = (z0 + z1) / 2, SEC = 36, rBody = new Float32Array(SEC);
const sec = (x, z) => Math.floor(((Math.atan2(z - cz, x - cx) + Math.PI) / (2 * Math.PI)) * SEC) % SEC;
for (let i = 0; i < n; i++) if (Y[i] > 0.05 && Y[i] < 0.3 && X[i] > cx - bodyR - 0.04) { const s = sec(X[i], Z[i]); rBody[s] = Math.max(rBody[s], Math.hypot(X[i] - cx, Z[i] - cz)); }
const proud = (x, z) => Math.hypot(x - cx, z - cz) > rBody[sec(x, z)];
// Per point: 1 scarf, 0 wax, or a soft vote (knot and hanging end).
const zoneAt = (x, y, z) => {
  if (y > 0.6 || y < -0.8) return 3;                              // flame, wick and feet: leave as painted
  if (x < cx - bodyR - 0.04 && y > -0.62 && y < 0.15) return 1;   // tail past the body
  if (y >= -0.18 && y <= -0.04) return 1;                         // neck band: the scarf ring (radius steps out here)
  if (y >= -0.26 && y <= 0.01) return z === undefined || proud(x, z) ? 1 : 2; // band edges: only the ring itself
  if (y > -0.42 && y < -0.25 && x < cx) return 0;                 // knot and hanging end on the left: vote
  return 2;                                                        // body: wax
};
const score = new Float32Array(np), cnt = new Float32Array(np), pz = new Int8Array(np);
for (let i = 0; i < n; i++) { const p = pid[i]; score[p] += red(i) > 0.35 ? 1 : 0; cnt[p]++; pz[p] = zoneAt(X[i], Y[i], Z[i]); }
let lab = new Float32Array(np);
for (let p = 0; p < np; p++) lab[p] = pz[p] === 1 ? 1 : pz[p] === 2 ? 0 : score[p] / cnt[p];
for (let pass = 0; pass < 3; pass++) {
  const nx = lab.slice();
  for (let p = 0; p < np; p++) { if (pz[p] !== 0) continue; let s = lab[p], k = 1; for (const q of nb[p]) { s += lab[q]; k++; } nx[p] = s / k; }
  lab = nx;
}

// Decide per triangle, not per vertex: the simplified mesh has long faces that run from the
// scarf edge up the body, and a red corner on one of them paints a long pink streak.
// Each face is all scarf or all wax, so there is no colour gradient across a boundary.
const nt = triCount / 3, fz = new Int8Array(nt), edge = new Uint8Array(nt);
let fl = new Uint8Array(nt);
for (let f = 0; f < nt; f++) {
  const vs = tri(f * 3), mx = vs.reduce((a, i) => a + X[i], 0) / 3, my = vs.reduce((a, i) => a + Y[i], 0) / 3, mz = vs.reduce((a, i) => a + Z[i], 0) / 3;
  fz[f] = zoneAt(mx, my, mz);
  edge[f] = (my >= -0.26 && my < -0.18) || (my > -0.04 && my <= 0.01) ? 1 : 0;
  fl[f] = fz[f] === 1 || (fz[f] === 0 && vs.reduce((a, i) => a + lab[pid[i]], 0) / 3 > 0.5) ? 1 : 0;
}
// At the band edges, a lone face that disagrees with its neighbours (a wax fleck on the scarf,
// a red shard on the body) follows the majority of the faces it shares an edge with.
const edgeFaces = new Map();
for (let f = 0; f < nt; f++) { const ps = tri(f * 3).map((i) => pid[i]); for (let e = 0; e < 3; e++) { const a = ps[e], b = ps[(e + 1) % 3], k = a < b ? a * np + b : b * np + a; if (!edgeFaces.has(k)) edgeFaces.set(k, []); edgeFaces.get(k).push(f); } }
const fnb = Array.from({ length: nt }, () => []);
for (const fs of edgeFaces.values()) for (const f of fs) for (const g of fs) if (f !== g) fnb[f].push(g);
for (let pass = 0; pass < 2; pass++) {
  const nx = fl.slice();
  for (let f = 0; f < nt; f++) { if (!edge[f] || fz[f] === 3 || !fnb[f].length) continue; const s = fnb[f].reduce((a, g) => a + fl[g], 0); if (2 * s > fnb[f].length) nx[f] = 1; else if (2 * s < fnb[f].length) nx[f] = 0; }
  fl = nx;
}

let toScarf = 0, toWax = 0;
const outCol = new Uint8Array(n * 4);
for (let t = 0; t < triCount; t += 3) {
  const vs = tri(t), z = fz[t / 3], scarf = fl[t / 3] === 1;
  for (const i of vs) {
    let rgb = [col[i * 3], col[i * 3 + 1], col[i * 3 + 2]];
    if (z !== 3 && (scarf || red(i) > 0.12)) {
      // Keep the vertex's own shading (knit, drips) as a brightness ratio, within limits.
      const k = Math.max(0.7, Math.min(1.15, lum(i) / Math.max(1e-3, lumOf(scarf ? SCARF : WAX))));
      rgb = (scarf ? SCARF : WAX).map((x) => x * (scarf ? k : Math.max(0.85, k)));
      if (scarf && red(i) <= 0.35) toScarf++; else if (!scarf) toWax++;
    }
    for (let k = 0; k < 3; k++) outCol[i * 4 + k] = Math.round(toL(rgb[k]) * 255);
    outCol[i * 4 + 3] = 255;
  }
}
C.setArray(outCol);
await io.write(out, doc);
console.log('axis x', cx.toFixed(3), 'body r', bodyR.toFixed(3), 'scarf', SCARF.map((x) => Math.round(x * 255)), 'wax', WAX.map((x) => Math.round(x * 255)));
console.log('points', np, 'wax -> scarf', toScarf, 'red-tinted -> wax', toWax);
