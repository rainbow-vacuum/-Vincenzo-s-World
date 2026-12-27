// Clara's Surf Shack: the band and every splash. Surf rock made with Web Audio: drums, bass, rhythm guitar, a twangy lead and a drip of reverb, through one volume knob and a compressor.
import { BEAT, PART } from './surf-waves.js';
const hz = m => 440 * 2 ** ((m - 69) / 12);
// Tunes: 32 notes for 4 bars, 0 is a rest. The first two are the tune Erin's first version played; the others answer it
const T_A = [64, 0, 67, 64, 71, 0, 69, 67, 69, 0, 72, 69, 76, 0, 74, 72, 67, 0, 71, 74, 0, 71, 69, 67, 66, 0, 71, 75, 78, 0, 75, 71], T_B = [76, 74, 71, 0, 74, 71, 67, 0, 69, 72, 76, 0, 72, 69, 0, 0, 67, 71, 74, 0, 79, 78, 74, 0, 75, 71, 66, 0, 71, 0, 0, 0],
  T_C = [72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 78, 81, 0, 78, 74, 0, 76, 79, 83, 0, 79, 76, 0, 71, 75, 0, 78, 0, 83, 81, 78, 75], T_S = [64, 64, 65, 68, 69, 68, 65, 64, 64, 0, 71, 72, 71, 68, 65, 64, 65, 65, 69, 72, 77, 72, 69, 65, 64, 68, 71, 76, 75, 72, 71, 68],
  T_T = [69, 0, 72, 76, 81, 0, 76, 72, 69, 72, 76, 81, 84, 0, 81, 0, 76, 0, 79, 83, 88, 0, 83, 79, 75, 78, 83, 87, 83, 0, 78, 0], T_K = [64, 0, 64, 67, 71, 0, 71, 0, 74, 0, 74, 72, 69, 0, 66, 0, 67, 0, 67, 72, 76, 0, 74, 72, 71, 0, 75, 0, 78, 75, 71, 0],
  T_Q = [76, 75, 76, 0, 79, 78, 79, 0, 81, 80, 81, 0, 84, 0, 81, 79, 77, 76, 77, 0, 81, 80, 81, 0, 83, 0, 87, 0, 90, 87, 83, 0], T_U = [71, 0, 76, 0, 80, 0, 76, 0, 73, 0, 76, 0, 81, 0, 0, 0, 71, 0, 75, 0, 78, 0, 83, 0, 80, 0, 76, 0, 71, 0, 0, 0];
// Chords: [lowest note, 3 minor or 4 major], one for each bar
const C_A = [[40, 3], [45, 3], [43, 4], [47, 4]], C_C = [[36, 4], [38, 4], [40, 3], [47, 4]], C_S = [[40, 3], [40, 3], [41, 4], [40, 3]], C_T = [[45, 3], [45, 3], [40, 3], [47, 4]], C_K = [[40, 3], [38, 4], [36, 4], [47, 4]], C_Q = [[40, 3], [43, 4], [41, 4], [47, 4]], C_U = [[40, 4], [45, 4], [47, 4], [40, 4]];
const STYLES = [{ key: 0, drum: 'surf', lead: 'twang', parts: [[T_A, C_A], [T_B, C_A], [T_C, C_C]] }, { key: -2, drum: 'half', lead: 'croon', parts: [[T_A, C_A], [T_C, C_C], [T_B, C_A]] }, { key: 3, drum: 'night', lead: 'glow', parts: [[T_A, C_A], [T_B, C_A], [T_C, C_C]] },
  { key: -4, drum: 'toms', lead: 'trem', parts: [[T_S, C_S], [T_T, C_T]] }, { key: 1, drum: 'shanty', lead: 'reed', parts: [[T_K, C_K], [T_B, C_A], [T_K, C_K], [T_C, C_C]] }, { key: 5, drum: 'uke', lead: 'uke', parts: [[T_U, C_U]] }], BOSS = [T_Q, C_Q];
export const SHACK = 5;

