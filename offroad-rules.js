// Off-road truck racing: the tracks, their dangers, the driving, the rivals and the shop prices. No drawing in here, so it can be tested without a screen.
// World units: the field is 32 by 21, x to the right, z towards the viewer. A truck's heading a points along (cos a, sin a).
// The rivals only follow the road and look at what is in front of them. They never see the player's buttons, and nobody is sped up to catch up:
// the challenge is in the tracks and their moving dangers, which all run on a fixed beat that can be learned.
export const FIELD = { X: 16.5, Z: 11, cell: .25, half: 1.95 }, LAPS = 4, MAX = 5, NITRO0 = 10, CREDITS = 3;
export const PRIZE = [150000, 100000, 60000, 20000], CASH = 10000, NITRO_CAN = 3, TRICK = 3000;
export const PARTS = [
  { id: 'tires', name: 'Tires', cost: 40000, about: 'Grip the turns, slide less' }, { id: 'shocks', name: 'Shocks', cost: 20000, about: 'Land jumps without losing speed' },
  { id: 'accel', name: 'Acceleration', cost: 60000, about: 'Get going faster' }, { id: 'speed', name: 'Top speed', cost: 80000, about: 'Go faster on the straights' }, { id: 'nitro', name: 'Nitro', cost: 10000, about: 'Three blasts of speed' }];
// need: bananas is gold bananas found, cups is trophies won. The numbers change grip, top speed, acceleration and how much mud slows you.
export const TRUCKS = [
  { id: 'pickup', name: 'Pickup', about: 'Good at everything', grip: 1, top: 1, acc: 1, mud: 1 },
  { id: 'buggy', name: 'Dune Buggy', about: 'Turns tight, a bit slower', need: { bananas: 3 }, grip: 1.3, top: .965, acc: 1.08, mud: 1 },
  { id: 'monster', name: 'Monster Truck', about: 'Mud and bumps can’t stop it', need: { cups: 1 }, grip: 1.05, top: .98, acc: .96, mud: .25 },
  { id: 'rod', name: 'Hot Rod', about: 'Very fast, very slidy', need: { bananas: 7 }, grip: .8, top: 1.06, acc: 1.05, mud: 1.2 },
  { id: 'banana', name: 'Banana Mobile', about: 'You found every gold banana!', need: { bananas: 12 }, grip: 1.15, top: 1.03, acc: 1.08, mud: .7 }];
export const CUPS = ['Jungle Cup', 'Canyon Cup', 'Wild Cup'], CUP = 4;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), hypot = Math.hypot;

