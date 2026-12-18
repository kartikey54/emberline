// Emberline: game flow, input, HUD and menus.
import { mountHero } from './hero.js';
import { P, createWorld, createPlayer, step, pickTarget, stars as starsFor } from './sim.js';
import { LEVELS, DISTRICTS } from './levels.js';
import { View } from './render.js';
import { Sound } from './audio.js';
import SOLUTIONS from '../tools/solutions.json';
import PARS from './pars.json';
import { makeNightRun, daySeed } from './night.js';

const $ = (s) => document.querySelector(s);
const SAVE_KEY = 'emberline.save.v1';

const ACTIONS = [
  ['left', 'Move left'], ['right', 'Move right'], ['up', 'Climb line'], ['down', 'Let out line'],
  ['jump', 'Jump / Spark burst'], ['grab', 'Grapple (keyboard)'], ['restart', 'Restart level'], ['pause', 'Pause'],
];
const DEFAULT_BINDS = {
  left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'],
  jump: ['Space'], grab: ['ShiftLeft', 'KeyK'], restart: ['KeyR'], pause: ['Escape', 'KeyP'],
};

const reducedPref = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const DEFAULT_SETTINGS = {
  music: 0.6, sfx: 0.8, shake: 1, reducedMotion: reducedPref, palette: 'ember', speed: 1,
  infiniteSparks: false, aimLine: true, ghost: true, quality: 'high', unlockAll: false, binds: DEFAULT_BINDS,
};

function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return { levels: s.levels || {}, settings: { ...DEFAULT_SETTINGS, ...(s.settings || {}), binds: { ...DEFAULT_BINDS, ...((s.settings || {}).binds || {}) } } };
  } catch { return { levels: {}, settings: { ...DEFAULT_SETTINGS } }; }
}
const save = loadSave();
const settings = save.settings;
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* storage may be blocked */ } }

const parOf = (L) => PARS[L.id] ?? L.par;

// ---------------- icons ----------------
const ICON = {
  flame: (c = '#ffb347') => `<svg viewBox="0 0 24 24"><path fill="${c}" d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-6 1-9.5z"/></svg>`,
  lantern: (c = '#ffb347') => `<svg viewBox="0 0 24 24"><path fill="none" stroke="${c}" stroke-width="2" d="M9 5h6l2 3v9l-2 3H9l-2-3V8z"/><path fill="${c}" d="M10 10h4v5h-4z"/><path stroke="${c}" stroke-width="2" d="M12 1v4"/></svg>`,
  clock: (c = '#ffb347') => `<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8" fill="none" stroke="${c}" stroke-width="2"/><path stroke="${c}" stroke-width="2" stroke-linecap="round" d="M12 13V8.5M12 13l3 2M10 2h4"/></svg>`,
};
function starIcons(rec) {
  const r = rec || {};
  return `<span class="stars"><span class="${r.done ? '' : 'star-off'}">${ICON.flame()}</span><span class="${r.all ? '' : 'star-off'}">${ICON.lantern()}</span><span class="${r.par ? '' : 'star-off'}">${ICON.clock()}</span></span>`;
}

// ---------------- input ----------------
const keys = new Set();
const latched = { jump: false, grab: false };
let mouse = { x: innerWidth / 2, y: innerHeight / 2, down: false, moved: -99, right: false };
let rebinding = null;
let lastAimSource = 'mouse';
let clock = 0;

function bound(action, code) { return (settings.binds[action] || []).includes(code); }
function held(action) { return (settings.binds[action] || []).some((c) => keys.has(c)) || !!pad.held[action]; }

