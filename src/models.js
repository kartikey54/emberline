// Meshy-made models: Wick, the hero, the iron street lantern, and one set piece per
// district: the street beacon (every street), soot wraiths (the Storm) and gear clusters
// (the Clockworks).
// Loaded once before the game starts. If a file fails to load, the game
// falls back to the procedural shapes, so it always stays playable.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export const MODELS = { wick: null, lantern: null, beacon: null, gears: null, wraith: null };
// The lantern and the beacon have two parts (iron frame, glass panes); render.js lights the
// glass on its own. The gear cluster has one node per gear (pivot at the hub) so each gear
// turns. The wraith has a cloak and the dark void inside its hood.
const MODEL_FILES = { wick: 'models/wick.glb', lantern: 'models/lantern.glb', beacon: 'models/beacon.glb', gears: 'models/gears.glb', wraith: 'models/wraith.glb' };

// Normalise a model: centre it on x/z, put its base at y = 0 and scale it to a target height.
function fit(root, height) {
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const k = height / Math.max(1e-6, size.y);
  const g = new THREE.Group();
  root.position.set(-(box.min.x + box.max.x) / 2 * k, -box.min.y * k, -(box.min.z + box.max.z) / 2 * k);
  root.scale.setScalar(k);
  g.add(root);
  return g;
}

function prep(scene) {
  scene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = false; o.receiveShadow = false;
      // Meshy exports split vertices; weld them so the wax shades smoothly.
      const g = o.geometry.clone(); g.deleteAttribute('normal');
      o.geometry = mergeVertices(g, 1e-4); o.geometry.computeVertexNormals();
      const m = o.material;
      if (m && m.map) m.map.anisotropy = 4;
    }
  });
  return scene;
}

// Hard-edged props: keep the hex edges sharp with a crease angle instead of smooth welding.
function prepHard(scene) {
  scene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = false; o.receiveShadow = false;
      const g = o.geometry.clone(); g.deleteAttribute('normal');
      o.geometry = toCreasedNormals(g, Math.PI / 5);
    }
  });
  return scene;
}

// Each gear node keeps its hub in extras (quantization moves node origins). Re-pivot every
// gear on a group placed at its hub, which the renderer spins about z.
function gearPivots(scene) {
  scene.updateMatrixWorld(true);
  const gears = [];
  scene.traverse((o) => { if (o.userData && o.userData.gear && o.userData.hub) gears.push(o); });
  for (const n of gears) {
    const pivot = new THREE.Group();
    pivot.position.set(n.userData.hub[0], n.userData.hub[1], n.userData.hub[2] || 0);
    pivot.userData = { gear: true, r: n.userData.r, name: n.name };
    scene.add(pivot);
    pivot.updateMatrixWorld(true);
    pivot.attach(n);
  }
  return scene;
}

export async function loadModels(onProgress) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const load = (url) => new Promise((res) => loader.load(url, (g) => res(g.scene), undefined, (e) => { console.warn('model load failed', url, e && e.message); res(null); }));
  const names = Object.keys(MODEL_FILES);
  let done = 0;
  const tick = (x) => { done++; onProgress && onProgress(done / names.length); return x; };
  const got = await Promise.all(names.map((k) => load(MODEL_FILES[k]).then(tick)));
  const G = Object.fromEntries(names.map((k, i) => [k, got[i]]));
  if (G.wick) MODELS.wick = fit(prep(G.wick), 1);
  if (G.lantern) MODELS.lantern = fit(prepHard(G.lantern), 1);
  if (G.beacon) MODELS.beacon = fit(prepHard(G.beacon), 1);
  if (G.wraith) MODELS.wraith = fit(prep(G.wraith), 1);
  if (G.gears) MODELS.gears = fit(gearPivots(prepHard(G.gears)), 1);
  return MODELS;
}