// pts: corners of the road. bumps: [x, z, kind, size, height] snapped to the nearest bit of road. pools: [x, z, radius] slow you down (on snow they are ice).
// traps: [x, z, kind, beat offset]. boulder rolls from side to side, spout blows up out of the ground, coconut drops where its shadow is, peel spins you, boost speeds you up.
const JUNGLE = { look: 'jungle', dirt: '#c98a4b', grass: '#4f8f3a' }, CANYON = { look: 'canyon', dirt: '#c2683f', grass: '#c79a55' };
export const TRACKS = [
  { ...JUNGLE, name: 'Banana Bowl', pts: [[-13, 8], [13, 8], [13, -8], [5, -8], [0, -.5], [-5, -8], [-13, -8]], bumps: [[2, 8, 'jump', 3, .9], [13, 0, 'hill', 3, .55], [-13, 0, 'whoops', 5, .3]], pools: [[-8, 8.6, .9]], traps: [[8.8, -7.4, 'peel'], [-8.6, -8.4, 'peel'], [9, 8, 'boost']] },
  { ...JUNGLE, name: 'Hairpin Hollow', dirt: '#b9764a', grass: '#7c9a3c', pts: [[-13, 8], [13, 8], [13, 2.7], [-6, 2.7], [-6, -2.7], [13, -2.7], [13, -8], [-13, -8]], bumps: [[0, 8, 'whoops', 6, .32], [4, 2.7, 'jump', 3, .85], [3, -2.7, 'hill', 3, .6], [2, -8, 'jump', 3.4, 1], [-13, 0, 'hill', 3, .5]], pools: [[9, -2, .9]], traps: [[-1.5, 2.7, 'coconut', 0], [8, -2.9, 'coconut', .5], [-5, -8, 'boost'], [7.4, 8.7, 'peel']] },
  { ...JUNGLE, name: 'Gorilla Knot', knockout: true, dirt: '#d09a58', grass: '#3f8a52', pts: [[-13, -8], [-13, 8], [-5, 8], [5, -8], [13, -8], [13, 8], [5, 8], [-5, -8]], bumps: [[-13, 0, 'whoops', 6, .34], [13, 1, 'jump', 3.4, 1], [3, -4.8, 'hill', 2.4, .5], [-3, -4.8, 'hill', 2.4, .5]], pools: [[-3.4, 5.6, .8]], traps: [[9, -8, 'boulder', 0], [-9, -8, 'boulder', .5], [9, 8.5, 'peel']] },
  { ...JUNGLE, name: 'Croc Creek', dirt: '#a98050', grass: '#3f7f4c', pts: [[-13, 8], [13, 8], [13, -8], [6, -8], [6, 2.4], [-6, 2.4], [-6, -8], [-13, -8]], bumps: [[-7, 8, 'jump', 3.4, 1], [6, 8, 'whoops', 5, .34], [13, 1, 'hill', 3, .65], [-6, -3, 'jump', 3, .85], [-13, 0, 'hill', 3, .6]], pools: [[0, 1.5, 1.1], [0, 3.3, 1], [6.2, -4, .9]], traps: [[-.2, 2.4, 'spout', 0], [6, -1.4, 'spout', .5], [13, -4, 'boost'], [-13, 4.6, 'peel']] },
  { ...CANYON, name: 'Comb Canyon', pts: [[-13, 8], [-13, -8], [-7.8, -8], [-7.8, 2.6], [-2.6, 2.6], [-2.6, -8], [2.6, -8], [2.6, 2.6], [7.8, 2.6], [7.8, -8], [13, -8], [13, 8]], bumps: [[-13, 0, 'jump', 3.2, .9], [0, 8, 'whoops', 9, .36], [-7.8, -3, 'hill', 3, .6], [-2.6, -3, 'jump', 2.8, .75], [2.6, -3, 'hill', 3, .6], [7.8, -3, 'jump', 2.8, .75], [13, 0, 'hill', 3.4, .7]], pools: [[7, 8.6, .9]], traps: [[-13, 5, 'boost'], [9.4, 8, 'boulder', 0], [-6.6, 8, 'boulder', .5]] },
  { ...CANYON, name: 'Pretzel Pass', dirt: '#bb8453', pts: [[-13, 8], [4, 8], [4, -8], [13, -8], [13, 2], [-6, 2], [-6, -8], [-13, -8]], bumps: [[-4, 8, 'jump', 3.4, 1], [4, -3.5, 'whoops', 4.5, .34], [13, -3, 'jump', 3.2, .9], [-1.5, 2, 'hill', 3, .6], [-13, 0, 'whoops', 6, .34]], pools: [[8.8, 2.7, .9], [-13.6, 4.6, .8]], traps: [[8.5, -8, 'boulder', 0], [-6, -2, 'coconut', 0], [-6, -4.6, 'coconut', .5], [1.4, 8.6, 'peel']] },
  { ...CANYON, name: 'Zigzag Ridge', knockout: true, dirt: '#a9805e', grass: '#b08a4e', pts: [[-13, 8], [13, 8], [13, -8], [7.6, -8], [3.4, 2.4], [-.8, -8], [-5, 2.4], [-9.2, -8], [-13, -8]], bumps: [[-5, 8, 'jump', 3.4, 1], [5, 8, 'jump', 3.4, 1], [13, 0, 'whoops', 6, .36], [5.4, -2.6, 'hill', 2.6, .6], [1.2, -3.4, 'hill', 2.6, .6], [-7, -2.6, 'jump', 2.4, .65], [-13, 0, 'hill', 3, .7]], pools: [[0, 8.7, .9]], traps: [[9.4, 8, 'boost'], [3.4, 1.6, 'spout', 0], [-5, 1.6, 'spout', .5], [-.8, -7.4, 'peel']] },
  { ...CANYON, name: 'Coconut Corkscrew', dirt: '#cc7d4e', pts: [[-13, 3.4], [-13, -8], [13, -8], [13, -2.4], [-5, -2.4], [-5, 8], [13, 8], [13, 3.4]], bumps: [[-6, -8, 'jump', 3.4, 1.05], [5, -8, 'whoops', 6, .36], [7, -2.4, 'hill', 3, .65], [1, -2.4, 'jump', 2.8, .85], [1, 8, 'jump', 3, .95], [4, 3.4, 'hill', 3, .6]], pools: [[8.6, 8.6, .9]], traps: [[-13, -2.4, 'coconut', 0], [-13, -.2, 'coconut', .33], [-13, 1.6, 'coconut', .66], [.2, 3.4, 'peel'], [10, -8, 'boost'], [-9, 3.4, 'boulder', .3]] },
  { look: 'snow', name: 'Frosty Feet', dirt: '#dbe8f2', grass: '#f4f9ff', grip: .62, pts: [[-13, 8], [0, 3], [13, 8], [13, -8], [6.4, -3], [0, -8], [-6.4, -3], [-13, -8]], bumps: [[-6.5, 5.5, 'hill', 3, .6], [6.5, 5.5, 'jump', 3, .9], [13, 0, 'whoops', 5, .32], [-13, 1, 'jump', 3.2, .95]], pools: [[0, 3.6, 1], [0, -7.2, .9], [9.6, -5, .8]], traps: [[-3.2, -5.6, 'boulder', 0], [-13, -4, 'boost']] },
  { look: 'night', name: 'Moonlight Maze', dirt: '#b57a5c', grass: '#3d6a62', pts: [[-13, 8], [13, 8], [13, 2.7], [2.7, 2.7], [2.7, -2.7], [13, -2.7], [13, -8], [-2.7, -8], [-2.7, 2.7], [-8, 2.7], [-8, -8], [-13, -8]], bumps: [[-6, 8, 'whoops', 6, .36], [4, 8, 'jump', 3.4, 1.05], [8, 2.7, 'hill', 3, .65], [8, -2.7, 'jump', 2.8, .8], [5, -8, 'whoops', 5, .34], [-2.7, -3, 'jump', 3, .9], [-8, -3, 'hill', 3, .7], [-13, 0, 'jump', 3.2, .95]], pools: [[10, 8.6, .8]], traps: [[-.2, 8, 'coconut', 0], [2.7, .2, 'boulder', .2], [-13, 4.4, 'boost'], [1, -8, 'peel']] },
  { look: 'canyon', name: 'Geyser Gulch', knockout: true, dirt: '#c9a06a', grass: '#9c9a5a', pts: [[-13, -8], [-13, 8], [-6, 8], [0, -2.4], [6, 8], [13, 8], [13, -8]], bumps: [[-13, 0, 'jump', 3.4, 1], [13, 1, 'whoops', 6, .36], [5, -8, 'jump', 3.6, 1.15], [-6, -8, 'jump', 3.4, 1]], pools: [[9.6, 8.6, .8]], traps: [[-3.2, 3.2, 'spout', 0], [0, -1.6, 'spout', .33], [3.2, 3.2, 'spout', .66], [-9.5, 8, 'boulder', .4], [.4, -8, 'boost']] },
  { look: 'lava', name: 'Big Kahuna', dirt: '#8f5f52', grass: '#4a3b40', pts: [[-13, -8], [13, -8], [13, 8], [-4, 8], [-4, -2.6], [6.8, -2.6], [6.8, 2.9], [-13, 2.9]], bumps: [[-6, -8, 'jump', 3.6, 1.15], [4, -8, 'whoops', 7, .38], [13, 0, 'jump', 3.6, 1.15], [5, 8, 'jump', 3.4, 1], [-4, -.2, 'hill', 1.8, .4], [1.5, -2.6, 'hill', 3, .7], [2, 2.9, 'jump', 3, .85], [-9, 2.9, 'whoops', 3.6, .3], [-13, -2.6, 'hill', 3, .6]], pools: [[10, -8.6, .9], [-1, 8.6, .9]], traps: [[8.4, 8, 'boost'], [13, 4.6, 'spout', 0], [13, -4.6, 'spout', .5], [6.8, .2, 'boulder', .2], [-4, 5.4, 'coconut', .3], [-1, -8.6, 'peel']] },
];

