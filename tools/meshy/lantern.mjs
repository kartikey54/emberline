// Bake the Meshy lantern for the game: simplify, split iron frame from glass panes, compress.
// The free plan export has no texture, so the glass panes are found from the geometry (see
// below). The two parts become two primitives so the game can light the glass on its own.
// Run from z-axis/tools (it has the gltf-transform deps):
//   node ../emberline/tools/meshy/lantern.mjs ../meshy/lantern-meshy6lite.glb ../emberline/models/lantern.glb --tris 5000
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, dedup, prune, quantize, meshopt } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';

const [,, inp, out, ...rest] = process.argv;
const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(inp);
await MeshoptSimplifier.ready; await MeshoptEncoder.ready;

const countTris = () => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).reduce((a, p) => a + p.getIndices().getCount() / 3, 0);
const t0 = countTris();
await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, +opt('--tris', 5000) / t0), error: 0.002, lockBorder: false }));
// Normals are made in the game with a crease angle, so the hex edges stay sharp.

// Simplify first, then split (the 5 cm step between pane and frame survives simplification). Each upright face on the lantern body is measured by its inset:
// its distance from the lantern axis along its own normal. The panes sit about 5 cm inside
// the frame, on a line that follows the body's taper, so the split is a clean two-peak cut.
// (Measured on this mesh: panes d = 0.37 + 0.11 y, frame about 0.05 further out.)
const mesh = doc.getRoot().listMeshes()[0];
const prim = mesh.listPrimitives()[0];
const P = prim.getAttribute('POSITION').getArray(), idx = prim.getIndices().getArray();
const glass = [], iron = [];
for (let t = 0; t < idx.length; t += 3) {
  const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
  const e1 = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], e2 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
  const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
  const nl = Math.hypot(...n) || 1, hl = Math.hypot(n[0], n[2]) || 1;
  const cx = (P[a] + P[b] + P[c]) / 3, cy = (P[a + 1] + P[b + 1] + P[c + 1]) / 3, cz = (P[a + 2] + P[b + 2] + P[c + 2]) / 3;
  const d = (cx * n[0] + cz * n[2]) / hl;
  const isGlass = Math.abs(n[1] / nl) < 0.3 && cy > -0.72 && cy < 0.17 && d > 0.2 && d < 0.392 + 0.11 * cy;
  (isGlass ? glass : iron).push(idx[t], idx[t + 1], idx[t + 2]);
}
console.log('glass tris', glass.length / 3, 'iron tris', iron.length / 3);

const buf = doc.getRoot().listBuffers()[0];
const mk = (arr) => doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(arr)).setBuffer(buf);
const ironM = doc.createMaterial('iron').setBaseColorFactor([0.09, 0.075, 0.07, 1]).setMetallicFactor(0.55).setRoughnessFactor(0.5);
const glassM = doc.createMaterial('glass').setBaseColorFactor([0.85, 0.66, 0.45, 1]).setMetallicFactor(0).setRoughnessFactor(0.3);
prim.setIndices(mk(iron)).setMaterial(ironM);
const gp = doc.createPrimitive().setIndices(mk(glass)).setMaterial(glassM);
for (const s of prim.listSemantics()) gp.setAttribute(s, prim.getAttribute(s));
mesh.addPrimitive(gp);

await doc.transform(dedup(), prune(), quantize(), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
await io.write(out, doc);
console.log('tris', Math.round(t0), '->', Math.round(countTris()));