// ---------------- gamepad ----------------
// Left stick moves and climbs, right stick aims, A jumps or bursts, RB / RT / X grapple,
// Start pauses, Back restarts. Menus: d-pad or stick to move, A to choose, B to go back.
const pad = { held: {}, prev: {}, aim: null, active: false, nav: 0 };
function pollPad(dt) {
  const gps = navigator.getGamepads ? navigator.getGamepads() : [];
  const g = [...gps].find((x) => x && x.connected);
  pad.held = {};
  if (!g) { pad.active = false; return; }
  const b = (i) => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.5));
  const ax = g.axes[0] || 0, ay = g.axes[1] || 0, rx = g.axes[2] || 0, ry = g.axes[3] || 0;
  const h = {
    left: ax < -0.35 || b(14), right: ax > 0.35 || b(15), up: ay < -0.5 || b(12), down: ay > 0.5 || b(13),
    jump: b(0), grab: b(5) || b(7) || b(2), pause: b(9), restart: b(8), back: b(1),
  };
  const any = Object.values(h).some(Boolean) || Math.hypot(rx, ry) > 0.3;
  if (any) { pad.active = true; lastAimSource = 'pad'; sound.init(); }
  pad.aim = Math.hypot(rx, ry) > 0.3 ? [rx, -ry] : Math.hypot(ax, ay) > 0.35 ? [ax, -ay] : null;
  const edge = (k) => h[k] && !pad.prev[k];
  if (state === 'play') {
    pad.held = h;
    if (edge('jump')) latched.jump = true;
    if (edge('grab')) latched.grab = true;
    if (edge('pause')) pauseGame();
    if (edge('restart')) restartLevel();
  } else if (screen) {
    pad.nav -= dt;
    const dir = h.down ? 1 : h.up ? -1 : 0;
    if (dir && pad.nav <= 0) { menuKey({ code: dir > 0 ? 'ArrowDown' : 'ArrowUp', preventDefault() {} }); pad.nav = 0.18; }
    if (!dir) pad.nav = 0;
    if (edge('jump') && document.activeElement && document.activeElement.click) document.activeElement.click();
    if (edge('back') || edge('pause')) menuKey({ code: 'Escape', preventDefault() {} });
  }
  pad.prev = h;
}
addEventListener('gamepadconnected', () => { pad.active = true; });
function keyLabel(code) {
  if (!code) return '?';
  const map = { Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'R Shift', Escape: 'Esc', ArrowLeft: '\u2190', ArrowRight: '\u2192', ArrowUp: '\u2191', ArrowDown: '\u2193', ControlLeft: 'Ctrl', AltLeft: 'Alt', Enter: 'Enter', Tab: 'Tab' };
  if (map[code]) return map[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  return code.replace('Left', '').replace('Right', '');
}
const kbd = (a) => `<span class="k">${keyLabel((settings.binds[a] || [])[0])}</span>`;
function fillTokens(t) {
  return t.replace(/\{(\w+)\}/g, (_, a) => (a === 'click' ? '<span class="k">Click</span>' : kbd(a)));
}

addEventListener('keydown', (e) => {
  if (rebinding) {
    e.preventDefault();
    if (e.code !== 'Escape') {
      const a = rebinding.action;
      // Remove the key from any other action so one key never does two things.
      for (const k of Object.keys(settings.binds)) settings.binds[k] = settings.binds[k].filter((c) => c !== e.code);
      settings.binds[a] = [e.code, ...(settings.binds[a] || []).filter((c) => c !== e.code)].slice(0, 2);
      persist();
    }
    rebinding = null;
    buildOptions();
    return;
  }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code) && state !== 'menu') e.preventDefault();
  if (e.repeat) { keys.add(e.code); return; }
  keys.add(e.code);
  sound.init();
  if (state === 'play') {
    if (bound('jump', e.code)) latched.jump = true;
    if (bound('grab', e.code)) { latched.grab = true; lastAimSource = 'keys'; }
    if (bound('restart', e.code)) restartLevel();
    if (bound('pause', e.code)) pauseGame();
    if (['left', 'right', 'up', 'down'].some((a) => bound(a, e.code)) && clock - mouse.moved > 2.5) lastAimSource = 'keys';
  } else menuKey(e);
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); mouse.down = false; if (state === 'play') pauseGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pauseGame(); });
const canvas = $('#c');
addEventListener('mousemove', (e) => {
  if (Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y) > 2) { mouse.moved = clock; lastAimSource = 'mouse'; }
  mouse.x = e.clientX; mouse.y = e.clientY;
});
canvas.addEventListener('mousedown', (e) => {
  sound.init();
  mouse.x = e.clientX; mouse.y = e.clientY;
  if (state !== 'play') return;
  if (e.button === 0) { mouse.down = true; latched.grab = true; lastAimSource = 'mouse'; }
  if (e.button === 2) { mouse.right = true; latched.jump = true; }
});
addEventListener('mouseup', (e) => { if (e.button === 0) mouse.down = false; if (e.button === 2) mouse.right = false; });
addEventListener('contextmenu', (e) => e.preventDefault());

// ---------------- core objects ----------------
const sound = new Sound();
sound.setVolumes(settings.music, settings.sfx);
let view;
try {
  view = new View(canvas, settings);
} catch (err) {
  $('#boot').innerHTML = 'Emberline needs WebGL. Please try a recent desktop browser.';
  throw err;
}
view.setPalette(settings.palette);
function uiScale() {
  const s = Math.max(0.85, Math.min(2.2, Math.min(innerHeight / 820, innerWidth / 1300)));
  document.documentElement.style.setProperty('--uis', s.toFixed(3));
  return s;
}
let UIS = uiScale();
addEventListener('resize', () => { view.resize(); UIS = uiScale(); });

let state = 'menu'; // menu | play | pause | finishing
let screen = 'title';
let levelIdx = 0;
let harmonyN = 0;
let waiting = false, wantGrab = false, runOverT = 0, signDelay = 0;
let L, w, p;
let acc = 0, hitstop = 0, slowmo = 1;
let attract = null;
let vs = { target: -1, aim: null, mouseAim: true, deadVis: 0, landSquash: 0, wave: null, bloomBoost: 0 };
let finishT = 0;
let lastResult = null;

function screenOn(id) {
  screen = id;
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id));
  document.body.classList.toggle('menu', id !== null);
  const first = id && document.querySelector(`#${id} .btn.primary, #${id} .btn, #${id} .lvl`);
  if (first) setTimeout(() => first.focus({ preventScroll: true }), 30);
}

// ---------------- levels ----------------
function loadLevel(i, forAttract = false) {
  levelIdx = i;
  L = typeof i === 'object' ? i : LEVELS[i];
  if (typeof i === 'object') levelIdx = -1;
  w = createWorld(L);
  p = createPlayer(L);
  view.load(L, w);
  sound.setTheme(L.d);
  sound.setRain(!forAttract && DISTRICTS[L.d].theme === 1);
  vs = { target: -1, aim: null, mouseAim: !forAttract, deadVis: 0, landSquash: 0, wave: null, bloomBoost: 0, onThunder: () => sound.play('thunder') };
  acc = 0; hitstop = 0; slowmo = 1; finishT = 0;
  harmonyN = 0;
  waiting = !forAttract; wantGrab = false; runOverT = 0; signDelay = forAttract ? 0 : 2.4;
  if (!forAttract) { buildHud(); startRecording(); } else { rec = null; ghost = null; }
}

function startLevel(i) {
  attract = null;
  sound.init();
  fadeThen(() => {
    loadLevel(i);
    state = 'play';
    screenOn(null);
    $('#hud').classList.add('on');
    toast(`${L.id} \u00b7 ${DISTRICTS[L.d].name}`, L.name, 2200);
  });
}
function startNightRun() {
  attract = null;
  sound.init();
  fadeThen(() => {
    loadLevel(makeNightRun(daySeed()));
    state = 'play';
    screenOn(null);
    $('#hud').classList.add('on');
    toast(`Tonight's street \u00b7 ${new Date().toISOString().slice(0, 10)}`, 'Night Run', 2200);
  });
}
function restartLevel() {
  if (!L) return;
  if (L.endless) { startNightRun(); return; }
  fadeThen(() => { loadLevel(levelIdx); state = 'play'; screenOn(null); $('#hud').classList.add('on'); }, 160);
}
function pauseGame() {
  if (state !== 'play') return;
  state = 'pause';
  $('#pause-sub').textContent = `${L.id} \u00b7 ${L.name}`;
  screenOn('pause');
  sound.play('ui');
}
function resume() {
  state = 'play';
  keys.clear(); latched.jump = latched.grab = false; mouse.down = false;
  screenOn(null);
}

