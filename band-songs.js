// Vincenzo's World, Forest Band: the notes, beats, sounds, levels and prizes. No drawing and no sound in here, so it is easy to change.
export const SCALE = [60, 62, 64, 67, 69, 72, 74, 76]; // five-note scale, so that any two mushrooms sound good together
export const TUNED = [48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76], ROOTS = [48, 45, 41, 43];
export const TINTS = ['#e8453f', '#ff8a2f', '#ffd23f', '#8fd14a', '#2fb5a8', '#3f9bff', '#8a5be0', '#ff5fa8'], DRUMS = ['kick', 'snare', 'hat', 'tom'], SKINS = ['#ff9a4d', '#ffe07a', '#a8ecc8', '#b79bf0'], DRUM_NAMES = ['Boom', 'Snap', 'Tss', 'Tom'];
export const ME = 8; // the sound made from the player's own voice
// [what the sound engine calls it, name, how to win it]. The first four are there from the start
export const VOICES = [['kalimba', 'Chimes'], ['marimba', 'Wood'], ['bubble', 'Bubbles'], ['choir', 'Choir'],
  ['steel', 'Steel drum', 'Win Echo level 3'], ['chip', 'Game beeps', 'Two stars on Jungle Stroll'], ['laser', 'Laser', 'Win Echo level 6'], ['bell', 'Big bells', 'Two stars on Monkey Bars'], ['me', 'My voice', 'Record your voice']];
export const BEATS = [{ name: 'No beat', bpm: 100 }, // one letter for every step: x is a hit
  { name: 'Stomp', bpm: 96, kick: 'x.....x.x.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', tom: '..............xx', bass: 'x.....x.x.....x.' },
  { name: 'Hip hop', bpm: 88, kick: 'x..x......x.....', snare: '....x.......x..x', hat: 'x.xxx.x.x.xxx.x.', bass: 'x..x......x...x.' },
  { name: 'Dance', bpm: 118, kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: '..x...x...x...x.' },
  { name: 'Jungle', bpm: 108, kick: 'x.....x...x.....', snare: '............x...', hat: 'x..x..x..x..x.x.', tom: '...x..x....x..x.', bass: 'x.....x.....x...' },
  { name: 'Trap', bpm: 140, kick: 'x.........x..x..', snare: '........x.......', hat: 'x.x.x.xxx.x.xxxx', bass: 'x.........x..x..', how: 'Win Echo level 5', half: true },
  { name: 'Rock', bpm: 124, kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', tom: '.............xxx', bass: 'x.x.x.x.x.x.x.x.', how: 'Two stars on Banana Split' }];
export const SHOWS = [['lasers', 'Laser lights', 'Win Echo level 8'], ['fire', 'Fireworks', 'Three stars on Banana Split'], ['gold', 'Golden mushrooms', 'Win Echo level 10 and three stars on Silverback']];

// ---------- Echo: the totem plays a tune, you play it back. Ten levels ----------
// len: notes in the tune. pads: how many of the mushrooms join in (then the drums). gap: seconds between notes. hop: only bounces count, taps do not
export const ECHO = [{ len: 3, pads: 4, gap: .62 }, { len: 4, pads: 4, gap: .58 }, { len: 4, pads: 8, gap: .56 }, { len: 5, pads: 8, gap: .52 }, { len: 5, pads: 8, gap: .46, drums: true },
  { len: 6, pads: 8, gap: .44, drums: true }, { len: 5, pads: 4, gap: .9, hop: true }, { len: 6, pads: 8, gap: .9, hop: true }, { len: 8, pads: 8, gap: .4, drums: true }, { len: 7, pads: 8, gap: .85, hop: true, drums: true }];
export const ROUNDS = 3, LIVES = 3;

// ---------- Beat Hop: land on the mushroom when its ring closes. One line is one bar of sixteen steps ----------
// 0 to 7: the mushrooms from low to high. a b c d: the drums. Anything else: wait
export const HOPS = [
  { id: 'stroll', name: 'Jungle Stroll', beat: 1, bars: ['0...2...4...2...', '3...4...3.......', '0...2...4...5...', '4...3...2.......', '5...4...3...4...', '3...2...0.......', '0...2...3...5...', '7.......5.......'] },
  { id: 'bars', name: 'Monkey Bars', beat: 4, bars: ['0...2...3.2.0...', '3...4...5.4.3...', '5...4...3.2.0...', '2...3...2.......', '0.2.3...3.4.5...', '5.4.3...2.3.4...', '5...7...5.4.3...', '2...0...a...a...', '0.2.3.2.0...3...', '4.5.7.5.4...3...', '2.3.4.5.7...5...', '7.......a.b.a...'] },
  { id: 'split', name: 'Banana Split', beat: 3, bars: ['0...a...2...b...', '3.4.3...2...a...', '4...a...5...b...', '7.5.4...3...a.a.', '0.0.2...3.3.4...', '5.5.4...3.2.0...', 'a.b.a.b.3...4...', '5...7...5.......', '2.3.4.5.4.3.2...', '0...a.a.0...b...', '4.5.7.5.4.5.7...', '5.4.3.2.0...a.b.', '0.2.4.2.0.2.4...', '5.7.5.4.3.4.5...', 'a.a.b.a.a.a.b...', '7...5...7.......'], how: 'One star on Monkey Bars' },
  { id: 'silver', name: 'Silverback', beat: 6, bars: ['0.2.3.5.4.3.2.0.', 'a...b...a.a.b...', '3.4.5.7.5.4.3.2.', 'a.a.b...a.d.b...', '0.0.3.3.5.5.7...', '7.5.4.3.4.5.7...', 'a.b.a.b.a.b.d.d.', '5...4...3...2...', '0.2.0.3.0.4.0.5.', '7.5.7.4.7.3.7.2.', 'a.a.b.d.a.a.b.d.', '3.4.5.4.3.2.0...', '0.2.3.5.7.5.3.2.', 'a.b.d.b.a.b.d.b.', '4.5.7.5.4.5.7.5.', '7...a.b.7.......'], how: 'Two stars on Banana Split' }];
export const chart = h => h.bars.flatMap((b, i) => [...b].map((c, k) => c >= '0' && c <= '7' ? [i * 16 + k, 'n', +c] : 'abcd'.includes(c) ? [i * 16 + k, 'd', 'abcd'.indexOf(c)] : null).filter(Boolean));
export const GOOD = .17, GREAT = .075, LEAD = 8; // seconds either side that still count, and how many steps ahead a ring shows up

// what has been won. s: { echo: levels won, hop: { id: stars } }
export const has = { voice: (i, s, mine) => i < 4 || (i === ME ? mine : [s.echo >= 3, (s.hop.stroll || 0) >= 2, s.echo >= 6, (s.hop.bars || 0) >= 2][i - 4]), beat: (i, s) => i < 5 || [s.echo >= 5, (s.hop.split || 0) >= 2][i - 5], show: (id, s) => ({ lasers: s.echo >= 8, fire: (s.hop.split || 0) >= 3, gold: s.echo >= 10 && (s.hop.silver || 0) >= 3 })[id],
  hop: (i, s) => i < 2 || [(s.hop.bars || 0) >= 1, (s.hop.split || 0) >= 2][i - 2] };
