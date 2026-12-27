// Runaway Marble: the band. Every course has its own tune with drums, bass, chords, a twinkly arpeggio and a melody, all made in code.
// A tune is written as steps of a scale, so it always stays in key. Melody letters: 0-9 then a-g are steps up the scale, - holds a note, . is a rest.
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], LYDIAN = [0, 2, 4, 6, 7, 9, 11];
const DRUMS = { // kick, snare, hat: sixteen steps to a bar
  pop: ['x.......x.x.....', '....x.......x...', 'x.x.x.x.x.x.x.x.'], stomp: ['x...x...x...x...', '....x.......x..x', '..x...x...x...x.'], ska: ['x.......x.......', '....x.......x...', '..x...x...x...x.'],
  half: ['x.........x.....', '........x.......', 'x...x...x...x...'], tick: ['x...x...x...x...', '....x.......x...', 'xxxxxxxxxxxxxxxx'], light: ['x.........x.....', '........x.......', '..x...x...x...x.'],
  groove: ['x..x......x.....', '....x.......x...', 'x.x.x.x.x.x.x.xx'], march: ['x...x...x...x...', '..x...x...x.x.x.', '................'], rock: ['x.x...x.x.x...x.', '....x.......x...', 'x.x.x.x.x.x.x.x.'], none: ['', '', ''] };
const BASS = { bounce: 'r.8.r.8.', drive: 'rrr5rrr8', walk: 'r.3.5.3.', creep: 'r..r..5.', eighths: 'rrrrrr55', long: 'r-------', synco: 'r..r.5.r', oompah: 'r.5.r.5.', gallop: 'rrr8rr58' };
export const TUNES = [
  { name: 'Warm-Up Woods', root: 48, scale: MAJOR, bpm: 126, drums: 'pop', bass: 'bounce', wave: 'square', arp: .5, pad: .6,
    a: [[0, 4, 5, 3, 0, 4, 3, 4], '4.454.2. 1.124.6. 7.765.4. 5.3.57-. 4.454.2. 1.124.6. 5.7.8.7. 6.4.68--'], b: [[5, 3, 0, 4, 5, 3, 4, 4], '9.9.7.5. 7.7.5.3. 4.7.9.7. 8.6.4.6. 9.9.7.5. 7.7.5.3. 4.6.8.a. b-a-8.6.'] },
  { name: 'Bully Bend', root: 45, scale: MINOR, bpm: 132, drums: 'stomp', bass: 'drive', wave: 'sawtooth', arp: 0, pad: .5,
    a: [[0, 0, 5, 4, 0, 0, 3, 4], '0.0.2.0. 4.3.2.0. 5.5.7.5. 4.2.1.-. 0.0.2.0. 4.3.2.0. 3.5.7.5. 4.6.8.-.'], b: [[5, 6, 0, 0, 5, 6, 4, 4], '7.7.9.7. 8.8.a.8. 9.7.4.7. 9-7-4-.. 7.7.9.7. 8.8.a.8. b.a.8.6. 4-6-8-..'] },
  { name: 'Mushroom Bounce', root: 53, scale: MAJOR, bpm: 138, drums: 'ska', bass: 'walk', wave: 'triangle', arp: .4, pad: 0, stab: .8,
    a: [[0, 3, 0, 4, 0, 3, 4, 0], '0.2.4.7. 5.7.5.3. 4.2.0.2. 1.4.6.-. 0.2.4.7. 5.7.5.3. 4.6.8.6. 7---....'], b: [[3, 0, 3, 4, 3, 0, 4, 4], '7.5.7.a. 9.7.4.7. 7.5.3.5. 6.4.1.4. 7.5.7.a. 9.7.4.7. 8.6.4.6. 8.9.a.b.'] },
  { name: 'Gulper Gorge', root: 50, scale: MINOR, bpm: 120, drums: 'half', bass: 'creep', wave: 'square', arp: 0, pad: .9,
    a: [[0, 0, 3, 4, 0, 0, 5, 4], '0..0.2.3 4..3.2.0 3..3.5.7 6..4.1.. 0..0.2.3 4..3.2.0 5..7.9.7 8..6.4..'], b: [[3, 3, 0, 0, 5, 5, 4, 4], 'a.9.7.5. 7.5.3.5. 9.7.4.2. 4---.... 9.7.5.7. 5.7.9.c. b.a.8.6. 4.6.8---'] },
  { name: 'Clockwork Mill', root: 55, scale: MAJOR, bpm: 144, drums: 'tick', bass: 'eighths', wave: 'square', arp: .9, pad: 0,
    a: [[0, 0, 3, 3, 0, 0, 4, 4], '0.4.0.4. 2.4.7.4. 3.7.3.7. 5.7.a.7. 0.4.0.4. 2.4.7.9. 8.6.4.6. 8.b.8.6.'], b: [[5, 3, 0, 4, 5, 3, 4, 0], '9.7.5.7. 7.5.3.5. 7.4.2.4. 6.4.1.4. 9.7.5.7. a.7.5.3. 4.6.8.b. 9.7.4.7-'] },
  { name: 'Cloud Catwalks', root: 52, scale: MAJOR, bpm: 112, drums: 'light', bass: 'long', wave: 'triangle', arp: .7, pad: 1,
    a: [[0, 4, 5, 3, 0, 4, 3, 3], '9--7--4- 8--6--4- 7--9--c- a--7--5- 9--7--4- 8--6--b- a--9-7-5 7-------'], b: [[3, 4, 5, 5, 3, 4, 0, 0], '5-7-a-7- 6-8-b-8- 9-7-5-7- 9---7--- 5-7-a-c- b-8-6-8- 9-b-e-b- 9-------'] },
  { name: 'Moonlit Pipes', root: 47, scale: MINOR, bpm: 104, drums: 'groove', bass: 'synco', wave: 'triangle', arp: .8, pad: .8,
    a: [[0, 5, 2, 6, 0, 5, 3, 4], '4..7..9. 7..5..9. 6..4..9. 8..6..a. 4..7..9. 7..9..c. a..7..5. 6..4..8-'], b: [[3, 4, 0, 0, 3, 4, 5, 6], '5.7.a.7. 6.8.b.8. 9.7.4.7. 9---.... 5.7.a.7. 6.8.b.8. c.9.7.9. d.a.8.a.'] },
  { name: 'Topsy-Turvy Hill', root: 49, scale: LYDIAN, bpm: 152, drums: 'march', bass: 'oompah', wave: 'square', arp: 0, pad: 0, stab: .6,
    a: [[0, 1, 0, 4, 0, 1, 4, 0], '0.2.4.2. 1.3.5.3. 4.2.0.2. 4.6.8.6. 0.2.4.2. 1.3.5.8. b.8.6.4. 7.4.7---'], b: [[5, 1, 4, 0, 5, 1, 4, 4], '9.7.5.7. 8.5.3.5. 8.6.4.6. 7.9.b.9. 9.7.5.7. 8.a.c.a. b.8.6.8. b.a.8.6.'] },
  { name: 'Summit Rush', root: 52, scale: MINOR, bpm: 160, drums: 'rock', bass: 'gallop', wave: 'sawtooth', arp: .6, pad: .7,
    a: [[0, 0, 5, 6, 0, 0, 5, 4], '4.4.7.4. 9.7.4.7. 7.7.9.7. 8.8.a.d. 4.4.7.4. 9.7.b.9. c.9.7.9. b.8.6.8.'], b: [[5, 6, 0, 0, 5, 6, 4, 4], 'c.c.9.7. d.d.a.8. e.b.9.b. e---b--- c.c.9.7. d.d.a.8. b.b.8.6. b.d.f.d.'] }];

