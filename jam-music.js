// Jammin' with Erin: the music. Everything is made in code with Web Audio: a drum kit, three basses, guitars, pianos, an organ, a xylophone, a flute, a trumpet, a synth and Erin's voice,
// mixed through one volume knob, a little room echo and a compressor. Used by the mini game (jam.js) and, for the player's saved song, as background music (main.js).
// What is played comes from jam-songs.js: every note is a note of the key and the chord of the bar, so any mix sounds good together.
import { BAND as PLAYERS, BY as WHO, STYLES, STY, partsOf, stepOf, stepEvents, locate, empty, fromOld, toOld, tidySong, tidyStudio } from './jam-songs.js';
export { BAR, LOOP } from './jam-songs.js';

export const KEY = 'canopy.jamsong', STUDIO = 'canopy.jam.studio'; // (canopy.jam is where main.js keeps the finished-game record)
// The first version's names, kept for anything that still reads them: three "vibes" and a band whose players each have a list of parts
export const VIBES = ['sunny', 'lofi', 'disco'].map((id, i) => ({ name: ['Sunny', 'Dreamy', 'Party'][i], bpm: STY[id].bpm, style: id }));
export const BAND = PLAYERS.map(b => ({ ...b, parts: partsOf('sunny', b.id) })), BY = Object.fromEntries(BAND.map(b => [b.id, b]));
const OLD = ['erin', 'drums', 'bass', 'guitar', 'keys', 'xylo', 'flute', 'bongos'];

// ---------- saving. canopy.jamsong keeps the first version's shape { on, vibe, bg, done, song: { on, vibe } }, so old saves load and old readers can play new songs. The rest is in canopy.jam.studio ----------
export function tidy(o) { const s = { on: {}, vibe: 0, bg: false, done: false }; if (!o || typeof o !== 'object') return s; s.vibe = VIBES[o.vibe] ? +o.vibe : 0; s.bg = o.bg === true; s.done = o.done === true; for (const id of OLD) { const v = o.on?.[id]; if (v === 0 || v === 1 || v === 2) s.on[id] = v; } if (o.song && typeof o.song === 'object') { const q = tidy({ ...o.song, song: null }); s.song = { on: q.on, vibe: q.vibe }; } return s; }
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const load = () => tidy(read(KEY));
export const save = s => write(KEY, s);
export const hasSong = s => !!s.song && Object.keys(s.song.on).length > 0;
export const sigOf = o => OLD.map(id => id in o.on ? id + o.on[id] : '').join('.') + '|' + o.vibe;
export function loadStudio(old = load()) { const raw = read(STUDIO), st = tidyStudio(raw); if (!raw) { if (Object.keys(old.on).length) st.slots[0] = fromOld(old); if (hasSong(old)) { st.air = fromOld(old.song); st.sig = sigOf(old.song); } } return st; } // the first time, the old band and the old saved song move in
export const saveStudio = st => write(STUDIO, st);
// the song for the forest radio: the full new one, unless the old-style save was changed since by a first-version page: then that one, as a song
export const airSong = (old, st = loadStudio(old)) => !hasSong(old) ? null : st.air && st.sig === sigOf(old.song) ? st.air : fromOld(old.song);
export function putOnAir(old, st, song) { st.air = tidySong(song); const o = toOld(song); old.song = o; st.sig = sigOf(o); old.bg = true; }

const hz = m => 440 * 2 ** ((m - 69) / 12);
const curve = (() => { const c = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 3.2); } return c; })(); // the growl of the rock guitar

