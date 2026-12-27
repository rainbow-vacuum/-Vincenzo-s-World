// Vincenzo's World: the chiptune band and the crowd for Pops' Packers football. Every tune here is made up for this game: a fight song, drive music, a tense two-minute theme, jingles, and stadium noise.
// Three voices and a drum kit, like an old console: a lead and a harmony on pulse waves, a triangle bass, and noise for drums. Everything goes through one gain and one compressor.
const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const hz = name => { const m = /^([a-g])(#?)(\d)$/.exec(name); return m ? 261.63 * 2 ** ((NOTE[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12) / 12) : 0; };
// a line of music: "c4:2 e4:1 -:1" is a C for two sixteenths, an E for one, a rest for one
const line = s => s.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return [hz(n), +d || 1]; });
const rep = (s, n) => Array(n).fill(s).join(' ');
const A = 'g4:3 g4:1 c5:4 e5:4 g5:4 e5:3 e5:1 c5:4 g4:8 a4:3 a4:1 d5:4 f5:4 a5:4 g5:8 -:4 g4:4', B = 'c5:4 c5:2 d5:2 e5:4 c5:4 f5:4 e5:2 d5:2 c5:8 d5:4 d5:2 e5:2 f5:4 d5:4 g5:10 -:2 g4:2 g4:2', C = 'e5:2 e5:2 e5:4 g5:2 e5:2 c5:4 d5:2 d5:2 d5:4 f5:2 d5:2 b4:4 c5:4 e5:4 g5:4 c6:4 c6:8 -:8';
const oom = (r, f) => `${r}:2 -:2 ${f}:2 -:2 ${r}:2 -:2 ${f}:2 -:2`, stab = ch => `-:2 ${ch}:2 -:2 ${ch}:2 -:2 ${ch}:2 -:2 ${ch}:2`;
const SONGS = {
  // the Packers' fight song: a march. A A-ish, a bridge, and a big finish
  fight: { bpm: 126, lead: line(`${A} ${B} ${A.replace('g5:8 -:4 g4:4', 'g5:4 e5:4 c5:4 -:4')} ${C}`), harm: line([stab('e4'), stab('e4'), stab('f4'), stab('d4'), stab('e4'), stab('f4'), stab('d4'), stab('d4'), stab('e4'), stab('e4'), stab('f4'), stab('e4'), stab('g4'), stab('f4'), 'e4:4 g4:4 c5:4 e5:4', 'e5:8 -:8'].join(' ')),
    bass: line([oom('c3', 'g2'), oom('c3', 'g2'), oom('d3', 'a2'), oom('g2', 'd3'), oom('c3', 'g2'), oom('f2', 'c3'), oom('g2', 'd3'), 'g2:4 a2:4 b2:4 g2:4', oom('c3', 'g2'), oom('c3', 'g2'), oom('d3', 'a2'), oom('c3', 'g2'), oom('c3', 'g2'), oom('g2', 'd3'), 'c3:4 e3:4 g3:4 c3:4', 'c3:8 -:8'].join(' ')),
    drums: 'k.h.s.h.k.h.s.hhk.h.s.h.k.hsssss'.repeat(8) },
  // calling plays: a bouncy riff to think to
  drive: { bpm: 108, lead: line(`${rep('-:16', 2)} a4:2 c5:2 e5:2 a5:4 g5:2 e5:4 d5:2 e5:2 g5:4 e5:2 -:6 a4:2 c5:2 e5:2 a5:4 g5:2 e5:4 g5:2 a5:2 c6:4 a5:4 -:4 ${rep('-:16', 2)}`), harm: line(rep('-:4 e4:1 -:1 a4:1 -:1 -:4 e4:1 -:1 g4:1 -:1', 8)),
    bass: line(`${rep('a2:2 a2:1 a3:1 -:1 a2:1 g2:2 a2:2 -:2 e2:2 g2:2', 2)} ${rep('f2:2 f2:1 f3:1 -:1 f2:1 e2:2 f2:2 -:2 c3:2 e3:2', 1)} g2:2 g2:1 g3:1 -:1 g2:1 f2:2 g2:2 -:2 b2:2 d3:2 ${rep('a2:2 a2:1 a3:1 -:1 a2:1 g2:2 a2:2 -:2 e2:2 g2:2', 2)} f2:2 f2:1 f3:1 -:1 f2:1 e2:2 f2:2 -:2 c3:2 e3:2 e2:2 e2:1 e3:1 -:1 e2:1 d2:2 e2:2 g#2:2 b2:2 e3:2`),
    drums: 'k..hs..kk.h.s.hh'.repeat(7) + 'k..hs..kk.s.ssss' },
  // on defense: lower and meaner
  wall: { bpm: 100, lead: line(`${rep('-:16', 2)} d5:4 -:2 d5:2 f5:4 e5:4 d5:6 -:2 a4:4 -:4 d5:4 -:2 d5:2 f5:4 g5:4 a5:8 -:8 ${rep('-:16', 2)}`), harm: line(rep('d4:1 -:3 d4:1 -:3 f4:1 -:3 d4:1 -:3', 8)),
    bass: line(`${rep('d2:3 d2:1 -:2 d2:2 f2:2 d2:2 c2:2 d2:2', 4)} ${rep('a#1:3 a#1:1 -:2 a#1:2 d2:2 a#1:2 a1:2 a#1:2', 2)} ${rep('a1:3 a1:1 -:2 a1:2 c#2:2 a1:2 e2:2 a1:2', 2)}`), drums: 'k...s...k.k.s...'.repeat(7) + 'k...s...k.k.ssss' },
  // two minutes left: fast, nervous, never resting
  clutch: { bpm: 152, lead: line(`${rep('e5:1 -:1 e5:1 d#5:1 e5:2 b4:2 e5:1 -:1 g5:2 f#5:2 e5:2', 2)} ${rep('f5:1 -:1 f5:1 e5:1 f5:2 c5:2 f5:1 -:1 a5:2 g5:2 f5:2', 1)} b4:2 d#5:2 f#5:2 b5:2 a5:2 f#5:2 d#5:2 b4:2 ${rep('e5:1 -:1 e5:1 d#5:1 e5:2 b4:2 e5:1 -:1 g5:2 f#5:2 e5:2', 2)} c6:4 b5:4 a5:4 g5:4 f#5:2 e5:2 d#5:2 f#5:2 b5:8`), harm: line(rep('b4:1 g4:1 e4:1 g4:1', 32)),
    bass: line(`${rep('e2:1 e2:1 e3:1 e2:1', 8)} ${rep('f2:1 f2:1 f3:1 f2:1', 4)} ${rep('b1:1 b1:1 b2:1 b1:1', 4)} ${rep('e2:1 e2:1 e3:1 e2:1', 8)} ${rep('c2:1 c2:1 c3:1 c2:1', 4)} ${rep('b1:1 b1:1 b2:1 b1:1', 4)}`), drums: 'k.hhs.hhk.khs.hh'.repeat(7) + 'k.hhs.hhkskssss.' },
  // the halftime band: the fight song's bridge, quick, with a drum line
  half: { bpm: 144, lead: line(`${B} ${C}`), harm: line([stab('e4'), stab('f4'), stab('d4'), stab('d4'), stab('g4'), stab('f4'), 'e4:4 g4:4 c5:4 e5:4', 'e5:8 -:8'].join(' ')), bass: line([oom('c3', 'g2'), oom('f2', 'c3'), oom('g2', 'd3'), 'g2:4 a2:4 b2:4 g2:4', oom('c3', 'g2'), oom('g2', 'd3'), 'c3:4 e3:4 g3:4 c3:4', 'c3:8 -:8'].join(' ')), drums: 'k.sskss.k.sskssskssskss.k.ssksss'.repeat(4) },
  // the locker room: the fight song, taking it easy
  locker: { bpm: 92, soft: true, lead: line(`${A} ${B}`), harm: line([stab('e4'), stab('e4'), stab('f4'), stab('d4'), stab('e4'), stab('f4'), stab('d4'), stab('d4')].join(' ')), bass: line([oom('c3', 'g2'), oom('c3', 'g2'), oom('d3', 'a2'), oom('g2', 'd3'), oom('c3', 'g2'), oom('f2', 'c3'), oom('g2', 'd3'), 'g2:4 a2:4 b2:4 g2:4'].join(' ')), drums: 'k...h...s...h...'.repeat(8) },
};
const JINGLES = { // [tempo, lead, bass]
  td: [150, 'g4:2 c5:2 e5:2 g5:4 e5:2 g5:6 -:2 c6:2 c6:2 c6:8', 'c3:4 c3:4 g2:4 g2:4 c3:2 c3:2 c3:8'], win: [132, 'c5:2 c5:1 c5:1 c5:4 e5:2 e5:1 e5:1 e5:4 g5:2 e5:2 g5:2 c6:6 -:2 a5:2 b5:2 c6:2 c6:2 c6:12', 'c3:4 c3:4 e3:4 e3:4 g3:4 g3:4 c3:4 -:2 f3:2 g3:2 c3:4 c3:12'],
  sad: [90, 'e5:3 d#5:3 d5:3 c#5:3 c5:8', 'a2:6 g#2:6 g2:8'], first: [160, 'c5:1 c5:1 g5:4', 'c3:6'], good: [160, 'e5:2 g5:2 c6:4', 'c3:8'], pick: [170, 'c5:1 e5:1 g5:1 c6:1 e6:1 g6:3', 'c3:8'], bad: [100, 'a4:2 f4:2 d4:6', 'd2:10'],
  two: [140, 'e5:2 -:1 e5:2 -:1 e5:2 b5:6', 'e2:8 b2:6'], kick: [170, 'g5:1 c6:1 e6:2', ''], unlock: [150, 'c5:1 d5:1 e5:1 g5:1 c6:2 e6:4', 'c3:10'] };

