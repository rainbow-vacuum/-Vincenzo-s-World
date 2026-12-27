// Dino Dig: the map of Dino Valley, how each dinosaur rides, the games you can play there and the medals. No drawing in here, so a test can read it by itself.
export const SIZE = 74, LAKE = { x: 40, z: -6, r: 21, deep: 12 }, POOL = { x: -36, z: -42, r: 6 }, G = 22;
export const groundY = (x, z) => { const d = Math.hypot(x - LAKE.x, z - LAKE.z) / LAKE.r; return d < 1 ? -LAKE.deep * (1 - d * d) : 0; }; // flat, but for the bowl of the lake
// the canyon: a bendy lane between two rows of big rocks on the west side
export const LANE = [[-22, 33], [-34, 31], [-45, 25], [-54, 15], [-58, 3], [-57, -9], [-51, -19], [-42, -25]];
export const SOLID = (() => { const s = []; for (let i = 0; i < LANE.length - 1; i++) for (const u of [.15, .65]) { const [ax, az] = LANE[i], [bx, bz] = LANE[i + 1], x = ax + (bx - ax) * u, z = az + (bz - az) * u, l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l; for (const q of [-1, 1]) s.push([x + nx * q * 8.2, z + nz * q * 8.2, 2.6 + ((i * 7 + (u > .5 ? 3 : 0) + (q > 0 ? 1 : 0)) % 4) * .35]); } for (const p of [[6, 62, 3], [-62, 36, 3.4], [62, 42, 3], [-6, -64, 3.2], [66, -30, 2.8], [30, 62, 2.6]]) s.push(p); return s; })(); // [x, z, radius]: nobody walks through these
export const RAMPS = [[14, 34, 0], [-10, 33, Math.PI], [13, 1, 0], [-57.5, -3, Math.PI / 2 + .1]]; // [x, z, the way it points]: run at one to fly off it
export const CRACKS = [[-50, 20.5, 3], [-46.5, -22, 6]].map(([x, z, i]) => { const [ax, az] = LANE[i - 1], [bx, bz] = LANE[i], l = Math.hypot(bx - ax, bz - az); return [x, z, (bx - ax) / l, (bz - az) / l]; }); // [x, z, the way the lane runs] // lava cracks across the canyon: jump them or get your toes toasted
// how each one rides. smash: 0 nothing, 1 crates, 2 big rocks too
export const RIDES = {
  trike: { kind: 'land', top: 9.5, run: 13.5, turn: 2.6, jump: 7.2, spec: 'charge', name: 'Charge', cd: 3, smash: 2, tip: 'Charge smashes everything in the way.' },
  trex: { kind: 'land', top: 10.5, run: 15, turn: 2.3, jump: 7.4, spec: 'roar', name: 'Roar', cd: 4, smash: 2, tip: 'The roar shakes rocks and crates to bits.' },
  stego: { kind: 'land', top: 8.5, run: 12, turn: 2.4, jump: 7, spec: 'spin', name: 'Tail spin', cd: 2.2, smash: 2, tip: 'Spin the spiky tail to smash all around.' },
  raptor: { kind: 'land', top: 12.5, run: 18, turn: 3.6, jump: 9.6, spec: 'pounce', name: 'Pounce', cd: 1.6, smash: 1, tip: 'The fastest. Jump twice, or pounce far.' },
  para: { kind: 'land', top: 10, run: 14.5, turn: 2.8, jump: 7.8, spec: 'honk', name: 'Honk', cd: 5, smash: 0, tip: 'A honk pulls eggs to you and makes rings easy to catch.' },
  diplo: { kind: 'land', top: 8, run: 11, turn: 1.8, jump: 6.6, spec: 'stomp', name: 'Stomp', cd: 4.5, smash: 2, tall: 1, tip: 'Slow, but the long neck reaches high rings and the stomp breaks everything.' },
  cryo: { kind: 'land', top: 11.5, run: 16.5, turn: 3, jump: 8.6, spec: 'dash', name: 'Dash', cd: 2.2, smash: 1, tip: 'A quick dash, like a hockey breakaway.' },
  anky: { kind: 'land', top: 7.5, run: 10.5, turn: 2.2, jump: 7.4, spec: 'club', name: 'Club', cd: 1, smash: 2, tip: 'Slow and low. The tail club never gets tired.' },
  ptera: { kind: 'air', top: 15, run: 21, turn: 2.4, jump: 8, spec: 'swoop', name: 'Swoop', cd: 2.5, smash: 0, tip: 'Hold Flap to climb. Let go to glide down.' },
  plesio: { kind: 'sea', top: 13, run: 13, turn: 2.6, jump: 9, spec: 'zoom', name: 'Zoom', cd: 2.5, smash: 0, tip: 'Slow on land, a rocket in the lake. Hold Up or Dive.' } };
