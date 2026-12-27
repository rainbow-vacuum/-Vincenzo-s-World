// Vincenzo's World: the Glow Disc tour. Who you play, how they play, where, and what the stars unlock.
// To make someone easier or harder, change the numbers in their `mind` (they are explained in disc-rules.js). Nothing here reads the player's buttons.
export const POWERS = [ // power throws. need: stars to unlock
  { id: 'snake', name: 'Snake', about: 'It wiggles all the way!', color: '#7dff6a', need: 0 }, { id: 'hook', name: 'Banana', about: 'It bends like a banana!', color: '#ffe14a', need: 0 },
  { id: 'rocket', name: 'Rocket', about: 'Super fast, and it smashes through bumpers!', color: '#ff6a3c', need: 0 }, { id: 'pinball', name: 'Pinball', about: 'It pings off the sides!', color: '#ff66d0', need: 0 },
  { id: 'ghost', name: 'Ghost', about: 'It vanishes over the net! Only its shadow stays.', color: '#cfd8ff', need: 5 }, { id: 'twin', name: 'Twins', about: 'Two discs! One of them is a fake.', color: '#5ce1ff', need: 9 },
  { id: 'yoyo', name: 'Yo-yo', about: 'It comes back, then ZOOMS!', color: '#b98bff', need: 13 }, { id: 'meteor', name: 'Meteor', about: 'It falls out of the sky for 3 points!', color: '#ff9130', need: 18 }];
export const DISCS = [{ id: 'glow', name: 'Glow', need: 0 }, { id: 'pizza', name: 'Pizza', need: 3 }, { id: 'donut', name: 'Donut', need: 7 }, { id: 'melon', name: 'Melon', need: 11 }, { id: 'planet', name: 'Planet', need: 16 }, { id: 'gold', name: 'Solid gold', need: 27 }];

// what each court does. The look of each one is drawn in disc-courts.js
export const COURTS = {
  canopy: { name: 'Treetop Court', tip: 'A plain court. Learn your throws here!' },
  beach: { name: 'Banana Beach', tip: 'Rolling coconuts knock the disc away.', pegs: [{ u: -1.7, v: 0, r: .5, roll: 1.1, far: 3.3, look: 'coconut' }, { u: 1.7, v: 0, r: .5, roll: 1.1, far: 3.3, off: 3.14, look: 'coconut' }] },
  ice: { name: 'Frozen Lake', tip: 'Slippery! Stop early, or dash.', ice: true, fast: 1.06 },
  arcade: { name: 'Pinball Palace', tip: 'Bumpers! The disc can even come back at you.', pegs: [{ u: 0, v: 2.3, r: .6, look: 'bumper' }, { u: 0, v: -2.3, r: .6, look: 'bumper' }, { u: 0, v: 0, r: .45, look: 'bumper' }] },
  cliff: { name: 'Windy Cliff', tip: 'Gusts bend every throw. Watch the leaves!', wind: 9 },
  volcano: { name: 'Volcano Rim', tip: 'Get off a vent when it glows! A disc over the fire speeds up.', vents: [-1, 1].flatMap(s => [[3, -2.6], [3, 2.6], [6, 0], [6.6, -3], [6.6, 3]].map(([u, v]) => ({ u: s * u, v, r: 1 }))) },
  moon: { name: 'Moon Base', tip: 'Discs go in one portal and out of the other.', gates: [{ u: 0, v: -2.6 }, { u: 0, v: 2.6 }] },
  neon: { name: 'Champion Arena', tip: 'The 5-point goals slide from side to side!', slide: .9, fast: 1.06 },
  mirror: { name: 'The Shadow Court', tip: 'Sliding goals and spinning orbs. Good luck!', slide: .7, fast: 1.08, pegs: [{ u: 1.5, v: 0, r: .5, spin: 1, far: 2.8, look: 'orb' }, { u: -1.5, v: 0, r: .5, spin: 1, far: 2.8, off: 3.14, look: 'orb' }] } };