export function Band(kit) {
  let bus = null, song = null, name = '', at = 0, pos = [0, 0, 0], when = [0, 0, 0], step = 0, stepAt = 0, duck = 0, crowdLevel = .5, gone = false, chantAt = 0;
  function gear() { // the mixing desk, made again if the sound was switched off and on
    const ac = kit.sound(); if (!ac || gone) return null; if (bus && bus.ac === ac) return bus;
    const out = ac.createGain(), comp = ac.createDynamicsCompressor(), music = ac.createGain(), fx = ac.createGain(), crowd = ac.createGain(), tone = ac.createBiquadFilter(); out.gain.value = .5; comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .2; music.gain.value = .55; fx.gain.value = .9; crowd.gain.value = 0;
    music.connect(out); fx.connect(out); tone.type = 'bandpass'; tone.frequency.value = 700; tone.Q.value = .4; out.connect(comp).connect(ac.destination);
    const n = ac.sampleRate * 2, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0); let last = 0; for (let i = 0; i < n; i++) { last = last * .6 + (Math.random() * 2 - 1) * .4; d[i] = last; } // soft noise: drums and the crowd are cut from it
    const roar = ac.createBufferSource(); roar.buffer = buf; roar.loop = true; roar.connect(tone).connect(crowd).connect(out); roar.start();
    const re = new Float32Array(16), im = new Float32Array(16); for (let k = 1; k < 16; k++) im[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * .25); // a thin pulse wave, a quarter wide
    bus = { ac, out, comp, music, fx, crowd, tone, buf, roar, pulse: ac.createPeriodicWave(re, im) }; at = 0; return bus; }
  function note(dest, f, t0, dur, vol, type, b, slide) { if (!f) return; const o = b.ac.createOscillator(), g = b.ac.createGain(); if (type === 'pulse') o.setPeriodicWave(b.pulse); else o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .008); g.gain.setValueAtTime(vol, t0 + dur * .6); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur); o.connect(g).connect(dest); o.start(t0); o.stop(t0 + dur + .03); }
  function hit(dest, t0, kind, b, vol = 1) { // k: kick, s: snare, h: hat
    if (kind === 'k') return note(dest, 150, t0, .12, .5 * vol, 'sine', b, 40);
    const s = b.ac.createBufferSource(), g = b.ac.createGain(), f = b.ac.createBiquadFilter(); s.buffer = b.buf; f.type = 'highpass'; f.frequency.value = kind === 'h' ? 6500 : 1800; const d = kind === 'h' ? .035 : .11; g.gain.setValueAtTime((kind === 'h' ? .22 : .5) * vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + d); s.connect(f).connect(g).connect(dest); s.start(t0, Math.random()); s.stop(t0 + d + .02); if (kind === 's') note(dest, 190, t0, .07, .16 * vol, 'triangle', b, 120); }
  function tick() { // write the next quarter second of music into the future
    const b = gear(); if (!b) return; const now = b.ac.currentTime;
    b.crowd.gain.setTargetAtTime(.035 + crowdLevel * .05, now, .4); b.music.gain.setTargetAtTime(duck > now ? .16 : .55, now, .08);
    if (!song) return; const sx = 60 / song.bpm / 4; if (!at || at < now - .3) { at = now + .06; pos = [0, 0, 0]; when = [at, at, at]; step = 0; stepAt = at; }
    const soft = song.soft ? .6 : 1, parts = [[song.lead, 'pulse', .13 * soft], [song.harm, 'square', .045 * soft], [song.bass, 'triangle', .3 * soft]];
    parts.forEach(([seq, type, vol], i) => { let guard = 0; while (when[i] < now + .28 && guard++ < 64) { const [f, d] = seq[pos[i] % seq.length]; note(b.music, f, when[i], d * sx * (i === 2 ? .95 : .88), vol, type, b); when[i] += d * sx; pos[i]++; } });
    let guard = 0; while (stepAt < now + .28 && guard++ < 64) { const ch = song.drums[step % song.drums.length]; if (ch !== '.') hit(b.music, stepAt, ch, b, soft * .8); stepAt += sx; step++; } }
  function play(n) { if (n === name) return; name = n; song = SONGS[n] || null; at = 0; }
  function jingle(n) { const b = gear(), j = JINGLES[n]; if (!b || !j) return; const sx = 60 / j[0] / 4; let t = b.ac.currentTime + .03, end = t; for (const [f, d] of line(j[1])) { note(b.fx, f, t, d * sx * .9, .15, 'pulse', b); note(b.fx, f * 1.5, t, d * sx * .9, .04, 'square', b); t += d * sx; } end = t; t = b.ac.currentTime + .03; if (j[2]) for (const [f, d] of line(j[2])) { note(b.fx, f, t, d * sx * .95, .28, 'triangle', b); t += d * sx; } duck = Math.max(duck, end + .1); }
  const blip = (f0, f1, dur, vol = .12, type = 'square', wait = 0) => { const b = gear(); if (b) note(b.fx, f0, b.ac.currentTime + wait + .005, dur, vol, type, b, f1); };
  function noise(dur, vol, freq, type = 'bandpass', wait = 0, sweep = 0) { const b = gear(); if (!b) return; const t0 = b.ac.currentTime + wait + .005, s = b.ac.createBufferSource(), g = b.ac.createGain(), f = b.ac.createBiquadFilter(); s.buffer = b.buf; f.type = type; f.frequency.setValueAtTime(freq, t0); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t0 + dur); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur); s.connect(f).connect(g).connect(b.fx); s.start(t0, Math.random()); s.stop(t0 + dur + .03); }
  const sfx = {
    blip: () => blip(880, 880, .05, .07), pick: () => { blip(523, 523, .06, .09); blip(784, 784, .09, .09, 'square', .06); }, tab: () => blip(440, 660, .06, .06), no: () => blip(200, 90, .3, .12, 'sawtooth'),
    hut: () => { blip(190, 140, .09, .16, 'sawtooth'); blip(190, 140, .09, .16, 'sawtooth', .2); blip(240, 170, .12, .18, 'sawtooth', .4); }, snap: () => noise(.06, .3, 1200),
    throw: lob => { noise(lob ? .5 : .22, .22, lob ? 500 : 900, 'bandpass', 0, lob ? 1800 : 2600); blip(lob ? 300 : 420, lob ? 700 : 950, lob ? .4 : .16, .06, 'triangle'); },
    catch: () => { blip(660, 990, .07, .12); noise(.05, .25, 2500); }, hit: () => { noise(.16, .7, 260, 'lowpass'); blip(150, 45, .18, .3, 'sawtooth'); }, crunch: () => { noise(.3, .8, 200, 'lowpass'); blip(110, 35, .3, .35, 'sawtooth'); noise(.12, .4, 3000, 'highpass', .03); },
    juke: () => blip(500, 1100, .09, .09), spin: () => { blip(400, 800, .08, .08); blip(800, 400, .08, .08, 'square', .08); blip(400, 900, .1, .08, 'square', .16); }, hurdle: () => blip(300, 900, .22, .09, 'triangle'), whoosh: () => noise(.18, .2, 1500, 'bandpass', 0, 400),
    broke: () => { blip(392, 392, .05, .1); blip(523, 523, .05, .1, 'square', .05); blip(659, 659, .05, .1, 'square', .1); blip(784, 1046, .12, .1, 'square', .15); }, turbo: () => noise(.2, .12, 800, 'bandpass', 0, 3000),
    whistle: () => { blip(2100, 2250, .1, .07); blip(2100, 2250, .25, .07, 'square', .14); }, boot: () => { blip(140, 50, .16, .4, 'triangle'); noise(.08, .5, 400, 'lowpass'); }, doink: () => { blip(880, 870, .5, .2, 'triangle'); blip(1320, 1300, .4, .1, 'triangle'); },
    fumble: () => { for (let i = 0; i < 4; i++) blip(900 - i * 120, 500 - i * 80, .08, .11, 'square', i * .08); }, tip: () => blip(1200, 600, .08, .1, 'triangle'), tick: () => blip(1400, 1400, .02, .05), horn: () => { blip(220, 220, .9, .2, 'sawtooth'); blip(277, 277, .9, .14, 'sawtooth'); },
    switch: () => blip(660, 660, .04, .06), audible: () => { blip(330, 330, .06, .12, 'sawtooth'); blip(440, 440, .06, .12, 'sawtooth', .1); }, meter: () => blip(700, 1400, .07, .1), whiff: () => noise(.15, .15, 2000, 'bandpass', 0, 500), unlock: () => jingle('unlock'),
  };
  // the crowd: a level from 0 (hushed) to 1 (wild), and cheers, groans and a chant on top
  const crowd = v => { crowdLevel = Math.max(0, Math.min(1, v)); };
  const cheer = (big = 1) => { const b = gear(); if (!b) return; const t = b.ac.currentTime; b.crowd.gain.cancelScheduledValues(t); b.crowd.gain.setTargetAtTime(.16 + .14 * big, t, .08); b.crowd.gain.setTargetAtTime(.06, t + .6 + big * 1.4, .7); b.tone.frequency.setTargetAtTime(1300, t, .1); b.tone.frequency.setTargetAtTime(700, t + 1 + big, .6); };
  const groan = () => { const b = gear(); if (!b) return; const t = b.ac.currentTime; b.crowd.gain.cancelScheduledValues(t); b.crowd.gain.setTargetAtTime(.14, t, .1); b.crowd.gain.setTargetAtTime(.03, t + .8, .5); b.tone.frequency.setTargetAtTime(280, t, .15); b.tone.frequency.setTargetAtTime(700, t + 1.6, .5); };
  const chant = () => { const b = gear(); if (!b || b.ac.currentTime < chantAt) return; chantAt = b.ac.currentTime + 4; for (let r = 0; r < 2; r++) [0, .32, .64].forEach((w, i) => { noise(.2, .32, i === 1 ? 900 : 650, 'bandpass', r * 1.3 + w); blip(i === 1 ? 196 : 147, i === 1 ? 196 : 147, .18, .1, 'square', r * 1.3 + w); }); }; // GO! PACK! GO!
  return { tick, play, jingle, sfx, crowd, cheer, groan, chant, get song() { return name; },
    stop() { song = null; name = ''; }, dispose() { gone = true; song = null; if (bus) { try { bus.roar.stop(); } catch {} try { bus.out.disconnect(); bus.comp.disconnect(); } catch {} bus = null; } } };
}
