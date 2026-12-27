// Vincenzo's World, Forest Band: the player's own voice. Recording from the microphone, finding the notes in it and pulling them into tune.
// Nothing here leaves the device: recordings are kept in this browser only (IndexedDB), never sent anywhere.
// The sound work is plain arithmetic on arrays of samples, so it can be tested without a browser.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const hz = m => 440 * 2 ** ((m - 69) / 12), midi = f => 69 + 12 * Math.log2(f / 440);
export const RATE = 22050; // every recording is kept at about this many samples a second: plenty for a voice, and small to store
const HOP = 256, WIN = 1024, LOW = 75, HIGH = 900; // one pitch reading every 256 samples; voices between 75 and 900 Hz

// ---------- to a lower sample rate, through a gentle low-pass ----------
export function shrink(x, from, to = RATE) { const k = Math.max(1, Math.round(from / to)); if (k === 1) return { d: Float32Array.from(x), rate: from }; const n = Math.floor(x.length / k), d = new Float32Array(n), taps = 8 * k | 1, mid = taps >> 1, w = new Float32Array(taps); let sum = 0;
  for (let i = 0; i < taps; i++) { const t = (i - mid) / k, s = t ? Math.sin(Math.PI * t * .9) / (Math.PI * t * .9) : 1; sum += w[i] = s * (.5 + .5 * Math.cos(Math.PI * (i - mid) / (mid + 1))); }
  for (let i = 0; i < n; i++) { let a = 0; const c = i * k; for (let j = 0; j < taps; j++) { const q = c + j - mid; if (q >= 0 && q < x.length) a += x[q] * w[j]; } d[i] = a / sum; } return { d, rate: from / k }; }

// ---------- the pitch of a voice, one reading per hop: Hz, or 0 where nobody is singing ----------
export function pitches(x, rate) { const tMin = Math.floor(rate / HIGH), tMax = Math.min(Math.ceil(rate / LOW), WIN / 2 - 2), n = Math.max(0, Math.floor((x.length - WIN) / HOP) + 1), f = new Float32Array(n), W = WIN - tMax, d = new Float32Array(tMax + 2); let peak = 0; for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i])); const quiet = Math.max(.008, peak * .06);
  for (let k = 0; k < n; k++) { const o = k * HOP; let e = 0; for (let i = 0; i < W; i++) e += x[o + i] * x[o + i]; if (Math.sqrt(e / W) < quiet) continue;
    let run = 0, best = 0, bv = 9; d[0] = 1;
    for (let t = 1; t <= tMax + 1; t++) { let s = 0; for (let i = 0; i < W; i += 2) { const q = x[o + i] - x[o + i + t]; s += q * q; } run += s; d[t] = run ? s * t / run : 1; }
    for (let t = tMin; t <= tMax; t++) if (d[t] < bv) { bv = d[t]; best = t; } // the deepest dip...
    if (bv > .3 || best <= tMin || best >= tMax) continue;
    for (const k of [4, 3, 2]) { const c = Math.round(best / k); if (c <= tMin + 1) continue; let m = c; for (let t = c - 2; t <= c + 2; t++) if (d[t] < d[m]) m = t; if (d[m] < bv + .05) { best = m; bv = d[m]; break; } } // ...unless a wave half or a third as long fits just as well: then the deep one was two or three waves together
    const a = d[best - 1], b = d[best], c = d[best + 1], sh = a + c - 2 * b ? .5 * (a - c) / (a + c - 2 * b) : 0; f[k] = rate / (best + clamp(sh, -.5, .5)); }
  // tidy: one stray reading is noise, and so is a jump of an octave for a single hop
  const g = f.slice(); for (let k = 1; k < n - 1; k++) { const a = f[k - 1], b = f[k], c = f[k + 1]; if (b && !a && !c) g[k] = 0; else if (b && a && c) { const m = [a, b, c].sort((p, q) => p - q)[1]; if (Math.abs(Math.log2(b / m)) > .35) g[k] = m; } else if (!b && a && c && Math.abs(Math.log2(a / c)) < .12) g[k] = (a + c) / 2; }
  return g; }

// the nearest note of a scale. scale: the twelve notes of the octave that are allowed (0 is C). keep: the note it was on, which it holds on to a little
export function snap(m, scale, keep) { let best = Math.round(m), bd = 99; for (let n = Math.floor(m) - 6; n <= Math.ceil(m) + 6; n++) { if (!scale.includes(((n % 12) + 12) % 12)) continue; const d = Math.abs(n - m) - (n === keep ? .3 : 0); if (d < bd) { bd = d; best = n; } } return best; }
export const SCALES = { penta: [0, 2, 4, 7, 9], major: [0, 2, 4, 5, 7, 9, 11], all: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] };