export class Track {
  constructor(n, reverse = false) {
    const def = this.def = TRACKS[n]; this.name = def.name; this.reverse = reverse; const src = reverse ? [...def.pts].reverse() : def.pts, raw = [], R = 2.55;
    src.forEach((p, i) => { const a = src.at(i - 1), b = src[(i + 1) % src.length], la = hypot(a[0] - p[0], a[1] - p[1]), lb = hypot(b[0] - p[0], b[1] - p[1]), ua = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], ub = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
      const ang = Math.acos(clamp(ua[0] * ub[0] + ua[1] * ub[1], -1, 1)), cut = Math.min(R / Math.tan(ang / 2), la * .48, lb * .48), s = [p[0] + ua[0] * cut, p[1] + ua[1] * cut], e = [p[0] + ub[0] * cut, p[1] + ub[1] * cut];
      for (let k = 0; k <= 10; k++) { const t = k / 10, q = 1 - t, w = 2 * q * t * .82, m = q * q + w + t * t; raw.push([(s[0] * q * q + p[0] * w + e[0] * t * t) / m, (s[1] * q * q + p[1] * w + e[1] * t * t) / m]); } });
    // even steps along the road
    let len = 0; const cum = [0]; raw.forEach((p, i) => { const q = raw[(i + 1) % raw.length]; len += hypot(q[0] - p[0], q[1] - p[1]); cum.push(len); }); const N = this.N = Math.round(len / .4); this.len = len; this.step = len / N; this.P = [];
    for (let i = 0, j = 0; i < N; i++) { const d = i * this.step; while (cum[j + 1] < d) j++; const p = raw[j], q = raw[(j + 1) % raw.length], t = (d - cum[j]) / (cum[j + 1] - cum[j] || 1); this.P.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    // the start line goes in the middle of the first straight
    const mid = [(src[0][0] + src[1][0]) / 2, (src[0][1] + src[1][1]) / 2], flat = [...def.bumps.map(b => [b[0], b[1], b[3] / 2 + 1]), ...def.pools.map(b => [b[0], b[1], b[2] + 1.6]), ...def.traps.map(b => [b[0], b[1], 1.8])]; let best = 1e9, at = 0;
    this.P.forEach((p, i) => { const q = this.P[(i + 3) % N], ok = hypot(p[0] - mid[0], p[1] - mid[1]) < hypot(src[0][0] - mid[0], src[0][1] - mid[1]) - 3; let d = hypot(p[0] - mid[0], p[1] - mid[1]) * .2 + (ok ? 0 : 50); for (const f of flat) d += Math.max(0, f[2] + .5 - hypot(p[0] - f[0], p[1] - f[1])) * 5; const w = Math.abs(wrap(Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.atan2(src[1][1] - src[0][1], src[1][0] - src[0][0]))); d += w * 40; if (d < best) { best = d; at = i; } });
    this.P = [...this.P.slice(at), ...this.P.slice(0, at)];
    this.T = this.P.map((p, i) => { const a = this.P.at(i - 1), b = this.P[(i + 1) % N], l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
    this.bumps = def.bumps.map(([x, z, kind, size, h]) => ({ s: this.near(x, z).s, kind, size, h }));
    this.pools = def.pools;
    this.grip = def.grip || 1; const sideOf = (x, z, s) => { const i = Math.floor(s / this.step) % N, p = this.P[i], t = this.T[i]; return clamp((z - p[1]) * t[0] - (x - p[0]) * t[1], -1.2, 1.2); };
    this.traps = def.traps.map(([x, z, kind, beat = 0], i) => { const s = this.near(x, z).s, side = kind === 'peel' ? sideOf(x, z, s) || .7 : 0, o = this.spot(s, side); return { i, kind, beat, s, side, x: o.x, z: o.z, a: o.a }; });
    // the gold banana hangs in the air behind the biggest jump: only a truck that really flies can reach it
    const j = this.bumps.filter(b => b.kind === 'jump').sort((a, b) => b.h - a.h)[0], side = n % 2 ? 1.5 : -1.5, gold = this.spot(j.s + j.size * .22 + 1.55, side); this.gold = { ...gold, y: 1.6, s: j.s + j.size * .22 + 1.55, side };
    this.grid(); this.line();
  }
  near(x, z, from = -1, span = 9) { const { P, N } = this; let bd = 1e9, bs = 0; const a = from < 0 ? 0 : from - span, b = from < 0 ? N : from + span; for (let k = a; k < b; k++) { const i = (k % N + N) % N, p = P[i], q = P[(i + 1) % N], ex = q[0] - p[0], ez = q[1] - p[1], t = clamp(((x - p[0]) * ex + (z - p[1]) * ez) / (ex * ex + ez * ez), 0, 1), d = hypot(p[0] + ex * t - x, p[1] + ez * t - z); if (d < bd) { bd = d; bs = i + t; } } return { d: bd, s: (bs % N) * this.step }; }
  rise(s) { let h = 0; for (const b of this.bumps) { let u = s - b.s; u -= Math.round(u / this.len) * this.len; const v = u / b.size + .5; if (v <= 0 || v >= 1) continue; if (b.kind === 'jump') h += b.h * (v < .72 ? Math.sin(v / .72 * Math.PI / 2) ** 1.3 : 1 - ((v - .72) / .28)); else if (b.kind === 'hill') h += b.h * (.5 - .5 * Math.cos(v * 6.2832)); else h += b.h * (.5 - .5 * Math.cos(v * 6.2832 * Math.round(b.size / 1.25))); } return h; }
  grid() { const c = FIELD.cell, W = this.W = Math.round(FIELD.X * 2 / c) + 1, H = this.H = Math.round(FIELD.Z * 2 / c) + 1; this.sd = new Float32Array(W * H); this.hy = new Float32Array(W * H); this.ss = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = this.near(i * c - FIELD.X, j * c - FIELD.Z), k = j * W + i, d = n.d - FIELD.half; this.sd[k] = d; this.ss[k] = n.s; this.hy[k] = this.rise(n.s) * clamp(1 - (d - .25) / .5, 0, 1); } }
  get(a, x, z) { const c = FIELD.cell, fx = clamp((x + FIELD.X) / c, 0, this.W - 1.001), fz = clamp((z + FIELD.Z) / c, 0, this.H - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * this.W + i, W = this.W; return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + W] * (1 - u) + a[k + W + 1] * u) * v; }
  h(x, z) { return this.get(this.hy, x, z); }
  // the line that a good driver takes: pull the road's middle tight, but stay inside the walls
  line() { const { P, N } = this, m = FIELD.half - .95; let L = P.map(p => [...p]); for (let r = 0; r < 260; r++) L = L.map((p, i) => { const a = L.at(i - 1), b = L[(i + 1) % N]; let x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; const c = P[i], d = hypot(x - c[0], z - c[1]); if (d > m) { x = c[0] + (x - c[0]) / d * m; z = c[1] + (z - c[1]) / d * m; } return [x, z]; });
    this.L = L; this.curve = L.map((p, i) => { const a = L[(i - 3 + N) % N], b = L[(i + 3) % N], t = wrap(Math.atan2(b[1] - p[1], b[0] - p[0]) - Math.atan2(p[1] - a[1], p[0] - a[0])); return Math.abs(t) / (hypot(b[0] - a[0], b[1] - a[1]) / 2 || 1); }); }
  spot(s, side = 0) { const i = Math.floor((s / this.step % this.N + this.N)) % this.N, p = this.P[i], t = this.T[i]; return { x: p[0] - t[1] * side, z: p[1] + t[0] * side, a: Math.atan2(t[1], t[0]) }; }
}

