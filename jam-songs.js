// Jammin' with Erin: the songbook. Pure rules with no sound and no pictures: scales, styles, every player's parts, song sections, saved songs and the Gig charts.
// Every note is worked out from the key, the scale and the chord of the bar, so whatever the player picks stays in key and on the beat. Used by jam-music.js and jam.js.

export const BAR = 16, LOOP = 64; // a section is four bars of sixteen steps
const MODES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10] };
const PENT = { major: [0, 1, 2, 4, 5], mixo: [0, 1, 2, 4, 5], minor: [0, 2, 3, 4, 6], dorian: [0, 2, 3, 4, 6] }; // the five safe notes of each scale, as steps of the scale
export const KEYS = [['C', 0], ['D', 2], ['E♭', 3], ['F', 5], ['G', -5], ['A', -3]];
export const SPEEDS = [['Slow', .88], ['Medium', 1], ['Fast', 1.12]];
export const SECS = ['Verse', 'Chorus', 'Break'];
const mod = (a, n) => ((a % n) + n) % n;
export const deg = (mode, d) => MODES[mode][mod(d, 7)] + 12 * Math.floor(d / 7); // step of the scale -> semitones above the key note
export const inKey = (m, mode, key) => MODES[mode].includes(mod(m - key, 12));
// a letter or digit of a part -> steps of the scale above the root of the chord. 0 1 2 are the chord, 3 4 5 the chord an octave up, 6 the seventh; letters are passing notes
const OFF = { 0: 0, 1: 2, 2: 4, 3: 7, 4: 9, 5: 11, 6: 6, 7: 14, a: -1, b: 1, c: 3, d: 5, e: 8, f: -3 };

const fold = (pc, lo) => lo + mod(pc - lo, 12); // the note with this name inside the octave that starts at lo

// ---------- the band. drum: plays hits, not notes. base: the middle of their range. live: can play a solo ----------
export const BAND = [
  { id: 'erin', name: 'Erin sings', voice: 'sing', base: 57, ring: 6, live: 50, parts: [['La la', '0...1...2...1...2.1.0...1.......'], ['Oohs', '2...............1...............', { max: 16, open: false }], ['Hey hey', '....33......33......4.4.3.......'], ['Doo wop', '2.1.0.b.0...2...3.2.1.b.1.......', { max: 4 }]] },
  { id: 'drums', name: 'Drums', drum: true },
  { id: 'bass', name: 'Bass', voice: 'bass', base: 38, ring: 8 },
  { id: 'guitar', name: 'Guitar', voice: 'gtr', base: 55, ring: 4, lo: 52, live: 50 },
  { id: 'keys', name: 'Keys', voice: 'piano', base: 67, ring: 3, lo: 55, live: 55 },
  { id: 'xylo', name: 'Xylophone', voice: 'xylo', base: 72, ring: 4, live: 62, parts: [['Skippy', '0..2..3.....4.3.'], ['Raindrops', '....5.......3...'], ['Zoom', '01234543........'], ['Bubbles', '3.5.4.3.2.4.3.2.']] },
  { id: 'flute', name: 'Flute', voice: 'flute', base: 72, ring: 8, live: 62, parts: [['Sweet', '3.......4...5...4.......3.......'], ['Bird', '......545.......'], ['Dance', '5..4..3.4...3...'], ['Trill', '3434....4545....5...4...3.......']] },
  { id: 'bongos', name: 'Bongos', drum: true, parts: [['Bongos', { l: 'x.....x.x.......', t: '...x.x.....x.x..' }], ['Shaker', { z: 'xxxxxxxxxxxxxxxx' }], ['Claps', { c: '....x.......x.x.' }], ['Cowbell', { b: 'x...x...x.x.x...', g: '..x...xx......x.' }]] },
  { id: 'horn', name: 'Trumpet', voice: 'horn', base: 60, ring: 4, lo: 58, live: 52, need: 2, parts: [['Stabs', '....x.....x.x...', { max: 2 }], ['Fanfare', '0.0.2...3...2...0.0.2...4...3...'], ['Swell', 'x...............', { max: 14, v: 'swell' }], ['Riff', '..0.1.2...2.1...', { max: 2 }]] },
  { id: 'synth', name: 'Sparkle synth', voice: 'saw', base: 72, ring: 2, lo: 60, live: 55, need: 5, parts: [['Sparkle', '5.3.4.2.5.3.4.2.', { v: 'arp' }], ['Wobble', 'x...............', { max: 15, v: 'wob' }], ['Robot', '0..0..0.3..3..2.', { oct: -1 }], ['Rain', '0123453201234532', { v: 'arp', max: 1 }]] },
];
export const BY = Object.fromEntries(BAND.map(b => [b.id, b]));
const OLD = ['erin', 'drums', 'bass', 'guitar', 'keys', 'xylo', 'flute', 'bongos']; // the band of the first version: old saves and old readers know only these, with parts 0 to 2

