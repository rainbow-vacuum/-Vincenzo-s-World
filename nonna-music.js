// Nonna's Kitchen music and sounds: a tarantella band (mandolin, accordion, upright bass, tambourine) built from Erin's tune, plus every kitchen noise. One master gain and compressor.
const hz = n => 440 * 2 ** ((n - 69) / 12);
// Erin's tune (the A part) and her bass, then a sunny B part in C. Six eighth notes to a bar, the chord changes every half bar.
const A = [69, 72, 76, 76, 74, 72, 71, 74, 77, 77, 76, 74, 72, 76, 81, 80, 77, 74, 76, 71, 68, 69, 0, 0], B = [79, 76, 72, 74, 71, 74, 76, 79, 84, 83, 80, 76, 77, 81, 84, 79, 76, 72, 71, 74, 80, 81, 0, 0];
const BASS_A = [45, 40, 43, 45, 45, 41, 40, 45], BASS_B = [48, 43, 48, 40, 41, 48, 40, 45];
const CH = { 45: [57, 60, 64], 40: [56, 59, 64], 43: [55, 59, 62], 41: [56, 59, 62], 48: [55, 60, 64] }, CH_A = [null, [59, 64], null, null, null, null, null, null]; // an open fifth under bar 1b so it sits well with the tune
const FORM = ['A', 'A', 'B', 'A'];