// ---------- auto-tune ----------
// Cuts the voice into its own little waves (one per turn of the vocal cords) and lays them down again closer together or further apart.
// That changes the note without changing whose voice it is. opt: { scale, note (sing this one note the whole way), up (semitones on top), stretch (2 = twice as long), slide (0 = jump straight to the note) }
export function tune(x, rate, opt = {}) { const f = opt.f || pitches(x, rate), scale = opt.scale || SCALES.penta, stretch = opt.stretch || 1, n = x.length, out = new Float32Array(Math.ceil(n * stretch) + 8), notes = [];
  const want = new Float32Array(f.length); let keep = null, glide = 0; const slide = opt.slide || 0; // the note to sing in every hop
  for (let k = 0; k < f.length; k++) { if (!f[k]) { want[k] = 0; continue; } const m = midi(f[k]), t = opt.note != null ? opt.note : opt.raw ? m : snap(m, scale, keep); if (t !== keep) { keep = t; notes.push([k * HOP / rate * stretch, t + (opt.up || 0)]); }
    glide = !glide || !slide ? t : glide + (t - glide) * (1 - Math.exp(-HOP / rate / slide)); want[k] = hz(glide + (opt.up || 0)); if (!f[k + 1]) { keep = null; glide = 0; } }
  const at = (a, i) => { const q = clamp((i - WIN / 2) / HOP, 0, a.length - 1), k = Math.floor(q), u = a[k] || 0, v = a[Math.min(a.length - 1, k + 1)] || 0; return u && v ? u + (v - u) * (q - k) : u || v; }; // a reading for any sample
  // marks: the top of every little wave. Where there is no note, a mark every few thousandths of a second
  const marks = [], per = []; let p = 0, still = Math.round(rate * .005); while (p < n) { const hzNow = at(f, p); if (!hzNow) { marks.push(p); per.push(0); p += still; continue; } const T = rate / hzNow, r = Math.max(1, T * .22 | 0); let b = Math.round(p), bv = -9; if (marks.length && per[per.length - 1]) for (let i = Math.max(0, Math.round(p) - r); i <= Math.min(n - 1, Math.round(p) + r); i++) { if (x[i] > bv) { bv = x[i]; b = i; } } else { for (let i = Math.round(p); i < Math.min(n, p + T); i++) if (x[i] > bv) { bv = x[i]; b = i; } }
    marks.push(b); per.push(T); p = b + T; }
  if (!marks.length) return { d: out, notes };
  // lay them down again
  let t = 0, j = 0; const end = n * stretch; while (t < end) { const src = t / stretch; while (j < marks.length - 1 && Math.abs(marks[j + 1] - src) <= Math.abs(marks[j] - src)) j++; const m = marks[j], T = per[j];
    if (!T) { const L = still; for (let i = -L; i < L; i++) { const s = m + i, o = Math.round(t) + i; if (s >= 0 && s < n && o >= 0 && o < out.length) out[o] += x[s] * (.5 + .5 * Math.cos(Math.PI * i / L)); } t += still; continue; }
    const w = at(want, m) || rate / T, To = rate / w, L = Math.round(T), gain = Math.min(1.6, To / T); for (let i = -L; i < L; i++) { const s = m + i, o = Math.round(t) + i; if (s >= 0 && s < n && o >= 0 && o < out.length) out[o] += x[s] * (.5 + .5 * Math.cos(Math.PI * i / L)) * gain; } t += To; }
  return { d: out, notes }; }
export const octave = (voice, mid = 68) => Math.round((voice - mid) / 12) * 12; // how far to move a tune so that it sits where this voice is

// ---------- a short sound to play on the mushrooms: cut off the silence, find its note ----------
export function clip(x, rate) { let peak = 0; for (const v of x) peak = Math.max(peak, Math.abs(v)); if (peak < .02) return null; const gate = peak * .12; let a = 0, b = x.length - 1; while (a < b && Math.abs(x[a]) < gate) a++; while (b > a && Math.abs(x[b]) < gate) b--; a = Math.max(0, a - (rate * .012 | 0)); b = Math.min(x.length, b + (rate * .06 | 0)); if (b - a < rate * .08) return null;
  const d = x.slice(a, Math.min(b, a + (rate * 1.4 | 0))), k = Math.min(.95 / peak, 12); for (let i = 0; i < d.length; i++) d[i] *= k; const f = pitches(d, rate), got = [...f].filter(Boolean).sort((p, q) => p - q); return { d, f, note: got.length >= 4 ? midi(got[got.length >> 1]) : null }; }
