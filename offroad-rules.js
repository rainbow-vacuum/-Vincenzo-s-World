// Off-road truck racing: the tracks, the driving, the rivals and the shop prices. No drawing in here, so it can be tested without a screen.
// World units: the field is 32 by 21, x to the right, z towards the viewer. A truck's heading a points along (cos a, sin a).
export const FIELD = { X: 16.5, Z: 11, cell: .25, half: 1.95 }, LAPS = 4, MAX = 5, NITRO0 = 10, CREDITS = 3;
export const PRIZE = [150000, 100000, 60000, 20000], CASH = 10000, NITRO_CAN = 3;
export const PARTS = [
  { id: 'tires', name: 'Tires', cost: 40000, about: 'Grip the turns, slide less' }, { id: 'shocks', name: 'Shocks', cost: 20000, about: 'Land jumps without losing speed' },
  { id: 'accel', name: 'Acceleration', cost: 60000, about: 'Get going faster' }, { id: 'speed', name: 'Top speed', cost: 80000, about: 'Go faster on the straights' }, { id: 'nitro', name: 'Nitro', cost: 10000, about: 'Three blasts of speed' }];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), hypot = Math.hypot;

// pts: corners of the road. bumps: [x, z, kind, size, height] snapped to the nearest bit of road. pools: [x, z, radius]
export const TRACKS = [
  { name: 'Banana Bowl', dirt: '#c98a4b', grass: '#4f8f3a', pts: [[-13, 8], [13, 8], [13, -8], [5, -8], [0, -.5], [-5, -8], [-13, -8]], bumps: [[2, 8, 'jump', 3, .9], [13, 0, 'hill', 3, .55], [-13, 0, 'whoops', 5, .3]], pools: [[-8, 8.6, .9]] },
  { name: 'Hairpin Hollow', dirt: '#b9764a', grass: '#7c9a3c', pts: [[-13, 8], [13, 8], [13, 2.7], [-6, 2.7], [-6, -2.7], [13, -2.7], [13, -8], [-13, -8]], bumps: [[0, 8, 'whoops', 6, .32], [4, 2.7, 'jump', 3, .85], [3, -2.7, 'hill', 3, .6], [2, -8, 'jump', 3.4, 1], [-13, 0, 'hill', 3, .5]], pools: [[9, -2, .9]] },
  { name: 'Gorilla Knot', dirt: '#d09a58', grass: '#3f8a52', pts: [[-13, -8], [-13, 8], [-5, 8], [5, -8], [13, -8], [13, 8], [5, 8], [-5, -8]], bumps: [[-13, 0, 'whoops', 6, .34], [13, 1, 'jump', 3.4, 1], [3, -4.8, 'hill', 2.4, .5], [-3, -4.8, 'hill', 2.4, .5]], pools: [[-3.4, 5.6, .8]] },
  { name: 'Comb Canyon', dirt: '#c2683f', grass: '#a3883f', pts: [[-13, 8], [-13, -8], [-7.8, -8], [-7.8, 2.6], [-2.6, 2.6], [-2.6, -8], [2.6, -8], [2.6, 2.6], [7.8, 2.6], [7.8, -8], [13, -8], [13, 8]], bumps: [[-13, 0, 'jump', 3.2, .9], [0, 8, 'whoops', 9, .36], [-7.8, -3, 'hill', 3, .6], [-2.6, -3, 'jump', 2.8, .75], [2.6, -3, 'hill', 3, .6], [7.8, -3, 'jump', 2.8, .75], [13, 0, 'hill', 3.4, .7]], pools: [[7, 8.6, .9]] },
  { name: 'Pretzel Pass', dirt: '#bb8453', grass: '#567f3f', pts: [[-13, 8], [4, 8], [4, -8], [13, -8], [13, 2], [-6, 2], [-6, -8], [-13, -8]], bumps: [[-4, 8, 'jump', 3.4, 1], [4, -3.5, 'whoops', 4.5, .34], [13, -3, 'jump', 3.2, .9], [-1.5, 2, 'hill', 3, .6], [-13, 0, 'whoops', 6, .34]], pools: [[8.8, 2.7, .9], [-13.6, 4.6, .8]] },
  { name: 'Zigzag Ridge', dirt: '#a9805e', grass: '#6b8f4b', pts: [[-13, 8], [13, 8], [13, -8], [7.6, -8], [3.4, 2.4], [-.8, -8], [-5, 2.4], [-9.2, -8], [-13, -8]], bumps: [[-5, 8, 'jump', 3.4, 1], [5, 8, 'jump', 3.4, 1], [13, 0, 'whoops', 6, .36], [5.4, -2.6, 'hill', 2.6, .6], [1.2, -3.4, 'hill', 2.6, .6], [-7, -2.6, 'jump', 2.4, .65], [-13, 0, 'hill', 3, .7]], pools: [[0, 8.7, .9]] },
  { name: 'Monkey Maze', dirt: '#c77f55', grass: '#47806a', pts: [[-13, 8], [13, 8], [13, 2.7], [2.7, 2.7], [2.7, -2.7], [13, -2.7], [13, -8], [-2.7, -8], [-2.7, 2.7], [-8, 2.7], [-8, -8], [-13, -8]], bumps: [[-6, 8, 'whoops', 6, .36], [4, 8, 'jump', 3.4, 1.05], [8, 2.7, 'hill', 3, .65], [8, -2.7, 'jump', 2.8, .8], [5, -8, 'whoops', 5, .34], [-2.7, -3, 'jump', 3, .9], [-8, -3, 'hill', 3, .7], [-13, 0, 'jump', 3.2, .95]], pools: [[10, 8.6, .8]] },
  { name: 'Big Kahuna', dirt: '#b06a48', grass: '#8a7a3c', pts: [[-13, -8], [13, -8], [13, 8], [-4, 8], [-4, -2.6], [6.8, -2.6], [6.8, 2.9], [-13, 2.9]], bumps: [[-6, -8, 'jump', 3.6, 1.15], [4, -8, 'whoops', 7, .38], [13, 0, 'jump', 3.6, 1.15], [5, 8, 'jump', 3.4, 1], [-4, -.2, 'hill', 1.8, .4], [1.5, -2.6, 'hill', 3, .7], [2, 2.9, 'jump', 3, .85], [-9, 2.9, 'whoops', 3.6, .3], [-13, -2.6, 'hill', 3, .6]], pools: [[10, -8.6, .9], [-1, 8.6, .9]] },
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
    const mid = [(src[0][0] + src[1][0]) / 2, (src[0][1] + src[1][1]) / 2], flat = [...def.bumps.map(b => [b[0], b[1], b[3] / 2 + 1]), ...def.pools.map(b => [b[0], b[1], b[2] + 1.6])]; let best = 1e9, at = 0;
    this.P.forEach((p, i) => { const q = this.P[(i + 3) % N], ok = hypot(p[0] - mid[0], p[1] - mid[1]) < hypot(src[0][0] - mid[0], src[0][1] - mid[1]) - 3; let d = hypot(p[0] - mid[0], p[1] - mid[1]) * .2 + (ok ? 0 : 50); for (const f of flat) d += Math.max(0, f[2] + .5 - hypot(p[0] - f[0], p[1] - f[1])) * 5; const w = Math.abs(wrap(Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.atan2(src[1][1] - src[0][1], src[1][0] - src[0][0]))); d += w * 40; if (d < best) { best = d; at = i; } });
    this.P = [...this.P.slice(at), ...this.P.slice(0, at)];
    this.T = this.P.map((p, i) => { const a = this.P.at(i - 1), b = this.P[(i + 1) % N], l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
    this.bumps = def.bumps.map(([x, z, kind, size, h]) => ({ s: this.near(x, z).s, kind, size, h }));
    this.pools = def.pools;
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
export class Race {
  // cars: [{ parts: { tires, shocks, accel, speed }, nitro, skill (rivals only) }]. The player is car 0.
  constructor(track, cars, rnd = Math.random) { this.track = track; this.rnd = rnd; this.t = 0; this.wait = 3.2; this.events = []; this.items = []; this.nextItem = 5; this.done = []; this.over = false; this.count = 4;
    const slots = [3, 0, 1, 2]; // the player starts at the back, as the newcomer does
    this.cars = cars.map((c, i) => { const g = slots[i], p = track.spot(-(1.6 + (g >> 1) * 2.4 + g % 2 * .5), g % 2 ? .85 : -.85); return { i, skill: .7, ...c, ...p, y: 0, vx: 0, vz: 0, vy: 0, air: 0, boost: 0, s: 0, prog: 0, lap: 0, lost: 0, stuck: 0, back: 0, wet: false, slide: 0, thr: 0, st: 0, place: 0, money: 0, wob: this.rnd() * 9, lane: (this.rnd() - .5) * .7, hold: 1 + this.rnd() * 3, wrong: 0 }; });
    for (const c of this.cars) { c.y = track.h(c.x, c.z); const n = track.near(c.x, c.z); c.s = n.s; c.prog = n.s - track.len; } this.rank(); }
  say(kind, o) { this.events.push({ kind, ...o }); }
  rank() { const o = [...this.cars].sort((a, b) => (this.done.indexOf(a.i) + 1 || 9) - (this.done.indexOf(b.i) + 1 || 9) || b.prog - a.prog); o.forEach((c, k) => { c.place = k; }); }
  nitro(c) { if (this.wait > 0 || c.nitro < 1 || c.boost > .25 || this.done.includes(c.i)) return false; c.nitro--; c.boost = .95; this.say('nitro', { i: c.i }); return true; }
  think(c, dt) { const T = this.track, N = T.N, i = Math.floor(c.s / T.step), v = hypot(c.vx, c.vz), k = c.skill, ahead = Math.round((1.9 + v * .17) / T.step), g = T.L[(i + ahead) % N], tt = T.T[(i + ahead) % N];
    c.wob += dt; const off = c.lane * .6 + Math.sin(c.wob * .9) * (1 - k) * 1.1, tx = g[0] - tt[1] * off, tz = g[1] + tt[0] * off, want = Math.atan2(tz - c.z, tx - c.x), err = wrap(want - c.a); let st = clamp(err * 3.2, -1, 1), th = 1;
    let bend = 0; for (let q = 1; q < 4 + v * .9; q++) bend = Math.max(bend, T.curve[(i + q) % N]); const can = Math.sqrt((13 + c.parts.tires * 3.4) * (.62 + k * .5) / Math.max(.02, bend)); if (v > can || Math.abs(err) > 1.1 && v > 3.5) th = 0;
    c.hold -= dt; if (c.hold < 0 && c.nitro > 0 && th && bend < .1 && Math.abs(err) < .25 && c.air < .05) { this.nitro(c); c.hold = 1.6 + this.rnd() * 5 * (1.3 - k); }
    if (v < .8 && this.wait <= 0) c.stuck += dt; else c.stuck = Math.max(0, c.stuck - dt * 2); if (c.stuck > .7) { c.back = .6; c.stuck = 0; } if (c.back > 0) { c.back -= dt; th = -1; st = -st; }
    return { steer: st, gas: th }; }
  step(dt, inp) { const T = this.track; this.t += dt;
    if (this.wait > 0) { this.wait -= dt; const n = Math.ceil(this.wait); if (n !== this.count && n <= 3) { this.count = n; this.say('count', { n }); } }
    for (const c of this.cars) { const own = c.i === 0 && inp, fin = this.done.includes(c.i); let q = own && !fin ? inp : this.think(c, dt); if (fin) q = { steer: q.steer, gas: hypot(c.vx, c.vz) > 4 ? 0 : q.gas }; this.drive(c, this.wait > 0 ? { steer: 0, gas: 0 } : q, dt); }
    this.bump(); this.goods(dt); this.rank();
    if (!this.over && (this.done.includes(0) || this.done.length > 2)) { if (!this.done.includes(0)) { this.done.push(0); } this.rank(); this.over = true; this.say('over', { place: this.cars[0].place }); } }
  drive(c, q, dt) { const T = this.track, p = c.parts, fx = Math.cos(c.a), fz = Math.sin(c.a); let vf = c.vx * fx + c.vz * fz, vl = -c.vx * fz + c.vz * fx; c.thr = q.gas; c.st = q.steer;
    const ground = c.air < .06, chase = c.i ? clamp((this.cars[0].prog - c.prog) * .0035, -.045, .045) : 0, top = (8.2 + p.speed * .62) * (1 + chase) * (c.wet ? .55 : 1), acc = 6.2 + p.accel * 1.35; c.boost = Math.max(0, c.boost - dt);
    if (ground) { const lock = 3.55 + p.tires * .13, k = clamp(Math.abs(vf) / 2.2, 0, 1) * Math.sign(vf || 1); c.a += q.steer * lock * k * dt; const grip = (c.wet ? 1.6 : 2.7 + p.tires * .85); 
      if (c.boost > 0) vf += (vf < top * 1.55 ? 26 : 0) * dt; else if (q.gas > 0) vf += (vf < top ? acc * q.gas * Math.min(1, 1.25 * (1 - vf / top) + .12) : -3.2 * (vf - top)) * dt; else if (q.gas < 0) vf += (vf > 0 ? -13 : vf > -3 ? -6 : 0) * dt; else vf -= clamp(vf, -1, 1) * 3 * dt;
      const g = 1 - Math.exp(-grip * dt), lose = Math.abs(vl) * g; vf += Math.sign(vf) * lose * .42; vl *= 1 - g; if (c.wet) vf *= 1 - .9 * dt; c.slide = Math.abs(vl); }
    else { c.a += q.steer * .9 * dt; c.slide = 0; }
    const ca = Math.cos(c.a), sa = Math.sin(c.a); // turning the truck does not turn its speed: that is the drift
    if (ground) { const tx = c.vx, tz = c.vz, nx = fx * vf - fz * vl, nz = fz * vf + fx * vl; c.vx = nx; c.vz = nz; void tx; void tz; }
    const e = .3, sx = (T.h(c.x + e, c.z) - T.h(c.x - e, c.z)) / (2 * e), sz = (T.h(c.x, c.z + e) - T.h(c.x, c.z - e)) / (2 * e); if (ground && this.wait <= 0) { c.vx -= sx * 5 * dt; c.vz -= sz * 5 * dt; }
    if (this.wait <= 0) { c.x += c.vx * dt; c.z += c.vz * dt; } void ca; void sa;
    // walls: push back out and bounce
    let d = T.get(T.sd, c.x, c.z); if (d > -RAD) { const gx = T.get(T.sd, c.x + .15, c.z) - T.get(T.sd, c.x - .15, c.z), gz = T.get(T.sd, c.x, c.z + .15) - T.get(T.sd, c.x, c.z - .15), l = hypot(gx, gz) || 1, nx = gx / l, nz = gz / l, hit = c.vx * nx + c.vz * nz; c.x -= nx * (d + RAD); c.z -= nz * (d + RAD); if (hit > 0) { c.vx -= nx * hit * 1.42; c.vz -= nz * hit * 1.42; const k = 1 - Math.min(.3, hit * .035); c.vx *= k; c.vz *= k; const along = Math.atan2(c.vz, c.vx); if (hypot(c.vx, c.vz) > 1.5) c.a += clamp(wrap(along - c.a), -.25, .25) * Math.min(1, hit * .12); if (hit > 2) this.say('wall', { i: c.i, hit, x: c.x + nx * .5, z: c.z + nz * .5, y: c.y }); } }
    // up and down
    const gh = T.h(c.x, c.z), rate = c.vx * sx + c.vz * sz; c.vy -= G * dt; c.y += c.vy * dt;
    if (c.y <= gh) { const hit = rate - c.vy; if (c.air > .12) { const soft = 1 - p.shocks * .16, lossy = clamp((hit - 2) * .045, 0, .42) * soft; c.vx *= 1 - lossy; c.vz *= 1 - lossy; if (soft > .3) c.a += (this.rnd() - .5) * lossy * .9; this.say('land', { i: c.i, hit, air: c.air }); } else if (hit > 1.2 && c.air > 0) { const k = 1 - .012 * hit * (1 - p.shocks * .17); c.vx *= k; c.vz *= k; } c.y = gh; c.vy = clamp(rate, -9, 7); c.air = 0; } else c.air = c.y - gh > .03 ? c.air + dt : 0;
    const was = c.wet; c.wet = c.y - gh < .1 && T.pools.some(w => hypot(c.x - w[0], c.z - w[1]) < w[2]); if (c.wet && !was) this.say('splash', { i: c.i, x: c.x, z: c.z });
    // how far round the track
    const n = T.near(c.x, c.z, Math.floor(c.s / T.step)); if (n.d < FIELD.half + .7) { let ds = n.s - c.s; ds -= Math.round(ds / T.len) * T.len; c.prog += ds; c.s = n.s; c.lost = 0; } else c.lost += dt;
    const tan = T.T[Math.floor(c.s / T.step) % T.N], going = c.vx * tan[0] + c.vz * tan[1]; c.wrong = going < -1.5 ? c.wrong + dt : 0;
    if (c.lost > 2) { const o = T.spot(c.s); Object.assign(c, { x: o.x, z: o.z, a: o.a, vx: 0, vz: 0, vy: 0, y: T.h(o.x, o.z) + 1.5, lost: 0 }); this.say('reset', { i: c.i }); }
    const lap = Math.floor(c.prog / T.len); if (lap > c.lap) { c.lap = lap; if (lap >= LAPS && !this.done.includes(c.i)) { this.done.push(c.i); this.say('finish', { i: c.i, place: this.done.length - 1 }); } else if (lap < LAPS) this.say('lap', { i: c.i, lap }); } }
  bump() { const C = this.cars; for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { const p = C[a], q = C[b]; if (!q || Math.abs(p.y - q.y) > .75) continue; const dx = q.x - p.x, dz = q.z - p.z, d = hypot(dx, dz), R = 1.18; if (d >= R || d < 1e-4) continue; const nx = dx / d, nz = dz / d, o = (R - d) / 2; p.x -= nx * o; p.z -= nz * o; q.x += nx * o; q.z += nz * o; const v = (p.vx - q.vx) * nx + (p.vz - q.vz) * nz; if (v > 0) { const j = v * .72; p.vx -= nx * j; p.vz -= nz * j; q.vx += nx * j; q.vz += nz * j; if (v > 1.5) this.say('crash', { a, b, hit: v, x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, y: p.y }); } } }
  goods(dt) { if (this.wait > 0 || this.over) return; this.nextItem -= dt; if (this.nextItem < 0 && this.items.length < 4) { this.nextItem = 2.5 + this.rnd() * 3.5; for (let k = 0; k < 12; k++) { const s = this.rnd() * this.track.len, o = this.track.spot(s, (this.rnd() - .5) * 2.2); if (this.track.rise(s) > .08 || this.items.some(i => hypot(i.x - o.x, i.z - o.z) < 3) || this.cars.some(c => hypot(c.x - o.x, c.z - o.z) < 3)) continue; this.items.push({ kind: this.rnd() < .55 ? 'nitro' : 'cash', x: o.x, z: o.z, y: this.track.h(o.x, o.z), born: this.t }); break; } }
    this.items = this.items.filter(o => { const c = this.cars.find(c => hypot(c.x - o.x, c.z - o.z) < 1.15 && c.y - o.y < .9); if (!c) return this.t - o.born < 22; if (o.kind === 'nitro') c.nitro += NITRO_CAN; else c.money += CASH; this.say('grab', { i: c.i, what: o.kind, x: o.x, z: o.z, y: o.y }); return false; }); }
}

// how strong the three rivals are in race n (from 0). The last one is always the best driver.
export const rivalsFor = n => [[.48, -.5], [.63, -.1], [.86, .45]].map(([skill, plus]) => { const l = Math.min(MAX, n * .36 + plus), lv = k => Math.min(MAX, Math.max(0, Math.round(l + k))); return { skill: Math.min(1, skill + n * .012), nitro: 5 + Math.min(14, Math.max(0, n + plus * 3 | 0)), parts: { tires: lv(.2), shocks: lv(0), accel: lv(-.2), speed: lv(-.4) } }; });