export class Synth { // one band's worth of sound, on any audio context (also one that renders to memory, for tests)
  constructor(ac, level = .8) { this.ac = ac; this.live = new Set(); this.count = 0; const G = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    this.comp = ac.createDynamicsCompressor(); this.comp.threshold.value = -15; this.comp.knee.value = 9; this.comp.ratio.value = 5; this.comp.attack.value = .005; this.comp.release.value = .16; this.post = G(.9, ac.destination); this.comp.connect(this.post);
    this.out = G(level, this.comp); this.dr = G(.82, this.out); this.bs = G(.8, this.out); this.mu = G(.95, this.out);
    const n = ac.sampleRate, nb = ac.createBuffer(1, n, n), d = nb.getChannelData(0); let s = 7; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741824 - 1; } this.noise = nb;
    const len = n * 1.3 | 0, ir = ac.createBuffer(2, len, n); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); let lp = 0; for (let i = 0; i < len; i++) { s = (s * 16807) % 2147483647; lp += ((s / 1073741824 - 1) - lp) * .35; q[i] = lp * (1 - i / len) ** 3.2; } }
    this.verb = ac.createConvolver(); this.verb.buffer = ir; this.verb.connect(G(.16, this.out)); this.wet = G(1, this.verb); this.mu.connect(G(.55, this.wet)); this.dr.connect(G(.12, this.wet)); // a little room on everything but the bass
    this.echo = ac.createDelay(1); this.echo.delayTime.value = .3; this.send = G(1, this.echo); const fb = G(.3, this.echo), lp = ac.createBiquadFilter(); lp.frequency.value = 2400; this.echo.connect(lp); lp.connect(fb); lp.connect(G(.5, this.mu)); // an echo for the lead players
    const ws = ac.createWaveShaper(); ws.curve = curve; const cab = ac.createBiquadFilter(); cab.frequency.value = 3300; const cut = ac.createBiquadFilter(); cut.type = 'highpass'; cut.frequency.value = 90; this.drive = G(1, ws); ws.connect(cab); cab.connect(cut); cut.connect(G(.17, this.mu)); }
  env(t, vol, dur, a = .005, hold = 0, to = this.mu) { const g = this.ac.createGain(); g.n = 0; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); if (hold > 0) g.gain.setValueAtTime(vol, t + a + hold); g.gain.exponentialRampToValueAtTime(.0004, t + Math.max(dur, a + hold + .02)); g.connect(to); return g; }
  filter(type, f, to, q = 1) { const b = this.ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); b.own = to.own || to; return b; }
  gain(v, to) { const g = this.ac.createGain(); g.gain.value = v; g.connect(to); g.own = to.own || to; return g; }
  start(o, to, t, end) { const own = to.own || to; own.n = (own.n || 0) + 1; this.count++; this.live.add(o); o.onended = () => { this.live.delete(o); this.count--; try { o.disconnect(); } catch {} if (--own.n <= 0) try { own.disconnect(); } catch {} }; o.connect(to); o.start(t); o.stop(end); return o; } // every sound cleans up after itself
  osc(type, f, t, dur, to, cents = 0) { const o = this.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (cents) o.detune.value = cents; return this.start(o, to, t, t + dur + .03); }
  hiss(t, dur, vol, type, f, to = this.dr, q = .8) { const s = this.ac.createBufferSource(); s.buffer = this.noise; s.loop = true; return this.start(s, this.filter(type, f, this.env(t, vol, dur, .002, 0, to), q), t, t + dur + .02); }
  wobble(o, t, len, rate, cents, wait = 0) { const g = this.ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.setValueAtTime(0, t + wait); g.gain.linearRampToValueAtTime(cents, t + wait + .12); g.connect(o.detune); g.own = { n: 0, disconnect() { g.disconnect(); } }; this.osc('sine', rate, t, len, g); }
  // ----- drums -----
  kick(t, v) { const o = this.osc('sine', 165, t, .34, this.env(t, .82 * v, .34, .002, 0, this.dr)); o.frequency.exponentialRampToValueAtTime(52, t + .08); o.frequency.exponentialRampToValueAtTime(40, t + .3); this.hiss(t, .012, .2 * v, 'highpass', 2600); }
  snare(t, v) { this.hiss(t, .19, .4 * v, 'highpass', 1900); this.hiss(t, .09, .3 * v, 'bandpass', 900, this.dr, 1.2); this.osc('triangle', 196, t, .1, this.env(t, .3 * v, .1, .002, 0, this.dr)).frequency.exponentialRampToValueAtTime(150, t + .08); }
  hat(t, v) { this.hiss(t, .045, .17 * v, 'highpass', 8200); }
  ohat(t, v) { this.hiss(t, .26, .15 * v, 'highpass', 7200); }
  tom(t, v, f) { this.osc('sine', f * 1.7, t, .32, this.env(t, .46 * v, .32, .003, 0, this.dr)).frequency.exponentialRampToValueAtTime(f, t + .09); this.hiss(t, .02, .1 * v, 'bandpass', f * 6); }
  rim(t, v) { this.osc('triangle', 830, t, .04, this.env(t, .34 * v, .04, .001, 0, this.dr)); this.hiss(t, .02, .2 * v, 'bandpass', 2400, this.dr, 2); }
  clap(t, v) { for (const d of [0, .011, .022]) this.hiss(t + d, .03, .4 * v, 'bandpass', 1350, this.dr, 1.3); this.hiss(t + .03, .13, .34 * v, 'bandpass', 1350, this.dr, 1.1); }
  cowbell(t, v) { const f = this.filter('bandpass', 810, this.env(t, .3 * v, .24, .002, 0, this.dr), 3); this.osc('square', 545, t, .24, f); this.osc('square', 815, t, .24, f); }
  crash(t, v) { this.hiss(t, 1.5, .2 * v, 'highpass', 5200); this.hiss(t, .9, .1 * v, 'bandpass', 9500, this.dr, 2); }
  shaker(t, v) { this.hiss(t, .055, .36 * v, 'bandpass', 6400, this.dr, 1.4); }
  bongo(t, v, f) { this.osc('sine', f * 1.5, t, .17, this.env(t, .4 * v, .17, .002, 0, this.dr)).frequency.exponentialRampToValueAtTime(f, t + .04); }
  riser(t, len) { const g = this.ac.createGain(); g.n = 0; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.1, t + len); g.gain.linearRampToValueAtTime(.0001, t + len + .05); g.connect(this.mu); const f = this.filter('bandpass', 500, g, 2.5); f.frequency.exponentialRampToValueAtTime(7000, t + len); const s = this.ac.createBufferSource(); s.buffer = this.noise; s.loop = true; this.start(s, f, t, t + len + .06); }
  // ----- bass -----
  bass(m, t, len, v, kind) { const f = hz(m);
    if (kind === 'dub') { const g = this.env(t, .3 * v, len + .06, .012, len * .7, this.bs); this.osc('sine', f, t, len + .06, g); this.osc('triangle', f, t, len + .06, this.filter('lowpass', 420, this.gain(.5, g))); return; }
    const sq = kind === 'sbass', g = this.env(t, (sq ? .2 : .23) * v, len + .05, .006, len * .55, this.bs), lp = this.filter('lowpass', sq ? 2200 : 1100, g, sq ? 7 : 1.2); lp.frequency.setValueAtTime(sq ? 2200 : 1100, t); lp.frequency.exponentialRampToValueAtTime(sq ? 260 : 330, t + (sq ? .16 : .22));
    this.osc('sawtooth', f, t, len + .05, lp); if (sq) this.osc('square', f, t, len + .05, this.gain(.5, lp)); this.osc('sine', f, t, len + .05, this.gain(sq ? .7 : .9, g)); }
  // ----- guitars -----
  pluck(m, t, len, v) { const d = Math.max(len, .22) + .12, f = this.filter('lowpass', 3600, this.env(t, v, d, .003)); f.frequency.setValueAtTime(3600, t); f.frequency.exponentialRampToValueAtTime(650, t + d * .7); this.osc('sawtooth', hz(m), t, d, f); this.osc('triangle', hz(m), t, d, f, 7); }
  chuck(m, t, v) { this.hiss(t, .03, .07 * v, 'bandpass', 2100, this.mu, 1.2); this.pluck(m, t, .03, .035 * v); }
  dist(ms, t, len, v, palm) { const d = palm ? .1 : len, g = this.env(t, (palm ? .5 : .42) * v, d + .05, .004, d * .8, this.drive), to = palm ? this.filter('lowpass', 900, g) : g; ms.forEach((m, i) => { this.osc('sawtooth', hz(m), t, d + .05, to, i * 4 - 4); }); this.osc('square', hz(ms[0]), t, d + .05, this.gain(.4, to)); }
  dlead(m, t, len, v) { const g = this.env(t, .5 * v, len + .08, .01, len * .75, this.drive), o = this.osc('sawtooth', hz(m), t, len + .08, g); this.osc('square', hz(m), t, len + .08, this.gain(.4, g), 9); this.wobble(o, t, len + .08, 5.6, 22, .16); this.osc('sine', hz(m), t, len + .08, this.env(t, .035 * v, len + .08, .01, len * .6, this.send)); }
  // ----- keys -----
  piano(m, t, len, v) { const d = Math.max(len, .3) + .25, g = this.env(t, v, d, .004), f = hz(m); this.osc('triangle', f, t, d, g); this.osc('sine', f * 2, t, d * .6, this.gain(.32, g)); this.osc('sine', f * 3, t, .12, this.gain(.12, g)); this.osc('sine', f, t, d, this.gain(.5, g), 5); }
  ep(m, t, len, v) { const d = Math.max(len, .35) + .3, f = hz(m), g = this.env(t, v, d, .005, len * .3), c = this.osc('sine', f, t, d, g), k = this.ac.createGain(); k.gain.setValueAtTime(f * 1.6, t); k.gain.exponentialRampToValueAtTime(f * .12, t + .35); k.connect(c.frequency); k.own = { n: 0, disconnect() { k.disconnect(); } }; this.osc('sine', f, t, d, k); this.osc('sine', f * 2, t, .25, this.gain(.12, g), 4); }
  clav(m, t, len, v) { const d = Math.max(len, .12) + .05, lp = this.filter('lowpass', 3400, this.filter('highpass', 320, this.env(t, v, d, .002)), 2); lp.frequency.setValueAtTime(3400, t); lp.frequency.exponentialRampToValueAtTime(900, t + d); this.osc('square', hz(m), t, d, lp); this.osc('sawtooth', hz(m), t, d, this.gain(.5, lp)); }
  organ(m, t, len, v) { const g = this.env(t, v, len + .04, .008, Math.max(.01, len - .03)), f = hz(m); this.osc('sine', f, t, len + .04, g); this.osc('sine', f * 2, t, len + .04, this.gain(.5, g)); this.osc('sine', f * 3, t, len + .04, this.gain(.22, g)); }
  pad(ms, t, len, v) { const g = this.env(t, v, len + .5, Math.min(.3, len * .4), Math.max(.02, len * .5)), lp = this.filter('lowpass', 1500, g); for (const m of ms) { this.osc('sawtooth', hz(m), t, len + .5, lp, -8); this.osc('sawtooth', hz(m), t, len + .5, lp, 8); } }
  kalimba(m, t, v) { this.osc('sine', hz(m), t, .6, this.env(t, v, .6, .002)); this.osc('sine', hz(m) * 5.4, t, .06, this.env(t, v * .3, .06, .001)); }
  xylo(m, t, v) { this.osc('sine', hz(m), t, .5, this.env(t, .2 * v, .5, .002)); this.osc('sine', hz(m) * 4, t, .1, this.env(t, .07 * v, .1, .002)); this.osc('sine', hz(m) * 10, t, .03, this.env(t, .03 * v, .03, .001)); }
  // ----- winds, voice, synth -----
  flute(m, t, len, v) { const g = this.env(t, .15 * v, len + .05, .06, Math.max(.01, len - .12)), o = this.osc('sine', hz(m), t, len + .05, g); this.osc('triangle', hz(m) * 2, t, len + .05, this.gain(.13, g)); this.wobble(o, t, len + .05, 5, 10, .1); this.hiss(t, Math.min(len, .5), .016 * v, 'bandpass', 3000, this.mu, 1); this.osc('sine', hz(m), t, len, this.env(t, .02 * v, len, .06, len * .5, this.send)); }
  sing(m, t, len, v, open) { // a gorilla voice: a buzzy note through the shape of a mouth. open: "la", otherwise "ooh"
    const g = this.env(t, .7 * v, len + .05, .04, Math.max(.01, len - .12)), mix = this.gain(1, g); mix.disconnect();
    for (const [f, q, k] of open ? [[730, 6, 1], [1200, 9, .6], [2600, 10, .25]] : [[350, 7, 1.3], [800, 9, .35], [2400, 10, .08]]) mix.connect(this.filter('bandpass', f, this.gain(k, g), q));
    const o = this.osc('sawtooth', hz(m), t, len + .05, mix); this.wobble(o, t, len + .05, 5.5, 18, .08); this.osc('sine', hz(m), t, len + .05, this.gain(.09, g)); this.osc('sine', hz(m), t, len, this.env(t, .016 * v, len, .05, len * .5, this.send)); }
  horn(ms, t, len, v, slow) { const a = slow ? Math.min(.35, len * .4) : .028, g = this.env(t, v, len + .08, a, Math.max(.01, len - a - .04)), lp = this.filter('lowpass', 500, g, 1.6); lp.frequency.setValueAtTime(450, t); lp.frequency.linearRampToValueAtTime(slow ? 1900 : 2700, t + a + .02); lp.frequency.exponentialRampToValueAtTime(1300, t + len + .08); for (const m of ms) { this.osc('sawtooth', hz(m), t, len + .08, lp, -6); this.osc('sawtooth', hz(m), t, len + .08, lp, 6); } }
  lead(m, t, len, v) { const g = this.env(t, .1 * v, len + .08, .012, len * .7), lp = this.filter('lowpass', 900, g, 4); lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(3200, t + .06); lp.frequency.exponentialRampToValueAtTime(1500, t + len + .08); const o = this.osc('sawtooth', hz(m), t, len + .08, lp, -7); this.osc('sawtooth', hz(m), t, len + .08, lp, 7); this.osc('square', hz(m - 12), t, len + .08, this.gain(.4, lp)); this.wobble(o, t, len + .08, 5.8, 14, .18); this.osc('sine', hz(m), t, len, this.env(t, .03 * v, len, .01, len * .5, this.send)); }
  arp(m, t, len, v) { const d = Math.max(len, .12) + .1, lp = this.filter('lowpass', 4200, this.env(t, .1 * v, d, .003), 3); lp.frequency.setValueAtTime(4200, t); lp.frequency.exponentialRampToValueAtTime(700, t + d); this.osc('square', hz(m), t, d, lp); this.osc('sine', hz(m), t, .12, this.env(t, .03 * v, .12, .003, 0, this.send)); }
  wob(ms, t, len, v, s) { const g = this.env(t, .07 * v, len + .1, .03, len * .8), lp = this.filter('lowpass', 900, g, 6), k = this.ac.createGain(); k.gain.value = 600; k.connect(lp.frequency); k.own = { n: 0, disconnect() { k.disconnect(); } }; this.osc('sine', 1 / (s * 4), t, len + .1, k); for (const m of [ms[0], ms[ms.length > 2 ? 2 : 1]]) { this.osc('sawtooth', hz(m - 12), t, len + .1, lp, -9); this.osc('sawtooth', hz(m - 12), t, len + .1, lp, 9); } }

  // play one event from jam-songs.js at time t. s: seconds for one step
  play(e, t, s) { const v = e.vel ?? 1, len = (e.len || 1) * s, ch = e.ch;
    switch (e.v) {
      case 'kick': return this.kick(t, v); case 'snare': return this.snare(t, v); case 'hat': return this.hat(t, v); case 'ohat': return this.ohat(t, v); case 'rim': return this.rim(t, v); case 'clap': return this.clap(t, v); case 'cowbell': return this.cowbell(t, v); case 'crash': return this.crash(t, v); case 'shaker': return this.shaker(t, v);
      case 'tom': case 'tomM': return this.tom(t, v, 150); case 'tomH': return this.tom(t, v, 205); case 'tomL': return this.tom(t, v, 105); case 'bongoL': return this.bongo(t, v, 190); case 'bongoH': return this.bongo(t, v, 290); case 'conga': return this.bongo(t, v * .9, 240); case 'riser': return this.riser(t, len);
      case 'bass': case 'sbass': case 'dub': return this.bass(e.m, t, len, v, e.v);
      case 'gtr': if (ch) { const quick = e.len < 1.5; ch.forEach((m, i) => this.pluck(m, t + i * (quick ? .004 : .014), len, .074 * v)); if (e.top) this.pluck(e.top, t + (quick ? .012 : .045), len * .8, .04 * v); return; } return this.pluck(e.m, t, len, (e.live ? .2 : .12) * v);
      case 'chuck': return this.chuck(e.m, t, v); case 'dist': return this.dist(ch, t, len, v); case 'palm': return this.dist([e.m, e.m + 7], t, len, v, true); case 'dlead': return this.dlead(e.m, t, len, v);
      case 'piano': return ch ? ch.forEach(m => this.piano(m, t, len, .07 * v)) : this.piano(e.m, t, len, .1 * v); case 'ep': return ch ? ch.forEach(m => this.ep(m, t, len, .065 * v)) : this.ep(e.m, t, len, (e.live ? .16 : .1) * v);
      case 'clav': return ch ? ch.forEach(m => this.clav(m, t, len, .055 * v)) : this.clav(e.m, t, len, .09 * v); case 'organ': return ch ? ch.forEach(m => this.organ(m, t, len, .058 * v)) : this.organ(e.m, t, len, .08 * v);
      case 'kalimba': return ch ? ch.forEach((m, i) => this.kalimba(m, t + i * .02, .09 * v)) : this.kalimba(e.m, t, .17 * v); case 'pad': return this.pad(ch || [e.m], t, len, .036 * v);
      case 'xylo': return this.xylo(e.m, t, v); case 'flute': return this.flute(e.m, t, len, v); case 'sing': return this.sing(e.m, t, len, v, e.open !== false);
      case 'horn': case 'stab': return this.horn(ch || [e.m], t, len, (ch ? .06 : .1) * v); case 'swell': return this.horn(ch || [e.m], t, len, .04 * v, true);
      case 'saw': case 'lead': return this.lead(e.m, t, len, v); case 'arp': return this.arp(e.m, t, len, v); case 'wob': return this.wob(ch || [e.m, e.m + 7], t, len, v, s); } }
  cheer(t, len) { const g = this.ac.createGain(); g.n = 0; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.15, t + .25); g.gain.setValueAtTime(.15, t + len * .5); g.gain.exponentialRampToValueAtTime(.0004, t + len); g.connect(this.mu); for (const [f, q, r] of [[1100, .7, .8], [2600, .9, 1.3]]) { const s = this.ac.createBufferSource(); s.buffer = this.noise; s.loop = true; s.playbackRate.value = r; this.start(s, this.filter('bandpass', f, g, q), t, t + len + .05); } for (let i = 0; i < 10; i++) this.clap(t + .1 + i * len / 14 + (i * 37 % 10) * .012, .35); } // a happy crowd
  tempo(s) { this.echo.delayTime.value = Math.min(.9, s * 3); } // the echo keeps time with the song
  hush(sec = .03) { const now = this.ac.currentTime; this.out.gain.cancelScheduledValues(now); this.out.gain.setTargetAtTime(0, now, sec); for (const o of this.live) try { o.stop(now + sec * 4); } catch {} } // stop every note now
  cut(level) { const now = this.ac.currentTime, g = this.out.gain; g.cancelScheduledValues(now); g.setTargetAtTime(0, now, .012); g.setTargetAtTime(level, now + .09, .02); for (const o of this.live) try { o.stop(now + .06); } catch {} } // stop what sounds, stay ready for more
  wake(level, sec = .05) { const now = this.ac.currentTime; this.out.gain.cancelScheduledValues(now); this.out.gain.setTargetAtTime(level, now, sec); }
  close() { this.hush(); const all = [this.post, this.comp, this.out, this.verb, this.echo, this.drive, this.mu, this.dr, this.bs, this.wet, this.send]; setTimeout(() => { for (const n of all) try { n.disconnect(); } catch {} }, 400); }
}