export function band(sound) { // sound(): the AudioContext, or null while there is none
  let ac = null, bus = null, echo = null, noise = null, tune = null, step = 0, due = 0, soft = false, vol = 1; const hz = m => 440 * 2 ** ((m - 69) / 12), note = (t, d) => t.root + t.scale[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
  function wire() { const now = sound(); if (!now) return null; if (now === ac) return ac; unwire(); ac = now; bus = ac.createGain(); bus.gain.value = .5; const squash = ac.createDynamicsCompressor(); squash.threshold.value = -16; squash.ratio.value = 5; bus.connect(squash).connect(ac.destination);
    const d = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain(); d.delayTime.value = .27; fb.gain.value = .32; wet.gain.value = .3; d.connect(fb).connect(d); d.connect(wet).connect(bus); echo = d; echo.all = [squash, d, fb, wet];
    const n = ac.sampleRate, buf = ac.createBuffer(1, n, n), data = buf.getChannelData(0); for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1; noise = buf; due = 0; return ac; }
  function unwire() { try { bus?.disconnect(); for (const o of echo?.all || []) o.disconnect(); } catch {} ac = bus = echo = noise = null; }
  function voice(type, f, at, len, gain, o = {}) { const osc = ac.createOscillator(), g = ac.createGain(); osc.type = type; osc.frequency.setValueAtTime(f, at); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, at + len); if (o.detune) osc.detune.value = o.detune;
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(gain, at + (o.attack || .008)); g.gain.setValueAtTime(gain, at + Math.max(o.attack || .008, len * (o.hold ?? .5))); g.gain.exponentialRampToValueAtTime(.0001, at + len); osc.connect(g); g.connect(o.into || bus); if (o.echo) g.connect(echo); osc.start(at); osc.stop(at + len + .02); }
  function hiss(at, len, gain, kind, f) { const src = ac.createBufferSource(), filter = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = noise; filter.type = kind; filter.frequency.value = f; g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(.0001, at + len); src.connect(filter).connect(g).connect(bus); src.start(at, Math.random() * .5, len + .02); }
  const kick = at => voice('sine', 165, at, .16, .75, { to: 42, hold: .1 }), snare = at => { hiss(at, .15, .3, 'bandpass', 1900); voice('triangle', 200, at, .09, .25, { to: 130, hold: .1 }); }, hat = (at, loud) => hiss(at, .035, loud ? .1 : .055, 'highpass', 7500);
  function play(at, t, n, len, rush) { // one sixteenth of the tune
    const part = Math.floor(n / 128) % 2 ? t.b : t.a, bar = Math.floor(n / 16) % 8, s = n % 16, chord = part[0][bar], lead = part[1].split(' ')[bar], [k, sn, h] = soft ? DRUMS.none : DRUMS[t.drums], v = vol * (soft ? .6 : 1);
    if (k[s] === 'x') kick(at); if (sn[s] === 'x') snare(at); if (h[s] === 'x') hat(at, s % 4 === 2); if (rush && !soft && s % 2) hat(at, false);
    if (s % 2 === 0) { const e = s / 2, c = lead[e]; if (c && c !== '.' && c !== '-') { let hold = 1; while (lead[e + hold] === '-') hold++; const f = hz(note(t, parseInt(c, 36)) + 12), L = len * 2 * hold * .95, g = (t.wave === 'triangle' ? .2 : .085) * v; voice(t.wave, f, at, L, g, { echo: true, hold: .7 }); voice(t.wave, f, at, L, g * .5, { detune: 9, hold: .7 }); }
      const b = BASS[t.bass][e]; if (b && b !== '.' && b !== '-' && !(soft && e % 4)) { let hold = 1; while (BASS[t.bass][e + hold] === '-') hold++; const d = b === 'r' ? 0 : b === '5' ? 4 : b === '3' ? 2 : 7, f = hz(note(t, chord + d) - 12); voice('triangle', f, at, len * 2 * hold * .9, .3 * v, { hold: .6 }); voice('sine', f / 2, at, len * 2 * hold * .9, .2 * v, { hold: .6 }); } }
    if (t.arp && (!soft || s % 2 === 0)) voice('square', hz(note(t, chord + [0, 2, 4, 7, 4, 2, 4, 7][s % 8]) + 12), at, len * .9, .022 * t.arp * v, { hold: .3 });
    if (t.pad && s === 0) for (const d of [0, 2, 4]) voice('sawtooth', hz(note(t, chord + d)), at, len * 16, .022 * t.pad * v, { attack: len * 2, hold: .8, detune: d * 3 });
    if (t.stab && !soft && s % 4 === 2) for (const d of [0, 2, 4]) voice('square', hz(note(t, chord + d) + 12), at, len * .8, .028 * t.stab * v, { hold: .4 }); }
  return {
    start(i, quiet = false) { const t = TUNES[i % TUNES.length]; if (tune === t && soft === quiet) return; tune = t; soft = quiet; step = 0; due = 0; }, stop() { tune = null; },
    tick(rush = false) { if (!tune || !wire()) return; const len = 15 / tune.bpm / (rush ? 1.14 : 1); if (due < ac.currentTime) due = ac.currentTime + .06; while (due < ac.currentTime + .22) { play(due, tune, step++, len, rush); due += len; } }, // call every frame: it lines up the next few notes
    jingle(kind) { if (!wire()) return; const at = ac.currentTime + .02, t = tune || TUNES[0], run = (steps, len, wave, gain) => steps.forEach((d, i) => { voice(wave, hz(note(t, d) + 12), at + i * len, len * (i === steps.length - 1 ? 4 : 1.1), gain, { echo: true, hold: .6 }); voice('triangle', hz(note(t, d)), at + i * len, len * 1.1, gain * 1.5, { hold: .6 }); });
      if (kind === 'win') { run([0, 2, 4, 7, 4, 7, 9, 11, 14], .1, 'square', .1); kick(at); snare(at + .4); kick(at + .8); } else if (kind === 'lose') run([7, 5, 4, 2, 1, 0], .2, 'triangle', .16); else if (kind === 'medal') run([4, 7, 9, 11], .09, 'triangle', .14); },
    dispose() { tune = null; unwire(); } };
}
