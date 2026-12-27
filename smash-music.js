// Gorilla Prime Time: the house band. Every sound and every song is made here, in code, with the AudioContext.
// A song is 8 bars. Notes are steps of its scale (0 is the home note, 7 the same note one octave up, letters go on after 9), so nothing can be out of key.
// In a melody "." is silence and "-" holds the note. The band plays more parts as `level` goes up: 0 drums and bass, 1 the tune, 2 the arpeggio, 3 everything.
const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], harm: [0, 2, 3, 5, 7, 8, 11] };
const SONGS = {
  menu: { bpm: 112, key: 36, scale: 'major', prog: [0, 5, 3, 4, 0, 5, 3, 4], voice: 'brass', bass: 'r...5...R...5...', arp: '0...2...1...2...', k: 'x.......x.....x.', s: '....x.......x...', h: 'x...x.x.x...x.x.',
    lead: ['4...4.5.4...2...', '0...2.5.7---....', '5...5.7.5...3...', '4...6.8.b---8-6-', '7...7.9.7...4...', '7...9.c.9---7---', 'a...a.c.a...7.5.', '8.6.4.6.8.b.d---'] },
  a0: { bpm: 146, key: 33, scale: 'minor', prog: [0, 0, 5, 6, 0, 0, 3, 4], voice: 'square', bass: 'r.R.r.R.r.R.r.5R', arp: '0.2.1.2.0.2.1.3.', k: 'x...x...x...x.x.', s: '....x.......x...', h: '..x...x...x...x.', c: '......x......x..',
    lead: ['4.4.7.4.2.4.0...', '2.2.4.2.0.2.4-..', '5.5.7.5.9.7.5...', '6.6.8.6.a.8.6-4-', '7.7.b.7.9.7.4...', '9.7.4.7.9.b.9-..', 'a.a.c.a.7.a.c-..', 'b.b.d.b.8.b.d-b-'] },
  a1: { bpm: 152, key: 38, scale: 'dorian', prog: [0, 0, 3, 0, 0, 6, 3, 4], voice: 'saw', bass: 'r..r.r.Rr..r.5.R', arp: '0..2.1.3..2.1.0.', k: 'x.....x.x....x..', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.', o: '..............x.',
    lead: ['0..0.2.4..4.2.0.', '4..4.6.7...6.4..', '3..3.5.7..7.5.3.', '4.2.0...2.4.2.0-', '7..7.9.b..b.9.7.', '6..6.8.a..a.8.6.', '7..5.7.a...7.5..', '4.6.8.b.8.6.4-6-'] },
  a2: { bpm: 158, key: 42, scale: 'minor', prog: [5, 6, 0, 0, 5, 6, 4, 4], voice: 'saw', bass: 'r.r.r.r.r.r.r.rR', arp: '0123210301232103', arpAlways: true, k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.',
    lead: ['9---7---5---7-9-', 'a---8---6---8-a-', 'b-------9---7---', '7---4---7-9-b-9-', 'c---9---7---9-c-', 'd---a---8---a-d-', 'b---8---b-d-b-8-', 'b-------8-b-d-f-'] },
  a3: { bpm: 150, key: 38, scale: 'major', prog: [0, 4, 5, 3, 0, 4, 3, 4], voice: 'bell', bass: 'r...R.r.r...R.5.', arp: '0.1.2.3.2.1.0.1.', k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', sleigh: true,
    lead: ['4.4.4.2.4.7.4-..', '6.6.6.4.6.8.6-..', '7.7.7.5.7.9.7-5-', '5.7.a.7.5.3.5-..', '9.9.9.7.9.b.9-..', '8.8.8.6.8.b.8-..', 'a.9.7.5.7.9.a-c-', 'b.a.8.6.8.a.b---'] },
  boss: { bpm: 170, key: 38, scale: 'harm', prog: [0, 0, 5, 4, 0, 0, 3, 4], voice: 'saw', bass: 'rrRrrrRrrrRrr5Rr', arp: '0213021302130213', stab: 'x.....x.....x...', k: 'x.x...x.x.x...x.', s: '....x.......x.xx', h: 'xxxxxxxxxxxxxxxx',
    lead: ['7.7.6.7.4...7.9.', 'b.b.a.b.9...7.6.', '5.7.9.c.9.7.5.7.', '4.6.8.b.8.6.4-6-', '7.7.6.7.4...7.9.', 'b.b.d.b.9...b.e.', 'c.a.7.a.c.a.7.5.', 'b.8.6.8.b.d.b-d-'] },
  final: { bpm: 178, key: 36, scale: 'minor', majorV: true, prog: [0, 6, 5, 4, 0, 6, 5, 4], voice: 'organ', bass: 'rrRrrrRrrrRrr5Rr', arp: '0123012301230123', stab: 'x..x..x...x..x..', k: 'x..xx.x.x..xx.x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx',
    lead: ['7-4-7-9-b---9-7-', '6-3-6-8-a---8-6-', '5-2-5-7-9---7-5-', '4-1-4-8-b---8-4-', 'e-b-9-b-e---b-9-', 'd-a-8-a-d---a-8-', 'c-9-7-9-c---9-7-', 'b-8-b-f-b-8-4---'] },
  prize: { bpm: 128, key: 41, scale: 'major', prog: [0, 3, 4, 0, 5, 3, 4, 0], voice: 'brass', bass: 'r.R.5.R.r.R.5.R.', arp: '0.2.1.3.0.2.1.3.', k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.',
    lead: ['0.2.4.7---4.7.9-', 'a---7.5.7---5.3.', '4.6.8.b---8.b.d-', 'e-------b-9-7---', 'c.9.7.9.c---9.c.', 'a.7.5.7.a---c.a.', 'b.8.6.8.b---d.f.', 'e---e.e.e-------'] } };