// style: what to look for. beat: a hint after a loss. goal: how to earn the third star, in one match that you win
export const RIVALS = [
  { id: 'coco', name: 'Coco', title: 'The Rookie', look: { fur: '#ff8a1f', skin: '#ffe0b0', hat: 'leaf', wrist: 'vine' }, court: 'canopy', trick: 'snake', speed: .92, power: .86, style: 'Throws where the red arrow points. Be there first!', beat: 'Aim for the corners, far from Coco.', goal: { key: 'bank', n: 2, text: 'Score 2 goals off the side walls' },
    mind: { react: .46, run: .62, lead: 0.25, home: 6, plan: [0, .4, 0, -.4], tell: .75, wait: 1.1 } },
  { id: 'mango', name: 'Mango', title: 'The Lobber', look: { fur: '#ffd21f', skin: '#fff1c9', face: 'goggles', body: 'floaty' }, court: 'beach', trick: 'hook', speed: .95, power: .9, style: 'Loves lobs. Stand on the ring to charge a power throw!', beat: 'Run to the yellow ring and wait on it.', goal: { key: 'power', n: 3, text: 'Charge 3 power throws' },
    mind: { react: .44, run: .68, lead: 0.32, home: 6.8, plan: ['lob', 0, 'drop', .5, 'lob'], tell: .7, wait: 1, charge: true } },
  { id: 'frost', name: 'Frostbite', title: 'The Slider', look: { fur: '#bfe6ff', skin: '#ffffff', hat: 'beanie', body: 'scarf' }, court: 'ice', trick: 'rocket', speed: .98, power: .9, style: 'Throws where you are not. Stay near the middle!', beat: 'Throw quickly, back to where Frostbite came from.', goal: { key: 'five', n: 2, text: 'Hit the red 5-point goal twice' },
    mind: { react: .4, run: 0.86, lead: 0.55, home: 5.8, plan: ['gap', 0, 'gap', 'you'], tell: .65, wait: .95, dash: true } },
  { id: 'pixel', name: 'Pixel', title: 'The Bouncer', look: { fur: '#ff4fa3', skin: '#ffe0ee', hat: 'headset', body: 'neon', wrist: 'glow' }, court: 'arcade', trick: 'pinball', speed: 1, power: .96, style: 'Bounces it off the walls, one side, then the other.', beat: 'Curve your throw around the bumpers.', goal: { key: 'item', n: 2, text: 'Hit 2 floating prizes with the disc' },
    mind: { react: .38, run: 0.88, lead: 0.6, bank: true, home: 6.4, plan: [.85, -.85, .95, 0], tell: .58, wait: .85, dash: true } },
  { id: 'gale', name: 'Gale', title: 'The Curveball', look: { fur: '#8fe0c0', skin: '#f2fff8', hat: 'explorer', body: 'cape' }, court: 'cliff', trick: 'twin', speed: 1.02, power: .98, style: 'Bends every throw. The arrow shows the bend!', beat: 'Wait in the middle. The curve comes back to you.', goal: { key: 'curve', n: 1, text: 'Score with a curve throw' },
    mind: { react: .35, run: 0.9, lead: 0.7, home: 5.8, plan: ['curve', 'curve', 0, 'lob', 'curve'], tell: .55, wait: .8, dash: true, charge: true } },
  { id: 'ember', name: 'Ember', title: 'The Hothead', look: { fur: '#c8341f', skin: '#ffb27a', hair: 'mohawk', body: 'chain', mouth: 'gold' }, court: 'volcano', trick: 'rocket', speed: 1, power: 1.08, style: 'Pops the disc up to charge a Rocket. Then watch the arrow!', beat: 'Throw to the sides so Ember can’t pop it up.', goal: { key: 'save', n: 1, text: 'Catch a power throw' },
    mind: { react: .33, run: .84, lead: 0.7, home: 6.6, plan: ['you', .5, 'you', -.6], tell: .5, wait: .75, dash: true, charge: true, pop: .3 } },
  { id: 'nova', name: 'Nova', title: 'The Astronaut', look: { fur: '#7a5cff', skin: '#e6dcff', body: 'pack', wrist: 'glow' }, gear: 'helmet', court: 'moon', trick: 'yoyo', speed: 1.04, power: 1, style: 'Stands close to the net and drops it short.', beat: 'Lob it deep, over Nova’s head!', goal: { key: 'lob', n: 2, text: 'Land 2 lobs' },
    mind: { react: .32, run: .9, lead: 0.8, home: 3.6, plan: ['drop', 'gap', .7, 'drop', 'gap'], tell: .48, wait: .7, dash: true, charge: true, pop: .12 } },
  { id: 'mike', name: 'Mike', title: 'The Champion', boss: true, court: 'neon', trick: ['rocket', 'hook', 'pinball'], speed: 1.05, power: 1.06, style: 'Knows every throw. But the order never changes!', beat: 'Learn Mike’s order: gap, curve, lob, wall, drop.', goal: { key: 'pop', n: 2, text: 'Pop the disc up 2 times' },
    mind: { react: .3, run: .93, lead: 1, bank: true, home: 5.4, plan: ['gap', 'curve', 'lob', .85, 'drop'], tell: .45, wait: .65, dash: true, charge: true, pop: .2 } },
  { id: 'shadow', name: 'Shadow You', title: 'The Secret Rival', secret: true, court: 'mirror', trick: 'ghost', speed: 1.08, power: 1.1, style: 'It is you, but spooky. Fast feet, fast hands.', beat: 'Mix it up. Curves and walls fool even a shadow.', goal: { key: 'trick', n: 3, text: 'Throw 3 power throws' },
    mind: { react: 0.24, run: 1.04, lead: 1.1, bank: true, home: 5, plan: ['gap', -.8, 'curve', 'drop', 'gap', 'you', 'lob'], tell: .4, wait: 0.45, dash: true, charge: true, pop: .28 } }];
