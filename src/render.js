// Emberline renderer: Three.js 2.5D scene, procedural textures, particles,
// bloom. The city is generated in code; Wick, the lanterns, the beacon, the soot wraiths
// and the Clockworks gears are Meshy-made models (models.js), with code fallbacks.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { P } from './sim.js';
import { MODELS } from './models.js';

const THEMES = [
  { // Rooftops: clear night, big moon.
    skyTop: 0x05081a, skyMid: 0x141c44, skyLow: 0x3a3360, fog: 0x10142e,
    wall: 0x2e3758, trim: 0x9fb8ff, far: [0x10142a, 0x141936, 0x191e40], moon: 1, rain: 0, gears: 0,
    hemiSky: 0x6070b0, hemiGround: 0x120c18, ambient: 0.55,
  },
  { // Storm: low clouds, rain, lightning.
    skyTop: 0x03050b, skyMid: 0x0d1424, skyLow: 0x22304a, fog: 0x0b111e,
    wall: 0x1e2636, trim: 0x8fd0ff, far: [0x0f1522, 0x141b2b, 0x1a2234], moon: 0, rain: 1, gears: 0,
    hemiSky: 0x5a7090, hemiGround: 0x0a0c12, ambient: 0.5,
  },
  { // Clockworks: ember sky, copper gears.
    skyTop: 0x0a0410, skyMid: 0x2a0d24, skyLow: 0x5a2230, fog: 0x1c0a18,
    wall: 0x2c1f2a, trim: 0xffb48a, far: [0x1e0c1c, 0x281022, 0x34142a], moon: 0, rain: 0, gears: 1,
    hemiSky: 0x80506a, hemiGround: 0x140810, ambient: 0.55,
  },
];

export const PALETTES = {
  ember: { lit: 0xffb347, litCore: 0xfff0c0, unlit: 0x5d7bb8, fragile: 0x7fe0ff, shade: 0x8a3cff, rope: 0xffc070, beacon: 0xfff6d8 },
  contrast: { lit: 0xffd000, litCore: 0xffffff, unlit: 0xb0c8ff, fragile: 0x00e5ff, shade: 0xff2ad4, rope: 0xffe060, beacon: 0xffffff },
};

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const glowTex = () => canvasTex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.2, 'rgba(255,255,255,0.55)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0.12)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

const flameTex = () => canvasTex(64, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h * 0.68, 2, w / 2, h * 0.6, h * 0.5);
  gr.addColorStop(0, 'rgba(255,255,235,1)');
  gr.addColorStop(0.25, 'rgba(255,210,120,0.95)');
  gr.addColorStop(0.6, 'rgba(255,120,40,0.5)');
  gr.addColorStop(1, 'rgba(255,60,20,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(w / 2, 4);
  g.bezierCurveTo(w * 0.95, h * 0.45, w * 0.95, h * 0.95, w / 2, h - 4);
  g.bezierCurveTo(w * 0.05, h * 0.95, w * 0.05, h * 0.45, w / 2, 4);
  g.fill();
});

const ringTex = () => canvasTex(128, 128, (g, w, h) => {
  g.strokeStyle = 'rgba(255,255,255,1)';
  g.lineWidth = 7;
  g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 8, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 3; g.globalAlpha = 0.5;
  g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 18, 0, Math.PI * 2); g.stroke();
});

// Building facade: one texture for wall colour, one for windows (emissive).
function facadeTextures(seed) {
  const r = rng(seed);
  const wall = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#8a8fa0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const v = 120 + r() * 40 | 0;
      g.fillStyle = `rgba(${v},${v},${v + 8},0.25)`;
      g.fillRect(r() * w, r() * h, 2 + r() * 6, 1 + r() * 2);
    }
    g.fillStyle = 'rgba(40,40,60,0.35)';
    for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 4);
    // Window frames.
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      g.fillStyle = 'rgba(25,25,40,0.9)';
      g.fillRect(x * 64 + 18, y * 64 + 18, 28, 34);
    }
  });
  const win = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      if (r() < 0.45) continue;
      const warm = r();
      const c = warm < 0.7 ? `rgb(255,${170 + r() * 50 | 0},${80 + r() * 50 | 0})` : `rgb(${150 + r() * 60 | 0},${190 + r() * 40 | 0},255)`;
      g.fillStyle = c;
      g.fillRect(x * 64 + 20, y * 64 + 20, 24, 30);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(x * 64 + 31, y * 64 + 20, 2, 30);
    }
  });
  for (const t of [wall, win]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return { wall, win };
}

// BoxGeometry with UVs in world units (1 texture tile = 4 m).
function worldBox(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k;
    uv.setXY(i, uv.getX(i) * dims[f][0] / 4, uv.getY(i) * dims[f][1] / 4);
  }
  return g;
}

const MAXLIT = 24;

function cityMaterial(color, tex, uniforms, near = true) {
  const m = new THREE.MeshStandardMaterial({
    color, map: tex.wall, emissiveMap: tex.win, emissive: 0xffffff, emissiveIntensity: 1.2,
    roughness: 0.92, metalness: 0.05,
  });
  m.customProgramCacheKey = () => (near ? 'city-near' : 'city-far');
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLit = uniforms.uLit;
    sh.uniforms.uCity = uniforms.uCity;
    sh.uniforms.uWave = uniforms.uWave;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWorldP;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWorldP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWorldP;\nuniform vec3 uLit[${MAXLIT}];\nuniform float uCity;\nuniform vec3 uWave;`)
      .replace('#include <emissivemap_fragment>', `
        vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
        float k = 0.05 + uCity;
        for (int i = 0; i < ${MAXLIT}; i++) {
          vec3 l = uLit[i];
          float d = distance(vWorldP.xy, l.xy);
          k += ${near ? 'l.z' : '0.0'} * smoothstep(10.0, 2.5, d);
        }
        if (uWave.z > 0.0) k += smoothstep(uWave.z, uWave.z - 10.0, distance(vWorldP.xy, uWave.xy)) * 1.2;
        // Fade facades out with depth below the street so the abyss reads as dark.
        k *= smoothstep(-26.0, -6.0, vWorldP.y - uWave.y * 0.0);
        totalEmissiveRadiance *= emissiveColor.rgb * min(k, 1.4);
      `);
  };
  return m;
}

// Point sprites: additive glow particles and dark smoke particles.
class Particles {
  constructor(n, additive, scaleU) {
    this.n = n;
    this.pos = new Float32Array(n * 3);
    this.col = new Float32Array(n * 4);
    this.size = new Float32Array(n);
    this.vel = new Float32Array(n * 3);
    this.life = new Float32Array(n);
    this.max = new Float32Array(n);
    this.base = new Float32Array(n * 4);
    this.drag = new Float32Array(n);
    this.grav = new Float32Array(n);
    this.s0 = new Float32Array(n);
    this.cursor = 0;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('col', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.ShaderMaterial({
      uniforms: { uScale: scaleU },
      vertexShader: `attribute vec4 col; attribute float size; varying vec4 vCol; uniform float uScale;
        void main(){ vCol = col; vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * uScale / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: additive
        ? `varying vec4 vCol; void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c);
           float a = smoothstep(0.5, 0.0, d); a *= a; gl_FragColor = vec4(vCol.rgb * a * vCol.a, 1.0); }`
        : `varying vec4 vCol; void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c);
           float a = smoothstep(0.5, 0.15, d); gl_FragColor = vec4(vCol.rgb, a * vCol.a); }`,
      transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(g, m);
    this.points.frustumCulled = false;
    this.points.renderOrder = additive ? 5 : 4;
  }
  emit(x, y, z, vx, vy, vz, life, size, r, gg, b, a = 1, drag = 1, grav = 0) {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % this.n;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.life[i] = life; this.max[i] = life; this.s0[i] = size;
    this.base[i * 4] = r; this.base[i * 4 + 1] = gg; this.base[i * 4 + 2] = b; this.base[i * 4 + 3] = a;
    this.drag[i] = drag; this.grav[i] = grav;
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) { this.size[i] = 0; continue; }
      this.life[i] -= dt;
      const t = Math.max(0, this.life[i] / this.max[i]);
      const dr = Math.exp(-this.drag[i] * dt);
      this.vel[i * 3] *= dr; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * dr - this.grav[i] * dt; this.vel[i * 3 + 2] *= dr;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      this.size[i] = this.s0[i] * (0.4 + 0.6 * t);
      this.col[i * 4] = this.base[i * 4]; this.col[i * 4 + 1] = this.base[i * 4 + 1]; this.col[i * 4 + 2] = this.base[i * 4 + 2];
      this.col[i * 4 + 3] = this.base[i * 4 + 3] * Math.min(1, t * 1.6);
    }
    const g = this.points.geometry;
    g.attributes.position.needsUpdate = true; g.attributes.col.needsUpdate = true; g.attributes.size.needsUpdate = true;
  }
  clear() { this.life.fill(0); this.size.fill(0); }
}

const VignetteShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uFlash: { value: 0 }, uVig: { value: 1 }, uGrain: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uFlash, uVig, uGrain; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      vec2 q = vUv - 0.5; float v = smoothstep(0.95, 0.25, length(q * vec2(1.1, 1.0)));
      c.rgb *= mix(1.0, 0.35 + 0.65 * v, uVig);
      c.rgb += (h(vUv * 900.0 + uTime) - 0.5) * 0.014 * uGrain;
      c.rgb = mix(c.rgb, vec3(0.85, 0.9, 1.0), uFlash);
      gl_FragColor = c; }`,
};

export class View {
  constructor(canvas, settings) {
    this.canvas = canvas;
    this.settings = settings;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.5, 400);
    this.camera.position.set(0, 2, 30);
    this.camPos = new THREE.Vector3(0, 2, 30);
    this.camLook = new THREE.Vector2(0, 2);
    this.shakeAmt = 0;
    this.kick = new THREE.Vector2();
    this.time = 0;
    this.flash = 0;
    this.pal = PALETTES.ember;
    this.uScale = { value: 400 };
    this.cityU = { uLit: { value: Array.from({ length: MAXLIT }, () => new THREE.Vector3(0, 0, 0)) }, uCity: { value: 0 }, uWave: { value: new THREE.Vector3(0, 0, 0) } };

    this.tex = { glow: glowTex(), flame: flameTex(), ring: ringTex() };
    this.facade = facadeTextures(7);
    this.facadeFar = facadeTextures(99);

    this.glow = new Particles(2600, true, this.uScale);
    this.smoke = new Particles(900, false, this.uScale);
    this.scene.add(this.glow.points, this.smoke.points);

    this.hemi = new THREE.HemisphereLight(0x6070b0, 0x120c18, 0.9);
    this.scene.add(this.hemi);
    this.moonLight = new THREE.DirectionalLight(0x9fb0ff, 0.6);
    this.moonLight.position.set(-20, 30, 25);
    this.scene.add(this.moonLight);
    this.lights = [];
    for (let i = 0; i < 5; i++) {
      const l = new THREE.PointLight(0xffa040, 0, 16, 1.6);
      this.scene.add(l);
      this.lights.push(l);
    }
    this.playerLight = new THREE.PointLight(0xffb060, 30, 12, 1.5);
    this.scene.add(this.playerLight);

    this.buildSky();
    this.buildPlayer();
    this.buildRope();
    this.buildRain();
    this.level = new THREE.Group();
    this.scene.add(this.level);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.85, 0.55, 0.72);
    this.composer.addPass(this.bloom);
    this.post = new ShaderPass(VignetteShader);
    this.composer.addPass(this.post);
    this.composer.addPass(new OutputPass());
    this.resize();
  }

  setPalette(name) { this.pal = PALETTES[name] || PALETTES.ember; }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    const q = this.settings.quality;
    const pr = Math.min(window.devicePixelRatio || 1, q === 'high' ? 1.5 : q === 'medium' ? 1 : 0.75);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(pr);
    this.composer.setSize(w, h);
    this.bloom.resolution.set(w * pr * 0.5, h * pr * 0.5);
    this.camera.aspect = w / h;
    // Keep roughly 24 m of world visible across (still more than the 11.5 m grapple range each way), never less than 14.4 m tall.
    const visH = Math.max(14.4, 24 / this.camera.aspect);
    this.camDist = visH / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    this.camera.updateProjectionMatrix();
    this.uScale.value = (h * pr) / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    this.w = w; this.h = h;
  }

  buildSky() {
    const geo = new THREE.PlaneGeometry(2, 2);
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uTime: { value: 0 }, uStars: { value: 1 }, uCity: { value: 0 }, uOff: { value: new THREE.Vector2() }, uAspect: { value: 1.7 }, uMoon: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }',
      fragmentShader: `uniform vec3 uTop, uMid, uLow; uniform float uTime, uStars, uCity, uAspect, uMoon; uniform vec2 uOff; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){
          vec2 p = vec2(vUv.x * uAspect, vUv.y) + uOff;
          float y = clamp(vUv.y + uOff.y * 0.6, -0.5, 1.5);
          vec3 c = mix(uLow, uMid, smoothstep(0.05, 0.55, y)); c = mix(c, uTop, smoothstep(0.55, 1.1, y));
          c += vec3(0.9, 0.55, 0.25) * uCity * 0.35 * smoothstep(0.6, 0.0, y);
          vec2 g = floor(p * 300.0); float s = h(g);
          float tw = 0.55 + 0.45 * sin(uTime * (1.0 + s * 3.0) + s * 40.0);
          vec2 f = fract(p * 300.0) - 0.5;
          c += vec3(0.8, 0.85, 1.0) * step(0.996, s) * tw * smoothstep(0.35, 0.9, y) * uStars * smoothstep(0.5, 0.1, length(f));
          // Moon.
          vec2 m = vec2(0.78 * uAspect, 0.78) + uOff * 0.5;
          vec2 q = vec2(vUv.x * uAspect, vUv.y) + uOff * 0.5 - m + uOff * 0.5 - uOff * 0.5;
          q = vec2(vUv.x * uAspect, vUv.y) - vec2(0.78 * uAspect, 0.76);
          float d = length(q);
          float disc = smoothstep(0.072, 0.068, d);
          float crater = 0.06 * smoothstep(0.03, 0.0, length(q - vec2(0.02, 0.015))) + 0.05 * smoothstep(0.02, 0.0, length(q + vec2(0.025, 0.02)));
          c = mix(c, vec3(0.96, 0.94, 0.88) - crater, disc * uMoon);
          c += vec3(0.55, 0.6, 0.8) * (0.35 * exp(-d * 9.0) + 0.12 * exp(-d * 3.0)) * uMoon;
          gl_FragColor = vec4(c, 1.0); }`,
      depthWrite: false, depthTest: false, fog: false,
    });
    this.sky = new THREE.Mesh(geo, this.skyMat);
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);
  }

  buildPlayer() {
    // Cool moonlit rim on the hero's silhouette so the warm Wick separates from the dark streets.
    const addRim = (mat) => {
      mat.onBeforeCompile = (sh) => {
        sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float rimF = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.4);
          totalEmissiveRadiance += vec3(0.55, 0.7, 1.0) * rimF * 1.1;`);
      };
      mat.customProgramCacheKey = () => 'wick-rim';
    };
    const g = new THREE.Group();
    const wax = new THREE.MeshStandardMaterial({ color: 0xf3e6cc, roughness: 0.6, emissive: 0x3a2410, emissiveIntensity: 0.6 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.52, 18), wax);
    body.position.y = -0.05;
    const drip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), wax);
    drip.position.set(0.15, 0.08, 0.12); drip.scale.set(1, 1.6, 1);
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.055, 8, 20), new THREE.MeshStandardMaterial({ color: 0xc8452f, roughness: 0.8 }));
    scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.1;
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.04), scarf.material);
    tail.position.set(-0.28, 0.08, 0.05);
    this.scarfTail = tail;
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x1a1020 });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeM);
    const e2 = e1.clone();
    e1.position.set(0.07, 0.0, 0.2); e2.position.set(-0.05, 0.0, 0.21);
    this.eyes = [e1, e2];
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 6), eyeM);
    wick.position.y = 0.26;
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.flame, color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    flame.scale.set(0.42, 0.75, 1);
    flame.position.y = 0.55;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.glow, color: 0xff9a40, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 }));
    halo.scale.set(2.6, 2.6, 1);
    halo.position.y = 0.4;
    this.flame = flame; this.halo = halo;
    const inner = new THREE.Group();
    if (MODELS.wick) {
      // Meshy-made Wick: wax body, knitted scarf and bead eyes in one textured model.
      const m = MODELS.wick.clone(true);
      m.scale.setScalar(0.95);
      m.position.set(-0.175, -0.5, 0); // the body axis sits right of the bbox centre (the scarf tail trails left)
      // Wax glows faintly from within, like the procedural Wick did.
      m.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0x3a2410); o.material.emissiveIntensity = 0.18; addRim(o.material); } });
      inner.add(m, tail);
      tail.visible = false;
      flame.position.y = 0.62; this.flameK = 0.7; this.haloK = 0.4;
    } else inner.add(body, drip, scarf, tail, e1, e2, wick);
    g.add(inner, flame, halo);
    this.playerInner = inner;
    this.player = g;
    // The Meshy Wick is drawn larger so the hero reads in play; lift him so his base stays where the smaller candle stood.
    const heroS = MODELS.wick ? 1.65 : 1.3;
    this.heroLift = (heroS - 1.3) * 0.5;
    g.scale.setScalar(heroS);
    this.scene.add(g);

    // Ghost of the best run: a pale, translucent Wick with a thin line.
    const gm = new THREE.MeshBasicMaterial({ color: 0xbfd4ff, transparent: true, opacity: 0.28, depthWrite: false });
    this.ghostG = new THREE.Group();
    let gb = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.52, 14), gm);
    const gf = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.flame, color: 0x9fc0ff, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.6 }));
    gf.scale.set(0.36, 0.6, 1); gf.position.y = 0.5;
    if (MODELS.wick) {
      // The ghost is the same Meshy Wick, pale and see-through.
      gb = MODELS.wick.clone(true);
      gb.scale.setScalar(0.95); gb.position.set(-0.175, -0.5, 0);
      gb.traverse((o) => { if (o.isMesh) o.material = gm; });
      gf.position.y = 0.62;
    }
    this.ghostG.add(gb, gf);
    this.ghostG.scale.setScalar(heroS);
    this.ghostG.visible = false;
    this.scene.add(this.ghostG);
    const glg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    this.ghostLine = new THREE.Line(glg, new THREE.LineBasicMaterial({ color: 0x9fc0ff, transparent: true, opacity: 0.35 }));
    this.ghostLine.frustumCulled = false;
    this.scene.add(this.ghostLine);

    // Aim marker and target ring.
    this.targetRing = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.ring, color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    this.targetRing.scale.set(1.6, 1.6, 1);
    this.scene.add(this.targetRing);
    const aimGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]);
    this.aimLine = new THREE.Line(aimGeo, new THREE.LineDashedMaterial({ color: 0xffd9a0, dashSize: 0.25, gapSize: 0.25, transparent: true, opacity: 0.35 }));
    this.scene.add(this.aimLine);
    this.cursor = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.ring, color: 0xffe0b0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.6 }));
    this.cursor.scale.set(0.5, 0.5, 1);
    this.scene.add(this.cursor);
  }

  buildRope() {
    const N = 24;
    this.ropeN = N;
    const g = new THREE.BufferGeometry();
    this.ropePos = new Float32Array((N + 1) * 2 * 3);
    const idx = [];
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(idx);
    g.setAttribute('position', new THREE.BufferAttribute(this.ropePos, 3).setUsage(THREE.DynamicDrawUsage));
    this.rope = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffc070, side: THREE.DoubleSide, toneMapped: false, transparent: true }));
    this.rope.frustumCulled = false;
    this.rope.renderOrder = 3;
    this.scene.add(this.rope);
    this.ropeShow = 0;
  }

  buildRain() {
    const n = 1400;
    const pos = new Float32Array(n * 6);
    this.rainSeed = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { this.rainSeed[i * 3] = Math.random(); this.rainSeed[i * 3 + 1] = Math.random(); this.rainSeed[i * 3 + 2] = Math.random(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x8fb0d8, transparent: true, opacity: 0.35, depthWrite: false }));
    this.rain.frustumCulled = false;
    this.rain.visible = false;
    this.scene.add(this.rain);
  }

  clearLevel() {
    this.level.traverse((o) => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); });
    this.scene.remove(this.level);
    this.level = new THREE.Group();
    this.scene.add(this.level);
    this.glow.clear(); this.smoke.clear();
  }

  load(L, w) {
    this.clearLevel();
    const th = THEMES[L.d] || THEMES[0];
    this.theme = th;
    this.L = L;
    this.scene.fog = new THREE.Fog(th.fog, 28, 140);
    this.skyMat.uniforms.uTop.value.set(th.skyTop);
    this.skyMat.uniforms.uMid.value.set(th.skyMid);
    this.skyMat.uniforms.uLow.value.set(th.skyLow);
    this.skyMat.uniforms.uStars.value = th.rain ? 0.15 : 1;
    this.hemi.color.set(th.hemiSky); this.hemi.groundColor.set(th.hemiGround); this.hemi.intensity = th.ambient;
    this.skyMat.uniforms.uMoon.value = th.moon ? 1 : 0;
    this.moonLight.intensity = th.moon ? 0.7 : 0.35;
    this.rain.visible = !!th.rain;
    this.cityU.uCity.value = 0;
    this.cityU.uWave.value.set(0, 0, 0);
    this.skyMat.uniforms.uCity.value = 0;

    // Bounds of the level for the background.
    let minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
    for (const s of w.solids) { minx = Math.min(minx, s.x); maxx = Math.max(maxx, s.x + s.w); maxy = Math.max(maxy, s.y + s.h); }
    for (const l of w.lanterns) { minx = Math.min(minx, l.x); maxx = Math.max(maxx, l.x); maxy = Math.max(maxy, l.y); miny = Math.min(miny, l.y); }
    this.bounds = { minx, maxx, miny, maxy };

    const mat = cityMaterial(th.wall, this.facade, this.cityU);
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x0b0d14, emissive: th.trim, emissiveIntensity: 0.9, roughness: 0.5 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0x14161f, roughness: 0.8 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x1c2030, roughness: 1 });
    const R = rng(L.id.charCodeAt(0) * 31 + L.id.charCodeAt(2));
    for (const s of w.solids) {
      const depth = 5;
      const m = new THREE.Mesh(worldBox(s.w, s.h, depth), [mat, mat, roofMat, mat, mat, mat]);
      m.position.set(s.x + s.w / 2, s.y + s.h / 2, -depth / 2 + 0.9);
      this.level.add(m);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(s.w + 0.12, 0.12, 0.16), trimMat);
      trim.position.set(s.x + s.w / 2, s.y + s.h - 0.04, 0.9);
      this.level.add(trim);
      if (s.h < 3) {
        const bt = trim.clone();
        bt.position.y = s.y + 0.03;
        this.level.add(bt);
      }
      // Rooftop clutter: chimneys, water tanks, antennas (visual only, behind the play plane).
      if (s.h > 20 && s.w > 4) {
        const n = Math.floor(s.w / 4);
        for (let i = 0; i < n; i++) {
          const kind = R();
          const x = s.x + 1 + R() * (s.w - 2);
          const top = s.y + s.h;
          if (kind < 0.45) {
            const ch = new THREE.Mesh(new THREE.BoxGeometry(0.6 + R() * 0.6, 0.8 + R() * 1.4, 0.8), capMat);
            ch.position.set(x, top + ch.geometry.parameters.height / 2, -2.2 - R() * 1.5);
            this.level.add(ch);
          } else if (kind < 0.7) {
            const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.2, 12), capMat);
            tank.position.set(x, top + 1.5, -3);
            const legs = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.1), capMat);
            legs.position.set(x, top + 0.45, -3);
            this.level.add(tank, legs);
          } else {
            const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5 + R() * 2, 4), capMat);
            ant.position.set(x, top + 1.5, -2.5);
            this.level.add(ant);
          }
        }
      }
    }
    // Wires strung between rooftops for depth (visual only).
    const wireMat = new THREE.LineBasicMaterial({ color: 0x0a0b12, transparent: true, opacity: 0.8 });
    const tops = w.solids.filter((s) => s.h > 20).sort((a, b) => a.x - b.x);
    for (let i = 0; i < tops.length - 1; i++) {
      const a = tops[i], b = tops[i + 1];
      const ax = a.x + a.w - 0.3, ay = a.y + a.h + 1.8, bx = b.x + 0.3, by = b.y + b.h + 1.8;
      const pts = [];
      for (let k = 0; k <= 16; k++) { const t = k / 16; pts.push(new THREE.Vector3(ax + (bx - ax) * t, ay + (by - ay) * t - Math.sin(t * Math.PI) * 1.6, -3.5)); }
      this.level.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    }

    this.buildBackground(th, R);
    this.buildLanterns(w);
    this.buildShades(w);
    this.buildWinds(w);
    this.buildDark(w);
    this.snapCamera(L.start[0], L.start[1]);
  }

  buildBackground(th, R) {
    const { minx, maxx } = this.bounds;
    const layers = [{ z: -22, h: [2, 14], col: th.far[2], step: 5, ei: 0.55 }, { z: -48, h: [6, 24], col: th.far[1], step: 7, ei: 0.45 }, { z: -95, h: [10, 38], col: th.far[0], step: 10, ei: 0.4 }];
    for (const ly of layers) {
      const mat = cityMaterial(ly.col, this.facadeFar, this.cityU, false);
      const span0 = minx - 60 + ly.z * 0.6, span1 = maxx + 60 - ly.z * 0.6;
      const boxes = [];
      for (let x = span0; x < span1; x += ly.step * (0.6 + R() * 0.8)) {
        const wdt = ly.step * (0.5 + R() * 0.6);
        const ht = ly.h[0] + R() * (ly.h[1] - ly.h[0]);
        boxes.push([x, wdt, ht]);
      }
      const base = -30 + this.bounds.miny * 0.3;
      const geos = boxes.map((b) => {
        const g = worldBox(b[1], b[2] + 30, 6);
        g.translate(b[0], base + (b[2] + 30) / 2, ly.z + R() * 4);
        return g;
      });
      const merged = mergeGeometries(geos);
      geos.forEach((g) => g.dispose());
      mat.emissiveIntensity = ly.ei;
      this.level.add(new THREE.Mesh(merged, mat));
    }
    // Backdrop so gaps between far buildings never show the bright horizon.
    const back = new THREE.Mesh(new THREE.PlaneGeometry(this.bounds.maxx - this.bounds.minx + 600, 400), new THREE.MeshBasicMaterial({ color: th.far[0] }));
    back.position.set((this.bounds.minx + this.bounds.maxx) / 2, -30 + this.bounds.miny * 0.3 + 36 - 200, -104);
    this.level.add(back);
    if (th.gears && MODELS.gears) {
      // Meshy-made gear clusters on the walls behind the street. Each gear turns on its own
      // hub, at a speed set by its size, and neighbours turn the other way.
      this.gears = [];
      const mats = {
        brass: new THREE.MeshStandardMaterial({ color: 0xa07a30, metalness: 0.2, roughness: 0.5, emissive: 0x5a3410, emissiveIntensity: 0.45 }),
        copper: new THREE.MeshStandardMaterial({ color: 0x9a5030, metalness: 0.2, roughness: 0.55, emissive: 0x5a2010, emissiveIntensity: 0.45 }),
        iron: new THREE.MeshStandardMaterial({ color: 0x3a3436, metalness: 0.4, roughness: 0.6, emissive: 0x2a1610, emissiveIntensity: 0.6 }),
      };
      // The big back gear stays still: front gears covered part of it, so its cut edge would show if it turned.
      const DIR = { big: 0, top: -1, bottom: -1, mid: 1, right: 1, topright: 1 };
      const n = 7 + Math.floor((this.bounds.maxy - this.bounds.miny) / 15);
      for (let i = 0; i < n; i++) {
        const c = MODELS.gears.clone(true);
        const sc = 6 + R() * 5;
        c.scale.setScalar(sc);
        c.rotation.z = (R() - 0.5) * 0.6;
        const t = (i + 0.2 + R() * 0.6) / n;
        // Between the street and the far city, over the height of the street, so they read in play.
        c.position.set(this.bounds.minx - 10 + t * (this.bounds.maxx - this.bounds.minx + 20), this.bounds.miny + 2 + R() * (this.bounds.maxy - this.bounds.miny + 6), -8 - R() * 6);
        const k = (R() < 0.5 ? -1 : 1) * (0.25 + R() * 0.25);
        c.traverse((o) => {
          if (o.isMesh) o.material = mats[o.material.name] || mats.iron;
          if (o.userData && o.userData.gear && !o.isMesh) { o.userData.spin = k * (DIR[o.userData.name] ?? 1) * 0.35 / (o.userData.r || 0.3); this.gears.push(o); }
        });
        this.level.add(c);
      }
    } else if (th.gears) {
      const gm = new THREE.MeshStandardMaterial({ color: 0x5a3426, metalness: 0.7, roughness: 0.45, emissive: 0x2a0e08, emissiveIntensity: 0.4 });
      this.gears = [];
      for (let i = 0; i < 9; i++) {
        const r = 3 + R() * 6;
        const teeth = Math.round(r * 3);
        const shape = new THREE.Shape();
        for (let k = 0; k <= teeth * 2; k++) {
          const a = (k / (teeth * 2)) * Math.PI * 2;
          const rr = k % 2 ? r : r * 0.86;
          const a2 = a + Math.PI / (teeth * 2) * 0.9;
          if (k === 0) shape.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else shape.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
          shape.lineTo(Math.cos(a2) * rr, Math.sin(a2) * rr);
        }
        const hole = new THREE.Path(); hole.absarc(0, 0, r * 0.35, 0, Math.PI * 2, true); shape.holes.push(hole);
        const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.6, bevelEnabled: false, curveSegments: 6 });
        const gear = new THREE.Mesh(geo, gm);
        gear.position.set(this.bounds.minx + R() * (this.bounds.maxx - this.bounds.minx + 20), this.bounds.miny + R() * (this.bounds.maxy - this.bounds.miny + 20), -12 - R() * 16);
        gear.userData.spin = (R() < 0.5 ? -1 : 1) * (0.1 + R() * 0.3) / r * 3;
        this.level.add(gear);
        this.gears.push(gear);
      }
    } else this.gears = [];
  }

  buildLanterns(w) {
    this.lanternViews = [];
    const pal = this.pal;
    const capM = new THREE.MeshStandardMaterial({ color: 0x1b1a22, metalness: 0.6, roughness: 0.4 });
    const chainM = new THREE.MeshStandardMaterial({ color: 0x15141a, roughness: 1 });
    for (const l of w.lanterns) {
      const g = new THREE.Group();
      const beacon = l.type === 'beacon';
      const fragile = l.type === 'fragile';
      const s = beacon ? 1.9 : 1;
      const glass = new THREE.MeshStandardMaterial({ color: 0x223050, emissive: fragile ? pal.fragile : pal.unlit, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.95 });
      const bodyGeo = fragile ? new THREE.OctahedronGeometry(0.34 * s, 0) : new THREE.CylinderGeometry(0.24 * s, 0.3 * s, 0.56 * s, 6);
      const body = new THREE.Mesh(bodyGeo, glass);
      if (fragile) body.scale.set(0.9, 1.25, 0.9);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34 * s, 0.24 * s, 6), capM);
      cap.position.y = 0.38 * s;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s, 0.24 * s, 0.1 * s, 6), capM);
      base.position.y = -0.32 * s;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1 * s, 0.025 * s, 6, 12), capM);
      ring.position.y = 0.56 * s;
      const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.glow, color: pal.litCore, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true, opacity: 0 }));
      core.scale.set(1.1 * s, 1.1 * s, 1);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.glow, color: beacon ? pal.beacon : pal.lit, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.12 }));
      halo.scale.set(4 * s, 4 * s, 1);
      const hint = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.ring, color: fragile ? pal.fragile : pal.unlit, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.45 }));
      hint.scale.set(1.15 * s, 1.15 * s, 1);
      let lamp = body, glassM = glass;
      const meshyBeacon = beacon && MODELS.beacon;
      if (meshyBeacon) {
        // Meshy-made street beacon: a spiked hex head on a fluted post, the same iron as the
        // lanterns. Its glass lights up when you reach the end of the street.
        lamp = new THREE.Group();
        const m = MODELS.beacon.clone(true);
        m.scale.setScalar(3.6);
        m.position.y = -1.98; // glass centre (55% up the model) on the grab point
        m.traverse((o) => { if (o.isMesh) o.material = o.material.name === 'glass' ? glassM : capM; });
        lamp.add(m);
        g.add(lamp, core, halo, hint);
      } else if (MODELS.lantern && !fragile) {
        // Meshy-made iron lantern: the iron frame shares one material, each lantern gets its
        // own glass so it can light up on its own.
        lamp = new THREE.Group();
        const m = MODELS.lantern.clone(true);
        m.scale.setScalar(1.25 * s);
        m.position.y = -0.62 * s;
        glassM = glass;
        m.traverse((o) => {
          if (!o.isMesh) return;
          o.material = o.material.name === 'glass' ? glassM : capM;
        });
        lamp.add(m);
        g.add(lamp, core, halo, hint);
      } else g.add(body, cap, base, ring, core, halo, hint);
      // Chain up to an implied wire for hanging lanterns.
      if (!beacon) {
        const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 4), chainM);
        chain.position.y = 1.3;
        g.add(chain);
      } else if (!meshyBeacon) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 3, 8), capM);
        post.position.y = -2.1;
        g.add(post);
      }
      g.position.set(l.x, l.y, 0);
      this.level.add(g);
      this.lanternViews.push({ g, body: lamp, glass: glassM, core, halo, hint, lit: 0, pulse: 0, fragile, beacon, s });
    }
  }

  buildShades(w) {
    this.shadeViews = [];
    if (MODELS.wraith && !this.wraithSoot) {
      // Soot: near-black cloth with a cold violet rim (the shade colour), so the wraith's
      // silhouette reads against the night without lighting it up.
      this.wraithSoot = new THREE.MeshStandardMaterial({ color: 0x15121a, roughness: 0.95, metalness: 0 });
      this.wraithSoot.onBeforeCompile = (sh) => {
        sh.uniforms.uRim = this.wraithRim = { value: new THREE.Color(this.pal.shade) };
        sh.fragmentShader = 'uniform vec3 uRim;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float rimF = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.0);
          totalEmissiveRadiance += uRim * rimF * 0.9;`);
      };
      this.wraithSoot.customProgramCacheKey = () => 'wraith-rim';
      this.wraithVoid = new THREE.MeshBasicMaterial({ color: 0x000000 });
    }
    if (this.wraithRim) this.wraithRim.value.set(this.pal.shade);
    for (const sh of w.shades) {
      const g = new THREE.Group();
      const dark = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.glow, color: 0x000000, transparent: true, opacity: 0.95, depthWrite: false }));
      dark.scale.set(sh.r * 3.2, sh.r * 3.2, 1);
      const rim = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.ring, color: this.pal.shade, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.7, depthWrite: false }));
      rim.scale.set(sh.r * 2.3, sh.r * 2.3, 1);
      const eyeM = new THREE.SpriteMaterial({ map: this.tex.glow, color: 0xff5a8a, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const e1 = new THREE.Sprite(eyeM), e2 = new THREE.Sprite(eyeM);
      let eyeS = 0.42, body = null;
      e1.position.set(-0.22, 0.12, 0.1); e2.position.set(0.22, 0.12, 0.1);
      if (MODELS.wraith) {
        // Meshy-made soot wraith: a hooded cloak with a dark void for a face. The eyes glow out
        // of the two holes in the void; the ring still marks the exact reach of the hazard.
        const H = sh.r * 2.6;
        const m = MODELS.wraith.clone(true);
        m.scale.setScalar(H);
        m.position.y = -H * 0.5;
        m.traverse((o) => { if (o.isMesh) o.material = o.material.name === 'void' ? this.wraithVoid : this.wraithSoot; });
        body = new THREE.Group(); body.add(m);
        dark.material.opacity = 0.7;
        eyeS = 0.26;
        e1.position.set(-0.041 * H, 0.322 * H, 0.37 * H); e2.position.set(0.041 * H, 0.322 * H, 0.37 * H);
        g.add(dark, body, rim, e1, e2);
      } else g.add(dark, rim, e1, e2);
      e1.scale.set(eyeS, eyeS, 1); e2.scale.set(eyeS, eyeS, 1);
      g.position.set(sh.x, sh.y, 0.2);
      this.level.add(g);
      this.shadeViews.push({ g, rim, e1, e2, eyeS, body });
    }
  }

  buildWinds(w) {
    this.windViews = w.winds.map((z) => {
      const f = Math.hypot(z.fx, z.fy) || 1;
      const mat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uDir: { value: new THREE.Vector2(z.fx / f, z.fy / f) }, uSize: { value: new THREE.Vector2(z.w, z.h) }, uMove: { value: 1 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform float uTime, uMove; uniform vec2 uDir, uSize; varying vec2 vUv;
          float h(float n){ return fract(sin(n) * 43758.5453); }
          void main(){
            vec2 p = vUv * uSize;
            vec2 n = vec2(-uDir.y, uDir.x);
            float along = dot(p, uDir) - uTime * 7.0 * uMove;
            float across = dot(p, n);
            float lane = floor(across / 1.1);
            float off = h(lane * 7.13) * 10.0;
            float spd = 0.7 + h(lane * 3.1) * 0.6;
            float streak = smoothstep(0.12, 0.0, abs(fract(across / 1.1) - 0.5));
            float ph = fract((along * spd + off) / 4.5);
            float dash = smoothstep(0.0, 0.1, ph) * smoothstep(0.45, 0.2, ph);
            float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x) * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
            float a = (0.035 + streak * dash * 0.3) * edge;
            gl_FragColor = vec4(vec3(0.55, 0.8, 1.0) * a * 1.4, a); }`,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(z.w, z.h), mat);
      m.position.set(z.x + z.w / 2, z.y + z.h / 2, -0.4);
      this.level.add(m);
      return { z, acc: 0, mat };
    });
  }

  buildDark(w) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uCol: { value: new THREE.Color(this.L.rise ? 0x8a3cff : 0x2a3a80) }, uRise: { value: this.L.rise ? 1 : 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uTime, uRise; uniform vec3 uCol; varying vec2 vUv;
        float n(float x){ return sin(x) * 0.5 + sin(x * 2.3 + 1.7) * 0.3 + sin(x * 5.1 + uTime * 1.3) * 0.2; }
        void main(){
          float x = vUv.x * 120.0; float top = 0.92 + 0.03 * n(x * 0.6 + uTime * 0.8);
          float y = vUv.y;
          float body = smoothstep(top, top - 0.08, y);
          float edge = smoothstep(0.02, 0.0, abs(y - top)) * (0.6 + 0.4 * n(x * 1.3 - uTime * 2.0));
          vec3 c = mix(vec3(0.0), uCol * 0.18, smoothstep(top - 0.25, top, y));
          float a = body * (uRise > 0.5 ? 0.97 : 0.85) + edge * 0.9;
          gl_FragColor = vec4(c + uCol * edge * (uRise > 0.5 ? 1.6 : 0.6), clamp(a, 0.0, 1.0)); }`,
      transparent: true, depthWrite: false, fog: false,
    });
    const span = this.bounds.maxx - this.bounds.minx + 400;
    this.dark = new THREE.Mesh(new THREE.PlaneGeometry(span, 60), mat);
    this.dark.position.set((this.bounds.minx + this.bounds.maxx) / 2, 0, 1.6);
    this.dark.renderOrder = 6;
    this.level.add(this.dark);
    this.chase = null;
    if (this.L.chase) {
      const cm = mat.clone();
      cm.uniforms.uCol.value = new THREE.Color(0x8a3cff);
      cm.uniforms.uRise.value = 1;
      this.chase = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), cm);
      this.chase.rotation.z = -Math.PI / 2;
      this.chase.renderOrder = 6;
      this.level.add(this.chase);
    }
    if (!this.L.rise) { mat.uniforms.uCol.value.set(0x1a2040); }
  }

  snapCamera(x, y) {
    this.camLook.set(x, y + 2);
    this.camPos.set(x, y + 2, this.camDist || 30);
  }

  // ---------- effects ----------
  shake(a) { if (!this.settings.reducedMotion) this.shakeAmt = Math.min(1.2, this.shakeAmt + a * this.settings.shake); }
  kickDir(dx, dy, a) { if (!this.settings.reducedMotion) this.kick.set(this.kick.x + dx * a, this.kick.y + dy * a); }
  sparkBurst(x, y, n, col, speed = 8, size = 0.35, grav = 6) {
    const c = new THREE.Color(col);
    const k = this.settings.reducedMotion ? 0.5 : 1;
    for (let i = 0; i < n * k; i++) {
      const a = Math.random() * Math.PI * 2, s = speed * (0.3 + Math.random() * 0.7);
      this.glow.emit(x, y, (Math.random() - 0.5) * 0.6, Math.cos(a) * s, Math.sin(a) * s, (Math.random() - 0.5) * 2, 0.4 + Math.random() * 0.6, size * (0.6 + Math.random() * 0.8), c.r, c.g, c.b, 1, 3, grav);
    }
  }
  puff(x, y, n, dark = true) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 2.5;
      const v = dark ? 0.06 : 0.5;
      this.smoke.emit(x, y, 0.3, Math.cos(a) * s, Math.sin(a) * s + 0.8, 0, 0.6 + Math.random() * 0.6, 0.9 + Math.random() * 0.9, v, v * 0.9, v * 1.1, dark ? 0.75 : 0.35, 2, -1.2);
    }
  }
  ringPulse(x, y, col, size = 6, life = 0.55) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex.ring, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
    s.position.set(x, y, 0.3);
    s.userData = { t: 0, size, life };
    s.scale.set(0.5, 0.5, 1);
    this.level.add(s);
    (this.rings ||= []).push(s);
  }
  lightning() { if (!this.settings.reducedMotion) this.flash = 0.55; else this.flash = 0.12; }

  project(x, y, z = 0) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * this.w, y: (-v.y * 0.5 + 0.5) * this.h, on: v.z < 1 };
  }
  unproject(sx, sy) {
    // Intersect the mouse ray with the play plane z = 0.
    const v = new THREE.Vector3((sx / this.w) * 2 - 1, -(sy / this.h) * 2 + 1, 0.5).unproject(this.camera);
    const dir = v.sub(this.camera.position).normalize();
    const t = -this.camera.position.z / dir.z;
    return { x: this.camera.position.x + dir.x * t, y: this.camera.position.y + dir.y * t };
  }

  // ---------- per frame ----------
  frame(dt, w, p, view) {
    this.time += dt;
    const T = this.time;
    const pal = this.pal;
    const rm = this.settings.reducedMotion;

    // Player.
    const px = p.x, py = p.y;
    this.player.position.set(px, py + this.heroLift, 0);
    this.player.visible = p.alive || view.deadVis > 0;
    const sp = Math.hypot(p.vx, p.vy);
    const stretch = Math.min(0.35, sp / 60);
    const ang = Math.atan2(p.vy, p.vx);
    const rz = p.att >= 0 ? -Math.atan2(w.lanterns[p.att].x - px, w.lanterns[p.att].y - py) : -p.vx * 0.03;
    this.playerInner.rotation.z = THREE.MathUtils.lerp(this.playerInner.rotation.z, rz, 0.25);
    const land = view.landSquash || 0;
    this.playerInner.scale.set(1 + land * 0.35 - stretch * 0.3, 1 - land * 0.35 + stretch, 1);
    this.playerInner.rotation.y = THREE.MathUtils.lerp(this.playerInner.rotation.y, p.facing > 0 ? 0.35 : Math.PI - 0.35, 0.2);
    this.scarfTail.rotation.z = Math.sin(T * 14) * 0.25 + Math.min(1, sp / 12) * 0.4;
    const fl = p.alive ? 1 : 0;
    const flick = 0.92 + Math.sin(T * 31) * 0.05 + Math.sin(T * 17.3) * 0.04;
    this.flame.scale.set(0.42 * flick * fl * (this.flameK || 1), (0.75 + stretch * 0.6) * flick * fl * (this.flameK || 1), 1);
    this.flame.material.rotation = THREE.MathUtils.lerp(this.flame.material.rotation, Math.max(-0.6, Math.min(0.6, p.vx * 0.05)), 0.2);
    this.halo.material.opacity = 0.45 * fl * flick * (this.haloK || 1);
    this.playerLight.position.set(px, py + (this.haloK ? 1.0 : 0.6), this.haloK ? 2.2 : 1.5);
    this.playerLight.intensity = (p.alive ? 26 : 0) * flick * (this.haloK ? 0.7 : 1);
    // Ember trail.
    if (p.alive && !rm && sp > 11) {
      // Speed streak: a brighter ribbon of embers that grows with speed.
      const n = Math.min(4, Math.floor((sp - 9) / 4));
      for (let i = 0; i < n; i++) {
        const t = Math.random() * 0.05;
        this.glow.emit(px - p.vx * t, py + 0.25 - p.vy * t, 0, -p.vx * 0.05, -p.vy * 0.05, 0, 0.28, 0.22 + sp * 0.006, 1, 0.75, 0.4, 0.8, 2, 0);
      }
    }
    if (p.alive && !rm && Math.random() < 0.5 + sp * 0.05) {
      this.glow.emit(px + (Math.random() - 0.5) * 0.2, py + 0.5, 0, (Math.random() - 0.5) * 0.6 - p.vx * 0.05, 0.8 + Math.random(), 0, 0.5 + Math.random() * 0.4, 0.16, 1, 0.55, 0.2, 1, 1, -1);
    }

    // Ghost.
    const G = view.ghost;
    this.ghostG.visible = !!(G && G.p.alive);
    this.ghostLine.visible = !!(G && G.p.alive && G.p.att >= 0);
    if (G) {
      this.ghostG.position.set(G.p.x, G.p.y + this.heroLift, -0.3);
      if (G.p.att >= 0) {
        const gl = G.w.lanterns[G.p.att];
        const pa = this.ghostLine.geometry.attributes.position;
        pa.setXYZ(0, gl.x, gl.y, -0.3); pa.setXYZ(1, G.p.x, G.p.y, -0.3); pa.needsUpdate = true;
      }
    }

    // Rope.
    if (p.att >= 0 && p.alive) {
      const l = w.lanterns[p.att];
      this.ropeShow = Math.min(1, this.ropeShow + dt * 14);
      this.ropeFrom = [l.x, l.y];
    } else this.ropeShow = Math.max(0, this.ropeShow - dt * 10);
    this.rope.visible = this.ropeShow > 0.01 && this.ropeFrom;
    if (this.rope.visible) {
      const [ax, ay] = this.ropeFrom;
      const bx = px, by = py + 0.15;
      const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
      const slack = p.att >= 0 ? Math.max(0, p.rope - d) : 0.5;
      const nx = -dy / d, ny = dx / d;
      const N = this.ropeN, wdt = 0.05;
      const tShow = this.ropeShow;
      for (let i = 0; i <= N; i++) {
        const t = (i / N) * tShow;
        const sag = Math.sin(t * Math.PI) * slack * 0.6;
        const wob = Math.sin(T * 40 + t * 12) * 0.03 * (p.attT !== undefined && p.attT < 0.2 ? 1 : 0);
        const x = ax + dx * t, y = ay + dy * t - sag + wob;
        this.ropePos.set([x + nx * wdt, y + ny * wdt, 0.05, x - nx * wdt, y - ny * wdt, 0.05], i * 6);
      }
      this.rope.geometry.attributes.position.needsUpdate = true;
      this.rope.material.color.set(pal.rope).multiplyScalar(1.6);
      this.rope.material.opacity = Math.min(1, this.ropeShow * 1.5);
    }

    // Lanterns.
    const litList = [];
    w.lanterns.forEach((l, i) => {
      const v = this.lanternViews[i];
      v.g.position.set(l.x, l.y, 0);
      const target = l.lit ? 1 : 0;
      v.lit += (target - v.lit) * Math.min(1, dt * 6);
      v.pulse = Math.max(0, v.pulse - dt * 1.6);
      const broken = l.broken > 0;
      v.g.visible = true;
      const breath = 0.9 + 0.1 * Math.sin(T * 2.2 + i);
      const baseCol = v.fragile ? pal.fragile : pal.unlit;
      v.glass.emissive.set(l.lit ? (v.beacon ? pal.beacon : pal.lit) : baseCol);
      const inRange = p.alive && Math.hypot(l.x - px, l.y - py) <= P.range;
      const beat = view.beat || 0;
      v.glass.emissiveIntensity = l.lit ? 2.0 * breath + beat * 0.8 + v.pulse * 3 : inRange ? 1.1 : 0.55;
      v.glass.opacity = broken ? 0.15 : 0.95;
      v.core.material.opacity = (v.lit * 0.9 + v.pulse) * (broken ? 0.1 : 1);
      if (!l.lit) v.halo.material.color.set(v.fragile ? pal.fragile : pal.unlit); else v.halo.material.color.set(v.beacon ? pal.beacon : pal.lit);
      v.halo.material.opacity = (l.lit ? 0.1 + v.lit * 0.5 * breath + beat * 0.15 + v.pulse * 0.6 : inRange ? 0.32 : 0.14) * (broken ? 0.2 : 1);
      v.halo.scale.setScalar((l.lit ? 4 + beat * 0.5 : 2.6) * v.s + v.pulse * 3);
      v.hint.material.opacity = l.lit ? 0 : broken ? 0.1 : inRange ? 0.85 : 0.3 + 0.1 * Math.sin(T * 3 + i);
      v.hint.scale.setScalar((inRange && !l.lit ? 1.3 + 0.08 * Math.sin(T * 5 + i) : 1.15) * v.s);
      if (v.fragile && p.att === i) {
        const k = l.hold / P.fragileHold;
        v.body.position.x = (Math.random() - 0.5) * 0.08 * k;
        v.glass.emissiveIntensity += k * 2;
      } else v.body.position.x = 0;
      if (v.beacon) { v.body.rotation.y += dt * 0.6; }
      if (l.lit && !broken) litList.push([l.x, l.y, v.beacon ? 1.4 : 1]);
    });

    // City windows wake up around the lit lanterns nearest the camera.
    litList.sort((a, b) => Math.hypot(a[0] - this.camLook.x, a[1] - this.camLook.y) - Math.hypot(b[0] - this.camLook.x, b[1] - this.camLook.y));
    const U = this.cityU.uLit.value;
    for (let i = 0; i < MAXLIT; i++) {
      const s = litList[i];
      if (s) U[i].set(s[0], s[1], Math.min(1, (U[i].z || 0) + dt * 0.8) * 0 + s[2] * 0.75); else U[i].set(0, -999, 0);
    }

    // Pool of real point lights on the lit lanterns nearest the camera.
    this.lights.forEach((L, i) => {
      const s = litList[i];
      if (s) { L.position.set(s[0], s[1], 2.2); L.intensity = 20 * Math.min(1.1, s[2]); L.color.set(pal.lit); } else L.intensity = 0;
    });

    // Target ring + aim.
    const tgt = view.target;
    if (tgt >= 0 && p.alive && p.att < 0) {
      const l = w.lanterns[tgt];
      this.targetRing.visible = true;
      this.targetRing.position.set(l.x, l.y, 0.3);
      const s = 1.5 + Math.sin(T * 8) * 0.12;
      this.targetRing.scale.set(s, s, 1);
      this.targetRing.material.color.set(l.lit ? pal.lit : 0xffffff);
      this.aimLine.visible = this.settings.aimLine;
      const pa = this.aimLine.geometry.attributes.position;
      pa.setXYZ(0, px, py, 0); pa.setXYZ(1, l.x, l.y, 0); pa.needsUpdate = true;
      this.aimLine.computeLineDistances();
    } else { this.targetRing.visible = false; this.aimLine.visible = false; }
    this.cursor.visible = view.mouseAim && p.alive;
    if (view.aim) this.cursor.position.set(view.aim[0], view.aim[1], 0.3);

    // Shades.
    w.shades.forEach((sh, i) => {
      const v = this.shadeViews[i];
      v.g.position.set(sh.x, sh.y, 0.2);
      v.rim.material.rotation = T * 0.7 + i;
      v.rim.material.color.set(pal.shade);
      const blink = Math.sin(T * 1.3 + i * 2) > 0.97 ? 0.1 : 1;
      v.e1.scale.y = v.eyeS * blink; v.e2.scale.y = v.eyeS * blink;
      if (v.body && !rm) { v.body.rotation.y = Math.sin(T * 0.9 + i) * 0.35; v.body.rotation.z = Math.sin(T * 1.7 + i * 2) * 0.06; v.body.position.y = Math.sin(T * 2.1 + i) * 0.08; }
      if (Math.random() < (rm ? 0.2 : 0.6)) {
        const a = Math.random() * Math.PI * 2;
        this.smoke.emit(sh.x + Math.cos(a) * sh.r * 0.8, sh.y + Math.sin(a) * sh.r * 0.8, 0, Math.cos(a) * 0.6, Math.sin(a) * 0.6 + 0.4, 0, 0.8, 0.9, 0.05, 0.02, 0.08, 0.8, 1, -0.5);
      }
    });

    // Wind streaks.
    for (const wv of this.windViews) { wv.mat.uniforms.uTime.value = T; wv.mat.uniforms.uMove.value = rm ? 0.25 : 1; }
    if (!rm) for (const wv of this.windViews) {
      const z = wv.z;
      wv.acc += dt * (z.w * z.h) * 0.06;
      while (wv.acc > 1) {
        wv.acc -= 1;
        const x = z.x + Math.random() * z.w, y = z.y + Math.random() * z.h;
        const f = Math.hypot(z.fx, z.fy) || 1;
        this.glow.emit(x, y, -0.5 + Math.random(), z.fx / f * 9, z.fy / f * 9, 0, 0.5, 0.12, 0.5, 0.75, 1, 0.55, 0, 0);
      }
    }

    // Rising dark / abyss.
    this.dark.position.y = w.killY - 30 + 60 * 0.08 + 0.3;
    this.dark.material.uniforms.uTime.value = T;
    if (this.chase) {
      // Plane is rotated so its glowing top edge faces right, at the chase line.
      this.chase.position.set(w.chaseX - 25.2, this.camLook.y, 1.7);
      this.chase.material.uniforms.uTime.value = T;
    }

    // Gears.
    for (const g of this.gears) g.rotation.z += g.userData.spin * dt;

    // Rings.
    if (this.rings) this.rings = this.rings.filter((r) => {
      r.userData.t += dt;
      const k = r.userData.t / r.userData.life;
      if (k >= 1) { this.level.remove(r); r.material.dispose(); return false; }
      const s = 0.5 + r.userData.size * (1 - Math.pow(1 - k, 3));
      r.scale.set(s, s, 1);
      r.material.opacity = 1 - k;
      return true;
    });

    // City finale wave.
    if (view.wave) {
      this.cityU.uWave.value.set(view.wave.x, view.wave.y, view.wave.r);
      this.cityU.uCity.value = Math.min(0.9, view.wave.r / 120);
      this.skyMat.uniforms.uCity.value = Math.min(1, view.wave.r / 60);
    }

    // Rain.
    if (this.rain.visible) {
      const pos = this.rain.geometry.attributes.position.array;
      const n = pos.length / 6;
      const cx = this.camLook.x, cy = this.camLook.y;
      const wind = -6;
      for (let i = 0; i < n; i++) {
        const sx = this.rainSeed[i * 3], sy = this.rainSeed[i * 3 + 1], sz = this.rainSeed[i * 3 + 2];
        const z = -14 + sz * 20;
        const span = 60 + (2 - z) * 0.8;
        const fall = (T * (26 + sz * 8) + sy * 60) % 60;
        const x = cx - span / 2 + ((sx * span + T * wind * 0.2) % span + span) % span;
        const y = cy + 30 - fall;
        pos[i * 6] = x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = z;
        pos[i * 6 + 3] = x + wind * 0.04; pos[i * 6 + 4] = y - 0.9; pos[i * 6 + 5] = z;
      }
      this.rain.geometry.attributes.position.needsUpdate = true;
      if (!rm && Math.random() < dt * 0.09) { this.lightning(); view.onThunder && view.onThunder(); }
    }

    this.glow.update(dt);
    this.smoke.update(dt);

    // Camera follow with velocity look-ahead.
    const look = view.camTarget || [px + p.vx * 0.22, py + p.vy * 0.12 + 1.5];
    const k = 1 - Math.exp(-dt * (view.camSpeed || 4.5));
    this.camLook.x += (look[0] - this.camLook.x) * k;
    this.camLook.y += (look[1] - this.camLook.y) * k;
    const zoom = view.zoom || 1;
    const targetZ = this.camDist * zoom * (1 + Math.min(0.18, sp / 140));
    this.camPos.z += (targetZ - this.camPos.z) * (1 - Math.exp(-dt * 2));
    this.shakeAmt = Math.max(0, this.shakeAmt - dt * 2.2);
    this.kick.multiplyScalar(Math.exp(-dt * 10));
    const sh = this.shakeAmt * this.shakeAmt;
    const ox = (Math.random() - 0.5) * sh * 1.2 + this.kick.x;
    const oy = (Math.random() - 0.5) * sh * 1.2 + this.kick.y;
    this.camera.position.set(this.camLook.x + ox, this.camLook.y + oy + 0.5, this.camPos.z);
    this.camera.lookAt(this.camLook.x + ox * 0.5, this.camLook.y + oy * 0.5, 0);
    this.skyMat.uniforms.uOff.value.set(this.camera.position.x * 0.0015, this.camera.position.y * 0.004);
    this.skyMat.uniforms.uAspect.value = this.camera.aspect;
    this.skyMat.uniforms.uTime.value = T;

    this.flash = Math.max(0, this.flash - dt * 2.5);
    this.post.uniforms.uFlash.value = this.flash * (rm ? 0.3 : 1);
    this.post.uniforms.uTime.value = T % 100;
    this.post.uniforms.uGrain.value = this.settings.quality === 'low' ? 0 : 1;
    this.bloom.strength = view.bloomBoost ? 0.85 + view.bloomBoost : 0.85;
    if (this.settings.quality === 'low') this.renderer.render(this.scene, this.camera);
    else this.composer.render(dt);
  }
}
