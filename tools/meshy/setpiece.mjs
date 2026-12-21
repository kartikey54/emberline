// Bake a Meshy set piece for the game: simplify, split parts by shape, compress.
// The free plan export has no texture, so each part is found from the geometry, like the
// lantern (lantern.mjs). Every part becomes its own primitive (or node), so the game can
// light, colour or spin it on its own.
// Run from z-axis/tools (it has the gltf-transform deps):
//   node ../emberline/tools/meshy/setpiece.mjs beacon ../meshy/beacon-meshy6lite.glb ../emberline/models/beacon.glb
//   node ../emberline/tools/meshy/setpiece.mjs gears  ../meshy/gears-meshy6lite.glb  ../emberline/models/gears.glb
//   node ../emberline/tools/meshy/setpiece.mjs wraith ../meshy/wraith-meshy6lite.glb ../emberline/models/wraith.glb
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, dedup, prune, quantize, meshopt } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';

const [,, kind, inp, out, ...rest] = process.argv;
const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(inp);
await MeshoptSimplifier.ready; await MeshoptEncoder.ready;
const countTris = () => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).reduce((a, p) => a + p.getIndices().getCount() / 3, 0);
const t0 = countTris();
// Simplify to the triangle budget; allow a larger error only if the small one stops short.
const budget = +opt('--tris', 5000);
await doc.transform(weld());
for (const error of [0.002, 0.005, 0.01, 0.02, 0.04]) {
  if (countTris() <= budget) break;
  await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, budget / countTris()), error, lockBorder: false }));
}

const root = doc.getRoot(), buf = root.listBuffers()[0];
const mesh = root.listMeshes()[0], prim = mesh.listPrimitives()[0];
const P = prim.getAttribute('POSITION').getArray(), idx = prim.getIndices().getArray();
const mat = (name, rgb, metal, rough) => doc.createMaterial(name).setBaseColorFactor([...rgb, 1]).setMetallicFactor(metal).setRoughnessFactor(rough);
const mkIdx = (arr) => doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(arr)).setBuffer(buf);
// Per triangle: centroid, unit normal, area.
function face(t) {
  const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
  const e1 = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], e2 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
  const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
  const l = Math.hypot(...n) || 1;
  return { x: (P[a] + P[b] + P[c]) / 3, y: (P[a + 1] + P[b + 1] + P[c + 1]) / 3, z: (P[a + 2] + P[b + 2] + P[c + 2]) / 3, n: n.map((v) => v / l), area: l / 2 };
}
// Split the one primitive into parts: groups[name] = triangle index list.
function splitPrims(groups, mats) {
  let first = true;
  for (const [name, tris] of Object.entries(groups)) {
    if (!tris.length) continue;
    if (first) { prim.setIndices(mkIdx(tris)).setMaterial(mats[name]); first = false; continue; }
    const p = doc.createPrimitive().setIndices(mkIdx(tris)).setMaterial(mats[name]);
    for (const s of prim.listSemantics()) p.setAttribute(s, prim.getAttribute(s));
    mesh.addPrimitive(p);
  }
}
const report = {};