function fadeThen(fn, ms = 320) {
  const f = $('#fade');
  f.classList.add('on');
  setTimeout(() => { fn(); requestAnimationFrame(() => f.classList.remove('on')); }, ms);
}
let toastTimer;
function toast(a, b, ms) {
  $('#toast-a').textContent = a; $('#toast-b').textContent = b;
  const t = $('#toast');
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), ms);
}

// ---------------- HUD ----------------
const pops = [];
function popText(x, y, text) {
  const el = document.createElement('div');
  el.className = 'pop';
  el.textContent = text;
  $('#signs').appendChild(el);
  pops.push({ el, x, y, t: 0 });
}
function updatePops(dt) {
  for (let i = pops.length - 1; i >= 0; i--) {
    const q = pops[i];
    q.t += dt;
    const pr = view.project(q.x, q.y + q.t * 1.2);
    q.el.style.left = `${pr.x / UIS}px`; q.el.style.top = `${pr.y / UIS}px`;
    q.el.style.opacity = Math.max(0, 1 - q.t / 1.1);
    if (q.t > 1.1) { q.el.remove(); pops.splice(i, 1); }
  }
}
let signEls = [];
function buildHud() {
  $('#h-lv').textContent = `${L.id} \u00b7 ${DISTRICTS[L.d].name}`;
  $('#h-nm').textContent = L.name;
  $('#h-lv').textContent = L.endless ? `Night Run \u00b7 best ${(save.night && save.night.best) || 0} m` : $('#h-lv').textContent;
  $('#h-pips').innerHTML = L.endless ? '<span id="h-dist" style="font:600 18px ui-monospace,Menlo,monospace;color:#fff1dc">0 m</span>' : w.lanterns.map((l) => `<div class="pip ${l.type === 'fragile' ? 'fr' : ''} ${l.type === 'beacon' ? 'bc' : ''}"></div>`).join('');
  $('#h-par').textContent = L.endless ? 'the dark is behind you' : `PAR ${parOf(L).toFixed(0)}s`;
  const signs = $('#signs');
  signs.innerHTML = '';
  signEls = (L.signs || []).map((s) => {
    const el = document.createElement('div');
    el.className = 'sign';
    el.innerHTML = fillTokens(s[3]);
    el.style.opacity = 0;
    signs.appendChild(el);
    return { el, x: s[0], y: s[1] };
  });
}
function updateHud() {
  $('#h-time').textContent = p.time.toFixed(2);
  if (L.endless) {
    const d = $('#h-dist');
    if (d) d.textContent = `${Math.max(0, Math.floor(p.x))} m \u00b7 ${w.lanterns.filter((l) => l.lit).length} lit`;
  } else {
    $('#h-par').classList.toggle('over', p.time > parOf(L));
    const pips = $('#h-pips').children;
    w.lanterns.forEach((l, i) => { if (pips[i]) pips[i].classList.toggle('lit', l.lit); });
  }
  $('#h-spark').classList.toggle('full', p.sparks > 0);
  $('#h-br').textContent = p.deaths ? `Snuffed ${p.deaths}\u00d7  \u00b7  ${keyLabel(settings.binds.restart[0])} restarts` : `${keyLabel(settings.binds.pause[0])} pause \u00b7 ${keyLabel(settings.binds.restart[0])} restart`;
  const hint = $('#h-hint');
  if (waiting && !attract) {
    hint.innerHTML = fillTokens('Move, jump or click to begin');
    hint.classList.add('on');
  } else if (p.hang) {
    hint.innerHTML = fillTokens('Swing with {left} {right}, then press {jump} to let go, or click the next lantern.');
    hint.classList.add('on');
  } else hint.classList.remove('on');
  for (const s of signEls) {
    const d = Math.hypot(p.x - s.x, (p.y - s.y) * 0.6);
    const pr = view.project(s.x, s.y + 0.5);
    s.el.style.left = `${pr.x / UIS}px`;
    s.el.style.top = `${pr.y / UIS}px`;
    s.el.style.opacity = d < 13 && signDelay <= 0 ? 1 : 0;
  }
}

// ---------------- simulation tick ----------------
function aimPoint() {
  if (lastAimSource === 'mouse' && !attract) {
    const a = view.unproject(mouse.x, mouse.y);
    return [a.x, a.y, true];
  }
  let dx = (held('right') ? 1 : 0) - (held('left') ? 1 : 0);
  let dy = (held('up') ? 1 : 0) - (held('down') ? 1 : 0);
  if (lastAimSource === 'pad' && pad.aim) { dx = pad.aim[0]; dy = pad.aim[1]; }
  if (!dx && !dy) { dx = p.facing * 0.8; dy = 1; }
  return [p.x + dx * 6, p.y + dy * 6, false];
}

function simInput() {
  const [ax, ay] = aimPoint();
  return {
    lx: (held('right') ? 1 : 0) - (held('left') ? 1 : 0),
    ly: (held('up') ? 1 : 0) - (held('down') ? 1 : 0),
    jumpP: latched.jump, jumpH: held('jump') || mouse.right,
    grabP: latched.grab, grabH: mouse.down || held('grab'),
    ax, ay,
  };
}

