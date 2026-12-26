// Vincenzo's World: the Forest Band. Mushrooms and stump drums that play when you bounce on them or hit them with your hands, a howling totem with auto-tune,
// a beat machine and a loop recorder with four songs. Everything is made in code: no recordings and no microphone. Songs stay on this device.
// It is added on top of the map from world.js, like travel.js, so this file can be changed or taken out by itself.
import * as THREE from './lib/three.module.min.js';
import { groundY } from './world.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2, RAD = Math.PI / 180;
export const SPOT = { x: -8, z: 23, r: 9 }; // the middle of the stage. The band stands to the west of it
const SPOT_Y = groundY(SPOT.x, SPOT.z);
const at = (deg, r, h = 0) => { const a = deg * RAD, x = SPOT.x - Math.cos(a) * r, z = SPOT.z - Math.sin(a) * r; return V(x, groundY(x, z) + h, z); }; // 0 is straight ahead, plus is to the right
const KEY = 'canopy.band', LOOP = 64, SONGS = 4, MOST = 600; // a loop is four bars of sixteen steps
const SCALE = [60, 62, 64, 67, 69, 72, 74, 76]; // five-note scale, so that any two mushrooms sound good together
const TUNED = [48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76], ROOTS = [48, 45, 41, 43], hz = m => 440 * 2 ** ((m - 69) / 12);
const TINTS = ['#e8453f', '#ff8a2f', '#ffd23f', '#8fd14a', '#2fb5a8', '#3f9bff', '#8a5be0', '#ff5fa8'], DRUMS = ['kick', 'snare', 'hat', 'tom'], SKINS = ['#ff9a4d', '#ffe07a', '#a8ecc8', '#b79bf0'];
const VOICES = [['kalimba', 'Chimes'], ['marimba', 'Wood'], ['bubble', 'Bubbles'], ['choir', 'Choir']];
const BEATS = [{ name: 'No beat', bpm: 100 }, // one letter for every step: x is a hit
  { name: 'Stomp', bpm: 96, kick: 'x.....x.x.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', tom: '..............xx', bass: 'x.....x.x.....x.' },
  { name: 'Hip hop', bpm: 88, kick: 'x..x......x.....', snare: '....x.......x..x', hat: 'x.xxx.x.x.xxx.x.', bass: 'x..x......x...x.' },
  { name: 'Dance', bpm: 118, kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: '..x...x...x...x.' },
  { name: 'Jungle', bpm: 108, kick: 'x.....x...x.....', snare: '............x...', hat: 'x..x..x..x..x.x.', tom: '...x..x....x..x.', bass: 'x.....x.....x...' }];

class Disc { // a round solid with a flat top. Same questions as the shapes in world.js
  constructor(top, r, h, bounce) { this.c = top.clone(); this.r = r; this.h = h; this.br = r + h; this.bounce = bounce; this.off = null; }
  near(p, o) { const x = p.x - this.c.x, y = p.y - this.c.y, z = p.z - this.c.z, r = Math.hypot(x, z) || 1e-6, k = Math.min(1, this.r / r), dy = y - clamp(y, -this.h, 0); o.n.set(x - x * k, dy, z - z * k); const d = o.n.length(); if (d > 1e-6) { o.n.divideScalar(d); return d; }
    const up = -y, side = this.r - r; if (up <= side) { o.n.set(0, 1, 0); return -up; } o.n.set(x / r, 0, z / r); return -side; } }