const hz = m => 440 * 2 ** ((m - 69) / 12), val = c => c >= 'a' ? c.charCodeAt(0) - 87 : +c;

export function band(getAc) {
  let ac = null, out, comp, music, lp, sfx, send, delay, fb, wet, noise, song = SONGS.menu, name = 'menu', step = 0, at = 0, loops = 0, level = 1, up = 0, dull = false, fast = 1;
  function wire() { let a = null; try { a = getAc(); } catch {} if (!a) { if (out) out.gain.value = 0; return null; }
    if (a !== ac) { close(); ac = a; out = ac.createGain(); comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .16; music = ac.createGain(); music.gain.value = .85; lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; sfx = ac.createGain();
      send = ac.createGain(); send.gain.value = .5; delay = ac.createDelay(1); fb = ac.createGain(); fb.gain.value = .3; wet = ac.createGain(); wet.gain.value = .35; send.connect(delay); delay.connect(fb).connect(delay); delay.connect(wet).connect(music); music.connect(lp).connect(comp); sfx.connect(comp); comp.connect(out).connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; at = 0; }
    out.gain.value = .9; return ac; }
  function close() { for (const n of [out, comp, music, lp, sfx, send, delay, fb, wet]) try { n?.disconnect(); } catch {} ac = out = null; }
  // one note: an oscillator with a volume curve
  function osc(dest, type, f0, f1, t, dur, vol, attack = .004, detune = 0) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.detune.value = detune; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0006, t + dur); o.connect(g).connect(dest); o.start(t); o.stop(t + dur + .03); }
  function hush(dest, t, dur, vol, freq, type = 'highpass') { const o = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); o.buffer = noise; o.loop = dur > .9; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0006, t + dur); o.connect(f).connect(g).connect(dest); o.start(t, Math.random() * .5); o.stop(t + dur + .02); }
  const VOICES = { // how the tune sounds in each song
    square: (f, t, d, v) => { osc(music, 'square', f, f, t, d, v * .8); osc(send, 'square', f, f, t, d * .7, v * .35); }, saw: (f, t, d, v) => { osc(music, 'sawtooth', f, f, t, d, v * .6, .008, -9); osc(music, 'sawtooth', f, f, t, d, v * .6, .008, 9); osc(send, 'triangle', f, f, t, d * .7, v * .5); },
    brass: (f, t, d, v) => { osc(music, 'sawtooth', f * .985, f, t, d, v * .7, .03); osc(music, 'square', f, f, t, d, v * .35, .03); osc(send, 'triangle', f, f, t, d, v * .3, .03); }, organ: (f, t, d, v) => { osc(music, 'square', f, f, t, d, v * .6); osc(music, 'square', f * 2, f * 2, t, d, v * .25); osc(music, 'sine', f / 2, f / 2, t, d, v * .6); osc(send, 'square', f, f, t, d * .6, v * .3); },
    bell: (f, t, d, v) => { const l = Math.max(.35, d * 1.6); osc(music, 'sine', f, f, t, l, v * 1.3, .002); osc(music, 'sine', f * 3, f * 3, t, l * .5, v * .35, .002); osc(music, 'sine', f * 4.2, f * 4.2, t, .09, v * .3, .002); osc(send, 'sine', f, f, t, l * .6, v * .6, .002); } };
  function play(t, i, s) { const S = song, sc = SCALES[S.scale], bar = (i >> 4) % 8, n = i % 16, deg = S.prog[bar], note = (d, base) => hz(S.key + base + up + sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7) + (S.majorV && deg === 4 && ((d % 7) + 7) % 7 === 6 ? 1 : 0)), L = level, on = (p, k = n) => p && p[k] !== '.' && p[k] !== undefined;
    // drums
    if (on(S.k)) { osc(music, 'sine', 165, 44, t, .15, .62, .002); if (L > 1) hush(music, t, .02, .1, 3000); } if (on(S.s) && (L > 0 || n === 12)) { hush(music, t, .15, .26, 1700); osc(music, 'triangle', 230, 150, t, .09, .2, .002); }
    if (on(S.h) && (L > 0 || n % 4 === 2)) hush(music, t, S.sleigh ? .06 : .035, (S.sleigh ? .09 : .07) * (n % 4 === 2 ? 1.3 : .8), S.sleigh ? 9500 : 7500); if (L > 2 && n % 2 && !on(S.h)) hush(music, t, .025, .04, 8500); if (on(S.o) && L > 0) hush(music, t, .22, .09, 6000);
    if (on(S.c) && L > 1) { osc(music, 'square', 1250, 1250, t, .05, .05, .002); osc(music, 'square', 1870, 1870, t, .04, .035, .002); } if (i % 128 === 0 && L > 0) hush(music, t, 1.3, .16, 5200); if (L > 2 && bar % 4 === 3 && n > 11) osc(music, 'sine', 240 - (n - 12) * 34, 120 - (n - 12) * 16, t, .13, .34, .002);
    // bass
    const b = S.bass[n]; if (b !== '.') { const d = b === '5' ? deg + 4 : deg, f = note(d, b === 'R' ? 12 : 0); osc(music, 'sine', f, f, t, s * 1.7, .3, .004); osc(music, S.voice === 'bell' ? 'triangle' : 'sawtooth', f, f, t, s * 1.4, S.voice === 'bell' ? .12 : .075, .004); }
    // long chords under everything, and short chord hits in the boss songs
    if (n === 0 && L > 0) for (const k of [0, 2, 4]) { const f = note(deg + k, 12); osc(music, 'triangle', f, f, t, s * 16, .034, .12); } if (on(S.stab) && L > 1) for (const k of [0, 2, 4]) { const f = note(deg + k, 24); osc(music, 'sawtooth', f, f, t, s * 1.4, .03, .003, k * 4); }
    // arpeggio
    const a = S.arp[n]; if (a !== '.' && (L > 1 || S.arpAlways && L > 0)) { const f = note(deg + [0, 2, 4, 7][+a], 24); osc(music, S.voice === 'bell' ? 'sine' : 'square', f, f, t, s * 1.15, .03, .002); osc(send, 'triangle', f, f, t, s, .02, .002); }
    // the tune. Every second time round it waits four bars and lets the band play
    const m = S.lead[bar], c = m[n]; if (c !== '.' && c !== '-' && L > 0 && !(loops % 2 && bar < 4 && L < 3)) { let len = 1; while (n + len < 16 && m[n + len] === '-') len++; const f = note(val(c), 24), d = s * (len - .12), v = S.voice === 'bell' ? .075 : .06; VOICES[S.voice](f, t, d, v); if (L > 2) osc(music, 'triangle', f * 2, f * 2, t, d, .022, .004); } }
  return {
    tone(f0, f1, dur, vol, type = 'triangle', wait = 0, when = 0) { if (wire()) osc(sfx, type, f0, f1, when || ac.currentTime + wait, dur, vol * 1.15); },
    hiss(dur, vol, freq, type = 'lowpass', when = 0) { if (wire()) hush(sfx, when || ac.currentTime, dur, vol * 1.15, freq, type); },
    song(n) { if (n === name || !SONGS[n]) return; name = n; song = SONGS[n]; step = 0; loops = 0; at = 0; },
    set(o) { level = o.level ?? level; up = o.up ?? up; fast = o.fast ?? fast; if (o.dull !== undefined && o.dull !== dull) { dull = o.dull; if (lp && ac) lp.frequency.setTargetAtTime(dull ? 520 : 18000, ac.currentTime, .12); } },
    tick(silent) { if (!wire() || silent) { at = 0; return; } const s = 60 / (song.bpm * fast) / 4; if (at < ac.currentTime - .25) at = ac.currentTime + .06; delay.delayTime.value = s * 3; let n = 0; while (at < ac.currentTime + .16 && n++ < 12) { play(at, step, s); step++; if (step % 128 === 0) loops++; at += s; } },
    get songs() { return SONGS; }, check() { for (const k in SONGS) { const S = SONGS[k]; for (const p of [...S.lead, S.bass, S.arp, S.k, S.s, S.h]) if (p.length !== 16) throw new Error(k + ' ' + p); if (S.prog.length !== 8 || S.lead.length !== 8) throw new Error(k); } return true; },
    dispose() { close(); } };
}