function handleEvents(ev) {
  const pal = view.pal;
  for (const e of ev) {
    switch (e.e) {
      case 'attach': {
        const l = w.lanterns[e.i];
        if (!attract) sound.play('grab');
        view.sparkBurst(l.x, l.y, 10, pal.rope, 4, 0.25);
        if (l.lit && !ev.some((x) => x.e === 'ignite')) { view.lanternViews[e.i].pulse = 0.5; if (!attract) sound.play('relight'); }
        break;
      }
      case 'ignite': {
        sound.play('ignite');
        const l = w.lanterns[e.i];
        view.lanternViews[e.i].pulse = 1.4;
        view.sparkBurst(e.x, e.y, 46, l.type === 'beacon' ? pal.beacon : pal.lit, 10, 0.4);
        view.ringPulse(e.x, e.y, pal.lit, 4.5);
        // Light a lantern in time with the music and it answers with a harmony.
        if (!attract && sound.ctx) {
          const ph = sound.eighthPhase();
          if (ph < 0.2 || ph > 0.85) {
            harmonyN++;
            sound.harmony(harmonyN);
            view.ringPulse(e.x, e.y, 0xfff4d8, 7);
            popText(e.x, e.y + 1.2, harmonyN > 1 ? `in time \u00d7${harmonyN}` : 'in time');
          }
        }
        view.shake(0.28);
        if (!settings.reducedMotion) hitstop = 0.045;
        break;
      }
      case 'checkpoint': if (!attract) sound.play('checkpoint'); break;
      case 'release': if (!attract) sound.play('release'); break;
      case 'jump': if (!attract) sound.play('jump'); view.puff(p.x, p.y - 0.3, 4, false); break;
      case 'land':
        if (!attract) sound.play('land', { v: e.v });
        vs.landSquash = Math.min(1, e.v / 18);
        if (e.v > 9) { view.puff(p.x, p.y - 0.3, 6, false); view.shake(Math.min(0.3, e.v / 60)); }
        break;
      case 'burst':
        if (!attract) sound.play('burst');
        for (let i = 0; i < 26; i++) {
          const s = 4 + Math.random() * 6, a = Math.atan2(-e.dy, -e.dx) + (Math.random() - 0.5) * 1.2;
          view.glow.emit(e.x, e.y, 0, Math.cos(a) * s, Math.sin(a) * s, 0, 0.4 + Math.random() * 0.3, 0.3, 1, 0.75, 0.35, 1, 3, 0);
        }
        // No ring over Wick in the first half second of a run: the spawn frame stays clean; later bursts get a short ring.
        if (p.time > 0.5) view.ringPulse(e.x, e.y, 0xffe0a0, 3, 0.35);
        view.kickDir(-e.dx, -e.dy, 0.25);
        view.shake(0.15);
        break;
      case 'snap':
        if (!attract) sound.play('snap');
        view.sparkBurst(e.x, e.y, 30, pal.fragile, 7, 0.3, 14);
        view.shake(0.3);
        break;
      case 'death':
        if (L.endless && !attract) runOverT = 0.7;
        if (!attract) sound.play('death');
        view.puff(e.x, e.y + 0.3, 26, true);
        view.sparkBurst(e.x, e.y, 14, 0xff7030, 5, 0.25);
        view.shake(0.7);
        break;
      case 'respawn':
        if (!attract) sound.play('respawn');
        view.sparkBurst(p.x, p.y + 0.4, 20, pal.lit, 4, 0.3, -2);
        break;
      case 'cut':
        if (!attract) sound.play('release');
        view.sparkBurst(e.x, e.y, 8, view.pal.rope, 3, 0.2);
        break;
      case 'miss': {
        if (attract) break;
        sound.play('miss');
        const [ax, ay] = aimPoint();
        const dx = ax - p.x, dy = ay - p.y, d = Math.hypot(dx, dy) || 1;
        for (let i = 0; i < 8; i++) { const t = i / 8 * 2.2; view.glow.emit(p.x + dx / d * t, p.y + dy / d * t, 0, dx / d * 3, dy / d * 3, 0, 0.25, 0.12, 1, 0.6, 0.3, 0.6, 4, 0); }
        break;
      }
      case 'finish':
        if (attract && !attract.demo) { attract.doneT = 2.5; break; }
        state = 'finishing';
        finishT = 0;
        rec && (rec.won = true);
        sound.play('finish');
        view.shake(0.5);
        vs.wave = { x: p.x, y: p.y, r: 0 };
        break;
    }
  }
}

function anyInput() {
  return latched.jump || latched.grab || mouse.down || ['left', 'right', 'up', 'down', 'jump', 'grab'].some(held);
}
function tick(dt) {
  // Fixed-step simulation with assist speed and a short hit-stop on ignition.
  if (hitstop > 0) { hitstop -= dt; return; }
  // The clock starts on the player's first input, not on load.
  if (waiting && !attract) { if (anyInput()) waiting = false; else return; }
  const scale = (attract ? 1 : settings.speed) * slowmo;
  acc += dt * scale;
  let n = 0;
  while (acc >= P.dt && n < 12) {
    acc -= P.dt; n++;
    let inp;
    if (attract) inp = attractInput();
    else {
      inp = simInput();
      // A grab held through a miss catches the aimed lantern as soon as it is in reach.
      if (!inp.grabH) wantGrab = false;
      if (inp.grabP && p.att < 0 && pickTarget(w, p, inp.ax, inp.ay) < 0) wantGrab = true;
      if (wantGrab && !inp.grabP && p.att < 0 && p.alive && inp.grabH) {
        const t = pickTarget(w, p, inp.ax, inp.ay);
        if (t >= 0) { inp.grabP = true; inp.target = t; wantGrab = false; }
      }
      if (p.att >= 0) wantGrab = false;
      // Resolve aim now so the run can be recorded and replayed exactly as a ghost.
      if (inp.grabP && inp.target === undefined) inp.target = pickTarget(w, p, inp.ax, inp.ay);
      if (inp.jumpP) inp.burstDir = [inp.ax - p.x, inp.ay - p.y];
      if (rec && !w.finished) recordStep(inp);
    }
    if (settings.infiniteSparks && !attract) { p.sparks = Math.max(p.sparks, 1); if (rec) rec.assist = true; }
    if (settings.speed !== 1 && rec) rec.assist = true;
    if (ghost) ghostStep();
    const ev = step(w, p, inp, []);
    latched.jump = false; latched.grab = false;
    if (ev.length) handleEvents(ev);
  }
}