export function fade(d, rate, a = .006, b = .05) { const A = Math.min(d.length >> 1, rate * a | 0), B = Math.min(d.length >> 1, rate * b | 0); for (let i = 0; i < A; i++) d[i] *= i / A; for (let i = 0; i < B; i++) d[d.length - 1 - i] *= i / B; return d; }
export const loud = (d, top = .9) => { let p = 0; for (const v of d) p = Math.max(p, Math.abs(v)); if (p > 1e-4) { const k = Math.min(top / p, 10); for (let i = 0; i < d.length; i++) d[i] *= k; } return d; };

// ---------- the microphone ----------
export const canHear = () => !!(navigator.mediaDevices?.getUserMedia);
export class Mic { // open() asks for the microphone. start() and stop() take one recording. close() lets the microphone go again
  constructor(ac) { this.ac = ac; this.stream = null; this.bits = null; this.level = 0; }
  async open() { if (this.stream) return; this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }, video: false });
    const ac = this.ac; this.src = ac.createMediaStreamSource(this.stream); this.node = ac.createScriptProcessor(2048, 1, 1); this.mute = ac.createGain(); this.mute.gain.value = 0;
    this.node.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0); let m = 0; for (let i = 0; i < d.length; i += 8) m = Math.max(m, Math.abs(d[i])); this.level = Math.max(m, this.level * .8); if (this.bits) { this.bits.push(new Float32Array(d)); this.got += d.length; if (this.got >= this.most) this.full?.(); } };
    this.src.connect(this.node).connect(this.mute).connect(ac.destination); }
  start(seconds, full) { this.bits = []; this.got = 0; this.most = seconds * this.ac.sampleRate; this.full = full; this.began = this.ac.currentTime; }
  stop() { const bits = this.bits || []; this.bits = null; this.full = null; const all = new Float32Array(Math.min(this.got || 0, Math.ceil(this.most || 0))); let o = 0; for (const b of bits) { if (o >= all.length) break; all.set(b.subarray(0, Math.min(b.length, all.length - o)), o); o += b.length; } return shrink(all, this.ac.sampleRate); }
  close() { try { this.node && (this.node.onaudioprocess = null); this.src?.disconnect(); this.node?.disconnect(); this.mute?.disconnect(); this.stream?.getTracks().forEach(t => t.stop()); } catch {} this.stream = this.src = this.node = null; this.bits = null; this.level = 0; }
}

// ---------- kept on this device ----------
const pack = d => { const o = new Int16Array(d.length); for (let i = 0; i < d.length; i++) o[i] = clamp(d[i], -1, 1) * 32767; return o; }, unpack = o => { const d = new Float32Array(o.length); for (let i = 0; i < o.length; i++) d[i] = o[i] / 32767; return d; };
export class Shelf { // put(key, { d, rate, ... }), get(key), drop(key). If the browser will not keep things, they last until the page is closed
  constructor(name = 'canopy-band') { this.mem = new Map(); this.db = null; this.ready = new Promise(done => { try { const q = indexedDB.open(name, 1); q.onupgradeneeded = () => q.result.createObjectStore('voice'); q.onsuccess = () => { this.db = q.result; done(); }; q.onerror = q.onblocked = () => done(); } catch { done(); } }); }
  run(mode, fn) { return new Promise(done => { if (!this.db) return done(undefined); try { const t = this.db.transaction('voice', mode), r = fn(t.objectStore('voice')); t.oncomplete = () => done(r?.result); t.onerror = t.onabort = () => done(undefined); } catch { done(undefined); } }); }
  async put(key, v) { this.mem.set(key, v); await this.ready; return this.run('readwrite', s => s.put({ ...v, d: pack(v.d) }, key)); }
  async get(key) { if (this.mem.has(key)) return this.mem.get(key); await this.ready; const v = await this.run('readonly', s => s.get(key)); if (!v || !(v.d instanceof Int16Array) || !(v.rate > 0)) return null; const o = { ...v, d: unpack(v.d) }; this.mem.set(key, o); return o; }
  async drop(key) { this.mem.delete(key); await this.ready; return this.run('readwrite', s => s.delete(key)); }
}