export function Music(sound) {
  let chain = null, step = 0, nextAt = 0, mode = 'off', speed = 1, tense = 0, click = false, lift = 0, dead = false; const live = new Set(), loops = {};
  // the mixing desk, made again if the page hands us a new audio context
  function desk() { const ac = sound(); if (!ac || dead) return null; if (chain?.ac === ac) return chain; const master = ac.createGain(), comp = ac.createDynamicsCompressor(), band = ac.createGain(), fx = ac.createGain(), echo = ac.createDelay(.5), back = ac.createGain(), wet = ac.createGain();
    master.gain.value = .85; comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .2; band.gain.value = .5; fx.gain.value = .9; echo.delayTime.value = .21; back.gain.value = .22; wet.gain.value = .16;
    band.connect(master); fx.connect(master); band.connect(echo); echo.connect(back).connect(echo); echo.connect(wet).connect(master); master.connect(comp).connect(ac.destination);
    const n = ac.sampleRate * .6 | 0, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0); let s = 7; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823 - 1; }
    for (const k in loops) delete loops[k]; return chain = { ac, master, comp, band, fx, echo, back, wet, noise: buf }; }
  const keep = (src, s, e) => { live.add(src); src.onended = () => live.delete(src); src.start(s); if (e) src.stop(e); };
  // one voice: oscillator -> optional filter -> envelope -> bus
  function voice(c, bus, type, f, s, dur, vol, { a = .008, cut = 0, det = 0, to = 0 } = {}) { const o = c.ac.createOscillator(), g = c.ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + dur); o.detune.value = det; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + a); g.gain.exponentialRampToValueAtTime(.0001, s + dur);
    if (cut) { const lp = c.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; o.connect(lp).connect(g); } else o.connect(g); g.connect(bus); keep(o, s, s + dur + .03); }
  function hiss(c, bus, s, dur, vol, type = 'highpass', f = 6000, q = .7, to = 0) { const n = c.ac.createBufferSource(), fl = c.ac.createBiquadFilter(), g = c.ac.createGain(); n.buffer = c.noise; n.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, s); if (to) fl.frequency.exponentialRampToValueAtTime(to, s + dur); fl.Q.value = q; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + .006); g.gain.exponentialRampToValueAtTime(.0001, s + dur); n.connect(fl).connect(g).connect(bus); keep(n, s, s + dur + .03); }
  const pluck = (c, n, s, vol, long = .24) => { for (const det of [-7, 6]) voice(c, c.band, 'sawtooth', hz(n), s, long, vol * .55, { a: .004, cut: 3400, det }); voice(c, c.band, 'triangle', hz(n) * 2, s, long * .5, vol * .25, { a: .003 }); };
  const squeeze = (c, notes, s, dur, vol) => { for (const n of notes) { voice(c, c.band, 'square', hz(n), s, dur, vol * .5, { a: .025, cut: 1700 }); voice(c, c.band, 'sawtooth', hz(n), s, dur, vol * .4, { a: .03, cut: 2200, det: 9 }); } };
  const thump = (c, n, s, vol) => { voice(c, c.band, 'sine', hz(n), s, .42, vol, { a: .01 }); voice(c, c.band, 'triangle', hz(n + 12), s, .2, vol * .35, { a: .006, cut: 900 }); };
  const tamb = (c, s, vol) => hiss(c, c.band, s, .07, vol, 'highpass', 7000);

  // the band. modes: book (slow and gentle), cook, rush (faster and fuller), off
  function play() { const c = desk(); if (!c || mode === 'off') return; const now = c.ac.currentTime; if (nextAt < now) nextAt = now + .06;
    while (nextAt < now + .28) { const e = .18 / speed * (mode === 'book' ? 1.5 : 1), s = nextAt, sec = FORM[(step / 24 | 0) % 4], pass = (step / 96 | 0) % 2, i = step % 24, half = i / 3 | 0, on = i % 3, tune = sec === 'A' ? A : B, bass = (sec === 'A' ? BASS_A : BASS_B)[half], chord = (sec === 'A' && CH_A[half]) || CH[bass], up = lift + (mode === 'rush' && pass ? 2 : 0), n = tune[i], full = mode !== 'book';
      if (n) { const hi = full && pass && sec === 'A' ? 12 : 0; pluck(c, n + up + hi, s, full ? .2 : .13, full ? .24 : .5); if (full && (pass || mode === 'rush' || !tune[i + 1])) pluck(c, n + up + hi, s + e / 2, .12); if (mode === 'rush') pluck(c, n + up + 12, s, .07); }
      if (!on) { thump(c, bass + up - (full ? 0 : 0), s, full ? .34 : .24); if (!full) squeeze(c, chord.map(q => q + up), s, e * 2.8, .07); if (click) { voice(c, c.fx, 'sine', 1500, s, .05, .22, { a: .002 }); voice(c, c.fx, 'triangle', 750, s, .06, .16, { a: .002 }); } }
      else if (full) { squeeze(c, chord.map(q => q + up), s, e * .62, on === 2 ? .1 : .075); if (i === 23) thump(c, bass + up + 7, s, .2); }
      if (full && (mode === 'rush' || on !== 1)) tamb(c, s, on ? .05 : .11); if (mode === 'rush' && on) tamb(c, s + e / 2, .03);
      if (i >= 21 && full && sec !== 'A' || (i >= 21 && mode === 'rush')) for (let k = 0; k < 2; k++) tamb(c, s + k * e / 2, .05 + (i - 21) * .02); // a little roll into the next part
      if (tense > 0 && full) { voice(c, c.band, 'sawtooth', hz(33 + up), s, e * .8, .1 * tense, { a: .01, cut: 500 }); if (!on) hiss(c, c.band, s, .12, .08 * tense, 'bandpass', 2400, 2); }
      step++; nextAt += e; } }

  // ---------- sounds ----------
  const fx = f => { const c = desk(); if (c) f(c, c.ac.currentTime + .005); };
  const tone = (f, dur, vol, type = 'triangle', when = 0) => fx((c, s) => voice(c, c.fx, type, f, s + when, dur, vol, { a: .012 }));
  const S = {
    tone, good: () => [660, 880].forEach((f, i) => tone(f, .16, .12, 'triangle', i * .09)), bad: () => fx((c, s) => { voice(c, c.fx, 'sawtooth', 196, s, .22, .1, { cut: 900, a: .02, to: 175 }); voice(c, c.fx, 'sawtooth', 165, s + .2, .3, .1, { cut: 800, a: .02, to: 147 }); }),
    pop: () => tone(420 + Math.random() * 200, .1, .12, 'sine'), yum: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, .1, 'triangle', i * .1)),
    crack: q => fx((c, s) => { hiss(c, c.fx, s, .05, .3, 'bandpass', 2600, 1.2); voice(c, c.fx, 'sine', 190, s, .12, .25, { to: 90 }); if (q < .5) for (let i = 1; i < 4; i++) hiss(c, c.fx, s + i * .06, .03, .15, 'highpass', 5000); }),
    tap: () => fx((c, s) => voice(c, c.fx, 'sine', 900, s, .05, .12, { a: .002 })), chop: () => fx((c, s) => { voice(c, c.fx, 'sine', 170, s, .1, .32, { to: 70, a: .003 }); hiss(c, c.fx, s, .03, .2, 'bandpass', 1800, 1); }),
    plop: (k = 1) => fx((c, s) => voice(c, c.fx, 'sine', 520 * k, s, .14, .2, { to: 190 * k, a: .004 })), splat: () => fx((c, s) => { hiss(c, c.fx, s, .16, .25, 'lowpass', 700); voice(c, c.fx, 'sine', 240, s, .2, .2, { to: 70 }); }),
    sift: () => fx((c, s) => hiss(c, c.fx, s, .09, .07, 'bandpass', 5200, 1.5)), whoosh: () => fx((c, s) => hiss(c, c.fx, s, .32, .16, 'bandpass', 500, 1.2, 2200)), hiss: () => fx((c, s) => hiss(c, c.fx, s, .45, .14, 'highpass', 4500)),
    bubble: () => fx((c, s) => voice(c, c.fx, 'sine', 260 + Math.random() * 160, s, .09, .07, { to: 620, a: .01 })), flip: () => fx((c, s) => { hiss(c, c.fx, s, .22, .16, 'highpass', 3800); voice(c, c.fx, 'sawtooth', 700, s, .2, .04, { cut: 1500 }); }),
    ding: () => fx((c, s) => { voice(c, c.fx, 'sine', 1320, s, .7, .16, { a: .003 }); voice(c, c.fx, 'sine', 1760, s + .18, .8, .13, { a: .003 }); voice(c, c.fx, 'sine', 2640, s, .3, .04, { a: .003 }); }),
    clunk: () => fx((c, s) => { voice(c, c.fx, 'square', 120, s, .18, .14, { cut: 700 }); voice(c, c.fx, 'triangle', 900, s + .03, .08, .06); }), creak: () => fx((c, s) => { voice(c, c.fx, 'sawtooth', 300, s, .2, .05, { cut: 1400, to: 360 }); voice(c, c.fx, 'sawtooth', 420, s + .08, .18, .04, { cut: 1400, to: 380 }); }),
    meow: () => fx((c, s) => { voice(c, c.fx, 'sawtooth', 640, s, .34, .07, { cut: 1900, a: .05, to: 900 }); voice(c, c.fx, 'sawtooth', 900, s + .3, .3, .06, { cut: 1500, a: .02, to: 520 }); }),
    tick: (hi = 1) => fx((c, s) => voice(c, c.fx, 'sine', 1100 * hi, s, .05, .14, { a: .002 })), squish: () => fx((c, s) => voice(c, c.fx, 'sine', 150, s, .14, .26, { to: 95, a: .006 })), tear: () => fx((c, s) => hiss(c, c.fx, s, .3, .2, 'bandpass', 900, 3, 3000)),
    // the little tunes after each step, from "mamma mia" up to "perfetto", and the big one for a finished dish
    grade: g => fx((c, s) => { const up = [[64, 60], [64, 69], [69, 73, 76], [69, 73, 76, 81, 85]][g]; up.forEach((n, i) => { pluck(c, n + 12, s + i * .085, .2); if (g === 3) pluck(c, n + 12, s + i * .085 + .042, .12); }); if (g >= 2) squeeze(c, [57, 61, 64], s, .34 + g * .08, .09); else squeeze(c, g ? [57, 60, 64] : [56, 59, 62], s, .4, .08); }),
    fanfare: () => fx((c, s) => { [69, 73, 76, 81, 76, 81, 85].forEach((n, i) => { for (let k = 0; k < 2; k++) pluck(c, n + 12, s + i * .13 + k * .065, .2); }); squeeze(c, [57, 61, 64, 69], s, .5, .1); squeeze(c, [57, 61, 64, 69], s + .52, .9, .12); thump(c, 45, s, .35); thump(c, 45, s + .52, .4); for (let i = 0; i < 12; i++) tamb(c, s + .52 + i * .06, .08); }),
    ticket: () => fx((c, s) => { voice(c, c.fx, 'sine', 1568, s, .25, .12, { a: .003 }); voice(c, c.fx, 'sine', 2093, s + .09, .3, .1, { a: .003 }); }),
  };
  // sounds that go on for a while: frying, pouring. level 0 turns one off
  function loop(name, level) { const c = desk(); if (!c) return; let l = loops[name]; if (!l) { if (level <= 0) return; const n = c.ac.createBufferSource(), fl = c.ac.createBiquadFilter(), g = c.ac.createGain(), [type, f, q] = { fry: ['highpass', 3600, .5], pour: ['bandpass', 1100, 1.4], boil: ['lowpass', 520, 1], steam: ['highpass', 6000, .5] }[name]; n.buffer = c.noise; n.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; n.connect(fl).connect(g).connect(c.fx); keep(n, c.ac.currentTime); l = loops[name] = { n, g }; }
    l.g.gain.setTargetAtTime(Math.max(0, level), c.ac.currentTime, .05); }
  const quiet = () => { for (const k in loops) loop(k, 0); };
  return { S, loop, quiet, frame: play,
    set(m, sp = 1) { if (m !== mode && (mode === 'off' || mode === 'book' || m === 'book')) { step = step - step % 24; } mode = m; speed = sp; }, mood(t, cl = false, up = 0) { tense = t; click = cl; lift = up; },
    get eighth() { return .18 / speed; }, now() { const ac = sound(); return ac ? ac.currentTime : null; },
    // when the next half bar starts, so a rhythm step can count in with the band
    nextBeat() { const c = desk(); if (!c) return null; const left = (3 - step % 3) % 3; return nextAt + left * (.18 / speed); },
    dispose() { dead = true; mode = 'off'; for (const s of live) { try { s.onended = null; s.stop(); } catch {} } live.clear(); if (chain) { try { chain.master.gain.value = 0; for (const k of ['master', 'comp', 'band', 'fx', 'echo', 'back', 'wet']) chain[k].disconnect(); } catch {} } chain = null; } };
}