// ---------------- ghost of your best run ----------------
let rec = null, ghost = null;
const GKEY = (id) => `emberline.ghost.${id}`;
function recordStep(inp) {
  const b = ((inp.lx + 1) & 3) | (((inp.ly + 1) & 3) << 2) | (inp.jumpP ? 16 : 0) | (inp.jumpH ? 32 : 0) | (inp.grabP ? 64 : 0) | (inp.grabH ? 128 : 0);
  if (inp.grabP || inp.jumpP) rec.x[rec.n] = [inp.target ?? -1, +(inp.burstDir ? inp.burstDir[0] : 0).toFixed(4), +(inp.burstDir ? inp.burstDir[1] : 0).toFixed(4)];
  rec.s += String.fromCharCode(b + 32);
  rec.n++;
}
function decodeStep(g, k) {
  const c = g.data.s.charCodeAt(k) - 32;
  if (!(c >= 0)) return { lx: 0, ly: 0 };
  const x = g.data.x[k];
  return { lx: (c & 3) - 1, ly: ((c >> 2) & 3) - 1, jumpP: !!(c & 16), jumpH: !!(c & 32), grabP: !!(c & 64), grabH: !!(c & 128),
    ax: 0, ay: 0, target: x ? x[0] : undefined, burstDir: x ? [x[1], x[2]] : [0, 1] };
}
function ghostStep() {
  if (ghost.k >= ghost.data.s.length) { ghost.done = true; return; }
  step(ghost.w, ghost.p, decodeStep(ghost, ghost.k++), []);
}
function startRecording() {
  rec = { s: '', x: {}, n: 0, assist: false };
  ghost = null;
  if (!settings.ghost) return;
  try {
    const d = JSON.parse(localStorage.getItem(GKEY(L.id)) || 'null');
    if (d && d.s) ghost = { data: d, w: createWorld(L), p: createPlayer(L), k: 0 };
  } catch { ghost = null; }
}
function saveGhostIfBest(isBest) {
  if (!rec || rec.assist || !isBest) return;
  try { localStorage.setItem(GKEY(L.id), JSON.stringify({ s: rec.s, x: rec.x, t: +p.time.toFixed(2) })); } catch { /* full */ }
}

// ---------------- attract mode (title background) ----------------
function startAttract() {
  const ids = Object.keys(SOLUTIONS).map(Number).filter((i) => LEVELS[i] && LEVELS[i].d === 0 || i === 4 || i === 8);
  const pick = attract ? (ids[(ids.indexOf(attract.level) + 1) % ids.length]) : 1;
  const sol = SOLUTIONS[pick] || SOLUTIONS[0];
  loadLevel(pick in SOLUTIONS ? pick : 0, true);
  attract = { level: pick, path: sol.path, k: 0, sub: 0, doneT: 0 };
  $('#hud').classList.remove('on');
}
function attractInput() {
  const a = attract.path[attract.k] || { lx: 0 };
  const inp = {
    lx: a.lx, ly: a.ly || 0, jumpP: attract.sub === 0 && !!a.jumpP, jumpH: !!a.jumpH,
    grabP: attract.sub === 0 && !!a.grabP, grabH: !!a.grabH, ax: p.x, ay: p.y + 1, target: a.target, burstDir: a.burstDir,
  };
  attract.sub++;
  if (attract.sub >= 12) { attract.sub = 0; attract.k++; }
  return inp;
}

// ---------------- results ----------------
function assisted() { return settings.speed !== 1 || settings.infiniteSparks || (rec && rec.assist); }
function finishNight(won) {
  const dist = Math.max(0, Math.floor(won ? L.lanterns[L.lanterns.length - 1][0] : p.x));
  const lit = w.lanterns.filter((l) => l.lit).length;
  save.night = save.night || { best: 0, lit: 0 };
  const isBest = !assisted() && dist > (save.night.best || 0);
  if (isBest) { save.night.best = dist; save.night.lit = lit; }
  persist();
  $('#res-lv').textContent = `Night Run \u00b7 street ${L.seed}`;
  $('#res-title').textContent = won ? 'You outran the dark' : 'The dark caught you';
  const cells = [
    [true, ICON.flame(), 'Distance', `${dist} m${isBest ? ' \u00b7 best' : ''}`],
    [lit > 0, ICON.lantern(), 'Lanterns lit', `${lit}`],
    [true, ICON.clock(), 'Time', `${p.time.toFixed(1)}s`],
  ];
  $('#res-grid').innerHTML = cells.map((c) => `<div class="res-star got">${c[1]}<div class="l">${c[2]}</div><div class="v">${c[3]}</div></div>`).join('');
  $('#res-note').textContent = `Your best tonight: ${save.night.best} m. A new street is built every day.`;
  const nb = document.querySelector('#results [data-act=next]');
  nb.textContent = 'Run again';
  document.querySelector('#results [data-act=restart]').style.display = 'none';
  screenOn('results');
  $('#hud').classList.remove('on');
  state = 'menu';
}
function finishLevel() {
  if (L.endless) { finishNight(true); return; }
  const st = starsFor({ par: parOf(L) }, w, p);
  // Assist options still count for the beacon and lantern stars, not for par or best time.
  if (assisted()) st.par = false;
  const rec = save.levels[L.id] || {};
  const newBest = !assisted() && (!rec.best || p.time < rec.best);
  save.levels[L.id] = {
    done: true, all: rec.all || st.all, par: rec.par || st.par,
    best: newBest ? +p.time.toFixed(2) : rec.best, lit: Math.max(rec.lit || 0, st.lit),
  };
  persist();
  saveGhostIfBest(newBest);
  lastResult = { st, newBest };
  $('#res-lv').textContent = `${L.id} \u00b7 ${DISTRICTS[L.d].name}`;
  $('#res-title').textContent = L.name;
  const cells = [
    [st.done, ICON.flame(), 'Beacon lit', `${p.time.toFixed(2)}s${newBest ? ' \u00b7 best' : ''}`],
    [st.all, ICON.lantern(), 'Every lantern', `${st.lit} / ${st.total}`],
    [st.par, ICON.clock(), 'Under par', `${parOf(L)}s`],
  ];
  $('#res-grid').innerHTML = cells.map((c) => `<div class="res-star">${c[1]}<div class="l">${c[2]}</div><div class="v">${c[3]}</div></div>`).join('');
  const els = [...document.querySelectorAll('#res-grid .res-star')];
  cells.forEach((c, i) => setTimeout(() => { if (c[0]) { els[i].classList.add('got'); sound.play('star', { i }); } }, 350 + i * 320));
  const isLast = levelIdx === LEVELS.length - 1;
  const harm = harmonyN ? ` ${harmonyN} lantern${harmonyN > 1 ? 's' : ''} lit in time with the music.` : '';
  $('#res-note').textContent = (assisted() ? 'Assist options were on: par and best time are not counted.' : p.deaths ? `Snuffed out ${p.deaths} time${p.deaths > 1 ? 's' : ''}. The city waited.` : 'Not a single misstep.') + harm;
  const nb = document.querySelector('#results [data-act=next]');
  nb.textContent = isLast ? 'See the city' : 'Next level';
  document.querySelector('#results [data-act=restart]').style.display = '';
  screenOn('results');
  $('#hud').classList.remove('on');
  state = 'menu';
}