// ---------- the sounds ----------
class Synth {
  constructor(ac) { this.ac = ac; this.out = ac.createGain(); const c = ac.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; this.out.connect(c).connect(ac.destination);
    const n = ac.sampleRate * 1.3 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; } const verb = ac.createConvolver(); verb.buffer = b; this.wet = ac.createGain(); this.wet.gain.value = .22; this.wet.connect(verb).connect(this.out);
    this.noise = ac.createBuffer(1, ac.sampleRate / 2 | 0, ac.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  env(t, vol, dur, wet = true) { const g = this.ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + dur); g.connect(this.out); if (wet) g.connect(this.wet); return g; }
  osc(type, f, t, dur, to) { const o = this.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(t + dur + .02); return o; }
  hiss(t, dur, vol, type, f) { const s = this.ac.createBufferSource(), q = this.ac.createBiquadFilter(); s.buffer = this.noise; q.type = type; q.frequency.value = f; s.connect(q).connect(this.env(t, vol, dur, false)); s.start(t); s.stop(t + dur + .02); }
  kalimba(f, t, v) { this.osc('sine', f, t, 1.2, this.env(t, .3 * v, 1.2)); this.osc('sine', f * 3, t, .3, this.env(t, .07 * v, .3)); this.osc('triangle', f * 2, t, .6, this.env(t, .06 * v, .6)); }
  marimba(f, t, v) { this.osc('sine', f, t, .55, this.env(t, .38 * v, .55)); this.osc('sine', f * 4, t, .12, this.env(t, .12 * v, .12)); this.osc('triangle', f, t, .1, this.env(t, .12 * v, .1)); }
  bubble(f, t, v) { const o = this.osc('sine', f * .5, t, .35, this.env(t, .34 * v, .35)); o.frequency.exponentialRampToValueAtTime(f, t + .06); o.frequency.exponentialRampToValueAtTime(f * 1.03, t + .3); this.osc('square', f, t + .03, .2, this.env(t + .03, .03 * v, .2)); }
  choir(f, t, v) { const s = this.sing(t, true); s.to(f, t); s.end(t + .42); }
  sing(t, tuned) { // a gorilla that sings: two buzzing notes through the shape of an open mouth. Tuned: jumps straight from note to note. Not tuned: slides and wobbles
    const { ac } = this, g = ac.createGain(), all = [], amp = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(tuned ? .5 : .6, t, .02); g.connect(this.out); g.connect(this.wet);
    for (const [f, q, k] of [[560, 7, 1], [1050, 9, .7], [2500, 10, .35]]) { const b = ac.createBiquadFilter(), m = ac.createGain(); b.type = 'bandpass'; b.frequency.setValueAtTime(f * .6, t); b.frequency.linearRampToValueAtTime(f, t + .09); b.Q.value = q; m.gain.value = k; amp.connect(b).connect(m).connect(g); }
    amp.gain.value = .55; const os = [[1, 0], [1, 9], [.5, -6]].map(([k, cents]) => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.detune.value = cents; o.connect(amp); o.start(t); all.push(o); return [o, k]; });
    if (!tuned) { const l = ac.createOscillator(), m = ac.createGain(); l.frequency.value = 5.5; m.gain.value = 45; l.connect(m); for (const [o] of os) m.connect(o.detune); l.start(t); all.push(l); }
    let first = true; return { g, tuned, until: t, to(f, when) { for (const [o, k] of os) { if (first) o.frequency.setValueAtTime(f * k, when); else o.frequency.setTargetAtTime(f * k, when, tuned ? .003 : .05); } first = false; }, end(when) { g.gain.cancelScheduledValues(when); g.gain.setTargetAtTime(0, when, .045); for (const o of all) o.stop(when + .4); } }; }
  drum(id, t, v = 1) { if (id === 'kick') { const o = this.osc('sine', 150, t, .32, this.env(t, .85 * v, .32, false)); o.frequency.exponentialRampToValueAtTime(48, t + .12); this.osc('triangle', 320, t, .03, this.env(t, .2 * v, .03, false)); }
    if (id === 'snare') { this.hiss(t, .17, .36 * v, 'highpass', 1500); const o = this.osc('triangle', 230, t, .12, this.env(t, .3 * v, .12)); o.frequency.exponentialRampToValueAtTime(150, t + .1); }
    if (id === 'hat') this.hiss(t, .055, .2 * v, 'highpass', 7000);
    if (id === 'tom') { const o = this.osc('sine', 260, t, .3, this.env(t, .5 * v, .3)); o.frequency.exponentialRampToValueAtTime(130, t + .2); } }
  bass(m, t) { this.osc('triangle', hz(m), t, .26, this.env(t, .3, .26, false)); this.osc('sine', hz(m - 12), t, .26, this.env(t, .25, .26, false)); }
}

// ---------- songs: { beat, voice, tune, ev: [step, kind, value, layer] }. Kinds: n a mushroom (with its sound), d a drum, h a howl ----------
const blank = () => ({ beat: 1, voice: 0, tune: true, ev: [] });
function tidy(o) { const s = blank(); if (!o || typeof o !== 'object') return s; s.beat = BEATS[o.beat] ? +o.beat : 1; s.voice = VOICES[o.voice] ? +o.voice : 0; s.tune = o.tune !== false; if (Array.isArray(o.ev)) s.ev = o.ev.filter(e => Array.isArray(e) && Number.isInteger(e[0]) && e[0] >= 0 && e[0] < LOOP && 'ndh'.includes(e[1]) && e[1] && Number.isFinite(e[2]) && Number.isFinite(e[3])).slice(0, MOST).map(e => e.slice(0, 5)); return s; }
const load = () => { let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch {} const list = Array.from({ length: SONGS }, (_, i) => tidy(o?.list?.[i])); return { on: list[o?.on] ? +o.on : 0, list }; };

