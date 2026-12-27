// Mike's Treehouse Arcade: the jukebox. Three chip tunes written for this room, played with the Web Audio clock so they keep time on a slow phone.
// Each song is eight bars: a lead line, a running chord, a bass and drums. A bar is written as eight notes; "-" holds the note before, "." is a rest, "a/b" is two quick notes.
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] ? 1 : 0); }, hz = m => 440 * 2 ** ((m - 69) / 12);
function line(bars) { const out = []; for (const bar of bars) for (const tok of bar.split(' ')) { if (tok === '-') { const last = out.findLast(q => q); if (last && out.at(-1) !== 0 || last && out.at(-1) === 0 && out.at(-2) === null) last.len += 2; out.push(null, null); } else if (tok === '.') out.push(0, 0); else if (tok.includes('/')) for (const t of tok.split('/')) out.push(t === '.' ? 0 : { m: midi(t), len: 1 }); else out.push({ m: midi(tok), len: 2 }, null); } return out; } // one entry for every sixteenth
const chord = s => s.split(' ').map(midi);
export const SONGS = [
  { name: 'Token Time', bpm: 126, wave: 'square', swing: 0,
    lead: line(['E5 G5 C6 G5 E5 G5 A5 G5', 'E5 A5 C6 A5 E5 . D5 E5', 'F5 A5 C6 A5 F5 A5 G5 F5', 'D5 G5 B5 D6 B5 G5 . .', 'C6 - G5 E5 C6 - G5 E5', 'A5 - E5 C5 A5 C6 B5 A5', 'F5 G5 A5 C6 D6 C6 A5 F5', 'G5 B5 D6 G6 . D6/B5 G5 .']),
    chords: ['C4 E4 G4 C5', 'A3 C4 E4 A4', 'F3 A3 C4 F4', 'G3 B3 D4 G4', 'C4 E4 G4 C5', 'A3 C4 E4 A4', 'F3 A3 C4 F4', 'G3 B3 D4 G4'].map(chord), bass: [0, 12, 0, 12, 0, 12, 7, 12], kick: [0, 8], snare: [4, 12], hat: [2, 6, 10, 14] },
  { name: 'Neon Jungle', bpm: 104, wave: 'triangle', swing: .12,
    lead: line(['A4 . C5 E5 . D5 C5 .', 'A4 C5 . A4 G4 . E4 .', 'F4 . A4 C5 . A4 F4 .', 'G4 B4 D5 . B4 . G4 .', 'D5 . F5 A5 . G5 F5 .', 'D5 F5 . D5 C5 . A4 .', 'E5 . G#5 B5 . G#5 E5 .', 'E5 - - . B4 D5 E5 G#5']),
    chords: ['A3 C4 E4 A4', 'A3 C4 E4 A4', 'F3 A3 C4 F4', 'G3 B3 D4 G4', 'D4 F4 A4 D5', 'D4 F4 A4 D5', 'E4 G#4 B4 E5', 'E4 G#4 B4 E5'].map(chord), bass: [0, -1, 0, -1, -1, 0, 12, -1], kick: [0, 6, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14, 15] },
  { name: 'Final Boss Banana', bpm: 150, wave: 'sawtooth', swing: 0,
    lead: line(['E5 E5 G5 E5 B5 . A5 G5', 'E5 G5 C6 . B5 A5 G5 .', 'F#5 A5 D6 . C6 A5 F#5 .', 'G5 B5 E6 - . B5 G5 E5', 'E5 E5 G5 E5 B5 . A5 G5', 'C6 . C6 B5 A5 G5 E5 .', 'D5 F#5 A5 D6 . C6 A5 F#5', 'B5 - D#6 - F#6 - B5 .']),
    chords: ['E4 G4 B4 E5', 'C4 E4 G4 C5', 'D4 F#4 A4 D5', 'E4 G4 B4 E5', 'E4 G4 B4 E5', 'C4 E4 G4 C5', 'D4 F#4 A4 D5', 'B3 D#4 F#4 B4'].map(chord), bass: [0, 0, 12, 0, 0, 0, 12, 7], kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] } ];

export function jukebox(sound) { // sound(): the AudioContext, or null while the page has no sound yet
  let out = null, echo = null, hiss = null, song = 0, step = 0, due = 0, level = 1;
  function wire(ac) { if (out?.context === ac) return; out = ac.createGain(); out.gain.value = .55 * level; out.connect(ac.destination); echo = ac.createDelay(1); echo.delayTime.value = .27; const back = ac.createGain(); back.gain.value = .26; echo.connect(back).connect(echo); back.connect(out);
    hiss = ac.createBuffer(1, ac.sampleRate * .25 | 0, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; due = 0; }
  const note = (ac, f, t, len, vol, type, wet) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(out); if (wet) g.connect(echo); o.start(t); o.stop(t + len + .02); o.onended = () => g.disconnect(); };
  const drum = (ac, t, len, vol, low, high) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hiss; f.type = high ? 'highpass' : 'bandpass'; f.frequency.value = low; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len + .02); s.onended = () => g.disconnect(); };
  const thump = (ac, t) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .11); g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.0008, t + .15); o.connect(g).connect(out); o.start(t); o.stop(t + .17); o.onended = () => g.disconnect(); };
  function tick() { const ac = sound(); if (!ac) return; wire(ac); const s = SONGS[song], st = 15 / s.bpm; if (due < ac.currentTime - .25) due = ac.currentTime + .05; // after a pause, pick the beat up again
    while (due < ac.currentTime + .2) { const i = step % 128, at = i % 16, bar = (i >> 4) % 8, t = due + (i % 2 ? s.swing * st : 0), n = s.lead[i], c = s.chords[bar], root = c[0] - 24;
      if (n) note(ac, hz(n.m), t, st * n.len * .92, s.wave === 'square' ? .034 : s.wave === 'sawtooth' ? .03 : .075, s.wave, true);
      note(ac, hz(c[[0, 1, 2, 3, 2, 1][i % 6]]), t, st * .9, .013, 'square'); if (at % 2 === 0 && s.bass[at >> 1] >= 0) note(ac, hz(root + s.bass[at >> 1]), t, st * 1.8, .1, 'triangle');
      if (s.kick.includes(at)) thump(ac, t); if (s.snare.includes(at)) drum(ac, t, .12, .055, 1900, false); if (s.hat.includes(at)) drum(ac, t, .035, .02, 7500, true); step++; due += st; } }
  return { tick, get song() { return song; }, get name() { return SONGS[song].name; }, get beat() { return step >> 2; }, // beat: for lights that blink in time
    play(i) { song = ((i % SONGS.length) + SONGS.length) % SONGS.length; step = 0; due = 0; }, level(v) { level = v; if (out) out.gain.setTargetAtTime(.55 * v, out.context.currentTime, .12); },
    stop() { if (out) { try { out.disconnect(); echo.disconnect(); } catch {} } out = echo = hiss = null; } };
}