export function band(sound, calm) {
  let ac = null, out = null, mus = null, lp = null, rev = null, buf = null, tick = 0, dead = false, shellN = 0, shellT = 0, jellyN = 0, muffled = false;
  function rig() { const a = dead ? null : sound(); if (!a) return null; if (a === ac) return a; ac = a; // everything goes through here: one volume, one compressor
    const comp = a.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .2; out = a.createGain(); out.gain.value = .85; out.connect(comp).connect(a.destination); out.comp = comp;
    lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; lp.Q.value = .7; mus = a.createGain(); mus.gain.value = .9; mus.connect(lp).connect(out);
    const n = Math.floor(a.sampleRate * 1.3), ir = a.createBuffer(2, n, a.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6 * (i < 400 ? i / 400 : 1); } // a spring tank, more or less
    rev = a.createConvolver(); rev.buffer = ir; const wet = a.createGain(); wet.gain.value = .5; rev.connect(wet).connect(lp); rev.wet = wet;
    buf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return a; }
  // one note. o: to (slide to this pitch), a (attack), lp (soften), wet (how much reverb), vib (wobble), dst
  function note(type, f, t0, len, vol, o = {}) { const a = ac, osc = a.createOscillator(), g = a.createGain(); osc.type = type; osc.frequency.setValueAtTime(f, t0); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + len); if (o.cents) osc.detune.value = o.cents;
    if (o.vib) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = o.vib; lg.gain.value = f * .012; l.connect(lg).connect(osc.frequency); l.start(t0); l.stop(t0 + len + .05); }
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + (o.a || .006)); g.gain.exponentialRampToValueAtTime(.0008, t0 + len); let last = osc; if (o.lp) { const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(o.lp, t0); if (o.lpTo) fl.frequency.exponentialRampToValueAtTime(o.lpTo, t0 + len); fl.Q.value = o.q || 1; osc.connect(fl); last = fl; }
    last.connect(g); g.connect(o.dst || mus); if (o.wet) { const w = a.createGain(); w.gain.value = o.wet; g.connect(w).connect(rev); } osc.start(t0); osc.stop(t0 + len + .03); }
  // a burst of hiss. o: type and f of the filter, fTo, q, wet, dst
  function hiss(t0, len, vol, o = {}) { const a = ac, s = a.createBufferSource(), g = a.createGain(), fl = a.createBiquadFilter(); s.buffer = buf; fl.type = o.type || 'highpass'; fl.frequency.setValueAtTime(o.f || 6000, t0); if (o.fTo) fl.frequency.exponentialRampToValueAtTime(o.fTo, t0 + len); fl.Q.value = o.q || .8;
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + (o.a || .003)); g.gain.exponentialRampToValueAtTime(.0008, t0 + len); s.connect(fl).connect(g); g.connect(o.dst || mus); if (o.wet) { const w = a.createGain(); w.gain.value = o.wet; g.connect(w).connect(rev); } s.start(t0, Math.random() * .5); s.stop(t0 + len + .03); }
  const kick = (t, v = 1) => { note('sine', 150, t, .16, .5 * v, { to: 42 }); note('triangle', 90, t, .05, .2 * v, { to: 50 }); }, snare = (t, v = 1) => { hiss(t, .14, .26 * v, { type: 'bandpass', f: 2100, q: .7, wet: .35 }); note('triangle', 210, t, .08, .16 * v, { to: 150 }); },
    hat = (t, v = 1, open) => hiss(t, open ? .16 : .035, .07 * v, { f: 7500 }), tom = (t, p, v = 1) => note('sine', p, t, .2, .34 * v, { to: p * .55, wet: .2 }), crash = (t, v = 1) => { hiss(t, 1.1, .2 * v, { f: 4200, wet: .4 }); hiss(t, .5, .1 * v, { type: 'bandpass', f: 9000, q: 2 }); }, shaker = (t, v = 1) => hiss(t, .05, .035 * v, { type: 'bandpass', f: 5200, q: 1.4, a: .012 });
  const strum = (ch, key, t, len, vol, up = 12, tone = 2600) => { [0, ch[1], 7, 12].forEach((d, j) => note(j % 2 ? 'square' : 'sawtooth', hz(ch[0] + up + d + key), t + j * .008, len, vol * (j === 3 ? .6 : 1), { lp: tone, wet: .25 })); };
  function lead(kind, m, t, d, tube) { const f = hz(m); if (tube) return note('sine', f, t, .28 * d, .05, { wet: .6 });
    if (kind === 'twang') { note('sawtooth', f, t, .24 * d, .075, { lp: 3400, lpTo: 900, wet: .45 }); note('square', f, t, .2 * d, .022, { lp: 2400, cents: 6 }); note('sawtooth', f, t + .12 * d, .14 * d, .028, { lp: 2000, wet: .3 }); } // the echo is from Erin's first version
    else if (kind === 'croon') { note('triangle', f, t, .5 * d, .1, { a: .03, vib: 5.5, wet: .6 }); note('sine', f * 2, t, .4 * d, .022, { a: .04, wet: .4 }); }
    else if (kind === 'glow') { note('sine', f, t, .42 * d, .085, { a: .012, vib: 6, wet: .7 }); note('triangle', f * 2, t, .16 * d, .03, { wet: .5 }); }
    else if (kind === 'trem') for (let j = 0; j < 2; j++) note('sawtooth', f / 2, t + j * BEAT / 4 * d, .11 * d, .085, { lp: 3000, lpTo: 1200, wet: .4 });
    else if (kind === 'reed') { note('square', f, t, .22 * d, .045, { lp: 2100, vib: 6.5, a: .015, wet: .3 }); note('sawtooth', f, t, .22 * d, .03, { lp: 1800, cents: -9, a: .015 }); }
    else { note('triangle', f, t, .3 * d, .09, { wet: .4 }); note('sine', f * 2, t, .12 * d, .03); } }
  // one sixteenth of the song. Every part of a wave is 4 bars and a drum fill of 2 beats that rolls into the flag
  function sixteenth(i, t, d, st) { const S = STYLES[st.style] || STYLES[0], b = i >> 2, p = Math.floor(b / PART), bar = (b % PART) >> 2, q = (i - p * PART * 4) % 16, boss = st.boss?.(i), [tune, chords] = boss ? BOSS : S.parts[p % S.parts.length], key = S.key, tube = st.tube?.(i), fill = bar === 4, ch = chords[fill ? 3 : bar], e = (i - p * PART * 4) >> 1, m = fill ? 0 : tune[e % 32], drum = boss ? 'boss' : S.drum;
    if (q === 0 && bar === 0 && (i - p * PART * 4) === 0 && !tube && drum !== 'uke') crash(t, p ? .9 : .6);
    if (fill) { if (drum === 'uke') { if (q % 2 === 0) shaker(t, 1.4); } else if (!tube) { tom(t, [220, 220, 180, 180, 150, 150, 120, 105][q % 8] * (q % 2 ? .97 : 1), .7 + q * .05); if (q % 4 === 0) kick(t, .8); if (q >= 6) snare(t, .5); } if (q % 2 === 0) note('sawtooth', hz(ch[0] + key + (q >= 4 ? 2 : 0)), t, .2 * d, .1, { lp: 600 }); return; }
    if (tube) { if (q === 0) kick(t, .7); if (q === 0 || q === 6) note('sine', hz(ch[0] + key), t, .9 * d, .16, { a: .04 }); if (q % 4 === 2) hat(t, .5); if (i % 2) note('sine', hz(ch[0] + [0, 7, 12][i % 3] + 24 + key), t, .2 * d, .04, { wet: .7 }); if (i % 2 === 0 && m) lead(S.lead, m + key, t, d, true); return; }
    // drums
    if (drum === 'surf') { if (q === 0 || q === 8 || q === 10) kick(t); if (q === 4 || q === 12) snare(t); if (bar === 3 && q >= 14) snare(t, .55); if (q % 2 === 0) hat(t, q % 4 ? .9 : .55, q === 14 && bar % 2 === 1); if (st.hot && q % 2) shaker(t, 1.2); }
    else if (drum === 'half') { if (q === 0 || q === 10) kick(t, .9); if (q === 8) snare(t, .9); if (q % 4 === 0) hat(t, .6); shaker(t, q % 4 === 2 ? 1.3 : .6); if (st.hot && q % 4 === 2) hat(t, .7, true); }
    else if (drum === 'night') { if (q === 0 || q === 6 || q === 10) kick(t, .9); if (q === 4 || q === 12) { snare(t, .6); hiss(t, .09, .1, { type: 'bandpass', f: 1300, q: 1.2, wet: .5 }); } hat(t, q % 4 === 2 ? .8 : .3); if (st.hot && q % 4 === 3) shaker(t, 1.5); }
    else if (drum === 'toms') { if (q === 0 || q === 8) kick(t); if (q === 4 || q === 12) snare(t); if (q % 2 === 0 || q % 8 === 7) tom(t, [110, 110, 150, 110, 110, 150, 110, 180][(q >> 1) % 8], q % 4 === 0 ? .75 : .5); if (q % 4 === 2) hat(t, .7); if (st.hot && q % 2) shaker(t, 1.2); }
    else if (drum === 'shanty') { if (q === 0 || q === 8) kick(t); if (q === 4 || q === 12) snare(t, .85); if (q % 4 === 2) { hat(t, .9); shaker(t, 1.6); } if (q === 15 && bar % 2) tom(t, 140, .5); if (st.hot && q % 2) shaker(t, 1); }
    else if (drum === 'boss') { if (q % 4 === 0 || q === 14) kick(t); if (q === 4 || q === 12) snare(t); hat(t, q % 2 ? .4 : .8); if (q % 8 === 6) tom(t, 120, .7); }
    else { if (q === 0 || q === 8) kick(t, .45); if (q === 12) hiss(t, .05, .12, { type: 'bandpass', f: 1700, q: 3 }); if (q % 2 === 0) shaker(t, q % 4 ? 1.5 : .8); }
    // bass: it walks around the chord
    const walk = drum === 'half' ? [0, -1, -1, 7, 12, -1, 7, -1] : drum === 'boss' ? [0, 0, 3, 0, 5, 0, 6, 5] : drum === 'uke' ? [0, -1, 7, -1, 0, -1, 7, 4] : [0, 0, 7, 0, 12, 0, 7, bar === 3 ? 10 : 7]; if (q % 2 === 0 && walk[q >> 1] >= 0) { const f = hz(ch[0] + walk[q >> 1] + key); note('sawtooth', f, t, .21 * d, .15, { lp: 520, lpTo: 220 }); note('triangle', f, t, .2 * d, .13); }
    // rhythm guitar: chk on the off beats. The ukulele strums
    if (drum === 'uke') { if ([0, 4, 6, 10, 12, 14].includes(q)) strum(ch, key, t, (q % 4 ? .12 : .3) * d, .028, 24, 3600); }
    else if (drum === 'half') { if (q % 2 === 0) note('triangle', hz(ch[0] + [12, 19, 12 + ch[1], 24, 19, 12 + ch[1], 24, 19][q >> 1] + key), t, .5 * d, .05, { wet: .5 }); }
    else if (drum === 'night') { if (q === 0) for (const dd of [12, 12 + ch[1], 19]) note('sine', hz(ch[0] + dd + key), t, 1.9 * d, .035, { a: .15, vib: 4, wet: .5 }); if (q % 4 === 2) strum(ch, key, t, .08 * d, .016); }
    else if (q % 4 === 2 || (drum === 'boss' || drum === 'toms') && q % 8 === 0) strum(ch, key, t, (drum === 'boss' ? .16 : .09) * d, drum === 'toms' ? .03 : .024);
    if (i % 2 === 0 && m) lead(S.lead, m + key, t, d, false); }
  function play(T, fast, st) { const a = rig(), now = T / BEAT * 4; if (!a) { tick = Math.ceil(now); return; } if (tick < now - 2 || tick > now + 6) tick = Math.ceil(now); if (st.tube && muffled !== !!st.inTube) { muffled = !!st.inTube; lp.frequency.cancelScheduledValues(a.currentTime); lp.frequency.setTargetAtTime(muffled ? 1100 : 18000, a.currentTime, muffled ? .12 : .06); rev.wet.gain.setTargetAtTime(muffled ? .9 : .5, a.currentTime, .1); }
    while (tick * BEAT / 4 < T + .11 * fast) { const i = tick++; sixteenth(i, a.currentTime + Math.max(0, i * BEAT / 4 - T) / fast, 1 / fast, st); } }
  const sync = T => { tick = Math.ceil(T / BEAT * 4); if (ac && lp) { muffled = false; lp.frequency.setTargetAtTime(18000, ac.currentTime, .05); } };
  // ---------- splashes, tricks and everything else ----------
  const S = { dst: null }, fx = f => (...q) => { const a = rig(); if (a) { S.dst = out; f(a.currentTime + .005, ...q); } }, N = (type, f, t, len, vol, o = {}) => note(type, f, t, len, vol, { dst: out, ...o }), Hs = (t, len, vol, o = {}) => hiss(t, len, vol, { dst: out, ...o }), PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const sfx = {
    jump: fx(t => { N('triangle', 330, t, .16, .11, { to: 690 }); Hs(t, .14, .08, { type: 'bandpass', f: 900, fTo: 3200, q: 1.2 }); }),
    launch: fx(t => { N('triangle', 300, t, .32, .13, { to: 1250 }); Hs(t, .4, .16, { type: 'bandpass', f: 600, fTo: 5200, q: 1 }); N('sine', 150, t, .2, .16, { to: 300 }); }),
    land: fx((t, big) => { N('sine', 170, t, .12, .16, { to: 70 }); Hs(t, big ? .4 : .2, big ? .2 : .11, { type: 'lowpass', f: 3800, fTo: 500 }); }),
    whoosh: fx((t, k = 1) => Hs(t, .34, .1, { type: 'bandpass', f: 500 * k, fTo: 2600 * k, q: 2.2, a: .05 })),
    grab: fx(t => { N('square', 660, t, .07, .05, { lp: 2600 }); N('square', 990, t + .06, .09, .05, { lp: 2600 }); }),
    did: fx((t, n = 0) => { const f = hz(76 + PENTA[Math.min(10, n)]); N('square', f, t, .16, .07, { lp: 4000, wet: .3 }); N('sine', f * 2, t + .03, .22, .06, { wet: .4 }); }),
    bank: fx((t, mult = 1, n = 1) => { const k = Math.min(8, mult - 1); for (let j = 0; j < 3 + Math.min(3, n); j++) N(j % 2 ? 'triangle' : 'square', hz(72 + PENTA[Math.min(10, k + j)]), t + j * .055, .2, .075, { lp: 5000, wet: .35 }); N('sine', hz(48 + PENTA[Math.min(10, k)]), t, .3, .12); Hs(t, .25, .05, { f: 8000 }); }),
    fluff: fx(t => { N('sawtooth', 240, t, .34, .1, { to: 90, lp: 1400 }); N('square', 180, t + .1, .3, .06, { to: 70, lp: 900 }); Hs(t, .18, .1, { type: 'lowpass', f: 1800 }); }),
    shell: fx(t => { if (t - shellT > .9) shellN = 0; shellT = t; const f = hz(81 + PENTA[shellN++ % 8]); N('square', f, t, .13, .055, { lp: 5200 }); N('sine', f * 1.5, t + .04, .16, .05, { wet: .3 }); }),
    bounce: fx(t => { N('sine', 240, t, .36, .2, { to: 1150 }); N('triangle', 120, t, .16, .14, { to: 360 }); }),
    jelly: fx(t => { const f = hz(69 + PENTA[jellyN++ % 6 + 2]); N('sine', f, t, .7, .15, { wet: .7, vib: 7 }); N('triangle', f * 2, t, .3, .05, { wet: .6 }); N('sine', 200, t, .26, .14, { to: 760 }); }),
    ramp: fx(t => { N('square', 220, t, .3, .07, { to: 1320, lp: 3000 }); Hs(t, .3, .12, { type: 'bandpass', f: 800, fTo: 4000, q: 1.5 }); }),
    spout: fx(t => { Hs(t, 1.1, .26, { type: 'bandpass', f: 500, fTo: 6000, q: .8, a: .05, wet: .4 }); N('sine', 110, t, .9, .22, { to: 880 }); N('triangle', 220, t + .1, .8, .08, { to: 1760 }); }),
    dolphin: fx(t => { for (let j = 0; j < 4; j++) N('sine', 1500 + j * 260, t + j * .075, .07, .07, { to: 2600 + j * 300 }); }),
    close: fx(t => { Hs(t, .16, .09, { type: 'bandpass', f: 3000, fTo: 900, q: 3 }); N('sine', 1320, t, .1, .05); }),
    flag: fx(t => { N('triangle', 659, t, .14, .1); N('triangle', 988, t + .1, .3, .1, { wet: .4 }); N('sine', 1319, t + .1, .4, .05, { wet: .4 }); }),
    crash: fx(t => { N('sawtooth', 320, t, .5, .14, { to: 55, lp: 2000 }); N('triangle', 130, t, .3, .2, { to: 45 }); Hs(t, .6, .22, { type: 'lowpass', f: 5000, fTo: 400 }); }),
    pop: fx(t => { N('square', 900, t, .2, .1, { to: 200, lp: 3000 }); Hs(t, .08, .12, { f: 3000 }); }),
    tubeIn: fx(t => { Hs(t, .7, .14, { type: 'lowpass', f: 4000, fTo: 300 }); N('sine', 220, t, .6, .1, { to: 110 }); }),
    tubeOut: fx(t => { Hs(t, .6, .16, { type: 'bandpass', f: 400, fTo: 6000, q: .9 }); for (const [j, m] of [[0, 76], [1, 80], [2, 83], [3, 88]]) N('triangle', hz(m), t + j * .06, .25, .07, { wet: .4 }); }),
    spray: fx(t => Hs(t, .22, .045, { type: 'bandpass', f: 2400, fTo: 5200, q: .7, a: .03 })),
    thunder: fx(t => { Hs(t, 1.8, .3, { type: 'lowpass', f: 420, fTo: 60, a: .04 }); Hs(t + .12, 1.2, .16, { type: 'lowpass', f: 900, fTo: 90, a: .1 }); }),
    plop: fx(t => { N('sine', 520, t, .12, .1, { to: 140 }); Hs(t, .1, .05, { type: 'lowpass', f: 2400 }); }),
    squid: fx(t => { N('sine', 90, t, .5, .22, { to: 260, vib: 9 }); N('triangle', 180, t + .15, .4, .08, { to: 70 }); }),
    tap: fx(t => N('triangle', 880, t, .06, .07)), pick: fx(t => { N('triangle', 660, t, .08, .08); N('triangle', 990, t + .07, .14, .08, { wet: .3 }); }),
    hot: fx(t => { for (let j = 0; j < 5; j++) N('sawtooth', hz(64 + j * 5), t + j * .04, .2, .05, { lp: 3000 + j * 600, wet: .3 }); }),
    medal: fx((t, n = 1) => { for (let j = 0; j <= n; j++) { N('triangle', hz(72 + [0, 4, 7, 12, 16][j]), t + j * .12, .5, .09, { wet: .5 }); N('sine', hz(84 + [0, 4, 7, 12, 16][j]), t + j * .12, .3, .04); } Hs(t + n * .12, .7, .07, { f: 7000, wet: .4 }); }),
    win: fx((t, key = 0) => { const k = key + 4; [[0, 64], [.14, 68], [.28, 71], [.42, 76], [.7, 73], [.84, 76], [.98, 81], [1.26, 75], [1.4, 78], [1.54, 83]].forEach(([d, m]) => { N('sawtooth', hz(m + k), t + d, .3, .07, { lp: 3600, wet: .45 }); N('square', hz(m + k), t + d, .22, .025, { lp: 2400 }); }); // up the chords of E, A and B, then home
      for (const [d, r] of [[0, 40], [.7, 45], [1.26, 47], [1.82, 40]]) { N('sawtooth', hz(r + k), t + d, .5, .16, { lp: 600 }); N('triangle', hz(r + k), t + d, .5, .12); } for (const m of [64, 68, 71, 76, 80]) N('sawtooth', hz(m + k), t + 1.82, 1.5, .05, { lp: 3200, wet: .6, vib: 5 }); for (let j = 0; j < 6; j++) { S.dst = out; note('sine', [220, 200, 180, 160, 130, 110][j], t + 1.4 + j * .07, .2, .22, { to: 70, dst: out }); } Hs(t + 1.82, 1.6, .2, { f: 4200, wet: .4 }); Hs(t, .8, .1, { f: 5000 }); N('sine', 150, t + 1.82, .2, .4, { to: 42 }); }) };
  function stop() { dead = true; if (out) { try { out.gain.cancelScheduledValues(0); out.gain.value = 0; out.disconnect(); out.comp.disconnect(); mus.disconnect(); lp.disconnect(); rev.disconnect(); rev.wet.disconnect(); } catch {} } ac = out = mus = lp = rev = buf = null; }
  return { play, sync, sfx, stop }; }