const G = 20, RAD = .62;
export const PERIOD = { boulder: 5, spout: 4.6, coconut: 3.6 };
// where a trap is and what it is doing at time t. Only the clock decides, so it is the same every lap for everybody
export function trapAt(o, t) { const T = PERIOD[o.kind], k = T ? ((t / T + o.beat) % 1 + 1) % 1 : 0;
  if (o.kind === 'boulder') { const u = Math.sin(k * 6.2832) * 1.75; return { x: o.x - Math.sin(o.a) * u, z: o.z + Math.cos(o.a) * u, u, hot: true, r: 1.02 }; }
  if (o.kind === 'spout') return { x: o.x, z: o.z, warn: k > .38 && k < .62 ? (k - .38) / .24 : 0, hot: k >= .62 && k < .86, k, r: 1.15 };
  if (o.kind === 'coconut') return { x: o.x, z: o.z, warn: k < .6 ? k / .6 : 0, hot: k >= .6 && k < .68, k, r: 1 };
  return { x: o.x, z: o.z, hot: true, r: o.kind === 'peel' ? .72 : 1.2 }; }

export class Race {
  // cars: [{ parts: { tires, shocks, accel, speed }, nitro, truck, style (rivals only) }]. The player is car 0.
  constructor(track, cars, rnd = Math.random, opt = {}) { this.gold = opt.gold ? { ...track.gold, y: track.h(track.gold.x, track.gold.z) + track.gold.y } : null; this.track = track; this.rnd = rnd; this.t = 0; this.wait = 3.2; this.events = []; this.items = []; this.nextItem = 5; this.done = []; this.out = []; this.over = false; this.count = 4; this.dropped = 0; this.knockout = !!track.def.knockout; this.traps = track.traps.map(o => ({ ...o, rest: 0, was: false }));
    const slots = [3, 0, 1, 2]; // the player starts at the back, as the newcomer does
    this.cars = cars.map((c, i) => { const g = slots[i], p = track.spot(-(1.6 + (g >> 1) * 2.4 + g % 2 * .5), g % 2 ? .85 : -.85), st = STYLES[0]; return { i, truck: TRUCKS[0], ...st, ...c, ...(c.style || {}), ...p, y: 0, vx: 0, vz: 0, vy: 0, air: 0, boost: 0, zip: 0, spin: 0, whirl: 0, trick: 0, tricks: 0, drift: 0, s: 0, prog: 0, lap: 0, lost: 0, stuck: 0, back: 0, wet: false, slide: 0, thr: 0, st: 0, place: 0, money: 0, wob: this.rnd() * 9, hold: 1 + this.rnd() * 3, wrong: 0, lapAt: 0, best: 0, saw: {}, jam: 0, early: 0, peels: 1, flown: false, toss: 6 + this.rnd() * 10 }; });
    for (const c of this.cars) { c.y = track.h(c.x, c.z); const n = track.near(c.x, c.z); c.s = n.s; c.prog = n.s - track.len; } this.rank(); }
  say(kind, o) { this.events.push({ kind, ...o }); }
  live(c) { return !this.out.includes(c.i); }
  rank() { const k = c => this.live(c) ? this.done.indexOf(c.i) + 1 || 9 : 20 - this.out.indexOf(c.i), o = [...this.cars].sort((a, b) => k(a) - k(b) || b.prog - a.prog); o.forEach((c, i) => { c.place = i; }); }
  // one button: on the ground it fires the nitro, in the air it starts a trick
  press(c) { if (this.wait > 0 || this.done.includes(c.i) || !this.live(c)) return ''; if (c.air > .05) { if (c.trick || c.flown || c.y - this.track.h(c.x, c.z) < .16 || c.vy < -1.5) return ''; c.flown = true; c.trick = .001; this.say('trick', { i: c.i }); return 'trick'; } return this.nitro(c) ? 'nitro' : ''; }
  // leave a banana peel on the road behind you
  drop(c) { if (this.wait > 0 || c.peels < 1 || c.air > .06 || this.done.includes(c.i) || !this.live(c)) return false; c.peels--; const x = c.x - Math.cos(c.a) * 1.75, z = c.z - Math.sin(c.a) * 1.75; if (this.track.get(this.track.sd, x, z) > -.3) { c.peels++; return false; } this.traps.push({ i: 100 + this.dropped++, kind: 'peel', beat: 0, s: this.track.near(x, z, Math.floor(c.s / this.track.step)).s, side: 0, x, z, a: 0, rest: 0, was: false, from: c.i, dies: this.t + 25 }); this.say('drop', { i: c.i }); return true; }
  nitro(c) { if (this.wait > 0 || c.nitro < 1 || c.boost > .25 || c.spin > 0 || this.done.includes(c.i)) return false; c.nitro--; c.boost = .95; this.say('nitro', { i: c.i }); return true; }
  // a rival's eyes and hands: follow the road's good line in its own way, and go round a danger if it noticed it
  think(c, dt) { const T = this.track, N = T.N, i = Math.floor(c.s / T.step), v = hypot(c.vx, c.vz), ahead = Math.round((1.9 + v * .17) / T.step), g = T.L[(i + ahead) % N], tt = T.T[(i + ahead) % N];
    c.wob += dt; let off = c.lane + Math.sin(c.wob * .9) * c.sway, slow = false;
    for (const o of this.traps) { let ds = o.s - c.s; ds -= Math.round(ds / T.len) * T.len; if (ds < -.5 || ds > 6) { if (ds > 6 || ds < -3) c.saw[o.i] = undefined; continue; } if (o.kind === 'boost' || o.rest > 0) continue; c.saw[o.i] ??= this.rnd() < c.sharp; if (!c.saw[o.i]) continue; const q = trapAt(o, this.t); if (!q.hot && !q.warn) continue;
      if (o.kind === 'boulder') off = q.u > 0 ? -1.15 : 1.15; else off = o.side > .2 ? -.8 : o.side < -.2 ? .8 : (c.lane >= 0 ? 1.25 : -1.25); if (q.warn > .5 && ds > 1.2 && ds < 3.2) slow = true; }
    off = clamp(off, -1.25, 1.25); const c0 = T.P[(i + ahead) % N], base = -(g[0] - c0[0]) * tt[1] + (g[1] - c0[1]) * tt[0], lat = clamp(base + off, -1.3, 1.3), tx = c0[0] - tt[1] * lat, tz = c0[1] + tt[0] * lat, want = Math.atan2(tz - c.z, tx - c.x), err = wrap(want - c.a); let st = clamp(err * 3.2, -1, 1), th = 1;
    let bend = 0; for (let q = 1; q < 4 + v * .9; q++) bend = Math.max(bend, T.curve[(i + q) % N]); const can = Math.sqrt((13 + c.parts.tires * 3.4) * (T.grip * .5 + .5) * c.corner / Math.max(.02, bend)); if (v > can || Math.abs(err) > 1.1 && v > 3.5 || slow && v > 5) th = 0;
    c.hold -= dt; if (c.hold < 0 && c.nitro > 0 && th && bend < .1 && Math.abs(err) < .25 && c.air < .05) { this.nitro(c); c.hold = c.rest + this.rnd() * 4; }
    if (c.peels > 0 && (c.toss -= dt) < 0) { c.toss = 9 + this.rnd() * 12; this.drop(c); } // on a whim, never aimed
    if (v < .8 && this.wait <= 0) c.stuck += dt; else c.stuck = Math.max(0, c.stuck - dt * 2); if (c.stuck > .7) { c.back = .6; c.stuck = 0; } if (c.back > 0) { c.back -= dt; th = -1; st = -st; }
    return { steer: st, gas: th }; }
  step(dt, inp) { this.t += dt;
    if (this.wait > 0) { const me = this.cars[0]; if (inp) { if (inp.gas > .3) { if (!me.early) me.early = this.wait; } else me.early = 0; } this.wait -= dt; const n = Math.ceil(this.wait); if (n !== this.count && n <= 3) { this.count = n; this.say('count', { n }); if (!n && me.early > 0 && me.early < .55) { me.zip = .8; this.say('launch', { i: 0 }); } } }
    for (const c of this.cars) { const own = c.i === 0 && inp, fin = this.done.includes(c.i), dead = !this.live(c); if (dead && c.i) continue; let q = own && !fin ? inp : this.think(c, dt); if (dead) q = { steer: q.steer, gas: 0 }; else if (fin) q = { steer: q.steer, gas: hypot(c.vx, c.vz) > 4 ? 0 : q.gas };
      if (own && !fin && !dead) { // nose against a wall: back the truck off by itself, since a phone has no reverse
        if (this.wait <= 0 && q.gas > 0 && hypot(c.vx, c.vz) < .7) c.jam += dt; else if (c.back <= 0) c.jam = 0; if (c.jam > .7) { c.back = .45; c.jam = 0; } if (c.back > 0) { c.back -= dt; q = { steer: -q.steer, gas: -1 }; } }
      if (c.i && c.air > .05 && !c.tried) { c.tried = true; if (c.vy > 2.6 && this.rnd() < c.flair) this.press(c); } else if (!c.air) c.tried = false;
      this.drive(c, this.wait > 0 ? { steer: 0, gas: 0 } : q, dt); }
    this.bump(); if (this.wait <= 0) this.spring(dt); this.goods(dt); if (this.knockout && !this.over) this.cull(); this.rank();
    const me = this.cars[0]; if (!this.over && (this.done.includes(0) || !this.live(me) || this.done.length > 2)) { if (this.live(me) && !this.done.includes(0)) this.done.push(0); this.rank(); this.over = true; this.say('over', { place: me.place }); } }
  // knockout: when every truck but one has finished a lap, that one is out
  cull() { const on = this.cars.filter(c => this.live(c)); if (on.length < 2) return; const need = 5 - on.length, slow = on.filter(c => c.lap < need); if (slow.length !== 1) return; const c = slow[0]; this.out.push(c.i); this.say('out', { i: c.i }); if (on.length === 2) { const w = on.find(q => q !== c); if (!this.done.includes(w.i)) this.done.push(w.i); } }
  spring(dt) { this.traps = this.traps.filter(o => o.dies === undefined || this.t < o.dies); for (const o of this.traps) { const q = trapAt(o, this.t); o.rest -= dt; if (o.kind === 'coconut' || o.kind === 'spout') { if (q.hot && !o.was) this.say(o.kind, { x: o.x, z: o.z }); o.was = q.hot; } if (!q.hot || o.rest > 0) continue;
      for (const c of this.cars) { if (!this.live(c)) continue; const dx = c.x - q.x, dz = c.z - q.z, d = hypot(dx, dz), hi = c.y - this.track.h(c.x, c.z); if (d > q.r + (o.kind === 'boulder' ? .25 : 0)) continue;
        if (o.kind === 'boost') { if (hi < .3 && c.zip < .3) { c.zip = .55; this.say('pad', { i: c.i }); } }
        else if (o.kind === 'peel') { if (hi < .25 && c.spin <= 0 && c.whirl <= 0) { this.twirl(c, 'peel', o); o.rest = o.dies ? 99 : 7; if (o.dies) o.dies = 0; break; } }
        else if (o.kind === 'boulder') { if (hi > 1.1) continue; const nx = dx / (d || 1), nz = dz / (d || 1), v = c.vx * nx + c.vz * nz; c.x = q.x + nx * (q.r + .26); c.z = q.z + nz * (q.r + .26); if (v < 1) { c.vx += nx * (2.4 - v * 1.3); c.vz += nz * (2.4 - v * 1.3); if (v < -2) this.say('bonk', { i: c.i, x: q.x + nx, z: q.z + nz, y: c.y, hit: -v }); } }
        else if (o.kind === 'spout') { if (hi < .5 && c.vy < 5) { c.vy = 7.2; c.y += .05; c.air = .07; c.vx *= .72; c.vz *= .72; this.say('fling', { i: c.i }); } }
        else if (hi < 1.2 && c.spin <= 0 && c.whirl <= 0) this.twirl(c, 'coconut'); } } }
  twirl(c, by, o) { c.spin = .75; c.whirl = 2; c.boost = 0; c.zip = 0; c.drift = 0; c.vx *= .6; c.vz *= .6; this.say('spin', { i: c.i, by, from: o?.from }); }
  drive(c, q, dt) { const T = this.track, p = c.parts, k0 = c.truck, fx = Math.cos(c.a), fz = Math.sin(c.a); let vf = c.vx * fx + c.vz * fz, vl = -c.vx * fz + c.vz * fx; c.spin = Math.max(0, c.spin - dt); c.whirl = Math.max(0, c.whirl - dt); if (c.spin > 0) q = { steer: 0, gas: 0 }; c.thr = q.gas; c.st = q.steer;
    const ground = c.air < .06, ice = T.def.look === 'snow', top = (8.2 + p.speed * .62) * k0.top * c.pace * (c.wet && !ice ? 1 - .45 * Math.min(1, k0.mud) : 1), acc = (6.2 + p.accel * 1.35) * k0.acc; c.boost = Math.max(0, c.boost - dt); c.zip = Math.max(0, c.zip - dt);
    if (ground) { const skid = q.drift && vf > 3 && c.boost <= 0, lock = (3.55 + p.tires * .13) * (skid ? 1.32 : 1), k = clamp(Math.abs(vf) / 2.2, 0, 1) * Math.sign(vf || 1); c.a += q.steer * lock * k * dt; const grip = (c.wet ? (ice ? .5 : 1.6) : 2.7 + p.tires * .85) * k0.grip * T.grip * (c.spin > 0 ? .5 : 1) * (skid ? .42 : 1);
      if (c.boost > 0) vf += (vf < top * 1.55 ? 26 : 0) * dt; else if (c.zip > 0) vf += (vf < top * 1.28 ? 20 : 0) * dt; else if (q.gas > 0) vf += (vf < top ? acc * q.gas * Math.min(1, 1.25 * (1 - vf / top) + .12) : -3.2 * (vf - top)) * dt; else if (q.gas < 0) vf += (vf > 0 ? -13 : vf > -3 ? -6 : 0) * dt; else vf -= clamp(vf, -1, 1) * 3 * dt;
      const g = 1 - Math.exp(-grip * dt), lose = Math.abs(vl) * g; vf += Math.sign(vf) * lose * .42; vl *= 1 - g; if (skid && q.gas <= 0) vf *= 1 - 1.6 * dt; if (c.wet && !ice) vf *= 1 - .9 * k0.mud * dt; c.slide = Math.abs(vl);
      // hold a long slide, then straighten up: a little push out of the corner
      if ((skid && Math.abs(q.steer) > .3 || c.slide > 2) && vf > 3 && c.spin <= 0) c.drift = Math.min(1.2, c.drift + dt * (skid ? 1 : .6)); else if (!skid && c.slide < 1.5) { if (c.drift > .5 && q.gas > 0) { c.zip = Math.max(c.zip, .22 + c.drift * .22); this.say('slide', { i: c.i }); } c.drift = 0; } }
    else { c.a += q.steer * .9 * dt; c.slide = 0; if (c.trick) c.trick += dt / .6; }
    if (ground) { c.vx = fx * vf - fz * vl; c.vz = fz * vf + fx * vl; }
    const e = .3, sx = (T.h(c.x + e, c.z) - T.h(c.x - e, c.z)) / (2 * e), sz = (T.h(c.x, c.z + e) - T.h(c.x, c.z - e)) / (2 * e); if (ground && this.wait <= 0) { c.vx -= sx * 5 * dt; c.vz -= sz * 5 * dt; }
    if (this.wait <= 0) { c.x += c.vx * dt; c.z += c.vz * dt; }
    // walls: push back out and bounce
    let d = T.get(T.sd, c.x, c.z); if (d > -RAD) { const gx = T.get(T.sd, c.x + .15, c.z) - T.get(T.sd, c.x - .15, c.z), gz = T.get(T.sd, c.x, c.z + .15) - T.get(T.sd, c.x, c.z - .15), l = hypot(gx, gz) || 1, nx = gx / l, nz = gz / l, hit = c.vx * nx + c.vz * nz; c.x -= nx * (d + RAD); c.z -= nz * (d + RAD); if (hit > 0) { c.vx -= nx * hit * 1.42; c.vz -= nz * hit * 1.42; const k = 1 - Math.min(.3, hit * .035); c.vx *= k; c.vz *= k; const along = Math.atan2(c.vz, c.vx); if (hypot(c.vx, c.vz) > 1.5 && c.spin <= 0) c.a += clamp(wrap(along - c.a), -.25, .25) * Math.min(1, hit * .12); if (hit > 2) { c.drift = 0; this.say('wall', { i: c.i, hit, x: c.x + nx * .5, z: c.z + nz * .5, y: c.y }); } } }
    // up and down
    const gh = T.h(c.x, c.z), rate = c.vx * sx + c.vz * sz; c.vy -= G * dt; c.y += c.vy * dt;
    if (c.y <= gh) { const hit = rate - c.vy; if (c.air > .12) { const soft = (1 - p.shocks * .16) * (k0.id === 'monster' ? .5 : 1), lossy = clamp((hit - 2) * .045, 0, .42) * soft; c.vx *= 1 - lossy; c.vz *= 1 - lossy; if (soft > .3) c.a += (this.rnd() - .5) * lossy * .9; this.say('land', { i: c.i, hit, air: c.air }); } else if (hit > 1.2 && c.air > 0) { const k = 1 - .012 * hit * (1 - p.shocks * .17); c.vx *= k; c.vz *= k; } c.y = gh; c.vy = clamp(rate, -9, 7);
      if (c.trick) { const ok = c.trick >= .82; if (ok) { c.money += TRICK; c.tricks++; c.zip = Math.max(c.zip, .4); this.say('stunt', { i: c.i }); } else { c.vx *= .6; c.vz *= .6; this.say('flop', { i: c.i }); } c.trick = 0; } c.air = 0; c.flown = false; } else c.air = c.y - gh > .03 ? c.air + dt : 0;
    const was = c.wet; c.wet = c.y - gh < .1 && T.pools.some(w => hypot(c.x - w[0], c.z - w[1]) < w[2]); if (c.wet && !was) this.say('splash', { i: c.i, x: c.x, z: c.z });
    // how far round the track
    const n = T.near(c.x, c.z, Math.floor(c.s / T.step)); if (n.d < FIELD.half + .7) { let ds = n.s - c.s; ds -= Math.round(ds / T.len) * T.len; c.prog += ds; c.s = n.s; c.lost = 0; } else c.lost += dt;
    const tan = T.T[Math.floor(c.s / T.step) % T.N], going = c.vx * tan[0] + c.vz * tan[1]; c.wrong = going < -1.5 ? c.wrong + dt : 0;
    if (c.lost > 2) { const o = T.spot(c.s); Object.assign(c, { x: o.x, z: o.z, a: o.a, vx: 0, vz: 0, vy: 0, y: T.h(o.x, o.z) + 1.5, lost: 0, trick: 0 }); this.say('reset', { i: c.i }); }
    if (!this.live(c)) return; const lap = Math.floor(c.prog / T.len); if (lap > c.lap) { const time = c.lapAt ? this.t - c.lapAt : 0; if (time && (!c.best || time < c.best)) c.best = time; c.lapAt = this.t; c.lap = lap; if (lap >= LAPS && !this.done.includes(c.i)) { this.done.push(c.i); this.say('finish', { i: c.i, place: this.done.length - 1 }); } else if (lap < LAPS) this.say('lap', { i: c.i, lap, time }); } else if (lap === 0 && !c.lapAt && c.prog >= 0) c.lapAt = this.t; }
  bump() { const C = this.cars; for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { const p = C[a], q = C[b]; if (!q || !this.live(p) || !this.live(q) || Math.abs(p.y - q.y) > .75) continue; const dx = q.x - p.x, dz = q.z - p.z, d = hypot(dx, dz), R = 1.18; if (d >= R || d < 1e-4) continue; const nx = dx / d, nz = dz / d, o = (R - d) / 2; p.x -= nx * o; p.z -= nz * o; q.x += nx * o; q.z += nz * o; const v = (p.vx - q.vx) * nx + (p.vz - q.vz) * nz; if (v > 0) { const j = v * .72; p.vx -= nx * j; p.vz -= nz * j; q.vx += nx * j; q.vz += nz * j; if (v > 1.5) this.say('crash', { a, b, hit: v, x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, y: p.y }); } } }
  goods(dt) { if (this.wait > 0 || this.over) return; const me = this.cars[0], au = this.gold; if (au && hypot(me.x - au.x, me.z - au.z) < .9 && Math.abs(me.y + .5 - au.y) < .85) { this.gold = null; this.say('gold', { i: 0, x: au.x, y: au.y, z: au.z }); } this.nextItem -= dt; if (this.nextItem < 0 && this.items.length < 4) { this.nextItem = 2.5 + this.rnd() * 3.5; for (let k = 0; k < 12; k++) { const s = this.rnd() * this.track.len, o = this.track.spot(s, (this.rnd() - .5) * 2.2); if (this.track.rise(s) > .08 || this.traps.some(i => hypot(i.x - o.x, i.z - o.z) < 2.6) || this.items.some(i => hypot(i.x - o.x, i.z - o.z) < 3) || this.cars.some(c => hypot(c.x - o.x, c.z - o.z) < 3)) continue; this.items.push({ kind: ['nitro', 'nitro', 'cash', 'peel'][this.rnd() * 4 | 0], x: o.x, z: o.z, y: this.track.h(o.x, o.z), born: this.t }); break; } }
    this.items = this.items.filter(o => { const c = this.cars.find(c => hypot(c.x - o.x, c.z - o.z) < 1.15 && c.y - o.y < .9); if (!c) return this.t - o.born < 22; if (o.kind === 'nitro') c.nitro += NITRO_CAN; else if (o.kind === 'peel') c.peels = Math.min(3, c.peels + 1); else c.money += CASH; this.say('grab', { i: c.i, what: o.kind, x: o.x, z: o.z, y: o.y }); return false; }); }
}

