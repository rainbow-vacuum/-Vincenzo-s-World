// Vincenzo's World: the Glow Disc Duel's music and sounds. All of it is made here, in code: there are no sound files.
// Every court has its own tune. A tune has four layers (drums, bass, chords, melody) and the game turns more of them on as a rally heats up.
// The music is played a little ahead from the game's own frames, so it stops by itself when the game stops.
const MODES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], phrygian: [0, 1, 3, 5, 7, 8, 10], mixo: [0, 2, 4, 5, 7, 9, 10], harmonic: [0, 2, 3, 5, 7, 8, 11] };
const _ = null;
// bpm: speed. root: the lowest note (a MIDI number). chords: the step of the scale each bar sits on. lead: the tune, two bars of eight notes, as steps of the scale above the bar's chord (_ is a rest).
// turn: the tune for the last two bars. bass: eight notes a bar, as steps above the chord. kick, snare, hat: sixteen steps a bar. swing: how much every other step is late
export const TUNES = {
  menu: { bpm: 104, root: 48, mode: 'major', chords: [0, 5, 3, 4], lead: [4, _, 2, 4, 7, _, 4, _, 5, _, 4, 2, 4, _, _, _], turn: [5, _, 4, 5, 7, _, 9, _, 8, 7, 5, 4, 2, _, _, _], bass: [0, _, 0, _, 4, _, 0, _], kick: 'x.......x.......', snare: '....x.......x...', hat: '..x...x...x...x.', lw: 'triangle', bw: 'sine', pad: .5, swing: .1 },
  canopy: { bpm: 116, root: 45, mode: 'major', chords: [0, 3, 5, 4], lead: [0, 2, 4, _, 4, 2, 4, 7, 5, _, 4, _, 2, _, 0, _], turn: [7, _, 7, 5, 4, _, 5, 4, 2, 4, 5, 7, 9, _, 7, _], bass: [0, _, 0, 4, _, 0, 4, 7], kick: 'x.....x.x.......', snare: '....x.......x..x', hat: 'x.x.x.x.x.x.x.x.', lw: 'square', bw: 'triangle', pad: .35, swing: .16, wood: true },
  beach: { bpm: 122, root: 48, mode: 'mixo', chords: [0, 3, 0, 4], lead: [4, _, 4, 5, _, 4, _, 2, 4, _, 7, _, 5, 4, 2, _], turn: [2, 4, 5, _, 7, _, 5, 4, 5, _, 4, 2, 0, _, _, 0], bass: [0, _, _, 0, 4, _, 2, _], kick: 'x..x..x...x.x...', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx', lw: 'triangle', bw: 'sine', pad: .3, swing: .2, steel: true },
  ice: { bpm: 100, root: 50, mode: 'lydian', chords: [0, 1, 5, 4], lead: [7, _, 4, _, 8, _, 7, 4, 3, _, 4, _, 7, _, _, _], turn: [9, _, 8, 7, 4, _, 3, 4, 7, _, 8, _, 11, _, _, _], bass: [0, _, _, _, 4, _, _, _], kick: 'x.........x.....', snare: '........x.......', hat: 'x...x...x...x.x.', lw: 'sine', bw: 'sine', pad: .7, swing: 0, bell: true },
  arcade: { bpm: 138, root: 45, mode: 'minor', chords: [0, 5, 2, 6], lead: [0, 2, 4, 7, 4, 2, 4, 7, 9, 7, 4, 7, 4, 2, 0, _], turn: [7, 9, 7, 4, 7, 9, 11, 9, 7, 4, 2, 4, 7, _, 7, _], bass: [0, 0, 7, 0, 0, 7, 0, 7], kick: 'x...x...x...x...', snare: '....x.......x.x.', hat: '..x...x...x...x.', lw: 'square', bw: 'square', pad: .15, swing: 0, chip: true },
  cliff: { bpm: 108, root: 47, mode: 'dorian', chords: [0, 3, 6, 4], lead: [4, _, _, 7, 5, 4, _, 2, 4, _, 2, 0, 2, _, _, _], turn: [4, 5, 7, _, 9, _, 7, 5, 4, _, 5, 4, 2, _, 4, _], bass: [0, _, 4, _, 0, _, 7, 4], kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', lw: 'triangle', bw: 'triangle', pad: .55, swing: .12, flute: true },
  volcano: { bpm: 128, root: 40, mode: 'phrygian', chords: [0, 1, 0, 6], lead: [0, _, 0, 1, 0, _, 4, _, 3, _, 1, 0, 1, _, 0, _], turn: [7, _, 7, 8, 7, _, 4, 3, 4, _, 3, 1, 0, _, 0, 0], bass: [0, 0, _, 0, 0, _, 0, 4], kick: 'x..x..x.x..x..x.', snare: '....x.......x...', hat: 'xxx.xxx.xxx.xxx.', lw: 'sawtooth', bw: 'sawtooth', pad: .3, swing: 0, toms: true },
  moon: { bpm: 96, root: 49, mode: 'lydian', chords: [0, 4, 1, 5], lead: [4, _, _, _, 7, _, 6, _, 4, _, 3, _, 4, _, _, _], turn: [8, _, 7, _, 6, _, 4, _, 3, 4, 6, _, 7, _, _, _], bass: [0, _, _, 7, _, _, 4, _], kick: 'x.......x..x....', snare: '........x.......', hat: '..x...x...x..xx.', lw: 'sine', bw: 'triangle', pad: .8, swing: 0, echo: true },
  neon: { bpm: 132, root: 43, mode: 'minor', chords: [0, 5, 3, 4], lead: [4, 4, _, 4, 7, _, 4, 2, 4, _, 7, _, 9, 7, 4, _], turn: [9, 9, _, 9, 11, _, 9, 7, 9, _, 7, 4, 7, _, 4, 2], bass: [0, _, 0, 0, _, 0, 7, 4], kick: 'x...x...x...x...', snare: '....x..x....x...', hat: '..x...x...x...xx', lw: 'sawtooth', bw: 'sawtooth', pad: .4, swing: 0, big: true },
  mirror: { bpm: 126, root: 44, mode: 'harmonic', chords: [0, 3, 5, 4], lead: [0, _, 2, 4, _, 6, 4, _, 5, _, 4, 2, 1, _, 0, _], turn: [4, _, 6, 7, _, 8, 7, _, 6, 4, 2, 4, 6, _, 7, _], bass: [0, _, 7, 0, _, 7, 0, 4], kick: 'x.....x.x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.xxxx', lw: 'square', bw: 'triangle', pad: .6, swing: 0, echo: true, bell: true },
  smash: { bpm: 144, root: 48, mode: 'major', chords: [0, 3, 4, 3], lead: [0, 2, 4, 2, 4, 7, 4, 7, 9, 7, 4, 7, 4, 2, 0, 2], turn: [4, 5, 7, 5, 7, 9, 7, 9, 11, 9, 7, 9, 7, 4, 7, _], bass: [0, 0, 4, 0, 0, 4, 0, 7], kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', lw: 'square', bw: 'triangle', pad: .2, swing: 0, chip: true } };

export function makeSound(getAc) {
  let ac = null, out = null, music = null, noise = null, echo = null, on = true, tune = null, step = 0, nextT = 0, heat = 0, want = 0, level = 1, quiet = 0;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // the sound setup is made again if the game hands us a new one
  function ready() { const a = getAc(); if (!a) return null; if (a === ac) return ac; ac = a;
    const squash = ac.createDynamicsCompressor(); squash.threshold.value = -14; squash.ratio.value = 5; squash.connect(ac.destination); out = ac.createGain(); out.gain.value = .9; out.connect(squash); music = ac.createGain(); music.gain.value = 0; music.connect(out);
    const len = ac.sampleRate; noise = ac.createBuffer(1, len, len); const ch = noise.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    echo = ac.createDelay(1); echo.delayTime.value = .31; const back = ac.createGain(); back.gain.value = .34; const soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 2200; echo.connect(soft).connect(back).connect(echo); back.connect(music); nextT = 0; return ac; }
  // one note. f1: where the pitch slides to. cut: a low-pass filter, for a softer sound
  function note(to, f0, t, dur, vol, type = 'triangle', { f1 = f0, cut = 0, attack = .005, vib = 0 } = {}) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.5; lg.gain.value = f0 * vib; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur + .05); }
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur); let last = o; if (cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; o.connect(f); last = f; } last.connect(g).connect(to); o.start(t); o.stop(t + dur + .03); return g; }
  function hiss(to, t, dur, vol, kind = 'highpass', freq = 6000, f1 = freq) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; f.type = kind; f.frequency.setValueAtTime(freq, t); if (f1 !== freq) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = kind === 'bandpass' ? 1.4 : .7;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f).connect(g).connect(to); s.start(t, Math.random() * .5); s.stop(t + dur + .03); }

  // ---------- music ----------
  function bar(T, n, t, sp) { const scale = MODES[T.mode], at = (deg, oct = 0) => { const k = scale.length, d = Math.floor(deg / k); return hz(T.root + 12 * (d + oct) + scale[deg - d * k]); }, b = Math.floor(n / 16) % 4, s = n % 16, chord = T.chords[b], lay = heat;
    if (T.kick[s] === 'x') { note(music, T.toms ? 110 : 150, t, .16, .5, 'sine', { f1: 42 }); }
    if (lay >= 1 && T.snare[s] === 'x') { hiss(music, t, T.toms ? .12 : .1, .2, 'bandpass', T.toms ? 900 : 1900); note(music, T.toms ? 150 : 220, t, .08, .14, 'triangle', { f1: 120 }); }
    if (lay >= 1 && T.hat[s] === 'x') hiss(music, t, .035, T.wood ? .05 : .075, 'highpass', T.wood ? 4200 : 7800);
    if (T.wood && lay >= 2 && (s === 3 || s === 10)) note(music, 880, t, .05, .07, 'sine', { f1: 700 });
    if (s % 2 === 0) { const deg = T.bass[s / 2]; if (deg !== _) note(music, at(chord + deg, -1), t, sp * 1.7, T.bw === 'sawtooth' ? .2 : T.bw === 'square' ? .16 : .3, T.bw, { cut: T.bw === 'sine' ? 0 : 520 }); }
    if (s === 0 && T.pad) for (const d of [0, 2, 4]) note(music, at(chord + d, 1), t, sp * 15.5, .028 * T.pad * (lay >= 2 ? 1.5 : 1), 'triangle', { attack: .25, cut: 1500 });
    if (lay >= 2 && (T.chip || T.big) && s % 2 === 1) note(music, at(chord + [0, 2, 4, 7][(s >> 1) % 4], 2), t, sp * .8, .035, 'square', { cut: 3000 }); // a fast run of the chord's notes
    if (lay >= 2 && s % 2 === 0) { const tune = b === 3 || b === 2 && T.turn ? T.turn : T.lead, deg = tune[(b % 2) * 8 + s / 2]; if (deg !== _) { const f = at(chord * (b === 3 ? 0 : 0) + deg + (b === 1 ? 1 : 0), 2), to = T.echo ? echo : music, v = lay >= 3 ? .1 : .075, dur = sp * (T.bell || T.echo ? 3.4 : 1.8);
      if (T.steel) { note(music, f, t, .32, v * 1.2, 'sine'); note(music, f * 2.01, t, .1, v * .5, 'sine'); note(music, f * 4.1, t, .04, v * .2, 'sine'); }
      else if (T.bell) { note(to, f, t, dur, v, 'sine'); note(music, f * 3, t, dur * .4, v * .22, 'sine'); }
      else if (T.flute) note(music, f, t, dur * 1.3, v * 1.1, 'sine', { attack: .04, vib: .008 });
      else { note(to, f, t, dur, v * (T.lw === 'sawtooth' ? .7 : T.lw === 'square' ? .62 : 1), T.lw, { cut: T.lw === 'triangle' || T.lw === 'sine' ? 0 : 2600 }); if (to !== music) note(music, f, t, dur, v * .6, T.lw, { cut: 2600 }); }
      if (lay >= 3 && T.big) note(music, f / 2, t, dur, v * .5, 'sawtooth', { cut: 1800 }); } } }
  // call this every frame. It writes the next few notes, so the music keeps time whatever the frame rate is
  function tick(dt) { if (!ready()) return; quiet = Math.max(0, quiet - dt); const play = on && tune && !quiet, now = ac.currentTime; music.gain.setTargetAtTime(play ? .55 * level : 0, now, .12); heat += (want - heat > 0 ? 1 : -1) * Math.min(Math.abs(want - heat), dt * (want > heat ? 6 : .6));
    if (!play) { nextT = 0; return; } const T = TUNES[tune], sp = 60 / T.bpm / 4; if (nextT < now - .25) { nextT = now + .06; step = 0; }
    while (nextT < now + .13) { bar(T, step, nextT + (step % 2 ? sp * T.swing : 0), sp); nextT += sp; step++; } }

  // ---------- sounds ----------
  const S = {
    throw: (t, quick) => { hiss(out, t, .16, .16, 'bandpass', 1200, quick ? 5200 : 3200); note(out, quick ? 520 : 380, t, .13, .12, 'triangle', { f1: quick ? 1250 : 760 }); },
    curve: t => { hiss(out, t, .3, .14, 'bandpass', 900, 3600); note(out, 420, t, .3, .11, 'sine', { f1: 980, vib: .04 }); },
    lob: t => { note(out, 300, t, .42, .12, 'sine', { f1: 940 }); hiss(out, t, .3, .05, 'bandpass', 2000, 4000); },
    catch: (t, f = 8) => { note(out, 230 + f * 12, t, .1, .3, 'triangle', { f1: 110 }); hiss(out, t, .05, .2, 'bandpass', 2600); },
    save: t => { S.catch(t, 20); [660, 880, 1320].forEach((f, i) => note(out, f, t + .03 + i * .045, .12, .1, 'square', { cut: 3000 })); },
    charged: t => { [392, 523, 659, 784, 1047].forEach((f, i) => note(out, f, t + i * .05, .16, .11, 'triangle')); hiss(out, t, .5, .06, 'bandpass', 600, 5000); },
    trick: (t, kind) => { note(out, 150, t, .45, .34, 'triangle', { f1: 45 }); hiss(out, t, .5, .22, 'bandpass', 500, 6000);
      if (kind === 'rocket' || kind === 'meteor') note(out, 240, t, .5, .12, 'sawtooth', { f1: 1900, cut: 3200 }); else if (kind === 'snake') note(out, 700, t, .5, .1, 'sine', { vib: .12 }); else if (kind === 'ghost') note(out, 900, t, .7, .09, 'sine', { f1: 300, vib: .05 }); else if (kind === 'pinball') [1200, 1500, 1800, 2400].forEach((f, i) => note(out, f, t + i * .06, .07, .08, 'square', { cut: 4000 })); else note(out, 500, t, .35, .1, 'sawtooth', { f1: 2000, cut: 3000 }); },
    bounce: t => { note(out, 640, t, .07, .15, 'sine', { f1: 990 }); note(out, 200, t, .06, .12, 'triangle', { f1: 120 }); },
    peg: (t, kind) => { if (kind === 'bumper') { note(out, 880, t, .09, .16, 'square', { f1: 1760, cut: 4200 }); note(out, 1320, t + .05, .12, .1, 'square', { cut: 4200 }); } else if (kind === 'orb') { note(out, 1245, t, .5, .1, 'sine'); note(out, 1568, t, .4, .07, 'sine'); } else { note(out, 320, t, .09, .22, 'triangle', { f1: 180 }); note(out, 800, t, .04, .1, 'sine'); } },
    gate: t => { note(out, 300, t, .28, .13, 'sine', { f1: 1800 }); note(out, 1800, t + .1, .3, .09, 'sine', { f1: 420 }); },
    hot: t => { hiss(out, t, .35, .2, 'bandpass', 800, 5000); note(out, 300, t, .3, .1, 'sawtooth', { f1: 1400, cut: 2500 }); },
    wind: t => { hiss(out, t, 1.6, .3, 'bandpass', 500, 1500); note(out, 520, t, 1.2, .05, 'sine', { f1: 760, vib: .03 }); },
    rumble: t => { hiss(out, t, 1.1, .16, 'lowpass', 160); note(out, 55, t, 1, .2, 'sine', { f1: 70, vib: .1 }); },
    blast: t => { hiss(out, t, .7, .3, 'lowpass', 2600, 300); note(out, 120, t, .5, .3, 'triangle', { f1: 40 }); },
    ouch: t => { note(out, 520, t, .12, .16, 'square', { f1: 260, cut: 2400 }); note(out, 390, t + .12, .2, .14, 'square', { f1: 160, cut: 2400 }); },
    item: t => [988, 1319].forEach((f, i) => note(out, f, t + i * .09, .25, .08, 'sine')),
    got: t => [659, 880, 1109, 1319, 1760].forEach((f, i) => note(out, f, t + i * .045, .14, .1, 'square', { cut: 3600 })),
    dash: t => { hiss(out, t, .13, .14, 'bandpass', 700, 2600); note(out, 210, t, .12, .07, 'sine', { f1: 460 }); },
    brace: t => note(out, 330, t, .09, .1, 'triangle', { f1: 520 }),
    pop: t => { note(out, 300, t, .22, .2, 'sine', { f1: 1100 }); note(out, 900, t + .08, .1, .08, 'triangle'); },
    fake: t => note(out, 1400, t, .2, .08, 'sine', { f1: 500 }),
    goal: (t, five) => { hiss(out, t, .35, .18, 'bandpass', 1500, 400); (five ? [523, 659, 784, 1047, 1319, 1568] : [523, 659, 784, 1047]).forEach((f, i) => note(out, f, t + i * .075, .22, .13, 'triangle')); if (five) note(out, 131, t, .5, .22, 'triangle'); crowd(t, .5); },
    aww: t => { note(out, 330, t, .45, .1, 'sine', { f1: 196 }); note(out, 262, t + .05, .45, .07, 'sine', { f1: 156 }); },
    set: t => { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(out, f, t + i * .11, .2, .13, 'square', { cut: 3200 })); crowd(t, .9); },
    win: t => { [[523, 0], [523, .16], [523, .32], [698, .48], [880, .8], [784, 1.12], [1047, 1.28]].forEach(([f, w]) => { note(out, f, t + w, .3, .14, 'square', { cut: 3400 }); note(out, f / 2, t + w, .3, .12, 'triangle'); }); crowd(t, 1.8); },
    lose: t => [392, 370, 349, 262].forEach((f, i) => note(out, f, t + i * .22, .3, .1, 'triangle')),
    smash: (t, n = 1) => { const f = 523 * 2 ** (Math.min(n, 12) / 12); note(out, f, t, .1, .14, 'square', { cut: 4000 }); note(out, f * 1.5, t + .05, .14, .1, 'square', { cut: 4000 }); hiss(out, t, .12, .16, 'highpass', 3000); },
    gold: t => { [1047, 1319, 1568, 2093].forEach((f, i) => note(out, f, t + i * .05, .3, .1, 'sine')); hiss(out, t, .3, .1, 'highpass', 6000); },
    miss: t => note(out, 200, t, .2, .1, 'triangle', { f1: 120 }),
    tick: t => note(out, 1200, t, .05, .08, 'square', { cut: 3000 }),
    go: t => { note(out, 660, t, .1, .1, 'square', { cut: 2600 }); note(out, 990, t + .1, .22, .12, 'square', { cut: 2600 }); },
    whistle: t => { note(out, 2100, t, .28, .09, 'sine', { vib: .03 }); hiss(out, t, .28, .04, 'bandpass', 2400); },
    click: t => note(out, 700, t, .05, .08, 'triangle', { f1: 950 }),
    star: (t, i = 0) => { note(out, 880 * 2 ** (i * 4 / 12), t, .3, .13, 'triangle'); note(out, 1760 * 2 ** (i * 4 / 12), t + .04, .25, .07, 'sine'); },
    unlock: t => [523, 659, 784, 1047, 1319].forEach((f, i) => { note(out, f, t + i * .08, .35, .1, 'triangle'); note(out, f * 2, t + i * .08 + .04, .2, .05, 'sine'); }),
    versus: t => { note(out, 110, t, .6, .28, 'sawtooth', { f1: 55, cut: 900 }); hiss(out, t, .5, .16, 'bandpass', 300, 3000); note(out, 440, t + .3, .4, .12, 'square', { f1: 880, cut: 2600 }); } };
  function crowd(t, dur) { hiss(out, t, dur, .09, 'bandpass', 1300); hiss(out, t + .05, dur * .8, .05, 'bandpass', 2600); }
  return { tick,
    play(name, ...more) { if (!ready() || !S[name]) return; try { S[name](ac.currentTime + .005, ...more); } catch {} },
    tune(name) { if (tune !== name) { tune = TUNES[name] ? name : null; nextT = 0; heat = Math.min(heat, 1); } }, heat(n) { want = n; }, // 0: drums and bass only. 1: the full beat. 2: the tune. 3: everything, louder
    hush(secs) { quiet = secs; }, turn(v) { on = !!v; }, get on() { return on; }, volume(v) { level = v; },
    stop() { tune = null; try { music?.gain.setTargetAtTime(0, ac.currentTime, .05); } catch {} } };
}