function showEnding() {
  let time = 0, starsN = 0, done = 0;
  for (const Lv of LEVELS) {
    const r = save.levels[Lv.id];
    if (!r) continue;
    done += r.done ? 1 : 0;
    time += r.best || 0;
    starsN += (r.done ? 1 : 0) + (r.all ? 1 : 0) + (r.par ? 1 : 0);
  }
  $('#end-stats').innerHTML = `<div><b>${done}/${LEVELS.length}</b><span>Streets lit</span></div><div><b>${starsN}/${LEVELS.length * 3}</b><span>Stars</span></div><div><b>${time.toFixed(1)}s</b><span>Best times total</span></div>`;
  screenOn('ending');
  vs.camTarget = null;
}

// ---------------- menus ----------------
function buildLevels() {
  let total = 0;
  $('#districts').innerHTML = DISTRICTS.map((d, di) => {
    const items = LEVELS.map((Lv, i) => ({ Lv, i })).filter((o) => o.Lv.d === di).map(({ Lv, i }) => {
      const rec = save.levels[Lv.id];
      total += rec ? (rec.done ? 1 : 0) + (rec.all ? 1 : 0) + (rec.par ? 1 : 0) : 0;
      const open = settings.unlockAll || i === 0 || (save.levels[LEVELS[i - 1].id] || {}).done;
      return `<button class="lvl ${open ? '' : 'locked'}" ${open ? '' : 'disabled'} data-lvl="${i}"><span class="n">${Lv.id}</span><span>${Lv.name}<span class="t">${rec && rec.best ? `best ${rec.best.toFixed(2)}s \u00b7 par ${parOf(Lv)}s` : open ? `par ${parOf(Lv)}s` : 'locked'}</span></span>${starIcons(rec)}</button>`;
    }).join('');
    return `<div class="district"><h3>${d.name}</h3><p>${d.sub}</p>${items}</div>`;
  }).join('');
  $('#lv-total').textContent = `${total} / ${LEVELS.length * 3} stars`;
}

function howSvg(kind) {
  const amber = '#ffb347', blue = '#7fa6ff';
  if (kind === 'swing') return `<svg viewBox="0 0 200 86"><circle cx="100" cy="14" r="7" fill="${amber}"/><path d="M100 14 L60 70" stroke="${amber}" stroke-width="2"/><path d="M40 52 Q100 100 160 52" fill="none" stroke="#fff3" stroke-dasharray="4 4"/><circle cx="60" cy="72" r="6" fill="#f3e6cc"/></svg>`;
  if (kind === 'release') return `<svg viewBox="0 0 200 86"><circle cx="50" cy="14" r="6" fill="${amber}"/><circle cx="160" cy="20" r="6" fill="${blue}"/><path d="M20 40 Q50 95 90 45 Q120 10 150 25" fill="none" stroke="#fff6" stroke-dasharray="4 4"/><circle cx="90" cy="45" r="6" fill="#f3e6cc"/></svg>`;
  if (kind === 'climb') return `<svg viewBox="0 0 200 86"><circle cx="100" cy="12" r="7" fill="${amber}"/><path d="M100 12 L100 70" stroke="${amber}" stroke-width="2"/><path d="M120 60 L120 25 M114 33 L120 25 L126 33" stroke="#fff8" stroke-width="2" fill="none"/><circle cx="100" cy="70" r="6" fill="#f3e6cc"/></svg>`;
  if (kind === 'burst') return `<svg viewBox="0 0 200 86"><circle cx="60" cy="55" r="6" fill="#f3e6cc"/><path d="M66 50 L140 20" stroke="${amber}" stroke-width="3" stroke-dasharray="2 6"/><circle cx="160" cy="16" r="6" fill="${blue}"/><circle cx="60" cy="55" r="14" fill="none" stroke="${amber}" opacity=".6"/></svg>`;
  if (kind === 'hazard') return `<svg viewBox="0 0 200 86"><path d="M30 30 l12 -14 l12 14 l-12 22z" fill="none" stroke="#7fe0ff" stroke-width="2"/><circle cx="100" cy="40" r="16" fill="#000" stroke="#a060ff" stroke-width="2"/><circle cx="94" cy="37" r="2.5" fill="#ff5a8a"/><circle cx="106" cy="37" r="2.5" fill="#ff5a8a"/><path d="M150 70 V20 M142 30 L150 20 L158 30 M170 70 V28 M162 38 L170 28 L178 38" stroke="#8fd0ff" stroke-width="2" fill="none"/></svg>`;
  return `<svg viewBox="0 0 200 86"><g transform="translate(32 20) scale(1.8)">${ICON.flame().replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(82 20) scale(1.8)">${ICON.lantern().replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(132 20) scale(1.8)">${ICON.clock().replace(/<\/?svg[^>]*>/g, '')}</g></svg>`;
}
function buildHow() {
  const cards = [
    ['swing', 'Swing', `Aim at a lantern and hold {click} (or ${kbd('grab')}). Let go to fly. Lanterns you touch light up and ring a note.`],
    ['release', 'Carry momentum', `Release at the top of a swing for the longest flight, then grab the next lantern in the air. ${kbd('left')} ${kbd('right')} pump the swing.`],
    ['climb', 'Climb the line', `While swinging, hold ${kbd('up')} to pull yourself up and ${kbd('down')} to let the line out. Short lines swing fast.`],
    ['burst', 'Spark burst', `In the air, press ${kbd('jump')} (or right click) to burst toward your aim. Grabbing a new lantern or landing gives the spark back.`],
    ['hazard', 'The storm', 'Blue glass lanterns crack after a moment. Soot wraiths snuff you out. Wind pushes you around. In the Clockworks, the dark rises.'],
    ['stars', 'Three stars', 'Each street has three stars: light the beacon, light every lantern, and beat the par time. Restart any time with ' + kbd('restart') + '.'],
  ];
  $('#how').innerHTML = cards.map((c) => `<div class="c">${howSvg(c[0])}<b>${c[1]}</b><p>${fillTokens(c[2])}</p></div>`).join('');
}

