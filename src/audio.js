// Emberline audio: everything is synthesized with WebAudio at runtime.
// Music is a slow generative pad + pluck; every lantern you light rings a
// bell on the beat, so a good route plays a tune.

const KEYS = [
  { root: 50, scale: [0, 3, 5, 7, 10], prog: [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-2, 2, 5]] }, // D minor
  { root: 52, scale: [0, 2, 3, 7, 10], prog: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2]] }, // E minor
  { root: 45, scale: [0, 1, 5, 7, 8], prog: [[0, 3, 7], [1, 5, 8], [-4, 0, 3], [-5, -1, 2]] }, // A phrygian
];
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

export class Sound {
  constructor() {
    this.ctx = null;
    this.music = 0.7; this.sfx = 0.8;
    this.theme = 0;
    this.bpm = 78;
    this.noteIdx = 0;
  }

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const c = new AC();
    this.ctx = c;
    this.master = c.createDynamicsCompressor();
    this.master.threshold.value = -14; this.master.ratio.value = 4;
    this.master.connect(c.destination);
    this.musicBus = c.createGain(); this.sfxBus = c.createGain();
    this.musicBus.connect(this.master); this.sfxBus.connect(this.master);
    this.reverb = c.createConvolver();
    this.reverb.buffer = this.impulse(3.2, 2.4);
    this.revGain = c.createGain(); this.revGain.gain.value = 0.5;
    this.reverb.connect(this.revGain); this.revGain.connect(this.master);
    this.noise = this.noiseBuffer(2);
    // Continuous wind (speed whoosh) and rain beds.
    this.windGain = c.createGain(); this.windGain.gain.value = 0;
    this.windFilter = c.createBiquadFilter(); this.windFilter.type = 'bandpass'; this.windFilter.Q.value = 0.8; this.windFilter.frequency.value = 500;
    const wn = c.createBufferSource(); wn.buffer = this.noise; wn.loop = true;
    wn.connect(this.windFilter); this.windFilter.connect(this.windGain); this.windGain.connect(this.sfxBus); wn.start();
    this.rainGain = c.createGain(); this.rainGain.gain.value = 0;
    const rf = c.createBiquadFilter(); rf.type = 'highpass'; rf.frequency.value = 1800;
    const rn = c.createBufferSource(); rn.buffer = this.noise; rn.loop = true; rn.playbackRate.value = 0.7;
    rn.connect(rf); rf.connect(this.rainGain); this.rainGain.connect(this.sfxBus); rn.start();
    this.setVolumes(this.music, this.sfx);
    this.nextBeat = c.currentTime + 0.1;
    this.beat = 0;
    this.musicOn = true;
  }

  impulse(sec, decay) {
    const c = this.ctx, n = c.sampleRate * sec, b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay);
    }
    return b;
  }
  noiseBuffer(sec) {
    const c = this.ctx, n = c.sampleRate * sec, b = c.createBuffer(1, n, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  setVolumes(music, sfx) {
    this.music = music; this.sfx = sfx;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.musicBus.gain.setTargetAtTime(music * 0.55, t, 0.1);
    this.sfxBus.gain.setTargetAtTime(sfx * 0.9, t, 0.05);
  }
  setTheme(d) { this.theme = d; this.noteIdx = 0; }
  setRain(on) { if (this.ctx) this.rainGain.gain.setTargetAtTime(on ? 0.09 : 0, this.ctx.currentTime, 0.8); }

  // ---------- primitives ----------
  tone({ f = 440, type = 'sine', a = 0.005, d = 0.3, v = 0.3, to = null, bus = 'sfx', rev = 0.2, when = 0, f2 = null, q = 0 }) {
    const c = this.ctx; if (!c) return;
    const t = Math.max(c.currentTime, when || c.currentTime);
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + a + d);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    let node = o;
    if (f2) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = f2; fl.Q.value = q; o.connect(fl); node = fl; }
    node.connect(g);
    g.connect(bus === 'music' ? this.musicBus : this.sfxBus);
    if (rev) { const r = c.createGain(); r.gain.value = rev; g.connect(r); r.connect(this.reverb); }
    o.start(t); o.stop(t + a + d + 0.05);
  }
  noiseHit({ f = 1000, type = 'bandpass', q = 1, a = 0.005, d = 0.2, v = 0.3, to = null, rev = 0.1, when = 0 }) {
    const c = this.ctx; if (!c) return;
    const t = Math.max(c.currentTime, when || c.currentTime);
    const s = c.createBufferSource(); s.buffer = this.noise;
    s.playbackRate.value = 0.8 + Math.random() * 0.4;
    const fl = c.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
    if (to) fl.frequency.exponentialRampToValueAtTime(to, t + a + d);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    s.connect(fl); fl.connect(g); g.connect(this.sfxBus);
    if (rev) { const r = c.createGain(); r.gain.value = rev; g.connect(r); r.connect(this.reverb); }
    s.start(t, Math.random() * 1.5); s.stop(t + a + d + 0.05);
  }
  bell(m, when, v = 0.22) {
    const f = mtof(m);
    this.tone({ f, type: 'sine', a: 0.004, d: 1.8, v, rev: 0.7, when });
    this.tone({ f: f * 2.0, type: 'sine', a: 0.002, d: 0.6, v: v * 0.35, rev: 0.6, when });
    this.tone({ f: f * 3.01, type: 'triangle', a: 0.002, d: 0.25, v: v * 0.18, rev: 0.5, when });
  }

  quant() {
    // Next 16th note on the music grid, so bells land on the beat.
    if (!this.ctx) return 0;
    const s16 = 60 / this.bpm / 4;
    const now = this.ctx.currentTime;
    const base = this.nextBeat - s16 * 4;
    const k = Math.ceil((now + 0.015 - base) / s16);
    return base + k * s16;
  }

  // ---------- game sounds ----------
  play(name, o = {}) {
    if (!this.ctx) return;
    switch (name) {
      case 'grab':
        this.noiseHit({ f: 2400, to: 700, q: 2, d: 0.08, v: 0.25 });
        this.tone({ f: 180, to: 90, type: 'triangle', d: 0.1, v: 0.25, rev: 0 });
        break;
      case 'miss':
        this.noiseHit({ f: 900, to: 400, q: 1, d: 0.12, v: 0.12 });
        break;
      case 'release':
        this.noiseHit({ f: 600, to: 1800, q: 0.7, a: 0.02, d: 0.18, v: 0.13 });
        break;
      case 'jump':
        this.tone({ f: 300, to: 520, type: 'triangle', d: 0.1, v: 0.12, rev: 0.05 });
        break;
      case 'burst':
        this.noiseHit({ f: 500, to: 4000, q: 1.5, a: 0.01, d: 0.25, v: 0.3, rev: 0.3 });
        this.tone({ f: 220, to: 880, type: 'sawtooth', d: 0.18, v: 0.08, f2: 2200, rev: 0.3 });
        break;
      case 'land':
        this.noiseHit({ f: 260, type: 'lowpass', q: 0.5, d: 0.08, v: Math.min(0.35, 0.08 + (o.v || 0) * 0.015), rev: 0 });
        break;
      case 'step':
        this.noiseHit({ f: 1800, q: 3, d: 0.03, v: 0.05, rev: 0 });
        break;
      case 'ignite': {
        const K = KEYS[this.theme];
        const n = this.noteIdx++;
        const deg = n % 5, oct = Math.floor(n / 5) % 3;
        const m = K.root + 12 + K.scale[deg] + oct * 12;
        const when = this.quant();
        this.bell(m, when, 0.24);
        this.noiseHit({ f: 3000, to: 900, q: 0.8, a: 0.005, d: 0.35, v: 0.18, rev: 0.3 });
        this.tone({ f: 90, to: 55, type: 'sine', d: 0.25, v: 0.3, rev: 0 });
        break;
      }
      case 'relight':
        this.bell(KEYS[this.theme].root + 24 + KEYS[this.theme].scale[(this.noteIdx + 2) % 5], this.quant(), 0.08);
        break;
      case 'snap':
        this.noiseHit({ f: 5000, q: 4, d: 0.12, v: 0.25, rev: 0.4 });
        this.tone({ f: 2600, to: 1800, type: 'square', d: 0.05, v: 0.05, f2: 6000 });
        this.tone({ f: 3400, to: 2100, type: 'square', d: 0.07, v: 0.04, f2: 6000, when: this.ctx.currentTime + 0.03 });
        break;
      case 'death':
        this.noiseHit({ f: 1200, to: 120, q: 0.8, a: 0.01, d: 0.6, v: 0.35, rev: 0.4 });
        this.tone({ f: 160, to: 40, type: 'sine', d: 0.5, v: 0.35, rev: 0.2 });
        break;
      case 'respawn':
        this.tone({ f: 330, to: 660, type: 'sine', a: 0.05, d: 0.3, v: 0.12, rev: 0.5 });
        break;
      case 'checkpoint':
        this.bell(KEYS[this.theme].root + 24, this.quant(), 0.1);
        this.bell(KEYS[this.theme].root + 31, this.quant() + 0.08, 0.08);
        break;
      case 'thunder':
        this.noiseHit({ f: 300, type: 'lowpass', q: 0.3, a: 0.05, d: 2.5, v: 0.4, to: 80, rev: 0.6, when: this.ctx.currentTime + 0.2 + Math.random() * 0.5 });
        break;
      case 'finish': {
        const K = KEYS[this.theme], t = this.ctx.currentTime + 0.05;
        [0, 7, 12, 15, 19, 24].forEach((iv, i) => this.bell(K.root + 12 + iv, t + i * 0.11, 0.2));
        for (const iv of [0, 7, 12, 16]) this.tone({ f: mtof(K.root + iv), type: 'sawtooth', a: 0.6, d: 3.5, v: 0.05, f2: 1400, bus: 'music', rev: 0.8, when: t });
        this.noiseHit({ f: 400, to: 6000, q: 0.6, a: 0.6, d: 1.2, v: 0.15, rev: 0.7 });
        break;
      }
      case 'ui':
        this.tone({ f: 880, type: 'sine', d: 0.06, v: 0.08, rev: 0.1 });
        break;
      case 'uiok':
        this.tone({ f: 660, type: 'sine', d: 0.08, v: 0.09, rev: 0.2 });
        this.tone({ f: 990, type: 'sine', d: 0.12, v: 0.08, rev: 0.2, when: this.ctx.currentTime + 0.06 });
        break;
      case 'star':
        this.bell(KEYS[this.theme].root + 24 + (o.i || 0) * 4, this.ctx.currentTime, 0.16);
        break;
    }
  }

  // Position inside the current eighth note, 0..1 (0 = on the grid).
  eighthPhase() {
    if (!this.ctx || !this.nextBeat) return 0.5;
    const len = 60 / this.bpm / 2;
    const ph = ((this.ctx.currentTime - (this.nextBeat - len * 2)) / len) % 1;
    return ph < 0 ? ph + 1 : ph;
  }
  harmony(n) {
    const K = KEYS[this.theme];
    const t = this.quant();
    this.bell(K.root + 24 + K.scale[(n + 2) % 5], t, 0.1);
    this.bell(K.root + 31 + K.scale[(n + 4) % 5] - 7, t + 0.02, 0.07);
  }

  // 1 on each beat, decaying to 0, for visuals that breathe with the music.
  beatPulse() {
    if (!this.ctx || !this.nextBeat) return 0;
    const len = 60 / this.bpm;
    const ph = ((this.ctx.currentTime - (this.nextBeat - len)) / len) % 1;
    return Math.exp(-Math.max(0, ph) * 5);
  }

  update(dt, speed, wind, attached, paused) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const v = paused ? 0 : Math.min(0.22, Math.max(0, speed - 5) * 0.012 + (wind ? 0.08 : 0));
    this.windGain.gain.setTargetAtTime(v, t, 0.15);
    this.windFilter.frequency.setTargetAtTime(300 + speed * 60, t, 0.2);
    // Generative music scheduler.
    if (!this.musicOn) return;
    const K = KEYS[this.theme];
    const beatLen = 60 / this.bpm;
    while (this.nextBeat < t + 0.2) {
      const b = this.beat;
      const bar = Math.floor(b / 4) % 4;
      const chord = K.prog[bar];
      if (b % 4 === 0) {
        for (const iv of chord) {
          const f = mtof(K.root - 12 + iv + 12);
          this.tone({ f, type: 'sawtooth', a: 1.2, d: beatLen * 4, v: 0.035, f2: 700 + 300 * Math.sin(b * 0.1), q: 1, bus: 'music', rev: 0.7, when: this.nextBeat });
          this.tone({ f: f * 1.006, type: 'sawtooth', a: 1.2, d: beatLen * 4, v: 0.03, f2: 700, bus: 'music', rev: 0.7, when: this.nextBeat });
        }
        this.tone({ f: mtof(K.root - 24 + chord[0]), type: 'sine', a: 0.3, d: beatLen * 3.8, v: 0.12, bus: 'music', rev: 0.1, when: this.nextBeat });
      }
      // Sparse pluck arpeggio, two 8ths per beat, some rests.
      for (let e = 0; e < 2; e++) {
        const seed = Math.sin((b * 2 + e) * 12.9898 + this.theme * 7) * 43758.5453;
        const r = seed - Math.floor(seed);
        if (r < 0.45) continue;
        const iv = chord[Math.floor(r * 10) % 3] + (r > 0.85 ? 12 : 0);
        this.tone({ f: mtof(K.root + 12 + iv), type: 'triangle', a: 0.005, d: 0.5, v: 0.045, f2: 2400, bus: 'music', rev: 0.6, when: this.nextBeat + e * beatLen / 2 });
      }
      this.nextBeat += beatLen;
      this.beat++;
    }
  }
}