// ---------- the styles. prog: the chords of verse, chorus and break as steps of the scale, one for each bar. Sunny, Lo-fi (Dreamy) and Disco (Party) keep Erin's chords and Sunny keeps her parts ----------
export const STYLES = [
  { id: 'sunny', name: 'Sunny', bpm: 104, mode: 'major', swing: 0, prog: [[0, 4, 5, 3], [3, 0, 4, 5], [5, 3, 0, 4]], fill: { s: 'x..x..xx', t: '..x.....', m: '....x...', k: 'x...x...' },
    drums: [['Stomp', { k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }], ['Dance', { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' }], ['Gentle', { k: 'x.......x.......', h: '....x.......x...' }]],
    bass: [['Boom boom', '0.......0.......'], ['Bouncy', '0..0..2.0..0..2.'], ['Walking', '0...1...2...1...']],
    guitar: [['Strum', 'x...x.x...x.x...'], ['Picking', '0.1.2.3.2.1.2.1.'], ['Skank', '..x...x...x...x.', { max: 1.2 }]],
    keys: [['Warm', 'x...............', { max: 15 }], ['Bounce', 'x..x..x.x..x..x.', { max: 2 }], ['Twinkle', '3.2.4.2.5.2.4.2.']] },
  { id: 'funk', name: 'Funk', bpm: 100, mode: 'dorian', swing: .08, seven: true, prog: [[0, 0, 3, 0], [3, 3, 0, 4], [0, 0, 0, 0]], fill: { s: 'x.xx.xxx', k: '.x..x...' }, voice: { bass: 'sbass', keys: 'clav' },
    drums: [['Pocket', { k: 'x.x.......x..x..', s: '....x..o.o..x..o', h: 'x.x.x.x.x.x.x.x.' }], ['Tight', { k: 'x..x..x.x..x....', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', o: '..............x.' }], ['Half time', { k: 'x.........x.....', s: '........x.......', h: 'x.x.x.x.x.x.x.x.' }]],
    bass: [['Slap', '0..0.3..0.0...a.', { max: 2 }], ['Octaves', '0..3..0...3.0.3.', { max: 2 }], ['Strut', '0...6.0...3.2.a.', { max: 2 }]],
    guitar: [['Scratch', 'm.xm.mx.m.xm.mx.', { max: 1 }], ['Stabs', '..x.....x..x....', { max: 1.5 }], ['Wah line', '0.....3.6.3.....', { max: 3 }]],
    keys: [['Clav', 'x..x.x..x.x..x..', { max: 1 }], ['Chords', 'x.........x.....', { max: 5, v: 'ep' }], ['Riff', '3.2.6...3.2.4...', { max: 2 }]] },
  { id: 'reggae', name: 'Reggae', bpm: 76, mode: 'major', swing: .12, prog: [[0, 3, 0, 4], [5, 3, 0, 4], [0, 0, 3, 3]], fill: { r: 'x.xx..x.', t: '....x...', l: '.....x.x' }, voice: { bass: 'dub', keys: 'organ' },
    drums: [['One drop', { k: '........x.......', r: '........x.......', h: 'x.x.x.x.x.x.x.x.' }], ['Steppers', { k: 'x...x...x...x...', r: '........x.......', h: '..x...x...x...x.' }], ['Rockers', { k: 'x.......x.......', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' }]],
    bass: [['Deep', '0.....0.2...1...', { max: 4 }], ['Bubble', '0..0..2...1.0...', { max: 3 }], ['Lazy', '....0.2.3...2.0.', { max: 4 }]],
    guitar: [['Skank', '..x...x...x...x.', { max: 1.2 }], ['Double', '..xx..x...xx..x.', { max: 1 }], ['Picking', '0...2...3...2...']],
    keys: [['Bubble', '.x.x.x.x.x.x.x.x', { max: 1 }], ['Offbeat', '..x...x...x...x.', { max: 1.5 }], ['Melody', '3...2...4.3.2...', { v: 'piano' }]] },
  { id: 'rock', name: 'Rock', bpm: 128, mode: 'mixo', swing: 0, prog: [[0, 6, 3, 0], [3, 0, 6, 3], [0, 0, 0, 0]], fill: { s: 'xxxx....', t: '....xx..', l: '......xx', k: 'x...x...' }, voice: { guitar: 'dist' },
    drums: [['Rock', { k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }], ['Stadium', { k: 'x.x.....x.x.....', c: '....x.......x...', l: '..............x.' }], ['Fast', { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '..............x.' }]],
    bass: [['Eighths', '0.0.0.0.0.0.0.0.', { max: 2 }], ['Gallop', '0..00..00..00.0.', { max: 2 }], ['Climb', '0.0.0.0.2.2.3.3.', { max: 2 }]],
    guitar: [['Power', 'x...x.x...x.x...'], ['Chug', 'm.m.x.m.m.m.x.m.', { max: 1.6 }], ['Riff', '0.0.3.0.6.0.3.6.', { max: 2 }]],
    keys: [['Pounding', 'x.x.x.x.x.x.x.x.', { max: 1.6 }], ['Organ', 'x...............', { max: 15, v: 'organ' }], ['Hammer', '3...2.3...2.3.2.']] },
  { id: 'lofi', name: 'Dreamy lo-fi', bpm: 80, mode: 'major', swing: .2, seven: true, prog: [[0, 5, 3, 4], [3, 2, 1, 4], [1, 4, 0, 0]], fill: { s: '......xx', k: 'x.......' }, voice: { keys: 'ep', bass: 'dub' },
    drums: [['Dusty', { k: 'x......x..x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }], ['Lazy', { k: 'x.........x.....', r: '....x.......x...', h: '..x...x...x...x.' }], ['Brushes', { k: 'x.......x.......', z: 'x.x.x.x.x.x.x.x.', r: '....x.......x..x' }]],
    bass: [['Mellow', '0.........0.2...', { max: 6 }], ['Stroll', '0.....0...2...3.', { max: 4 }], ['Walk', '0...2...3...2...']],
    guitar: [['Jazzy', '....x.....x.....', { max: 2 }], ['Picking', '0.2.6.2.3.2.6.2.'], ['Lazy strum', 'x.........x.....', { max: 6 }]],
    keys: [['Warm', 'x...............', { max: 15 }], ['Rhodes', 'x.....x...x.....', { max: 4 }], ['Twinkle', '6.3.4.3.6.3.2...', { v: 'ep' }]] },
  { id: 'disco', name: 'Party disco', bpm: 120, mode: 'major', swing: 0, prog: [[0, 3, 5, 4], [5, 3, 0, 4], [1, 1, 4, 4]], fill: { s: 'x.x.xxxx', k: 'x...x...', o: '..x...x.' }, voice: { bass: 'sbass' },
    drums: [['Four on the floor', { k: 'x...x...x...x...', c: '....x.......x...', o: '..x...x...x...x.' }], ['Hi-hat party', { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' }], ['Clap along', { k: 'x...x...x...x...', c: '....x.......x.x.' }]],
    bass: [['Octaves', '0.3.0.3.0.3.0.3.', { max: 1.6 }], ['Bounce', '0..0..3.0..0..3.', { max: 2 }], ['Runs', '0.0.3.0.2.2.3.2.', { max: 1.6 }]],
    guitar: [['Chops', 'm.x.m.x.m.x.m.xm', { max: 1 }], ['Stabs', 'x..x..x.........', { max: 2 }], ['Sparkle', '3...2...4...2.3.']],
    keys: [['Piano', 'x..x..x...x..x..', { max: 2 }], ['Strings', 'x...............', { max: 15, v: 'pad' }], ['Stabs', '....x.......x.x.', { max: 2 }]] },
  { id: 'jungle', name: 'Jungle drums', bpm: 108, mode: 'minor', swing: 0, prog: [[0, 0, 6, 0], [5, 6, 0, 0], [0, 0, 0, 0]], fill: { t: 'xx......', m: '..xx..x.', l: '....xx.x', k: 'x...x...' }, voice: { keys: 'kalimba', bass: 'dub' },
    drums: [['Big toms', { k: 'x.....x...x.....', l: '..x.....x.....x.', m: '....x.x.....x...', t: '...........x...x' }], ['Stomp', { k: 'x..x..x.x..x..x.', s: '....x.......x...' }], ['Thunder', { l: 'x.xx..x.x.xx..x.', k: 'x.......x.......', c: '....x.......x...' }]],
    bass: [['Prowl', '0.....0.0.a.0...', { max: 4 }], ['Vine swing', '0..2..3.0..2..a.', { max: 2 }], ['Deep', '0...............', { max: 14 }]],
    guitar: [['Pluck', '0..2..3.2..0..2.'], ['Chant', 'x.....x...x.....', { max: 3 }], ['Scratch', 'm.mm.mm.m.mm.mm.', { max: 1 }]],
    keys: [['Kalimba', '0.2.3.2.4.2.3.2.'], ['Drone', 'x...............', { max: 15, v: 'pad' }], ['Call', '3..3..2.....0...']] },
];
export const STY = Object.fromEntries(STYLES.map(s => [s.id, s]));
export const partsOf = (style, id) => BY[id]?.parts || STY[style]?.[id] || [];
export const bpmOf = song => STY[song.style].bpm * SPEEDS[song.speed][1];
export const stepOf = song => 15 / bpmOf(song); // seconds for one step

// ---------- a song: { style, key, speed, secs: [{ on: { id: part } } x3], order: [section, ...], loops: [{ v, ev: [[step, what, steps long]] }] } ----------
export const blank = () => ({ style: 'sunny', key: 0, speed: 1, secs: [{ on: {} }, { on: {} }, { on: {} }], order: [0, 0, 1, 0, 2, 1], loops: [] });
const RHYTHM = ['drums', 'bass', 'bongos'];
export function secOn(song, i) { // who plays in a section. A chorus or break that was never set up borrows from the verse: the chorus all of it, the break only the rhythm players
  const s = song.secs[i]?.on; if (i === 0 || (s && Object.keys(s).length)) return s || {}; const v = song.secs[0].on; if (i === 1) return v; const r = {}; for (const id of RHYTHM) if (id in v) r[id] = v[id]; return Object.keys(r).length ? r : v; }
export const empty = song => !song.secs.some(s => Object.keys(s.on).length) && !song.loops.length;
export function tidySong(o) { const s = blank(); if (!o || typeof o !== 'object') return s; if (STY[o.style]) s.style = o.style; if (KEYS[o.key]) s.key = +o.key; if (SPEEDS[o.speed]) s.speed = +o.speed;
  for (let i = 0; i < 3; i++) { const on = o.secs?.[i]?.on; if (on && typeof on === 'object') for (const b of BAND) if (partsOf(s.style, b.id)[on[b.id]]) s.secs[i].on[b.id] = +on[b.id]; }
  if (Array.isArray(o.order)) { const q = o.order.filter(v => v === 0 || v === 1 || v === 2).slice(0, 8); if (q.length) s.order = q; }
  if (Array.isArray(o.loops)) for (const l of o.loops.slice(0, 4)) { if (!l || !(l.v === 'pads' || BY[l.v]?.live) || !Array.isArray(l.ev)) continue; const ev = []; for (const e of l.ev.slice(0, 160)) if (Array.isArray(e) && Number.isInteger(e[0]) && e[0] >= 0 && e[0] < LOOP && (l.v === 'pads' ? PADS[e[1]] : Number.isInteger(e[1]) && e[1] >= 0 && e[1] < 10)) ev.push([e[0], e[1], Math.max(1, Math.min(16, +e[2] || 1))]); if (ev.length) s.loops.push({ v: l.v, ev }); }
  return s; }
// the first version saved { on, vibe }. Old saves become a song, and every new song is also saved the old way so the first version can still play it
const VIBE = ['sunny', 'lofi', 'disco'];
export const fromOld = o => tidySong({ style: VIBE[o?.vibe] || 'sunny', key: 0, speed: 1, secs: [{ on: { ...(o?.on || {}) } }], order: [0] });
export function toOld(song) { const on = {}, v = song.secs[0].on, all = Object.keys(v).length ? v : { ...song.secs[1].on, ...song.secs[2].on }; for (const id of OLD) if (id in all) on[id] = all[id] > 2 ? 0 : all[id]; if (!Object.keys(on).length && !empty(song)) on.keys = 0; return { on, vibe: song.style === 'sunny' ? 0 : song.style === 'lofi' || song.style === 'reggae' ? 1 : 2 }; }

// ---------- from a song to notes ----------
const span = (p, k, max) => { let n = 1; while (n < max && p[(k + n) % p.length] === '.') n++; return Math.min(n, max); }; // how long a note rings: until the next note of the part
export const PADS = { k: 'kick', s: 'snare', c: 'clap', t: 'tom', h: 'hat', x: 'stab' }; // what the round buttons of a solo play
const HITS = { k: 'kick', s: 'snare', h: 'hat', o: 'ohat', t: 'tomH', m: 'tomM', l: 'tomL', r: 'rim', c: 'clap', b: 'cowbell', z: 'shaker', g: 'conga' }, BONGO = { l: 'bongoL', t: 'bongoH' };
export function chordAt(song, sec, n) { const P = STY[song.style].prog[sec]; return P[Math.floor(mod(n, LOOP) * P.length / LOOP)]; }
export function voicing(song, r, lo, lift = 0) { const S = STY[song.style], key = KEYS[song.key][1] + lift; return (S.seven ? [0, 2, 4, 6] : [0, 2, 4]).map(o => fold(key + deg(S.mode, r + o), lo)).sort((a, b) => a - b); }
export function pitch(song, r, off, base, lift = 0) { const S = STY[song.style], key = KEYS[song.key][1] + lift, root = fold(key + deg(S.mode, r), base - 5); return root + deg(S.mode, r + off) - deg(S.mode, r); }
export const padNote = (song, pad, base, lift = 0) => { const S = STY[song.style]; return fold(KEYS[song.key][1] + lift, base) + deg(S.mode, PENT[S.mode][pad % 5] + 7 * Math.floor(pad / 5)); }; // the ten safe notes of a solo, low to high
export function liveEvent(song, id, what, len, sec, n, lift = 0) { // one note or hit of a solo, a loop or a Gig chart
  if (id === 'pads') { if (what === 'x') return { id, v: 'stab', ch: voicing(song, chordAt(song, sec, n), 58, lift), len: 1.5, vel: 1, dt: 0 }; return { id, v: PADS[what], vel: 1, dt: 0 }; }
  const M = BY[id]; return { id, v: M.voice === 'saw' ? 'lead' : M.voice === 'piano' ? 'ep' : M.voice, m: padNote(song, what, M.live, lift), len, vel: 1, dt: 0, live: true }; }
// everything that sounds on step n (0 to 63) of a section. x: { fill: drum fill at the end, crash, rise, lift: semitones up, mute: id that stays silent }
export function stepEvents(song, sec, n, x = {}) { const S = STY[song.style], out = [], on = secOn(song, sec), k = n % BAR, lift = x.lift || 0, r = chordAt(song, sec, n), dt = n % 2 ? S.swing : 0;
  for (const id in on) { const M = BY[id], part = partsOf(song.style, id)[on[id]]; if (!M || !part || id === x.mute) continue; const [, pat, o = {}] = part;
    if (M.drum) { const fill = x.fill && n >= 56 && id === 'drums', rows = fill ? S.fill : pat; for (const w in rows) { const row = rows[w], c = row[fill ? n - 56 : n % row.length]; if (c === '.' || c === undefined) continue; out.push({ id, v: (id === 'bongos' && BONGO[w]) || HITS[w], vel: (c === 'o' ? .4 : c === 'X' ? 1.2 : 1) * (w === 'h' || w === 'z' ? (k % 4 === 0 ? 1 : k % 2 === 0 ? .7 : .45) : 1), dt }); } continue; }
    const i = n % pat.length, c = pat[i]; if (c === '.') continue; const len = span(pat, i, o.max ?? M.ring) * .95, vel = k % 4 === 0 ? 1 : .86, v = o.v || S.voice?.[id] || M.voice;
    if (c === 'x') out.push(v === 'dist' ? { id, v, ch: [0, 4, 7].map(q => pitch(song, r, q, 45, lift)), len, vel, dt } : { id, v, ch: voicing(song, r, M.lo, lift), top: id === 'guitar' ? fold(KEYS[song.key][1] + lift + deg(S.mode, r), M.lo + 12) : 0, len, vel, dt });
    else if (c === 'm') out.push({ id, v: v === 'dist' ? 'palm' : 'chuck', m: pitch(song, r, 0, v === 'dist' ? 45 : M.lo, lift), len: 1, vel: vel * .8, dt });
    else out.push({ id, v: v === 'dist' ? 'dlead' : v, m: pitch(song, r, OFF[c], M.base, lift) + 12 * (o.oct || 0), len, vel, dt, open: o.open !== false }); }
  for (const l of song.loops) if (l.v !== x.mute) for (const e of l.ev) if (e[0] === n) out.push(liveEvent(song, l.v, e[1], e[2], sec, n, lift));
  if (x.crash && n === 0 && 'drums' in on) out.push({ id: 'drums', v: 'crash', vel: 1, dt: 0 }); if (x.rise && n === 48) out.push({ id: '', v: 'riser', len: 16, vel: 1, dt: 0 });
  return out; }
// where a song is after N steps. sec: -1 follows the order of sections, 0 to 2 goes round one section. once: the song ends instead of going round
export function locate(song, sec, N, once) { const pass = Math.floor(N / LOOP), n = N % LOOP, ord = song.order; if (sec >= 0) return { sec, n, pass, fill: pass % 2 === 1, crash: pass > 0 && pass % 2 === 0, rise: false, lift: 0 };
  if (once && pass >= ord.length) return null; const i = pass % ord.length, s = ord[i], last = once && i === ord.length - 1, nx = last ? -1 : ord[(i + 1) % ord.length]; return { sec: s, n, pass, at: i, fill: nx !== s, crash: i > 0 ? ord[i - 1] !== s : pass > 0, rise: nx === 1 && s !== 1, lift: song.lift?.[i] || 0 }; }

// ---------- the Gig: five places to play, each with its own song by the band and a tune for you. Tunes are written by hand: digits are the ten safe notes, low to high ----------
// lead: who you play. need: stars to open it. hard: how much the crowd minds a miss. Each row of `tune` is four bars, one for each section in `order`
export const LANE = [0, 1, 2, 3, 2, 1, 0, 1, 2, 3]; // higher notes sit further right, then come back: steps in the tune are steps across the lanes
export const VENUES = [
  { id: 'porch', name: 'Treehouse Porch', lead: 'guitar', need: 0, hard: 1, song: { style: 'sunny', key: 0, speed: 0, order: [0, 0, 1, 0], secs: [{ on: { drums: 2, bass: 0, keys: 0 } }, { on: { drums: 0, bass: 1, keys: 1, bongos: 2, erin: 1 } }, { on: {} }] },
    tune: ['0...1...2...1... 2...3...2....... 1...2...3...2... 1...0...0.......', '2...2...3...2... 1...1...2....... 3...2...1...0... 1...2...0.......', '3...3.2.1...2... 3...3.2.1....... 2...2.1.0...1... 2.3.2.1.0.......', '0.1.2...2.1.0... 1.2.3...3....... 3.2.1...1.2.3... 2...1...0.......'] },
  { id: 'beach', name: 'Bonfire Beach', lead: 'xylo', need: 1, hard: 1.2, song: { style: 'reggae', key: 4, speed: 1, order: [0, 1, 0, 1], secs: [{ on: { drums: 0, bass: 0, guitar: 0, keys: 0 } }, { on: { drums: 1, bass: 1, guitar: 0, keys: 1, bongos: 1, erin: 1 } }, { on: {} }] },
    tune: ['0...2...3.2..... ..3.2...1....... 0...2...3.2..... ..4.3...2.......', '4...4.3.2...3... 4...4.5.4....... 3...3.2.1...2... 3.2.1.2.0.......', '..0.2.3...2.3... ..4.3.2...1..... ..0.2.3...2.3... 4.3.2.1.0.......', '4.4...3.2...3.4. 5...4.3.4....... 3.3...2.1...2.3. 4.3.2.1.0...0...'] },
  { id: 'garage', name: 'Banana Garage', lead: 'guitar', voice: 'dlead', need: 2, hard: 1.4, song: { style: 'rock', key: 5, speed: 1, order: [0, 1, 0, 1, 2, 1], secs: [{ on: { drums: 0, bass: 0, guitar: 1 } }, { on: { drums: 2, bass: 2, guitar: 0, keys: 0, bongos: 2 } }, { on: { drums: 1, bongos: 2, bass: 0 } }] },
    tune: ['0.0.2.0.3.0.2... 0.0.2.0.3.4.3... 0.0.2.0.3.0.2... 4.3.2.3.2.1.0...', '4...4.4.5.4.3... 4...4.4.5.6.5... 4...4.4.5.4.3... 2.3.4.3.2.1.0...', '0.2.3.2.0.2.3... 4.3.2.3.4.5.4... 0.2.3.2.0.2.3... 5.4.3.2.3.2.0...', '4.4.4...5.4.3.4. 5.5.5...6.5.4.5. 4.4.4...5.4.3.2. 3.4.5.4.3.2.0...', '0...0...0.0.0... 2...2...2.2.2... 3...3...3.3.3... 4.4.4.4.5.5.5.5.', '4.4.4.5.5.4.3.4. 5.5.5.6.6.5.4.5. 4.4.4.5.5.4.3.2. 3.4.5.6.5.4.3.0.'] },
  { id: 'disco', name: 'Glitter Club', lead: 'synth', need: 4, hard: 1.6, song: { style: 'disco', key: 3, speed: 1, order: [0, 1, 0, 1, 2, 1], secs: [{ on: { drums: 0, bass: 0, guitar: 0, keys: 0 } }, { on: { drums: 1, bass: 0, guitar: 0, keys: 1, bongos: 2, horn: 0 } }, { on: { drums: 2, bass: 1, bongos: 3 } }] },
    tune: ['0..0..2...3.2... 0..0..2...3.4... 0..0..2...3.2... 4..3..2...1.0...', '4..4..5.4..3..2. 4..4..5.6...5... 4..4..5.4..3..2. 3..4..5.4.3.2.0.', '0.20..2.3.2.0... 0.20..2.3.4.3... 2.42..4.5.4.2... 4.3.2..2.1.0....', '5..5.45...4.3.4. 5..5.45...6.5.4. 5..5.45...4.3.2. 3.4.5.6.5.4.3.2.', '0...0..0..0.0... 2...2..2..2.2... 3...3..3..3.3... 4.4.4.44.5.5.55.', '4.44..5.4.43..2. 4.44..5.6.65..4. 4.44..5.4.43..2. 3.34.45.56.5.4.0'] },
  { id: 'festival', name: 'Big Banana Festival', lead: 'guitar', voice: 'dlead', need: 7, hard: 1.8, song: { style: 'funk', key: 1, speed: 2, order: [0, 1, 0, 1, 2, 1, 1], lift: [0, 0, 0, 0, 0, 0, 2], secs: [{ on: { drums: 0, bass: 0, guitar: 0, keys: 0 } }, { on: { drums: 1, bass: 1, guitar: 1, keys: 1, horn: 0, bongos: 3, erin: 2 } }, { on: { drums: 2, bass: 2, bongos: 0, synth: 0 } }] },
    tune: ['0..2..3.2..0.... 0..2..3.4..3.2.. 0..2..3.2..0.... 4.3.2.3.2.1.0...', '4.4..45.4.3.2.3. 4.4..45.6.5.4... 4.4..45.4.3.2.3. 4.5.6.5.4.3.2.0.', '0.20.23.2..0.2.. 0.20.23.4..3.2.. 2.42.45.4..2.4.. 5.4.3.2.32.1.0..', '5.5..56.5.4.3.4. 5.5..56.7.6.5.4. 5.5..56.5.4.3.2. 3.4.5.6.7.6.5.4.', '0...0.0...0.0.0. 2...2.2...2.2.2. 3...3.3...3.3.3. 4.4.5.5.6.6.77..', '4.44.45.4.3.23.. 4.44.45.6.5.45.. 4.44.45.4.3.23.. 4.5.6.5.4.3.2.0.', '5.55.56.5.4.34.. 5.55.56.7.6.56.. 5.55.56.5.4.34.. 5.6.7.6.5.4.2.0.'] },
];
export const COUNT = 16; // steps of counting in before a Gig song starts
export function chart(v) { const notes = []; v.tune.forEach((row, i) => { const s = row.replace(/ /g, ''); for (let n = 0; n < LOOP; n++) if (s[n] !== '.' && s[n] !== undefined) notes.push({ N: i * LOOP + n, pad: +s[n], lane: LANE[+s[n]] }); }); return notes; }
export const gigSong = v => tidySong({ ...v.song, loops: [] });
export const starsFor = acc => acc >= .9 ? 3 : acc >= .75 ? 2 : acc >= .55 ? 1 : 0;

// ---------- prizes for Gig stars ----------
export const OUTFITS = [{ id: 'none', name: 'Their own clothes', need: 0, look: {} }, { id: 'shades', name: 'Cool sunglasses', need: 1, look: { face: 'shades' } }, { id: 'party', name: 'Party hats', need: 6, look: { hat: 'party', body: 'bow' } }, { id: 'rock', name: 'Rock stars', need: 9, look: { hair: 'mohawk', hat: 'none', body: 'chain', face: 'shades' } }, { id: 'gold', name: 'Golden legends', need: 13, look: { body: 'blazer', wrist: 'gold', mouth: 'gold', face: 'diamonds' } }];
export const SHOWS = [{ id: 'none', name: 'Forest lights', need: 0 }, { id: 'beams', name: 'Light beams', need: 3 }, { id: 'ball', name: 'Disco ball', need: 8 }, { id: 'fire', name: 'Fireworks', need: 11 }, { id: 'all', name: 'The whole show', need: 15 }];
export const PRIZES = [[1, 'Cool sunglasses for the band'], [2, 'The Trumpet joins the band'], [3, 'Light beams for the stage'], [5, 'The Sparkle synth joins the band'], [6, 'Party hats for the band'], [8, 'A disco ball'], [9, 'Rock star outfits'], [11, 'Fireworks'], [13, 'Golden legend outfits'], [15, 'The whole show at once']];
export const totalStars = st => VENUES.reduce((a, v) => a + (st.stars?.[v.id] || 0), 0);
// everything else that is kept: { slots: [song x4], cur, air: the song on the forest radio, sig: its old-style save, stars, best, outfit, show, place }
export function tidyStudio(o) { const s = { slots: [0, 1, 2, 3].map(blank), cur: 0, air: null, sig: '', stars: {}, best: {}, outfit: 'none', show: 'none', place: 'porch', solo: 'erin' }; if (!o || typeof o !== 'object') return s;
  if (Array.isArray(o.slots)) for (let i = 0; i < 4; i++) if (o.slots[i]) s.slots[i] = tidySong(o.slots[i]); if (s.slots[o.cur]) s.cur = +o.cur; if (o.air) { s.air = tidySong(o.air); s.sig = typeof o.sig === 'string' ? o.sig : ''; }
  for (const v of VENUES) { const n = o.stars?.[v.id], b = o.best?.[v.id]; if (n >= 1 && n <= 3) s.stars[v.id] = n | 0; if (b > 0 && b < 1e7) s.best[v.id] = b | 0; }
  const n = totalStars(s); if (OUTFITS.some(q => q.id === o.outfit && q.need <= n)) s.outfit = o.outfit; if (SHOWS.some(q => q.id === o.show && q.need <= n)) s.show = o.show; if (VENUES.some(q => q.id === o.place && q.need <= n)) s.place = o.place; if (BY[o.solo]?.live) s.solo = o.solo; return s; }