function buildOptions() {
  const seg = (key, opts) => `<span class="seg" data-seg="${key}">${opts.map(([v, l]) => `<button data-v="${v}" class="${String(settings[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</span>`;
  const sw = (key) => seg(key, [[false, 'Off'], [true, 'On']]);
  const rng = (key, min, max, stepv) => `<input type="range" data-rng="${key}" min="${min}" max="${max}" step="${stepv}" value="${settings[key]}">`;
  const binds = ACTIONS.map(([a, label]) => `<div class="opt"><label>${label}</label><button class="bind" data-bind="${a}">${(settings.binds[a] || []).map(keyLabel).join(' / ') || '-'}</button></div>`).join('');
  $('#opts').innerHTML = `
    <h4>Sound</h4>
    <div class="opt"><label>Music</label>${rng('music', 0, 1, 0.05)}</div>
    <div class="opt"><label>Effects</label>${rng('sfx', 0, 1, 0.05)}</div>
    <h4>Comfort and access</h4>
    <div class="opt"><label>Reduced motion<small>No shake, flashes or hit-stop</small></label>${sw('reducedMotion')}</div>
    <div class="opt"><label>Screen shake</label>${rng('shake', 0, 1.5, 0.1)}</div>
    <div class="opt"><label>Colours<small>High contrast is colour-blind safe</small></label>${seg('palette', [['ember', 'Ember'], ['contrast', 'High contrast']])}</div>
    <div class="opt"><label>Aim line</label>${sw('aimLine')}</div>
    <div class="opt"><label>Best-run ghost<small>Race your fastest run</small></label>${sw('ghost')}</div>
    <div class="opt"><label>Game speed<small>Slower gives more time to react</small></label>${seg('speed', [[1, '100%'], [0.85, '85%'], [0.7, '70%']])}</div>
    <div class="opt"><label>Endless sparks<small>Burst as often as you like</small></label>${sw('infiniteSparks')}</div>
    <div class="opt"><label>Open every level</label>${sw('unlockAll')}</div>
    <div class="opt"><label>Graphics</label>${seg('quality', [['high', 'High'], ['medium', 'Medium'], ['low', 'Low']])}</div>
    <h4>Controls <span style="text-transform:none;letter-spacing:0;font-weight:500;color:#8f88a0">(click a key to change it; mouse: left swing, right burst)</span></h4>
    ${binds}`;
  if (rebinding) {
    const b = document.querySelector(`[data-bind=${rebinding.action}]`);
    if (b) { b.classList.add('wait'); b.textContent = 'Press a key'; }
  }
}
function applySettings() {
  sound.setVolumes(settings.music, settings.sfx);
  view.setPalette(settings.palette);
  view.resize();
  document.body.classList.toggle('reduced', settings.reducedMotion);
  persist();
}
$('#opts').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const s = b.closest('[data-seg]');
  if (s) {
    const key = s.dataset.seg;
    let v = b.dataset.v;
    v = v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v;
    settings[key] = v;
    sound.play('ui');
    applySettings();
    buildOptions();
    if (key === 'unlockAll') buildLevels();
    return;
  }
  if (b.dataset.bind) { rebinding = { action: b.dataset.bind }; buildOptions(); }
});
$('#opts').addEventListener('input', (e) => {
  const k = e.target.dataset.rng;
  if (!k) return;
  settings[k] = +e.target.value;
  applySettings();
});

let prevScreen = 'title';
function go(act, el) {
  sound.init();
  if (act !== 'back') sound.play('uiok'); else sound.play('ui');
  switch (act) {
    case 'play': {
      const next = LEVELS.findIndex((Lv) => !(save.levels[Lv.id] || {}).done);
      startLevel(next < 0 ? 0 : next);
      break;
    }
    case 'levels': prevScreen = screen === 'pause' || screen === 'results' || screen === 'ending' ? 'title-from-game' : 'title'; buildLevels(); screenOn('levels'); break;
    case 'howto': prevScreen = screen; buildHow(); screenOn('howto'); break;
    case 'options': prevScreen = screen; buildOptions(); screenOn('options'); break;
    case 'back':
      if (prevScreen === 'pause') screenOn('pause');
      else if (prevScreen === 'title-from-game') toTitle();
      else screenOn('title');
      break;
    case 'resume': resume(); break;
    case 'restart': restartLevel(); break;
    case 'title': toTitle(); break;
    case 'night': startNightRun(); break;
    case 'next':
      if (L && L.endless) startNightRun();
      else if (levelIdx >= LEVELS.length - 1) showEnding();
      else startLevel(levelIdx + 1);
      break;
    case 'resetkeys': settings.binds = JSON.parse(JSON.stringify(DEFAULT_BINDS)); persist(); buildOptions(); break;
    case 'wipe':
      if (el && el.dataset.confirm) { save.levels = {}; persist(); el.textContent = 'Progress erased'; delete el.dataset.confirm; }
      else if (el) { el.dataset.confirm = '1'; el.textContent = 'Click again to erase'; }
      break;
  }
}
function toTitle() {
  fadeThen(() => {
    state = 'menu';
    $('#hud').classList.remove('on');
    startAttract();
    screenOn('title');
  });
}
$('#ui').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (b) { go(b.dataset.act, b); return; }
  const lv = e.target.closest('[data-lvl]');
  if (lv && !lv.disabled) startLevel(+lv.dataset.lvl);
});
$('#ui').addEventListener('mouseover', (e) => {
  const b = e.target.closest('.btn, .lvl');
  if (b && b !== document.activeElement && !b.disabled) { b.focus({ preventScroll: true }); }
});
let lastHover = null;
$('#ui').addEventListener('focusin', (e) => { if (e.target !== lastHover && e.target.matches('.btn, .lvl')) { lastHover = e.target; sound.play('ui'); } });