if (kind === 'beacon') {
  // Same idea as the lantern: the panes sit a few cm inside the hex frame of the head.
  // Here the frame line is measured per hex side and per height band (the head tapers and
  // the panes are oval), and a face is glass when it sits at least 1.2 cm inside it.
  const F = [], SEC = 6, YB = 0.04, frame = new Map();
  for (let t = 0; t < idx.length; t += 3) {
    const f = face(t), hl = Math.hypot(f.n[0], f.n[2]) || 1;
    f.d = (f.x * f.n[0] + f.z * f.n[2]) / hl;
    f.k = `${Math.floor(((Math.atan2(f.n[2], f.n[0]) + Math.PI) / (2 * Math.PI)) * SEC + 0.5) % SEC},${Math.floor(f.y / YB)}`;
    f.up = Math.abs(f.n[1]) < 0.3 && f.y > -0.17 && f.y < 0.36;
    if (f.up) frame.set(f.k, Math.max(frame.get(f.k) || 0, f.d));
    F.push(f);
  }
  const glass = [], iron = [];
  F.forEach((f, i) => {
    const t = i * 3;
    const isGlass = f.up && f.d > 0.15 && f.d < (frame.get(f.k) || 0) - 0.012;
    (isGlass ? glass : iron).push(idx[t], idx[t + 1], idx[t + 2]);
  });
  splitPrims({ iron, glass }, { iron: mat('iron', [0.09, 0.075, 0.07], 0.55, 0.5), glass: mat('glass', [0.85, 0.66, 0.45], 0, 0.3) });
  report.glass = glass.length / 3; report.iron = iron.length / 3;
} else if (kind === 'wraith') {
  // The hood opening: front-facing faces inside the hood rim (the rim stands ~5 cm proud
  // of the face). It becomes a separate dark "void" part so the eyes can glow out of it.
  const voidF = [], cloak = [];
  for (let t = 0; t < idx.length; t += 3) {
    const f = face(t);
    const isVoid = f.n[2] > 0.45 && Math.abs(f.x) < 0.2 && f.y > 0.38 && f.y < 0.72 && f.z < 0.7;
    (isVoid ? voidF : cloak).push(idx[t], idx[t + 1], idx[t + 2]);
  }
  splitPrims({ cloak, void: voidF }, { cloak: mat('soot', [0.05, 0.045, 0.05], 0, 0.95), void: mat('void', [0.0, 0.0, 0.0], 0, 1) });
  report.void = voidF.length / 3; report.cloak = cloak.length / 3;
} else if (kind === 'gears') {
  // Five gears and a bracket, fused into one mesh. Each gear is a disc: a face belongs to
  // the front-most gear whose circle contains it and whose layer it reaches (the gears sit
  // on three depth layers). Each gear becomes its own node with its pivot at the hub, so
  // the game can turn the gears against each other. Hubs found from the front height map.
  const GEARS = JSON.parse(opt('--gears', 'null')) || [
    // name, cx, cy, r, min z, material
    ['mid', 0.15, 0.17, 0.2, 0.22, 'iron'],
    ['top', 0.05, 0.55, 0.37, 0.17, 'brass'],
    ['bottom', 0.01, -0.41, 0.43, 0.17, 'brass'],
    ['right', 0.64, 0.05, 0.33, 0.1, 'brass'],
    ['topright', 0.65, 0.55, 0.22, 0.1, 'iron'],
    ['big', -0.52, 0.12, 0.5, 0.0, 'copper'],
  ];
  const mats = { brass: mat('brass', [0.55, 0.42, 0.18], 0.8, 0.4), copper: mat('copper', [0.55, 0.27, 0.16], 0.8, 0.42), iron: mat('iron', [0.16, 0.15, 0.15], 0.6, 0.55) };
  const parts = Object.fromEntries(GEARS.map((g) => [g[0], []])); parts.bracket = [];
  for (let t = 0; t < idx.length; t += 3) {
    const f = face(t);
    const g = GEARS.find(([, cx, cy, r, zmin]) => Math.hypot(f.x - cx, f.y - cy) < r && f.z > zmin);
    parts[g ? g[0] : 'bracket'].push(idx[t], idx[t + 1], idx[t + 2]);
  }
  // Each part gets its own compact vertex set, moved so the hub is at the origin.
  const scene = root.listScenes()[0];
  const oldNode = root.listNodes()[0];
  const N = prim.getAttribute('NORMAL');
  for (const [name, tris] of Object.entries(parts)) {
    if (!tris.length) continue;
    const g = GEARS.find((q) => q[0] === name);
    const c = g ? [g[1], g[2], 0] : [0, 0, 0];
    const remap = new Map(), pos = [], nor = [];
    const out = tris.map((v) => { if (!remap.has(v)) { remap.set(v, remap.size); pos.push(P[v * 3] - c[0], P[v * 3 + 1] - c[1], P[v * 3 + 2] - c[2]); if (N) { const a = N.getArray(); nor.push(a[v * 3], a[v * 3 + 1], a[v * 3 + 2]); } } return remap.get(v); });
    const p = doc.createPrimitive().setIndices(mkIdx(out)).setMaterial(g ? mats[g[5]] : mats.iron)
      .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(pos)).setBuffer(buf));
    if (N) p.setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(new Float32Array(nor)).setBuffer(buf));
    const m = doc.createMesh(name).addPrimitive(p);
    const node = doc.createNode(name).setMesh(m).setTranslation(c);
    // Quantization moves node origins later, so the hub is also kept in extras for the game.
    if (g) node.setExtras({ gear: true, r: g[3], hub: c });
    scene.addChild(node);
    report[name] = tris.length / 3;
  }
  oldNode.dispose(); mesh.dispose();
} else throw new Error('kind: beacon | gears | wraith');

await doc.transform(dedup(), prune(), quantize(), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
await io.write(out, doc);
console.log(kind, 'tris', Math.round(t0), '->', Math.round(countTris()), JSON.stringify(report));