// ---------- pictures on the buttons ----------
const ICONS = { rec: (c, on) => { c.beginPath(); on ? c.roundRect(94, 62, 68, 68, 8) : c.arc(128, 96, 40, 0, TAU); c.fill(); }, play: (c, on) => { c.beginPath(); if (on) c.roundRect(94, 62, 68, 68, 8); else { c.moveTo(102, 52); c.lineTo(102, 140); c.lineTo(174, 96); c.closePath(); } c.fill(); },
  undo: c => { c.beginPath(); c.arc(132, 100, 34, -2.4, 2); c.stroke(); c.beginPath(); c.moveTo(82, 92); c.lineTo(98, 48); c.lineTo(126, 86); c.closePath(); c.fill(); }, beat: c => { c.beginPath(); c.ellipse(128, 74, 48, 18, 0, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(80, 74); c.lineTo(88, 128); c.quadraticCurveTo(128, 148, 168, 128); c.lineTo(176, 74); c.stroke(); },
  sound: c => note(c, 128, 96, 1), tune: c => { c.beginPath(); c.moveTo(72, 128); for (const [x, y] of [[100, 128], [100, 98], [130, 98], [130, 74], [160, 74], [160, 52], [186, 52]]) c.lineTo(x, y); c.stroke(); } };
function note(c, x, y, s) { c.beginPath(); c.ellipse(x - 14 * s, y + 32 * s, 19 * s, 14 * s, -.35, 0, TAU); c.fill(); c.fillRect(x - s, y - 46 * s, 8 * s, 78 * s); c.beginPath(); c.moveTo(x - s, y - 46 * s); c.quadraticCurveTo(x + 40 * s, y - 30 * s, x + 30 * s, y + 4 * s); c.quadraticCurveTo(x + 26 * s, y - 18 * s, x - s, y - 20 * s); c.fill(); }
const sheet = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { cv, c: cv.getContext('2d'), t }; };

