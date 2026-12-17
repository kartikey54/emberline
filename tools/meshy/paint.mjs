// Paint vertex colours onto a Meshy mesh by projecting its own concept image from the front.
// node paint.mjs in.glb concept.png out.glb [--backfix]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import sharp from 'sharp';
const [,, inp, img, out] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(inp);
const { data, info } = await sharp(img).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const px = (x, y) => { x = Math.max(0, Math.min(W - 1, Math.round(x))); y = Math.max(0, Math.min(H - 1, Math.round(y))); const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
const bg = px(5, 5);
let x0 = W, x1 = 0, y0 = H, y1 = 0;
for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const c = px(x, y); const d = Math.abs(c[0] - bg[0]) + Math.abs(c[1] - bg[1]) + Math.abs(c[2] - bg[2]); if (d > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
console.log('image subject bbox', x0, x1, y0, y1);
const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const P = prim.getAttribute('POSITION'), N = prim.getAttribute('NORMAL');
let mx0 = 1e9, mx1 = -1e9, my0 = 1e9, my1 = -1e9; const v = [0, 0, 0], n = [0, 0, 0];
for (let i = 0; i < P.getCount(); i++) { P.getElement(i, v); mx0 = Math.min(mx0, v[0]); mx1 = Math.max(mx1, v[0]); my0 = Math.min(my0, v[1]); my1 = Math.max(my1, v[1]); }
const lin = (c) => Math.pow(c / 255, 2.2);
const wax = [236, 212, 174];
const eye = [22, 16, 24];
const EYES = JSON.parse(process.env.EYES || '[]'); // eye bump centres in model x,y (found by mapping the front z-height)
const col = new Float32Array(P.getCount() * 4);
for (let i = 0; i < P.getCount(); i++) {
  P.getElement(i, v); N.getElement(i, n);
  const u = (v[0] - mx0) / (mx1 - mx0), w = (my1 - v[1]) / (my1 - my0);
  let c = px(x0 + u * (x1 - x0), y0 + w * (y1 - y0));
  const lum = (c[0] + c[1] + c[2]) / 3;
  const isBg = Math.abs(c[0] - bg[0]) + Math.abs(c[1] - bg[1]) + Math.abs(c[2] - bg[2]) < 25;
  // Back and side faces: keep the scarf red and flame, but never copy the eyes or the background.
  if (isBg || (n[2] < 0.25 && lum < 60)) c = wax;
  if (v[1] < -0.36 && v[1] > -0.75 && c[0] > 1.3 * c[1]) c = wax;            // no red streaks below the scarf
  for (const [ex, ey] of EYES) if (Math.hypot(v[0] - ex, v[1] - ey) < 0.075 && v[2] > 0.25 && n[2] > 0.2) c = eye; // bead eyes on the front bumps
  col.set([lin(c[0]), lin(c[1]), lin(c[2]), 1], i * 4);
}
const acc = doc.createAccessor('color').setType('VEC4').setArray(col).setBuffer(doc.getRoot().listBuffers()[0]);
prim.setAttribute('COLOR_0', acc);
const m = prim.getMaterial() || doc.createMaterial('painted');
m.setBaseColorFactor([1, 1, 1, 1]).setRoughnessFactor(0.65).setMetallicFactor(0);
prim.setMaterial(m);
await io.write(out, doc);
console.log('painted', P.getCount(), 'vertices; wax', wax);
