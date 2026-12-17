// Title-screen portrait of Wick: the Meshy-made model, lit like a candle on a dark street.
import * as THREE from 'three';
import { MODELS } from './models.js';

export function mountHero(canvas, isVisible, reduced) {
  if (!MODELS.wick || !canvas) return;
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  cam.position.set(0, 0.6, 3.1); cam.lookAt(0, 0.5, 0);
  scene.add(new THREE.HemisphereLight(0x8090d0, 0x120c18, 0.9));
  const key = new THREE.PointLight(0xffb060, 5, 6, 1.6); key.position.set(0.15, 1.25, 0.55); scene.add(key);
  const rim = new THREE.DirectionalLight(0x6f8cff, 1.4); rim.position.set(-2, 1.5, -2); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffe2c0, 0.9); fill.position.set(1.5, 1, 2.5); scene.add(fill);
  const m = MODELS.wick.clone(true);
  m.position.x = -0.184; // body axis to the centre (the scarf tail trails left)
  const pivot = new THREE.Group(); pivot.add(m); scene.add(pivot);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== Math.round(w * r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } };
  let t = 0, last = performance.now();
  const loop = (now) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!isVisible()) return;
    size();
    t += dt;
    pivot.rotation.y = reduced() ? 0.35 : 0.35 + Math.sin(t * 0.6) * 0.45;
    pivot.position.y = reduced() ? 0 : Math.sin(t * 1.8) * 0.02;
    key.intensity = 5 * (0.92 + 0.08 * Math.sin(t * 13) * Math.sin(t * 7.3));
    r.render(scene, cam);
  };
  requestAnimationFrame(loop);
}
