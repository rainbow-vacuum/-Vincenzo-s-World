// Jammin' with Erin: the music. Everything is made in code. Used by the mini game (jam.js) and, for the player's saved song, as background music (main.js).
// Every part follows the same four chords at the same speed, and every note is a note of the chord that is playing, so any mix sounds good together.

export const KEY = 'canopy.jamsong'; // (canopy.jam is where main.js keeps the finished-game record)
// the four chords, one bar each. Each is its three notes, as MIDI numbers
const C = [60, 64, 67], G = [55, 59, 62], Am = [57, 60, 64], F = [53, 57, 60];
export const VIBES = [{ name: 'Sunny', bpm: 104, chords: [C, G, Am, F] }, { name: 'Dreamy', bpm: 80, chords: [C, Am, F, G] }, { name: 'Party', bpm: 124, chords: [C, F, Am, G] }];
export const BAR = 16, LOOP = 64;

// A part is one bar (16 steps) or two. Digits are notes of the chord: 0 1 2, then 3 4 5 an octave up. "." is a rest. Drums use x.
export const BAND = [
  { id: 'erin', name: 'Erin sings', parts: [['La la', '0...1...2...1...2.1.0...1.......'], ['Oohs', '2...............1...............'], ['Hey hey', '....33......33......4.4.3.......']] },
  { id: 'drums', name: 'Drums', parts: [['Stomp', { k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }], ['Dance', { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' }], ['Gentle', { k: 'x.......x.......', h: '....x.......x...' }]] },
  { id: 'bass', name: 'Bass', parts: [['Boom boom', '0.......0.......'], ['Bouncy', '0..0..2.0..0..2.'], ['Walking', '0...1...2...1...']] },
  { id: 'guitar', name: 'Guitar', parts: [['Strum', 'x...x.x...x.x...'], ['Picking', '0.1.2.3.2.1.2.1.'], ['Skank', '..x...x...x...x.']] },
  { id: 'keys', name: 'Keys', parts: [['Warm', 'x...............'], ['Bounce', 'x..x..x.x..x..x.'], ['Twinkle', '3.2.4.2.5.2.4.2.']] },
  { id: 'xylo', name: 'Xylophone', parts: [['Skippy', '0..2..3.....4.3.'], ['Raindrops', '....5.......3...'], ['Zoom', '01234543........']] },
  { id: 'flute', name: 'Flute', parts: [['Sweet', '3.......4...5...4.......3.......'], ['Bird', '......545.......' ], ['Dance', '5..4..3.4...3...']] },
  { id: 'bongos', name: 'Bongos', parts: [['Bongos', { l: 'x.....x.x.......', t: '...x.x.....x.x..' }], ['Shaker', { z: 'xxxxxxxxxxxxxxxx' }], ['Claps', { c: '....x.......x.x.' }]] },
];
export const BY = Object.fromEntries(BAND.map(b => [b.id, b]));

export function tidy(o) { const s = { on: {}, vibe: 0, bg: false, done: false }; if (!o || typeof o !== 'object') return s; s.vibe = VIBES[o.vibe] ? +o.vibe : 0; s.bg = o.bg === true; s.done = o.done === true; for (const b of BAND) { const v = o.on?.[b.id]; if (b.parts[v]) s.on[b.id] = +v; } if (o.song && typeof o.song === 'object') { const q = tidy({ ...o.song, song: null }); s.song = { on: q.on, vibe: q.vibe }; } return s; }
export const load = () => { try { return tidy(JSON.parse(localStorage.getItem(KEY))); } catch { return tidy(null); } };
export const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
export const hasSong = s => !!s.song && Object.keys(s.song.on).length > 0;

const hz = m => 440 * 2 ** ((m - 69) / 12), tone = (ch, d) => ch[d % 3] + 12 * (d / 3 | 0);
// how long a note rings: until the next note of the part, up to `max` steps
const span = (p, k, max) => { let n = 1; while (n < max && p[(k + n) % p.length] === '.') n++; return n; };

export class Synth { // one band's worth of sound, on any audio context
  constructor(ac, level = .8) { this.ac = ac; this.out = ac.createGain(); this.out.gain.value = level; const c = ac.createDynamicsCompressor(); c.threshold.value = -18; c.ratio.value = 6; c.attack.value = .004; this.out.connect(c).connect(ac.destination);
    this.noise = ac.createBuffer(1, ac.sampleRate / 2 | 0, ac.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  env(t, vol, dur, a = .006, hold = 0) { const g = this.ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); if (hold) g.gain.setValueAtTime(vol, t + a + hold); g.gain.exponentialRampToValueAtTime(.0005, t + dur); g.connect(this.out); return g; }
  osc(type, f, t, dur, to) { const o = this.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(to); o.start(t); o.stop(t + dur + .03); return o; }
  filter(type, f, to, q = 1) { const b = this.ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; }
  hiss(t, dur, vol, type, f) { const s = this.ac.createBufferSource(); s.buffer = this.noise; s.connect(this.filter(type, f, this.env(t, vol, dur, .002))); s.start(t); s.stop(t + dur + .02); }
  kick(t) { this.osc('sine', 150, t, .28, this.env(t, .6, .28, .003)).frequency.exponentialRampToValueAtTime(48, t + .12); }
  snare(t) { this.hiss(t, .15, .22, 'highpass', 1500); this.osc('triangle', 220, t, .1, this.env(t, .18, .1)); }
  hat(t) { this.hiss(t, .05, .1, 'highpass', 7000); }
  bongo(t, f) { this.osc('sine', f * 1.5, t, .16, this.env(t, .28, .16, .002)).frequency.exponentialRampToValueAtTime(f, t + .04); }
  shake(t, v) { this.hiss(t, .06, v, 'bandpass', 6000); }
  clap(t) { for (const d of [0, .012, .024]) this.hiss(t + d, .09, .5, 'bandpass', 1400); }
  bass(m, t, len) { const f = this.filter('lowpass', 700, this.env(t, .15, len, .008, len * .4)); this.osc('triangle', hz(m - 24), t, len, f); this.osc('sine', hz(m - 24), t, len, f); this.osc('square', hz(m - 24), t, len, this.filter('lowpass', 300, this.env(t, .025, len * .8))); }
  pluck(m, t, len, v) { const f = this.filter('lowpass', 2600, this.env(t, v, len, .003)); f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(500, t + len); this.osc('sawtooth', hz(m), t, len, f); this.osc('triangle', hz(m) * 1.003, t, len, f); }
  key(m, t, len, v) { this.osc('sine', hz(m), t, len, this.env(t, v, len, .008, len * .35)); this.osc('sine', hz(m) * 2, t, len * .5, this.env(t, v * .3, len * .5)); this.osc('triangle', hz(m) * 1.004, t, len, this.env(t, v * .4, len * .8, .02)); }
  xylo(m, t) { this.osc('sine', hz(m), t, .45, this.env(t, .2, .45, .002)); this.osc('sine', hz(m) * 4, t, .09, this.env(t, .07, .09, .002)); }
  flute(m, t, len) { const g = this.env(t, .14, len, .06, Math.max(0, len - .16)), o = this.osc('sine', hz(m), t, len, g); this.osc('triangle', hz(m) * 2, t, len, this.env(t, .018, len, .08, Math.max(0, len - .18))); const l = this.ac.createOscillator(), a = this.ac.createGain(); l.frequency.value = 5; a.gain.value = 9; l.connect(a).connect(o.detune); l.start(t); l.stop(t + len); this.hiss(t, .07, .03, 'bandpass', 3000); }
  sing(m, t, len, open) { // a gorilla voice: a buzzy note through the shape of a mouth. open: "la", otherwise "ooh"
    const g = this.env(t, .66, len, .04, Math.max(0, len - .14)), mix = this.ac.createGain(); mix.gain.value = 1;
    for (const [f, q, k] of open ? [[730, 6, 1], [1200, 9, .6], [2600, 10, .25]] : [[350, 7, 1.3], [800, 9, .35], [2400, 10, .08]]) { const v = this.ac.createGain(); v.gain.value = k; v.connect(g); mix.connect(this.filter('bandpass', f, v, q)); }
    const o = this.osc('sawtooth', hz(m), t, len, mix), l = this.ac.createOscillator(), a = this.ac.createGain(); l.frequency.value = 5.5; a.gain.value = 18; l.connect(a).connect(o.detune); l.start(t); l.stop(t + len); this.osc('sine', hz(m), t, len, this.env(t, .06, len, .04, len * .5)); }

  // play one player's share of step `n` (0 to 63) at time t. Returns true if they made a sound
  play(id, part, vibe, n, t) {
    const P = BY[id]?.parts[part]?.[1], V = VIBES[vibe]; if (!P) return false; const ch = V.chords[(n / BAR | 0) % 4], s = 15 / V.bpm, k = n % BAR;
    if (id === 'drums' || id === 'bongos') { let hit = false; for (const [w, row] of Object.entries(P)) if (row[n % row.length] === 'x') { hit = true; if (w === 'k') this.kick(t); else if (w === 's') this.snare(t); else if (w === 'h') this.hat(t); else if (w === 'l') this.bongo(t, 190); else if (w === 't') this.bongo(t, 290); else if (w === 'z') this.shake(t, k % 4 === 2 ? .42 : .2); else if (w === 'c') this.clap(t); } return hit; }
    const c = P[n % P.length]; if (c === '.') return false; const d = +c, ring = max => span(P, n % P.length, max) * s * .95;
    if (id === 'bass') this.bass(tone(ch, d), t, ring(8));
    else if (id === 'guitar') { if (c === 'x') { const skank = part === 2; ch.forEach((m, i) => this.pluck(m, t + i * (skank ? .004 : .016), skank ? s * 1.2 : ring(4) + .1, .07)); this.pluck(ch[0] + 12, t + .05, skank ? s : ring(3), .045); } else this.pluck(tone(ch, d), t, s * 4, .13); }
    else if (id === 'keys') { if (c === 'x') { const len = part === 0 ? s * 15 : s * 2; ch.forEach(m => this.key(m, t, len, .065)); } else this.key(tone(ch, d) + 12, t, s * 3, .1); }
    else if (id === 'xylo') this.xylo(tone(ch, d) + 12, t);
    else if (id === 'flute') this.flute(tone(ch, d) + 12, t, ring(8));
    else if (id === 'erin') this.sing(tone(ch, d), t, ring(part === 1 ? 16 : 6), part !== 1);
    return true; }
}

export class Loop { // keeps time. tick() must be called often; get() says who is playing: { on: {id: part}, vibe }
  constructor(synth, get, heard) { this.synth = synth; this.get = get; this.heard = heard; this.n = 0; this.next = 0; }
  tick(ahead = .14) { const now = this.synth.ac.currentTime; if (this.next < now - .25) { this.next = now + .06; this.n = 0; } // after a pause the song starts again from the top
    while (this.next < now + ahead) { const q = this.get(), t = Math.max(this.next, now); if (!Object.keys(q.on).length) { this.n = 0; this.next = now + .06; return; } for (const id in q.on) if (this.synth.play(id, q.on[id], q.vibe, this.n, t)) this.heard?.(id, t); this.heard?.(null, t, this.n); this.next += 15 / VIBES[q.vibe].bpm; this.n = (this.n + 1) % LOOP; } }
}

export class Radio { // the saved song as background music. tick(true) plays it, tick(false) fades it away
  constructor(audio, level = .45) { this.audio = audio; this.level = level; this.song = load(); this.loop = null; this.playing = false; }
  reload() { this.song = load(); }
  tick(want) { const ac = this.audio(), go = !!(want && ac && this.song.bg && hasSong(this.song)); if (!go) { if (this.playing) { this.playing = false; const g = this.loop.synth.out.gain, c = this.loop.synth.ac.currentTime; g.cancelScheduledValues(c); g.setTargetAtTime(0, c, .06); this.loop.next = 0; } return; }
    this.loop ||= new Loop(new Synth(ac, 0), () => this.song.song); if (!this.playing) { this.playing = true; const g = this.loop.synth.out.gain; g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(this.level, ac.currentTime, .4); this.loop.next = 0; } this.loop.tick(.25); }
}