// three rivals, three ways to drive. corner: how fast they dare to turn. sway: how much they wander. sharp: how often they notice a danger in time.
// pace: their engine. rest: seconds between nitros. lane: where on the road they like to be. flair: how often they try a trick.
export const STYLES = [
  { tag: 'the Bumper', corner: .78, sway: .5, sharp: .45, pace: .985, rest: 3, lane: .5, flair: .2 },
  { tag: 'the Slider', corner: 1, sway: .3, sharp: .65, pace: 1, rest: 2.2, lane: -.35, flair: .75 },
  { tag: 'the Champ', corner: 1.12, sway: .1, sharp: .85, pace: 1, rest: 1.4, lane: 0, flair: .6 }];
// how good the rivals' trucks are in race n (from 0). They stop getting better before the shop runs out: from then on the tracks are the hard part.
export const rivalsFor = n => [-.5, -.1, .45].map((plus, i) => { const l = Math.min(4.2, n * .4) + plus, lv = k => Math.min(MAX, Math.max(0, Math.round(l + k))); return { style: STYLES[i], truck: TRUCKS[[2, 1, 0][i]], nitro: 5 + Math.min(10, Math.max(0, n + plus * 3 | 0)), parts: { tires: lv(.2), shocks: lv(0), accel: lv(-.2), speed: lv(-.4) } }; });
