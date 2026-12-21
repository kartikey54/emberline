// Meshy-made models: Wick, the hero, and the iron street lantern.
// Loaded once before the game starts. If a file fails to load, the game
// falls back to the procedural shapes, so it always stays playable.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export const MODELS = { wick: null, lantern: null };
// The lantern has two parts (iron frame, glass panes); render.js lights the glass on its own.
const MODEL_FILES = { lantern: 'models/lantern.glb' };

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

export async function loadModels(onProgress) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const load = (url) => new Promise((res) => loader.load(url, (g) => res(g.scene), undefined, (e) => { console.warn('model load failed', url, e && e.message); res(null); }));
  let done = 0;
  const tick = (x) => { done++; onProgress && onProgress(done / 2); return x; };
  const [wick, lantern] = await Promise.all(['models/wick.glb', MODEL_FILES.lantern].map((u) => (u ? load(u) : Promise.resolve(null)).then(tick)));
  if (wick) MODELS.wick = fit(prep(wick), 1);
  if (lantern) MODELS.lantern = fit(prepHard(lantern), 1);
  return MODELS;
}
