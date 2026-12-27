// Vincenzo's World, Forest Band: every sound the band makes. All of it is built from simple waves while you play; nothing is a recording,
// except the player's own voice (see band-voice.js), which never leaves the device.
import { hz } from './band-voice.js';
export class Synth {
  constructor(ac) { this.ac = ac; this.out = ac.createGain(); this.out.gain.value = 0; this.far = ac.createBiquadFilter(); this.far.type = 'lowpass'; this.far.frequency.value = 18000; const c = ac.createDynamicsCompressor(); c.threshold.value = -15; c.ratio.value = 5; c.attack.value = .004; this.out.connect(this.far).connect(c).connect(ac.destination);
    const n = ac.sampleRate * 1.5 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; } const verb = ac.createConvolver(); verb.buffer = b; this.wet = ac.createGain(); this.wet.gain.value = .2; this.wet.connect(verb).connect(this.out);
    this.noise = ac.createBuffer(1, ac.sampleRate / 2 | 0, ac.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.mine = null; this.pump = 0; }
  env(t, vol, dur, wet = true, a = .004) { const g = this.ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0005, t + dur); g.connect(this.out); if (wet) g.connect(this.wet); return g; }
  osc(type, f, t, dur, to) { const o = this.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(t + dur + .03); return o; }
  hiss(t, dur, vol, type, f, q = 1) { const s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(); s.buffer = this.noise; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(this.env(t, vol, dur, false)); s.start(t, Math.random() * .2); s.stop(t + dur + .03); }
  // ---------- the sounds of the mushrooms: (pitch in Hz, when, how loud) ----------
  kalimba(f, t, v) { this.osc('sine', f, t, 1.2, this.env(t, .3 * v, 1.2)); this.osc('sine', f * 3, t, .3, this.env(t, .07 * v, .3)); this.osc('triangle', f * 2, t, .6, this.env(t, .06 * v, .6)); }
  marimba(f, t, v) { this.osc('sine', f, t, .55, this.env(t, .38 * v, .55)); this.osc('sine', f * 4, t, .12, this.env(t, .12 * v, .12)); this.osc('triangle', f, t, .1, this.env(t, .12 * v, .1)); }
  bubble(f, t, v) { const o = this.osc('sine', f * .5, t, .35, this.env(t, .34 * v, .35)); o.frequency.exponentialRampToValueAtTime(f, t + .06); o.frequency.exponentialRampToValueAtTime(f * 1.03, t + .3); this.osc('square', f, t + .03, .2, this.env(t + .03, .03 * v, .2)); }
  choir(f, t, v) { const s = this.sing(t, true, v); s.to(f, t); s.end(t + .42); }
  steel(f, t, v) { for (const [k, a, d] of [[1, .3, .9], [2, .16, .5], [3.01, .07, .3], [4.2, .03, .18]]) this.osc('sine', f * k, t, d, this.env(t, a * v, d)); const o = this.osc('triangle', f * 1.012, t, .7, this.env(t, .1 * v, .7)); o.frequency.exponentialRampToValueAtTime(f, t + .08); }
  chip(f, t, v) { const g = this.env(t, .11 * v, .3, false), o = this.osc('square', f, t, .3, g); o.frequency.setValueAtTime(f * 2, t + .05); o.frequency.setValueAtTime(f * 1.5, t + .1); o.frequency.setValueAtTime(f, t + .15); g.connect(this.wet); }
  laser(f, t, v) { const b = this.ac.createBiquadFilter(), g = this.env(t, .2 * v, .5); b.type = 'lowpass'; b.Q.value = 9; b.frequency.setValueAtTime(f * 9, t); b.frequency.exponentialRampToValueAtTime(f * 1.2, t + .35); b.connect(g); for (const c of [-9, 9]) { const o = this.osc('sawtooth', f * 2, t, .5, b); o.detune.value = c; o.frequency.exponentialRampToValueAtTime(f, t + .05); } }
  bell(f, t, v) { for (const [k, a, d] of [[.5, .16, 2.2], [1, .24, 1.9], [2.76, .09, 1.1], [5.4, .04, .6], [8.9, .02, .3]]) this.osc('sine', f * k, t, d, this.env(t, a * v, d)); }
  me(f, t, v, i) { const b = this.mine?.[i]; if (!b) return this.choir(f, t, v); const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; g.gain.value = .95 * v; s.connect(g); g.connect(this.out); g.connect(this.wet); s.start(t); }
  sing(t, tuned, v = 1) { // a gorilla that sings: two buzzing notes through the shape of an open mouth. Tuned: jumps straight from note to note. Not tuned: slides and wobbles
    const { ac } = this, g = ac.createGain(), all = [], amp = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime((tuned ? .5 : .6) * v, t, .02); g.connect(this.out); g.connect(this.wet);
    for (const [f, q, k] of [[560, 7, 1], [1050, 9, .7], [2500, 10, .35]]) { const b = ac.createBiquadFilter(), m = ac.createGain(); b.type = 'bandpass'; b.frequency.setValueAtTime(f * .6, t); b.frequency.linearRampToValueAtTime(f, t + .09); b.Q.value = q; m.gain.value = k; amp.connect(b).connect(m).connect(g); }
    amp.gain.value = .55; const os = [[1, 0], [1, 9], [.5, -6]].map(([k, cents]) => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.detune.value = cents; o.connect(amp); o.start(t); all.push(o); return [o, k]; });
    if (!tuned) { const l = ac.createOscillator(), m = ac.createGain(); l.frequency.value = 5.5; m.gain.value = 45; l.connect(m); for (const [o] of os) m.connect(o.detune); l.start(t); all.push(l); }
    let first = true; return { g, tuned, until: t, to(f, when) { for (const [o, k] of os) { if (first) o.frequency.setValueAtTime(f * k, when); else o.frequency.setTargetAtTime(f * k, when, tuned ? .003 : .05); } first = false; }, end(when) { g.gain.cancelScheduledValues(when); g.gain.setTargetAtTime(0, when, .045); for (const o of all) o.stop(when + .4); } }; }
  drum(id, t, v = 1) { if (id === 'kick') { const o = this.osc('sine', 150, t, .32, this.env(t, .85 * v, .32, false)); o.frequency.exponentialRampToValueAtTime(48, t + .12); this.osc('triangle', 320, t, .03, this.env(t, .2 * v, .03, false)); }
    if (id === 'snare') { this.hiss(t, .17, .36 * v, 'highpass', 1500); const o = this.osc('triangle', 230, t, .12, this.env(t, .3 * v, .12)); o.frequency.exponentialRampToValueAtTime(150, t + .1); }
    if (id === 'hat') this.hiss(t, .055, .2 * v, 'highpass', 7000);
    if (id === 'tom') { const o = this.osc('sine', 260, t, .3, this.env(t, .5 * v, .3)); o.frequency.exponentialRampToValueAtTime(130, t + .2); } }
  bass(m, t, len = .26) { this.osc('triangle', hz(m), t, len, this.env(t, .3, len, false)); this.osc('sine', hz(m - 12), t, len, this.env(t, .25, len, false)); }
  // ---------- little sounds for the games ----------
  good(t, great) { for (const [k, f] of (great ? [1319, 1760, 2637] : [1319, 1760]).entries()) this.osc('sine', f, t + k * .05, .16, this.env(t + k * .05, .09, .16, false)); }
  bad(t) { const o = this.osc('sawtooth', 160, t, .28, this.env(t, .16, .28, false)); o.frequency.exponentialRampToValueAtTime(70, t + .25); }
  tick(t, high) { this.osc('square', high ? 1568 : 1047, t, .06, this.env(t, .07, .06, false)); }
  win(t) { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { this.osc('triangle', f, t + i * .09, .4, this.env(t + i * .09, .16, .4)); }); this.cheer(t + .3); }
  cheer(t, len = 1.6) { const s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(), g = this.ac.createGain(); s.buffer = this.noise; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(900, t); b.frequency.linearRampToValueAtTime(2400, t + len * .4); b.frequency.linearRampToValueAtTime(1300, t + len); b.Q.value = .7; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .25); g.gain.linearRampToValueAtTime(0, t + len); s.connect(b).connect(g).connect(this.out); s.start(t); s.stop(t + len + .05); }
  boom(t) { this.hiss(t, .9, .3, 'lowpass', 900); this.hiss(t + .08, .7, .14, 'highpass', 4200); }
  // a recording as a sound: d is an array of samples at `rate`
  buffer(d, rate) { const b = this.ac.createBuffer(1, Math.max(1, d.length), rate); b.getChannelData(0).set(d); return b; }
  take(b, t, off = 0, vol = 1) { const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(this.out); const w = this.ac.createGain(); w.gain.value = .5; g.connect(w).connect(this.wet); s.start(t, Math.max(0, off)); return { stop: when => { try { g.gain.setTargetAtTime(0, when, .03); s.stop(when + .15); } catch {} } }; }
}