export class Band {
  constructor(scene, world, me, kit) { // kit: audio() the running sound or null, playing() is the player walking around, touch, calm, view the canvas, camera
    Object.assign(this, { scene, me, kit, tip: null, told: new Set(), pads: [], t: 0, hand: null, held: null, abs: 0, next: 0, on: false, rec: false, layer: 0, synth: null, flash: [], count: 0, wasIn: false, dirty: 0, ghost: null, aimed: null }); this.book = load();
    this.group = new THREE.Group(); scene.add(this.group); this.spawn = [SPOT.x + 1.7, groundY(SPOT.x + 1.7, SPOT.z), SPOT.z, Math.PI / 2];
    const solids = [];
    const r = world.raise(K => { // the parts that stand still
      const log = '#8a5a35', pale = '#d8ccb4';
      SCALE.forEach((_, i) => { const p = this.shroomAt(i), y = groundY(p.x, p.z), h = p.y - y; K.shape(new THREE.CylinderGeometry(.17, .26, h, 8), pale, new THREE.Matrix4().setPosition(p.x, y + h / 2 - .1, p.z)); });
      DRUMS.forEach((_, i) => { const p = this.drumAt(i), y = groundY(p.x, p.z), h = p.y - y + .3; K.shape(new THREE.CylinderGeometry(.44, .52, h, 10), log, new THREE.Matrix4().setPosition(p.x, p.y - .06 - h / 2, p.z)); });
      for (const [a, b] of [[-44, 44], [46, 88]]) { const A = at(a, 6.5, -.3), B = at(b, 6.5, -.3), top = 3.05 + SPOT_Y; for (const p of [A, B]) K.post(p, V(p.x, top + .25, p.z), .2, .16); for (const p of [A, B]) K.rod(p, V(p.x, top + .3, p.z), .19, log); const n = 5; for (let i = 0; i < n; i++) { const P = at(a + (b - a) * i / n, 6.5), Q = at(a + (b - a) * (i + 1) / n, 6.5); K.rod(V(P.x, top, P.z), V(Q.x, top, Q.z), .13, K.COL.wood); } for (const p of [A, B]) K.lantern(V(p.x, top + .75, p.z), '#ffb84d'); }
      const t = this.totemAt(); K.post(V(t.x, t.y - 2.4, t.z), V(t.x, t.y + .5, t.z), .62); K.shape(new THREE.CylinderGeometry(.55, .75, 1.9, 9), log, new THREE.Matrix4().setPosition(t.x, t.y - 1.35, t.z));
    }); this.group.add(r.group); solids.push(...r.solids);
    const mat = (color, glow = .12) => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: glow, flatShading: true }), cap = new THREE.SphereGeometry(1, 14, 6, 0, TAU, 0, Math.PI / 2), dot = new THREE.CircleGeometry(.09, 8), white = new THREE.MeshBasicMaterial({ color: '#fff6dc', side: THREE.DoubleSide });
    SCALE.forEach((_, i) => { const top = this.shroomAt(i), q = .78 - i * .025, o = new THREE.Group(), m = mat(TINTS[i]), c = new THREE.Mesh(cap, m); c.scale.set(q, .42, q); o.position.copy(top).y -= .42; o.add(c); for (let k = 0; k < 6; k++) { const a = k * 2.4, e = k ? .45 + (k % 2) * .25 : 0, d = new THREE.Mesh(dot, white), n = V(Math.cos(a) * e / q, Math.sqrt(1 - e * e) / .42, Math.sin(a) * e / q).normalize(); d.position.set(Math.cos(a) * e * q, .42 * Math.sqrt(1 - e * e), Math.sin(a) * e * q).addScaledVector(n, .012); d.quaternion.setFromUnitVectors(V(0, 0, 1), n); o.add(d); }
      this.group.add(o); const s = new Disc(top, q * .92, .32, 9); solids.push(s); this.pads.push({ kind: 'n', i, o, m, s, hit: top.clone().add(V(0, -.12, 0)), r: q * .95, top, sq: 0, run: () => this.play('n', i) }); });
    DRUMS.forEach((id, i) => { const top = this.drumAt(i), m = mat(SKINS[i]), o = new THREE.Mesh(new THREE.CylinderGeometry(.5, .47, .12, 14), m); o.position.copy(top).y -= .06; this.group.add(o); const s = new Disc(top, .48, .5, 5); solids.push(s); this.pads.push({ kind: 'd', i, o, m, s, hit: top.clone().add(V(0, -.05, 0)), r: .55, top, sq: 0, run: () => this.play('d', i) }); });
    // the totem: a carved gorilla head with a mouth that opens
    { const p = this.totemAt(), o = new THREE.Group(), box = (w, h, d, x, y, z, c, g = .06) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, g)); m.position.set(x, y, z); o.add(m); return m; }; o.position.copy(p); o.lookAt(SPOT.x, p.y, SPOT.z); this.group.add(o);
      box(1.3, 1.25, .95, 0, 0, 0, '#5a4a7a'); box(1.45, .22, .5, 0, .34, .4, '#443660'); box(1.05, .5, .3, 0, -.3, .5, '#c9a6e8'); for (const s of [-1, 1]) { box(.26, .2, .1, s * .3, .12, .5, '#fff6dc', .5); box(.1, .12, .06, s * .28, .12, .57, '#20202c'); box(.22, .4, .3, s * .75, .1, 0, '#c9a6e8'); } box(.5, .35, .5, 0, .78, 0, '#ffd23f', .3); this.mouth = box(.6, .1, .12, 0, -.32, .64, '#8c2340', .3);
      this.pads.push({ kind: 'h', i: 0, o, m: this.mouth.material, hit: p.clone(), r: .95, top: p.clone().add(V(0, 1, 0)), sq: 0, hold: true }); }
    // the buttons
    const disc = new THREE.CylinderGeometry(.6, .6, .16, 22).rotateX(Math.PI / 2), face = new THREE.PlaneGeometry(1.12, 1.12), knob = (deg, id, color, run) => { const p = at(deg, 6.3); p.y = SPOT_Y + 2.15; const o = new THREE.Group(), m = mat(color, .25), s = sheet(256, 256), l = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map: s.t, transparent: true, depthWrite: false })); o.position.copy(p); o.lookAt(SPOT.x, p.y - .3, SPOT.z); l.position.z = .09; o.add(new THREE.Mesh(disc, m), l); this.group.add(o); const b = { kind: 'b', id, o, m, s, base: color, hit: p, r: .66, top: p, sq: 0, run }; this.pads.push(b); return b; };
    this.b = { rec: knob(-7, 'rec', '#e8302f', () => this.record()), play: knob(7, 'play', '#2f9e4f', () => this.toggle()), undo: knob(-21, 'undo', '#6b7a8f', () => this.undo()), beat: knob(21, 'beat', '#ff8a2f', () => { this.song.beat = (this.song.beat + 1) % BEATS.length; this.keep(); if (!this.on && this.song.beat) this.toggle(); }), sound: knob(35, 'sound', '#3f7fe8', () => { this.song.voice = (this.song.voice + 1) % VOICES.length; this.keep(); [0, 2, 4].forEach((n, k) => this.sound('n', n, this.now() + k * .11, this.song.voice)); }), tune: knob(-35, 'tune', '#8a5be0', () => { this.song.tune = !this.song.tune; this.keep(); }) };
    this.shells = Array.from({ length: SONGS }, (_, i) => knob(52 + i * 11, 's' + i, TINTS[(i * 2 + 2) % 8], () => this.pick(i)));
    this.lamps = Array.from({ length: 4 }, (_, i) => { const p = at(-9 + i * 6, 6.3), m = new THREE.Mesh(new THREE.OctahedronGeometry(.13), new THREE.MeshBasicMaterial({ color: '#7a6a4a' })); p.y = SPOT_Y + 3.45; m.position.copy(p); this.group.add(m); return m; });
    // the name over the stage, notes that float up, and the ring that shows what the mouse is pointing at
    { const s = sheet(640, 128), c = s.c; c.font = '800 64px Grandstander, system-ui, sans-serif'; c.fillStyle = '#173b2c'; c.beginPath(); c.roundRect(90, 8, 460, 104, 52); c.fill(); c.fillStyle = '#ffb84d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Forest Band', 320, 64); this.sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: s.t, fog: false, depthTest: false, sizeAttenuation: false, transparent: true })); this.sign.position.set(SPOT.x - 3, SPOT_Y + 9, SPOT.z); scene.add(this.sign); }
    { const s = sheet(128, 128); s.c.fillStyle = '#fff'; note(s.c, 64, 64, .9); this.puffs = Array.from({ length: 24 }, () => { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: s.t, transparent: true, depthWrite: false })); p.visible = false; p.life = 0; this.group.add(p); return p; }); this.puff = 0; }
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 6, 28), new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true, opacity: .85 })); this.ring.renderOrder = 5; this.ring.visible = false; this.group.add(this.ring);
    world.solids.push(...solids); this.solids = solids; this.tempo(); this.paint(); document.fonts?.ready?.then(() => { this.painted = ''; this.paint(); });
    // hands: a tap or a click on an instrument hits it. The first finger or button that hits the totem holds the howl
    kit.view.addEventListener('pointerdown', e => { if (!this.near || !kit.playing()) return; const locked = document.pointerLockElement === kit.view; if (!locked && e.pointerType !== 'mouse' && e.clientX < innerWidth * .34 && e.clientY > innerHeight * .6) return; // that corner is for the walking thumb
      const p = this.point(locked ? 0 : e.clientX / innerWidth * 2 - 1, locked ? 0 : 1 - e.clientY / innerHeight * 2); if (!p) return; this.strike(p, e.pointerId); if (locked) e.stopImmediatePropagation(); }, { capture: true });
    const up1 = e => { if (this.held && this.held.by === e.pointerId) this.hush(); }; addEventListener('pointerup', up1); addEventListener('pointercancel', up1); addEventListener('blur', () => this.hush());
    addEventListener('keydown', e => { if (!this.near || !kit.playing() || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; const n = /^Digit([1-8])$/.exec(e.code), d = ['KeyZ', 'KeyX', 'KeyC', 'KeyV'].indexOf(e.code), p = n ? this.pads.find(q => q.kind === 'n' && q.i === n[1] - 1) : d >= 0 ? this.pads.find(q => q.kind === 'd' && q.i === d) : e.code === 'KeyH' ? this.pads.find(q => q.kind === 'h') : null; if (p) this.strike(p, 'key'); });
    addEventListener('keyup', e => { if (e.code === 'KeyH' && this.held?.by === 'key') this.hush(); }); }
  shroomAt(i) { return at(-80 + i * 160 / 7, 4.5, .72 + i * .06); }
  drumAt(i) { return at(-45 + i * 30, 2.1, .3); }
  totemAt() { const p = at(-62, 6.3); p.y = SPOT_Y + 2.1; return p; }
  get song() { return this.book.list[this.book.on]; }
  get beat() { return BEATS[this.song.beat]; }
  get step16() { return 15 / this.beat.bpm; } // seconds in one step
  now() { return this.synth ? this.synth.ac.currentTime + .004 : 0; }
  audio() { const ac = this.kit.audio(); if (ac && !this.synth) this.synth = new Synth(ac); return ac ? this.synth : null; }
  say(k, big, small) { if (this.told.has(k)) return; this.told.add(k); this.tip = [big, small]; }
  tempo() { const b = 60 / this.beat.bpm; for (const p of this.pads) if (p.s) p.s.bounce = 8.5 * b * (p.kind === 'n' ? 2 : 1); } // a bounce lasts two beats on a mushroom and one on a drum, so hopping keeps time
  keep() { this.dirty = .8; this.tempo(); this.paint(); }
  save() { this.dirty = 0; try { localStorage.setItem(KEY, JSON.stringify({ on: this.book.on, list: this.book.list.map(s => ({ ...s, ev: s.ev.map(e => e.slice(0, 5)) })) })); } catch {} }

  // ---------- playing ----------
  point(x, y) { const ray = this.caster ||= new THREE.Raycaster(); ray.setFromCamera({ x, y }, this.kit.camera); let best = null, bt = 1; const d = V(); for (const p of this.pads) { d.copy(p.hit).sub(ray.ray.origin); const t = d.dot(ray.ray.direction); if (t < .2 || t > 11) continue; const miss = (d.lengthSq() - t * t) / (p.r * p.r); if (miss < bt) { best = p; bt = miss; } } return best; }
  strike(p, by) { const c = this.kit.camera, right = V(1, 0, 0).applyQuaternion(c.quaternion), i = p.hit.clone().sub(c.position).dot(right) > 0 ? 1 : 0; this.hand = { i, at: p.top, t: .16, hold: !!p.hold }; if (p.hold) { this.hush(); this.held = { by, voice: null, last: null }; this.say('howl', 'Howl!', 'Keep holding and look up and down to sing'); return; } p.sq = 1; p.run(); }
  reach(h, i, eye) { const q = this.hand; if (!q || q.i !== i) return; const d = q.at.clone().sub(eye), l = d.length(); h.goal.copy(eye).addScaledVector(d, Math.min(1.75, l) / l); } // the gorilla's own hand flies to what it hits
  sound(kind, v, t, extra) { const s = this.audio(); if (!s) return; if (kind === 'n') s[VOICES[extra ?? this.song.voice][0]](hz(SCALE[v]), t, 1); else if (kind === 'd') s.drum(DRUMS[v], t); }
  play(kind, i) { this.sound(kind, i, this.now()); this.write(kind, i, kind === 'n' ? this.song.voice : 0); this.toss(kind, i); if (!this.audio()) this.say('mute', 'Turn the sound on', 'Tap Sound off at the top so you can hear the band'); else if (++this.count === 8) this.say('rec', 'Sounds great!', 'Hit the red button to record a song'); }
  place() { return this.abs - (this.next - this.now()) / this.step16; } // where the loop is now, in steps
  write(kind, v, extra) { if (!this.on || !this.rec) return; const p = Math.round(this.place()); if (p < 0 || this.song.ev.length >= MOST) return; const e = [p % LOOP, kind, v, this.layer, extra]; if (this.song.ev.some(q => q[0] === e[0] && q[1] === kind && (kind === 'h' || q[2] === v) && q[3] === e[3])) return; e.skip = p; this.song.ev.push(e); this.dirty = .8; }
  toss(kind, i) { const p = this.pads.find(q => q.kind === kind && q.i === i); if (!p) return; p.sq = 1; const s = this.puffs[this.puff++ % this.puffs.length]; s.position.copy(p.top).add(V((Math.random() - .5) * .4, .3, (Math.random() - .5) * .4)); s.material.color.set(kind === 'n' ? TINTS[i] : kind === 'd' ? SKINS[i] : '#e0ccff'); s.life = 1; s.visible = true; }
  hush() { if (!this.held) return; this.held.voice?.end(this.now()); this.held = null; if (this.hand?.hold) this.hand = null; }
  howl() { const h = this.held, s = this.audio(); if (!h || !s) return; const raw = 48 + clamp((this.me.pitch + .4) / 1, 0, 1) * 28, tuned = this.song.tune, m = tuned ? TUNED.reduce((a, b) => Math.abs(b - raw) < Math.abs(a - raw) ? b : a) : raw, t = this.now(); if (h.voice && h.voice.tuned !== tuned) { h.voice.end(t); h.voice = null; h.last = null; } h.voice ||= s.sing(t, tuned); if (h.last === null || Math.abs(h.last - m) > .05) { h.voice.to(hz(m), t); if (tuned && h.last !== null) this.toss('h', 0); h.last = m; } this.write('h', Math.round(m * 10) / 10, tuned ? 1 : 0); }

  // ---------- the recorder ----------
  start(from) { const s = this.audio(); if (!s) { this.say('mute', 'Turn the sound on', 'Tap Sound off at the top so you can hear the band'); return false; } this.on = true; this.abs = from; this.next = this.now() + .08; for (const e of this.song.ev) e.skip = null; return true; }
  stop() { this.on = this.rec = false; this.flash.length = 0; this.ghost?.end(this.now()); this.ghost = null; this.save(); }
  toggle() { if (this.on) this.stop(); else this.start(0); this.paint(); }
  record() { if (this.rec) { this.rec = false; this.save(); this.say('done', 'Song saved!', 'It keeps playing. Record again to add more on top'); } else if (this.on || this.start(-16)) { this.rec = true; this.layer = this.song.ev.reduce((a, e) => Math.max(a, e[3]), 0) + 1; this.say('go', this.abs < 0 ? 'Get ready...' : 'Recording!', 'Play anything. It loops, so you can keep adding'); } this.paint(); }
  undo() { const ev = this.song.ev; if (!ev.length) return this.say('empty', 'Nothing to undo', 'Record something first'); const top = ev.reduce((a, e) => Math.max(a, e[3]), 0); this.song.ev = ev.filter(e => e[3] !== top); this.keep(); }
  pick(i) { if (i === this.book.on) return; const go = this.on; if (go) this.stop(); this.save(); this.book.on = i; this.keep(); if (go || this.song.ev.length) this.start(0); this.say('song' + i, 'Song ' + (i + 1), this.song.ev.length ? 'Here it comes!' : 'A fresh song. Hit the red button to start'); this.paint(); }
  schedule() { const s = this.synth, ac = this.kit.audio(); if (!this.on || !s || !ac) return; const now = ac.currentTime; if (this.next < now - .15) this.next = now + .05; // after a menu it simply goes on
    while (this.next < now + .16) { const t = Math.max(this.next, now), a = this.abs, k = ((a % 16) + 16) % 16, B = this.beat;
      if (a < 0) { if (a % 4 === 0) { s.drum('tom', t); this.flash.push([t, 'beat', k / 4]); } }
      else { const at = a % LOOP; if (at === 0 && a && this.rec && this.song.ev.some(e => e[3] === this.layer)) this.layer++;
        for (const id of DRUMS) if (B[id]?.[k] === 'x') s.drum(id, t, .6); if (B.bass?.[k] === 'x') s.bass(ROOTS[at >> 4], t); if (this.rec && !B.kick && k % 4 === 0) s.drum('hat', t, .8); if (k % 4 === 0) this.flash.push([t, 'beat', k / 4]);
        let sung = null; for (const e of this.song.ev) { if (e[0] !== at || e.skip === a) continue; if (e[1] === 'h') { sung = e; continue; } this.sound(e[1], e[2], t, e[4]); this.flash.push([t, e[1], e[2]]); }
        if (sung && !(this.held && this.rec)) { const g = this.ghost, tuned = !!sung[4]; if (!g || g.tuned !== tuned) { g?.end(t); this.ghost = s.sing(t, tuned); } this.ghost.to(hz(sung[2]), t); if (this.ghost.last !== sung[2]) this.flash.push([t, 'h', 0]); this.ghost.last = sung[2]; } else if (this.ghost) { this.ghost.end(t); this.ghost = null; } }
      this.abs++; this.next += this.step16; } }

  // ---------- every step and every picture ----------
  step(dt, me) { const d = Math.hypot(me.p.x - SPOT.x, me.p.z - SPOT.z); this.far = d; this.near = d < SPOT.r && me.p.y < SPOT_Y + 9; if (this.near && !this.wasIn) this.say('hello', 'Forest Band', this.kit.touch ? 'Bounce on the mushrooms, or tap them with your hands' : 'Bounce on the mushrooms, or click them. Keys 1 to 8 work too'); if (!this.near) this.hush(); this.wasIn = this.near;
    if (this.near && !me.grounded && !me.held && me.air > .05) { // in the air: a little help to come down on the mushroom he is heading for
      let b = null, bd = 9, T = 0; const vx = me.v.x, vz = me.v.z, sp = Math.hypot(vx, vz) || 1e-6; for (const p of this.pads) if (p.kind === 'n') { const h = me.p.y - .45 - p.top.y, in2 = me.v.y ** 2 + 34 * h; if (in2 < 0 || h < -1.2 || h > 5) continue; const t = Math.max((me.v.y + Math.sqrt(in2)) / 17, .12), dx = p.top.x - me.p.x, dz = p.top.z - me.p.z, ahead = (dx * vx + dz * vz) / sp, side = Math.abs(dx * vz - dz * vx) / sp, land = Math.hypot(vx * t - dx, vz * t - dz);
        const q = land < 1.7 && me.v.y < 4 ? land : sp > 3 && ahead > .3 && ahead < 4.6 && side < .85 && ahead < sp * t ? 2 + ahead : 99; if (q < bd) { b = p; bd = q; T = t; } } // he would land on it, or fly right over it
      if (b) { const k = 1 - Math.exp(-9 * dt); me.v.x += ((b.top.x - me.p.x) / T - me.v.x) * k; me.v.z += ((b.top.z - me.p.z) / T - me.v.z) * k; } }
    if (this.near) for (let i = me.events.length - 1; i >= 0; i--) if (me.events[i] === 'boing') { let b = null, bd = 1.5; for (const p of this.pads) if (p.s) { const q = Math.hypot(me.p.x - p.top.x, me.p.z - p.top.z); if (q < bd && Math.abs(me.p.y - p.top.y) < 1.2) { b = p; bd = q; } } if (b) { me.events.splice(i, 1); b.run(); } } }
  draw(dt, camera) { this.t += dt; const far = this.far ?? 99, show = Math.hypot(camera.position.x - SPOT.x, camera.position.z - SPOT.z) < 75, calm = this.kit.calm; this.group.visible = show; this.sign.visible = show && this.kit.playing() && far > 13; const k = camera.aspect < 1 ? .36 : .27; this.sign.scale.set(k, k / 5, 1);
    if (this.synth) { const v = clamp(1 - (far - 10) / 32, 0, 1) * .8; this.synth.out.gain.setTargetAtTime(this.kit.audio() ? v : 0, this.synth.ac.currentTime, .1); if (this.on && far > 46) { this.stop(); this.paint(); } } // the song gets quieter as you walk away
    if (this.held) { if (this.kit.playing()) this.howl(); else this.hush(); } this.schedule(); if (this.dirty > 0 && (this.dirty -= dt) <= 0) this.save(); if (this.hand && !this.hand.hold && (this.hand.t -= dt) <= 0) this.hand = null;
    const now = this.synth ? this.synth.ac.currentTime : 0; for (let i = 0; i < this.flash.length; i++) { const [t, kind, v] = this.flash[i]; if (t > now) continue; this.flash.splice(i--, 1); if (kind === 'beat') this.lamps.forEach((l, j) => l.material.color.set(j === v ? this.rec ? '#ff5a36' : '#ffe45c' : '#7a6a4a')); else this.toss(kind, v); }
    if (!this.on && this.lit) this.lamps.forEach(l => l.material.color.set('#7a6a4a')); this.lit = this.on; if (!show) return;
    this.aimed = !this.kit.touch && this.near && this.kit.playing() && document.pointerLockElement === this.kit.view ? this.point(0, 0) : null; this.ring.visible = !!this.aimed; if (this.aimed) { this.ring.position.copy(this.aimed.hit); this.ring.quaternion.copy(camera.quaternion); this.ring.scale.setScalar(this.aimed.r * 1.08); }
    for (const p of this.pads) { p.sq *= Math.exp(-6 * dt); const s = p.sq * (calm ? .4 : 1); if (p.kind === 'n') { p.o.scale.set(1 + s * .16, 1 - s * .45, 1 + s * .16); p.m.emissiveIntensity = .12 + p.sq * .8; } else if (p.kind === 'd') { p.o.scale.set(1 + s * .12, 1, 1 + s * .12); p.m.emissiveIntensity = .12 + p.sq * .8; } else if (p.kind === 'b') { p.o.scale.setScalar(1 - s * .14); p.m.emissiveIntensity = p.id === 'rec' && this.rec ? .5 + .4 * Math.sin(this.t * 6) : .25 + p.sq * .5; } }
    const open = this.held || this.ghost ? 1 : 0; this.gape = (this.gape || 0) + (open - (this.gape || 0)) * (1 - Math.exp(-16 * dt)); this.mouth.scale.y = 1 + this.gape * 3.2;
    for (const s of this.puffs) if (s.life > 0) { s.life -= dt * .8; s.position.y += dt * 1.3; s.position.x += calm ? 0 : Math.sin(this.t * 5 + s.id) * dt * .4; s.material.opacity = clamp(s.life * 1.6, 0, 1); s.scale.setScalar(.42); s.visible = s.life > 0; } }
  paint() { const { song } = this, words = { rec: [this.rec ? 'Recording' : 'Record', this.rec], play: [this.on ? 'Stop' : 'Play', this.on], undo: ['Undo'], beat: [this.beat.name], sound: [VOICES[song.voice][1]], tune: [song.tune ? 'Auto-tune' : 'Tune off'] }, key = JSON.stringify([words, this.book.on, this.book.list.map(s => !!s.ev.length)]); if (key === this.painted) return; this.painted = key;
    const word = (c, w, y, size) => { c.textAlign = 'center'; c.textBaseline = 'middle'; do c.font = `800 ${size}px Grandstander, system-ui, sans-serif`; while (c.measureText(w).width > 206 && (size -= 2) > 20); c.fillText(w, 128, y); }, wipe = b => { const c = b.s.c; c.clearRect(0, 0, 256, 256); c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = 13; c.lineCap = c.lineJoin = 'round'; c.shadowColor = 'rgba(10,20,30,.55)'; c.shadowBlur = 8; b.s.t.needsUpdate = true; return c; };
    for (const id in words) { const b = this.b[id], c = wipe(b), [w, on] = words[id]; ICONS[id](c, on); word(c, w, 180, 44); } this.b.tune.m.color.set(song.tune ? '#8a5be0' : '#77718a'); this.b.tune.m.emissive.set(song.tune ? '#8a5be0' : '#77718a');
    this.shells.forEach((b, i) => { const c = wipe(b), full = this.book.list[i].ev.length; word(c, 'Song ' + (i + 1), 100, 58); if (full) for (const x of [84, 128, 172]) note(c, x, 168, .55); else word(c, 'empty', 166, 36); if (i === this.book.on) { c.beginPath(); c.arc(128, 128, 116, 0, TAU); c.stroke(); } }); }
  chart() { return `<circle cx="${SPOT.x - 2}" cy="${SPOT.z}" r="5" fill="#ff8a2f" stroke="#fff" stroke-width="1.2"/><path d="M${SPOT.x - 3} ${SPOT.z + 2}V${SPOT.z - 2.6}L${SPOT.x + .6} ${SPOT.z - 1.4}" stroke="#fff" stroke-width="1.1" fill="none"/><circle cx="${SPOT.x - 3.8}" cy="${SPOT.z + 2}" r="1.2" fill="#fff"/>`; }
}