function menuKey(e) {
  if (!screen) return;
  if (e.code === 'Escape') {
    if (rebinding) return;
    if (screen === 'pause') resume();
    else if (screen === 'title') return;
    else if (screen === 'results') go('levels');
    else go('back');
    return;
  }
  const items = [...document.querySelectorAll(`#${screen} .btn:not(:disabled), #${screen} .lvl:not(:disabled), #${screen} .bind, #${screen} .seg button, #${screen} input`)];
  const i = items.indexOf(document.activeElement);
  if (['ArrowDown', 'ArrowUp', 'KeyS', 'KeyW'].includes(e.code) && document.activeElement?.type !== 'range') {
    e.preventDefault();
    const d = e.code === 'ArrowDown' || e.code === 'KeyS' ? 1 : -1;
    const n = items[(i + d + items.length) % items.length];
    if (n) n.focus();
  }
  if (e.code === 'Space' && document.activeElement && document.activeElement.click) { e.preventDefault(); document.activeElement.click(); }
}

// ---------------- main loop ----------------
let last = performance.now();
let slowFrames = 0, perfT = 0;
function adaptQuality(rawDt) {
  // Step graphics down automatically if the machine cannot hold ~45 fps.
  if (state !== 'play') return;
  perfT += rawDt;
  if (rawDt > 1 / 40) slowFrames++;
  if (perfT > 3) {
    if (slowFrames > perfT * 30 && settings.quality !== 'low') {
      settings.quality = settings.quality === 'high' ? 'medium' : 'low';
      view.resize();
      persist();
    }
    perfT = 0; slowFrames = 0;
  }
}
function frame(now) {
  adaptQuality((now - last) / 1000);
  const dt = Math.min(0.05, (now - last) / 1000);
  pollPad(dt);
  last = now;
  clock += dt;
  if (state === 'play' || state === 'finishing' || attract) tick(dt);
  if (attract && !attract.demo && attract.doneT > 0) { attract.doneT -= dt; if (attract.doneT <= 0 || attract.k > attract.path.length + 30) startAttract(); }
  if (attract && !attract.demo && attract.k > attract.path.length + 30) startAttract();

  if (state === 'finishing') {
    finishT += dt;
    slowmo = finishT < 1.2 ? 0.3 : 0.6;
    vs.wave.r += dt * (18 + finishT * 30);
    vs.bloomBoost = Math.max(0, 0.6 - finishT * 0.2);
    if (finishT > 2.6) finishLevel();
  }
  if (state === 'menu' && vs.wave) vs.wave.r += dt * 30;

  if (signDelay > 0) signDelay -= dt;
  if (runOverT > 0 && state === 'play') { runOverT -= dt; if (runOverT <= 0) finishNight(false); }
  vs.deadVis = p && !p.alive ? 0 : 1;
  vs.landSquash = Math.max(0, (vs.landSquash || 0) - dt * 6);
  if (p) {
    if (attract && !attract.demo) {
      vs.target = -1;
      vs.camTarget = [p.x - (view.w > 900 ? 7 : 2), p.y + 1.2];
      vs.mouseAim = false;
    } else {
      vs.camTarget = null;
      const [ax, ay, m] = aimPoint();
      vs.aim = [ax, ay];
      vs.mouseAim = m && state === 'play';
      vs.target = p.att < 0 && p.alive ? pickTarget(w, p, ax, ay) : -1;
    }
    vs.ghost = ghost && !ghost.done && !attract ? ghost : null;
    vs.beat = settings.reducedMotion ? 0 : sound.beatPulse();
    view.frame(dt, w, p, vs);
    sound.update(dt, Math.hypot(p.vx, p.vy), p.wind, p.att >= 0, state !== 'play' && state !== 'finishing');
    if (state === 'play' || state === 'finishing') { updateHud(); updatePops(dt); }
  }
  requestAnimationFrame(frame);
}

// Boot. ?demo=N plays the solver's route through level N with the full HUD (used for trailers).
const demo = new URLSearchParams(location.search).get('demo');
if (demo !== null && SOLUTIONS[demo]) {
  loadLevel(+demo);
  attract = { level: +demo, path: SOLUTIONS[demo].path, k: 0, sub: 0, doneT: 0, demo: true };
  state = 'play';
  screenOn(null);
  $('#hud').classList.add('on');
  toast(`${L.id} \u00b7 ${DISTRICTS[L.d].name}`, L.name, 2200);
} else {
  startAttract();
  screenOn('title');
}
document.body.classList.toggle('reduced', settings.reducedMotion);
mountHero($('#hero'), () => screen === 'title', () => settings.reducedMotion);
requestAnimationFrame((t) => {
  last = t;
  requestAnimationFrame(frame);
  const b = $('#boot');
  b.style.opacity = 0;
  setTimeout(() => b.remove(), 700);
});
if (__DEV__) window.__emberline = { sound, get ghost() { return ghost; }, view, project: (x, y) => view.project(x, y), get target() { return vs.target; }, get state() { return state; }, get p() { return p; }, get w() { return w; }, startLevel, LEVELS, settings };