// rings: [x, z, height]. start: [x, z, the way you face]. who: land, air, sea or smash (a dinosaur that breaks big rocks). times: gold, silver, bronze in seconds
export const COURSES = [
  { id: 'loop', name: 'Valley Loop', kind: 'rings', laps: 2, who: 'land', blurb: 'Two laps around the lake. Run on the straights!', start: [0, 9, 0], times: [36, 46, 64],
    rings: [[12, 12, 3], [24, 22, 3], [40, 26, 3], [56, 18, 3], [64, 0, 3], [60, -22, 3], [44, -34, 3], [26, -36, 3], [10, -28, 3], [-6, -32, 3], [-16, -20, 3], [-18, -4, 3], [-10, 8, 3], [0, 9, 3]] },
  { id: 'hop', name: 'Ring Hopper', kind: 'rings', laps: 2, who: 'land', blurb: 'Two laps. High rings need a jump, and the ramp needs speed!', start: [0, 14, Math.PI], times: [31, 40, 56],
    rings: [[-8, 18, 3], [-14, 27, 6], [-16, 39, 3], [-12, 49, 6], [-2, 53, 3], [5, 44, 6], [8, 34.5, 3], [20, 34, 6], [36, 36, 3], [46, 44, 6], [34, 52, 3], [22, 56, 6], [12, 50, 3], [0, 30, 3]] },
  { id: 'smash', name: 'Smash Derby', kind: 'smash', who: 'smash', blurb: 'Break every crate and every rock.', start: [0, -8, Math.PI / 2], times: [24, 32, 46],
    crates: [[-4, -18], [6, -20], [14, -26], [-12, -26], [0, -30], [20, -38], [-8, -40], [8, -44], [-18, -48], [16, -52]], rocks: [[2, -24], [-14, -34], [12, -34], [0, -46], [-6, -54]] },
  { id: 'eggs', name: 'Egg Rescue', kind: 'fetch', who: 'land', blurb: 'Carry the lost eggs back to the nest, one at a time.', start: [0, 5, 0], times: [40, 52, 72],
    eggs: [[24, 30], [-18, 36], [-44, -6], [-14, -44], [20, -40]] },
  { id: 'canyon', name: 'Canyon Dash', kind: 'rings', laps: 2, who: 'land', blurb: 'Two laps of a tight canyon: crates, lava cracks and a ramp.', start: [-6, 33, Math.PI], times: [27, 35, 48],
    rings: [[-22, 33, 3], [-34, 31, 3], [-45, 25, 3], [-54, 15, 3], [-58, 3, 3], [-57.9, -6.5, 4.6], [-51, -19, 3], [-42, -25, 3], [-28, -22, 3], [-18, -10, 3], [-10, 6, 3]], crates: [[-40, 28.5], [-38.6, 31.5], [-41.4, 25.6], [-56.4, 7.8], [-53.6, 6.9], [-59.2, 8.7]] },
  { id: 'sky', name: 'Sky Rings', kind: 'rings', laps: 2, who: 'air', blurb: 'Two laps up over the lake and around the volcano.', start: [0, 10, 0], times: [38, 48, 66],
    rings: [[14, 6, 8], [30, 0, 14], [46, -8, 20], [56, -26, 24], [40, -46, 28], [14, -58, 30], [-10, -62, 33], [-34, -56, 28], [-52, -40, 22], [-60, -16, 16], [-56, 8, 11], [-40, 26, 14], [-20, 34, 9], [-4, 24, 5]] },
  { id: 'dive', name: 'Deep Dive', kind: 'rings', laps: 3, who: 'sea', blurb: 'Three laps deep in the lake, with two rings you must leap for.', start: [21, -6, 0], times: [36, 46, 64],
    rings: [[28, -6, -1.6], [34, -12, -4], [40, -14, -6.2], [47, -10, -5], [50, -2, -2.6], [46, 5, 2.6], [40, 8, -3], [33, 3, -6], [35, -5, -7.2], [43, -4, 2.8], [50, -11, -3], [44, -18, -4.6], [36, -18, -2.2], [28, -10, -1.4]] },
  { id: 'meteor', name: 'Meteor Run', kind: 'rings', who: 'land', gold: 1, blurb: 'Two laps. Rocks fall on the burnt spots. Learn the beat!', start: [0, 4, -.6], times: [38, 50, 70],
    rings: [[10, -8, 3], [22, -18, 3], [14, -32, 3], [0, -38, 3], [-14, -30, 3], [-20, -16, 3], [-10, -4, 3], [4, 6, 3], [16, 16, 3], [10, 30, 3], [-2, 26, 3], [-14, 24, 3], [-14, 12, 3], [0, 4, 3]], period: 4.2, laps: 2 },
];
export const fits = (c, id) => { const r = RIDES[id]; return c.who === 'smash' ? r.smash > 1 : c.who === r.kind; }, WHO = { land: 'a dinosaur with legs', air: 'a flyer. Dig at Mount Kaboom!', sea: 'a swimmer. Dig at the Sunken Reef!', smash: 'a smasher, like Triceratops or T. rex' };
export const medalOf = (c, time) => time <= c.times[0] ? 3 : time <= c.times[1] ? 2 : time <= c.times[2] ? 1 : 0, MEDAL = ['', 'Bronze', 'Silver', 'Gold'], clock = s => `${Math.floor(s / 60)}:${(s % 60 < 10 ? '0' : '') + (s % 60).toFixed(1)}`;
export const craters = c => c.rings.map((r, i) => { const p = c.rings[(i + c.rings.length - 1) % c.rings.length], q = i ? p : c.start; return [(r[0] + q[0]) / 2, (r[1] + q[1]) / 2, (i * 1.3) % c.period]; }); // where the meteors land, and when in the beat
// what is won: canopy.dig.valley = { best: { course: seconds }, medal: { course: 1 to 3 }, who: { course: dinosaur }, ghost: { course: [x, z, y, yaw, ...] }, hunts: n }
const KEY = 'canopy.dig.valley'; export function loadValley() { let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch {} const v = { best: {}, medal: {}, who: {}, ghost: {}, hunts: 0 }; if (o && typeof o === 'object') { for (const c of COURSES) { if (o.best?.[c.id] > 0) v.best[c.id] = +o.best[c.id]; if (o.medal?.[c.id] > 0) v.medal[c.id] = Math.min(3, o.medal[c.id] | 0); if (RIDES[o.who?.[c.id]]) v.who[c.id] = o.who[c.id]; if (Array.isArray(o.ghost?.[c.id])) v.ghost[c.id] = o.ghost[c.id].slice(0, 2400).map(n => n | 0); } v.hunts = o.hunts | 0; } return v; }
export const saveValley = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} }, points = v => COURSES.reduce((s, c) => s + (v.medal[c.id] | 0), 0);