export const MOST = RIVALS.length * 3, SMASH = [300, 600, 1000]; // every star there is, and the scores for a bronze, silver and gold medal in Target Smash
export const FEATS = { champ: 'Disc Champion', shadow: 'Shadow Breaker', rally: 'Rally of 20', shutout: 'Perfect Set', gold: 'Gold Smasher', stars: 'All 27 Stars' }; // badges for the stand in Nico's World of Sport

// ---------- what is remembered on this device. The stars under canopy.discduel are kept by the stadium, and are not touched here ----------
const KEY = 'canopy.discduel.more', read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export function load() { const o = read(KEY) || {}, old = read('canopy.discduel'), s = { stars: {}, smash: 0, power: 'snake', disc: 'glow', music: true, learned: {}, feats: {}, wins2: 0, lost: {}, court: 'canopy' };
  for (const r of RIVALS) { const n = Math.floor(+o.stars?.[r.id]); if (n > 0) s.stars[r.id] = Math.min(3, n); } if (!o.stars && old?.done) for (const id of ['coco', 'mango', 'frost']) s.stars[id] = 1; // someone who finished the first version keeps a star for each of its three matches
  if (o.smash > 0) s.smash = Math.floor(o.smash); if (POWERS.some(p => p.id === o.power)) s.power = o.power; if (DISCS.some(p => p.id === o.disc)) s.disc = o.disc; if (COURTS[o.court]) s.court = o.court; s.music = o.music !== false;
  for (const k of ['learned', 'feats', 'lost']) if (o[k] && typeof o[k] === 'object') for (const q in o[k]) s[k][q] = +o[k][q] || 0; s.wins2 = +o.wins2 || 0; return s; }
export const store = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
export const total = s => RIVALS.reduce((n, r) => n + (s.stars[r.id] || 0), 0);
export const open = (s, i) => i === 0 || (s.stars[RIVALS[i - 1].id] || 0) > 0; // each rival opens when the one before is beaten
export const courtsOpen = s => ['canopy', ...RIVALS.filter(r => s.stars[r.id] && r.court !== 'canopy').map(r => r.court)];