export class Loop { // keeps time. tick() must be called often. get() says what to play: { song, sec: -1 for the whole song or one section, mute, t0: for a Gig, the time of step 0 } or null for silence
  constructor(synth, get, heard) { this.synth = synth; this.get = get; this.heard = heard; this.N = 0; this.next = 0; this.s = .15; this.t0 = null; this.over = false; }
  emit(q, at, t, s) { for (const e of stepEvents(q.song, at.sec, at.n, { fill: at.fill, crash: at.crash, rise: at.rise, lift: at.lift, mute: q.mute })) { this.synth.play(e, t + e.dt * s, s); this.heard?.(e.id, t + e.dt * s, e); } this.heard?.(null, t, at); }
  tick(ahead = .14) { const now = this.synth.ac.currentTime, q = this.get(); if (!q?.song) { this.next = 0; this.t0 = null; return; } const s = this.s = stepOf(q.song); this.synth.tempo(s);
    if (q.t0 != null) { if (this.t0 !== q.t0) { this.t0 = q.t0; this.over = false; this.N = Math.max(0, Math.ceil((now - q.t0) / s)); } // a Gig: step N sounds at exactly t0 + N steps, and the song ends
      while (!this.over && q.t0 + this.N * s < now + ahead) { const at = locate(q.song, -1, this.N, true); if (!at) { this.over = true; break; } this.emit(q, at, Math.max(now, q.t0 + this.N * s), s); this.N++; } this.next = q.t0 + this.N * s; return; }
    this.t0 = null; const none = empty(q.song) && !q.keep; if (this.next < now - .25 || none) { this.next = now + .06; this.N = 0; if (none) return; } // after a pause the song starts again from the top
    while (this.next < now + ahead) { this.emit(q, locate(q.song, q.sec ?? -1, this.N), Math.max(this.next, now), s); this.next += s; this.N++; } }
  near(now) { const k = Math.round((now - this.next) / this.s); return { N: this.N + k, t: this.next + k * this.s }; } // the step closest to a moment: what a live note snaps to
}

export class Radio { // the saved song as background music. tick(true) plays it, tick(false) fades it away
  constructor(audio, level = .32) { this.audio = audio; this.level = level; this.loop = null; this.playing = false; this.reload(); }
  reload() { this.song = load(); this.air = airSong(this.song); }
  tick(want) { const ac = this.audio(), go = !!(want && ac && this.song.bg && this.air); if (!go) { if (this.playing) { this.playing = false; this.loop.synth.hush(.06); this.loop.next = 0; } return; }
    this.loop ||= new Loop(new Synth(ac, 0), () => ({ song: this.air, sec: -1 })); if (!this.playing) { this.playing = true; this.loop.synth.wake(this.level, .4); this.loop.next = 0; } this.loop.tick(.25); }
}
export { STYLES, WHO };
