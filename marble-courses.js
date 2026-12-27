// Runaway Marble: the nine courses and the rules of rolling. No drawing in here, so it can be tested on its own.
// A course is a set of square tiles. Each tile has a height at each of its four corners, so tiles can be flat, sloped or curved.
export const R = .36, G = 24; // marble size, gravity
export const JUMP = 7.6; // how hard a marble hops
const STEP = .32, DIZZY = 2.6, SMASH = 5; // the biggest step a marble rolls over, a fall that makes it dizzy, a fall that breaks it
const DIR = { x: [1, 0], z: [0, 1], X: [-1, 0], Z: [0, -1] }, id = (x, z) => x + ',' + z, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- building a course: walk along it and lay tiles as you go ----------
class Path {
  constructor() { this.tiles = new Map(); this.ents = []; this.way = []; this.clash = []; this.x = this.z = this.h = 0; this.ex = this.ez = 0; this.d = 'x'; this.first = true; }
  put(x, z, c, kind = '', more) { const k = id(x, z), old = this.tiles.get(k); if (kind === 'curb' && old) return; if (old && old.kind !== 'curb' && old.c.some((v, i) => Math.abs(v - c[i]) > .02)) this.clash.push([x, z, old.c, c]); this.tiles.set(k, { x, z, c, kind, ...more }); }
  mark(goal) { this.way.push({ x: this.x + .5, z: this.z + .5, h: this.h, goal }); return this; }
  pad(n = 5, m = n, kind = '') { const [dx, dz] = DIR[this.d], a = (n - 1) / 2, b = (m - 1) / 2; // n tiles along the way, m across
    if (!this.first) { const s = (dx ? this.ex : this.ez) + 1 + a; this.x += dx * s; this.z += dz * s; } this.first = false; this.ex = dx ? a : b; this.ez = dx ? b : a;
    for (let i = -this.ex; i <= this.ex; i++) for (let j = -this.ez; j <= this.ez; j++) this.put(this.x + i, this.z + j, [this.h, this.h, this.h, this.h], kind); return this.mark(kind === 'goal'); }
  go(d, len, w = 3, drop = 0, o = {}) { const [dx, dz] = DIR[d], e = dx ? this.ex : this.ez, x0 = this.x + dx * e, z0 = this.z + dz * e, h0 = this.h, half = (w - 1) / 2; this.d = d;
    const high = (x, z) => { const s = dx ? (x - x0 - (dx > 0 ? 1 : 0)) * dx : (z - z0 - (dz > 0 ? 1 : 0)) * dz, l = dx ? z - z0 - .5 : x - x0 - .5; return h0 - drop * s / len + (o.shape ? o.shape(l, s, len) : 0); };
    for (let i = 1; i <= len; i++) for (let j = -half - 1; j <= half + 1; j++) { const x = x0 + dx * i + (dx ? 0 : j), z = z0 + dz * i + (dx ? j : 0), out = Math.abs(j) > half, c = [high(x, z), high(x + 1, z), high(x + 1, z + 1), high(x, z + 1)];
      if (out) { if (o.curb === true || o.curb === Math.sign(j)) this.put(x, z, c.map(v => v + .55), 'curb'); continue; }
      if (o.bars?.includes(i)) { this.put(x, z, c.map(v => v + .6), 'bar'); continue; }
      this.put(x, z, c, o.kind || '', o.move ? { move: o.move, i, j } : o.belt ? { bx: dx * o.belt, bz: dz * o.belt } : null); }
    this.x = x0 + dx * len; this.z = z0 + dz * len; this.h = h0 - drop; this.ex = dx ? 0 : half; this.ez = dx ? half : 0; return this.mark(); }
  side(n) { DIR[this.d][0] ? this.z += n : this.x += n; return this; } // carry on n tiles to the side
  pipeIn(dx = 0, dz = 0, lift = 1.4) { this.open = { k: 'tube', x: this.x + .5 + dx, z: this.z + .5 + dz, h: this.h, lift }; this.ents.push(this.open); return this; } // a glass pipe starts here...
  pipeOut(dx = 0, dz = 0) { this.open.to = [this.x + .5 + dx, this.h, this.z + .5 + dz]; return this; } // ...and ends here
  gold(dx = 0, dz = 0) { return this.add('gold', dx, dz); }
  drop(n) { this.h -= n; return this; }
  gap(n, drop = 0) { const [dx, dz] = DIR[this.d]; this.x += dx * n; this.z += dz * n; this.h -= drop; return this; }
  spring(n, drop = 0) { const [dx, dz] = DIR[this.d], x = this.x + dx, z = this.z + dz, far = n + 3; this.put(x, z, [this.h, this.h, this.h, this.h], 'spring', { to: [x + .5 + dx * far, this.h - drop, z + .5 + dz * far] }); this.x = x; this.z = z; this.ex = this.ez = 0; this.mark(); return this.gap(n, drop); } // throws you over n empty tiles, onto the next pad
  add(k, dx = 0, dz = 0, o = {}) { this.ents.push({ k, x: this.x + .5 + dx, z: this.z + .5 + dz, h: this.h, ...o }); return this; }
  fork() { const s = { x: this.x, z: this.z, h: this.h, ex: this.ex, ez: this.ez, d: this.d, n: this.way.length }; return () => { Object.assign(this, { x: s.x, z: s.z, h: s.h, ex: s.ex, ez: s.ez, d: s.d }); this.way.length = s.n; return this; }; } // build a side road, then come back
}
const gutter = (l, s, n) => Math.max(0, Math.abs(l) - .5) * .55 * Math.min(1, s, n - s), hump = k => (l, s, n) => Math.sin(s / n * Math.PI * 2 * k - Math.PI / 2) * .28 + .28;
const ridge = (l, s, n) => -gutter(l, s, n);
const wave = (x, z, t, T, i, d) => .55 + Math.sin((d ? z : x) * .75 - t * 2.6) * .55, post = (x, z, t, T) => { const p = (t * .42 + (T.i * .37 + T.j * .5) % 1) % 1; return p < .5 ? 0 : p < .6 ? (p - .5) / .1 * 1.2 : p < .86 ? 1.2 : (1 - p) / .14 * 1.2; };
const blink = (x, z, t, T) => { const p = (t * .3 + 9 - T.i * .1) % 1; return p > .66 ? null : p > .5 ? 'warn' : 0; };

export const COURSES = [
  { name: 'Warm-Up Woods', time: 45, medal: [19, 28], tip: 'Learn to roll and to jump. Do not fall off!', make(p) {
    p.pad(5).go('x', 5, 5, 1.6).pad(5).go('z', 6, 5, 2.6).pad(5); let back = p.fork(); p.go('z', 4, 1, 0); p.pad(3).gold(); back();
    p.go('x', 8, 3, 1.6, { curb: true, bars: [5] }).pad(5).go('z', 5, 3).drop(1).pad(5, 7).gold(0, 0).go('x', 9, 5, 2.4, { shape: gutter }).pad(5)
      .go('z', 7, 3, 0, { shape: hump(2) }).pad(5).go('x', 4, 3, 2.4).pad(3).go('z', 8, 3, 1.6).drop(1.4).pad(5); back = p.fork(); p.go('z', 2, 1, 0).gap(2); p.pad(3).gold(); back(); p.go('x', 3, 3, .6).gap(1).go('x', 2, 3, .4).pad(5, 5, 'goal'); } },
  { name: 'Bully Bend', time: 45, medal: [19, 29], tip: 'A bully shakes, then charges. Step aside and it rolls right off the edge!', make(p) {
    p.pad(5).go('z', 6, 3, 2).pad(3).go('x', 5, 3, 1.4).pad(9).add('bully', 2, 1, { r: 5.5 }); let back = p.fork(); p.side(3).go('x', 5, 1, 0); p.pad(3).gold().add('bugs', 0, 0, { n: 1, r: .8 }); back(); // a side ledge: a golden banana and a bug worth 3 seconds
    p.go('z', 7, 3, 2.8).pad(5).go('x', 9, 5, 1.2).add('sap', -6, 0, { ax: 0, az: 1.7, s: 1.5 }).add('sap', -2.5, 0, { ax: 0, az: -1.7, s: 1.5 }).gold(-4.2, 0).pad(5).go('z', 6, 1, 1).pad(3).go('x', 6, 3, 2.6, { bars: [4] }).drop(1.2).pad(7).add('sap', 0, 0, { ax: 2, az: 2, s: .9 })
      .go('z', 10, 5, 3, { shape: gutter }).pad(5).go('x', 3, 1, 0).gap(2).go('x', 2, 3, 0).pad(9, 7).add('bully', 2, -1, { r: 5 }).gold(3, -2.4).go('z', 5, 3, 2.4).drop(1).pad(5).go('x', 6, 3, 1.4, { curb: -1 }).pad(5, 5, 'goal'); } },
  { name: 'Mushroom Bounce', time: 35, medal: [19, 29], tip: 'Bouncy mushrooms fling you away. Use them, or steer around.', make(p) {
    p.pad(5).go('x', 6, 3, 1.6).pad(9).add('shroom', -1.6, -1.6).add('shroom', 1.8, -1.2).add('shroom', .2, 1.6).gold(2.9, 2.9).go('z', 7, 5, 2.4).add('shroom', -1, -4.5).add('shroom', 1, -1.5).pad(5).spring(5, .6).pad(7).add('shroom', 1.9, 0)
      .go('x', 10, 5, 2.6, { curb: true, bars: [9] }).add('shroom', -7.5, 1).add('shroom', -5, -1).add('shroom', -2.5, 1).pad(5); const back = p.fork(); p.go('x', 2, 1, 0).gap(2).go('x', 1, 1, 0); p.pad(3).gold(); back();
    p.go('z', 8, 3, 0, { move: wave, kind: 'wave' }).pad(9, 7).add('shroom', 0, -.8).add('shroom', -2.4, 1.6).add('shroom', 2.4, 1.6).gold(0, .9).go('x', 7, 3, 2.8).pad(5).go('z', 2, 3, .4).gap(2).go('z', 2, 3, .4).pad(5, 5, 'goal'); } },
  { name: 'Gulper Gorge', time: 35, medal: [27, 40], tip: 'Gulpers hop the same path every time. Watch the dots, or jump right over them.', make(p) {
    p.pad(5).go('x', 5, 3, 2).pad(5).go('z', 10, 3, 0, { move: wave, kind: 'wave' }).pad(5).go('x', 5, 3, 2.6).pad(9).add('gulp', 2.1, 1.6, { s: 1.2 }).add('gulp', -1.2, -1.2, { s: 1.4, turn: -1 }).gold(3.4, -3.4).go('z', 6, 3, 2, { kind: 'ice' }).pad(5, 5, 'ice'); const back = p.fork(); p.go('z', 4, 1, 0); p.pad(3).gold(); back();
    p.go('x', 5, 3, 1, { kind: 'ice', curb: 1 }).pad(5).go('z', 6, 3, 0, { move: post, kind: 'post' }).pad(3).go('x', 6, 3, 2.8).drop(1.4).pad(7).add('sap', 0, 0, { ax: 2, az: -2, s: 1.3 }).go('z', 2, 3, .2).gap(2).go('z', 1, 3, .2).pad(7).add('gulp', 0, 0, { s: 1.5 }).gold(0, 0).go('x', 8, 5, 2.6, { shape: gutter }).pad(5).go('z', 4, 3, 1, { bars: [2] }).pad(5, 5, 'goal'); } },
  { name: 'Clockwork Mill', time: 35, medal: [24, 35], tip: 'Belts carry you, arms sweep you, and cracked tiles drop. Keep moving!', make(p) {
    p.pad(5).go('x', 6, 3, 0, { kind: 'belt', belt: 3.2 }).gap(2).pad(7).add('spin', 0, 0, { len: 2.7, w: 1.5 }).go('z', 7, 3, 0, { kind: 'belt', belt: -3.4 }).pad(5).go('x', 6, 3, 2.4).pad(5); let back = p.fork(); p.go('x', 6, 1, 0, { kind: 'crumble' }); p.pad(3).gold(); back();
    p.go('z', 8, 3, 0, { kind: 'crumble' }).pad(9).add('spin', 0, 0, { len: 3.6, w: -1.25, arms: 2 }).gold(-3.4, 3.4).go('x', 9, 3, 0, { kind: 'belt', belt: 4, bars: [5] }).add('sap', -7, 0, { ax: 0, az: 1.1, s: 1.6 }).add('sap', -1.5, 0, { ax: 0, az: 1.1, s: 1.6 }).pad(5).go('z', 6, 3, 2.6).drop(1).pad(7).add('spin', 0, 0, { len: 2.7, w: 2 }).gold(0, 2.8)
      .go('x', 7, 1, 0, { kind: 'crumble' }).pad(3).go('z', 5, 3, 1.4).pad(5, 5, 'goal'); } },
  { name: 'Cloud Catwalks', time: 30, medal: [25, 37], tip: 'Narrow bridges, wind and springs. Do not look down!', make(p) {
    p.pad(5).go('x', 7, 1).pad(3).go('z', 4, 3, 1.4).spring(5, 1).pad(7).gold(-2.7, 2.7).go('x', 8, 3, 0).add('fan', -4, -1.5, { dx: 0, dz: 1, len: 5, wide: 1.6, s: .38 }).pad(5).go('z', 6, 3, 2.6).pad(3)
      .go('x', 9, 1, 0).add('log', -4, 0, { ax: 0, az: 1, amp: 3.2, s: 1.9 }).pad(5).add('bully', 1, 1, { r: 4 }); const back = p.fork(); p.go('x', 2, 1, 0).gap(2).go('x', 1, 1, 0); p.pad(3).gold(); back();
    p.go('z', 5, 3, 1.8).spring(6, 2).pad(7).go('x', 6, 3, 2.4, { shape: gutter }).pad(5).go('z', 9, 3, 0).add('fan', 1.5, -3, { dx: -1, dz: 0, len: 5, wide: 1.6, s: .42 }).add('fan', -1.5, -6, { dx: 1, dz: 0, len: 5, wide: 1.6, s: .42, p: .5 }).gold(-1, -4.5)
      .pad(3).go('x', 2, 1, 0).gap(2, .8).pad(5, 5, 'goal'); } },
  { name: 'Moonlit Pipes', time: 30, medal: [19, 29], tip: 'Glass pipes are shortcuts. Find them, dive in, pop out ahead!', make(p) {
    p.pad(5); let back = p.fork(); p.go('Z', 3, 1, 0).gap(2); p.pad(3).pipeIn(0, 0, 2); back(); p.go('z', 6, 3, 1.5).pad(5).add('sap', 0, 0, { ax: 1.6, az: 1.6, s: 1.4 }).go('x', 17, 3, 1.5, { bars: [6] }).add('spin', -8, 0, { len: 1.7, w: 1.7 }).add('log', -14, 0, { ax: 0, az: 1, amp: 2.8, s: 1.8 }).add('log', -3, 0, { ax: 0, az: 1, amp: 2.8, s: 1.8, p: .5 }).pad(5).pipeOut(0, -1.4).gold(1.6, 1.6);
    back = p.fork(); p.go('Z', 3, 3, 0).gap(2); p.pad(3).gold(); back(); p.go('z', 6, 3, 2.4).pad(7).add('gulp', 0, 0, { s: 1.5 }); back = p.fork(); p.go('z', 5, 1, 0, { kind: 'crumble' }); p.pad(3).pipeIn(0, 0, 2.2); back();
    p.go('x', 3, 3, 0).gap(2).go('x', 2, 3, 0).pad(5); back = p.fork(); p.go('x', 5, 1, 0); p.pad(3).gold(); back();
    p.go('z', 9, 3, 1.6, { curb: true }).pad(5).add('shroom', 0, 0).go('x', 10, 3, 1.6).add('spin', -5, 0, { len: 1.7, w: -2 }).pad(7).pipeOut(-2, -2).go('z', 5, 3, 1.4).pad(5, 5, 'goal'); } },
  { name: 'Topsy-Turvy Hill', time: 20, medal: [16, 25], flip: true, tip: 'Everything is backwards here. Marbles roll UP! Squash bugs for 3 more seconds each.', make(p) {
    p.pad(5).go('X', 6, 3, -2.4).pad(7).add('bugs', 0, 0, { n: 4, r: 2.6 }); let back = p.fork(); p.go('X', 5, 1, 0); p.pad(3).gold(); back(); p.go('Z', 7, 3, -3).pad(5).go('X', 8, 5, -1.4).add('sap', 3.5, 0, { ax: 0, az: 1.7, s: 1.9 }).pad(9).add('bully', -2, -2, { r: 5 }).add('bugs', 1, 1, { n: 3, r: 2.6 }).gold(-3.5, 3.5)
      .go('Z', 2, 3, 0).gap(2).go('Z', 2, 3, 0).pad(5).go('X', 6, 3, -3.2).pad(7).add('bugs', 0, 0, { n: 4, r: 2.6 }).add('gulp', -1, -1, { s: 1.3 }).go('Z', 9, 5, -2, { shape: ridge }).gold(1.6, 4.5).pad(5).go('X', 5, 3, -1.6).pad(5, 5, 'goal'); } },
  { name: 'Summit Rush', time: 25, medal: [32, 46], tip: 'The last one. Tiles vanish, logs swing, and the big gap needs speed. Go, go, go!', make(p) {
    p.pad(5).go('x', 8, 3, 0, { move: blink, kind: 'blink' }).pad(3).go('z', 6, 1, 1.4).pad(5).add('gulp', .4, .4, { s: 1.1 }).go('x', 4, 3, 1.6).gap(3, .6).pad(5).go('z', 8, 1, 0).add('log', 0, -4, { ax: 1, az: 0, amp: 3.2, s: 2.3 }).pad(5); let back = p.fork(); p.go('z', 4, 1, 0, { kind: 'crumble' }); p.pad(3).gold(); back(); p.go('x', 3, 1).spring(5, 1).pad(7).add('bully', 1, 1, { r: 4.5 }).gold(2.7, -2.7)
      .go('z', 7, 3, 0, { move: post, kind: 'post' }).pad(3).go('x', 8, 1, 0, { move: blink, kind: 'blink' }).pad(5).add('spin', 0, 0, { len: 1.9, w: 1.8 }).go('z', 6, 3, 3, { kind: 'ice' }).pad(5).gold(-1.7, 1.7).go('x', 6, 1, .6).add('log', -3, 0, { ax: 0, az: 1, amp: 3, s: 2.6 }).pad(7, 5, 'goal'); } },
];

// ---------- the world: tiles that move, creatures, and marbles that roll ----------
const ball = (x, y, z) => ({ x, y, z, vx: 0, vy: 0, vz: 0, on: true, peak: y, air: 0, dizzy: 0, out: 0, safe: null, soft: false });
export class World {
  constructor(n, random = Math.random) { const c = COURSES[n], p = new Path(); c.make(p); Object.assign(this, { course: c, tiles: p.tiles, way: p.way, clash: p.clash, t: 0, events: [], random, done: false, broken: 0, reached: 0, onTime: 0 });
    this.moving = [...this.tiles.values()].filter(t => t.move); for (const t of this.moving) { t.base = t.c; t.c = t.base.slice(); t.old = t.c.slice(); } this.shift(0); for (const t of this.moving) t.old = t.c.slice();
    this.start = { ...this.way[0] }; this.me = ball(this.start.x, this.start.h, this.start.z); this.me.safe = { ...this.start }; this.calmT = 0;
    for (const e of p.ents) if (['gold', 'shroom', 'spin', 'gulp', 'sap', 'tube'].includes(e.k)) { const q = this.tiles.get(id(Math.floor(e.x), Math.floor(e.z))); if (q) e.h = this.high(q, e.x, e.z); if (e.to) { const u = this.tiles.get(id(Math.floor(e.to[0]), Math.floor(e.to[2]))); if (u) e.to[1] = this.high(u, e.to[0], e.to[2]); } }
    this.long = [0]; for (let i = 1; i < this.way.length; i++) this.long[i] = this.long[i - 1] + Math.hypot(this.way[i].x - this.way[i - 1].x, this.way[i].z - this.way[i - 1].z);
    this.crumb = new Map(); this.got = []; let gold = 0; this.ents = []; for (const e of p.ents) { if (e.k === 'bugs') for (let i = 0; i < e.n; i++) { const a = i / e.n * 6.28 + 1, x = e.x + Math.cos(a) * e.r * .7, z = e.z + Math.sin(a) * e.r * .7; this.ents.push({ k: 'bug', hx: e.x, hz: e.z, r: e.r, x, z, y: e.h, a: a * 3, wait: 0 }); }
      else this.ents.push({ ...e, ...(e.k === 'gold' ? { n: gold++ } : {}), hx: e.x, hz: e.z, y: e.h, p: e.p || 0, a: 0, wait: 0, mode: 'home', b: e.k === 'bully' ? ball(e.x, e.h, e.z) : null }); } }
  say(kind, o = {}) { this.events.push({ kind, ...o }); }
  off(t) { if (t.gone) return true; if (t.kind !== 'crumble') return false; const c = this.crumb.get(t); return c !== undefined && this.t - c > .6 && this.t - c < 4.2; } // is this tile missing right now?
  tile(x, z) { const t = this.tiles.get(id(Math.floor(x), Math.floor(z))); return t && !this.off(t) ? t : null; }
  high(t, x, z) { const u = clamp(x - t.x, 0, 1), v = clamp(z - t.z, 0, 1), [a, b, c, d] = t.c; return (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v; }
  lean(t, x, z) { const u = clamp(x - t.x, 0, 1), v = clamp(z - t.z, 0, 1), [a, b, c, d] = t.c; return [(b - a) * (1 - v) + (c - d) * v, (d - a) * (1 - u) + (c - b) * u]; }
  shift(dt) { for (const t of this.moving) { const o = t.old; t.old = t.c; t.c = o; const along = t.kind === 'wave' && this.tiles.get(id(t.x, t.z + 1))?.kind === 'wave' || this.tiles.get(id(t.x, t.z - 1))?.kind === 'wave'; let gone = false, warn = false;
      for (let i = 0; i < 4; i++) { const x = t.x + (i === 1 || i === 2 ? 1 : 0), z = t.z + (i > 1 ? 1 : 0), v = t.move(x, z, this.t, t, i, along); if (v === null) gone = true; else if (v === 'warn') warn = true; t.c[i] = t.base[i] + (typeof v === 'number' ? v : 0); } t.gone = gone; t.warn = warn; } this.dt = dt; }

  // one marble, one small step. push: which way it is pushed, already scaled
  roll(b, px, pz, dt, mine) { const T0 = this.tile(b.x, b.z), ice = b.on && T0?.kind === 'ice', grip = b.on ? ice ? .4 : 1 : .14; b.dizzy = Math.max(0, b.dizzy - dt); const k = grip * (b.dizzy > 0 ? .3 : 1);
    b.vx += px * k * dt; b.vz += pz * k * dt; const slow = Math.exp(-(b.on ? ice ? b.brake ? 1.1 : .2 : b.brake ? 7 : 1.2 : .1) * dt); const wx = b.on && T0?.bx || 0, wz = b.on && T0?.bz || 0; b.vx = wx + (b.vx - wx) * slow; b.vz = wz + (b.vz - wz) * slow; b.vy -= G * dt; // on a belt, the floor itself moves
    if (this.course.flip && b.on && T0) { const [gx, gz] = this.lean(T0, b.x, b.z), m = 2 * G / (1 + gx * gx + gz * gz); b.vx += gx * m * dt; b.vz += gz * m * dt; }
    const ox = b.x, oz = b.z; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; const cx = Math.floor(b.x), cz = Math.floor(b.z);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const t = this.tiles.get(id(cx + i, cz + j)); if (!t || this.off(t)) continue; const qx = clamp(b.x, t.x, t.x + 1), qz = clamp(b.z, t.z, t.z + 1), dx = b.x - qx, dz = b.z - qz, d = Math.hypot(dx, dz); if (d >= R || this.high(t, qx, qz) <= b.y + STEP) continue;
      if (d < 1e-6) { const post = t.move && this.high(t, qx, qz) - b.y < 1; if (post) continue; b.x = ox; b.z = oz; b.vx *= -.4; b.vz *= -.4; continue; } const nx = dx / d, nz = dz / d, v = b.vx * nx + b.vz * nz; b.x = qx + nx * R; b.z = qz + nz * R; if (v < 0) { b.vx -= 1.45 * v * nx; b.vz -= 1.45 * v * nz; if (v < -1.5 && mine) this.say('wall', { v: -v }); } }
    const t = this.tile(b.x, b.z), was = b.on; b.on = false; b.peak = Math.max(b.peak, b.y);
    if (t) { const h = this.high(t, b.x, b.z), [gx, gz] = this.lean(t, b.x, b.z), up = t.move ? (t.c[0] + t.c[1] + t.c[2] + t.c[3] - t.old[0] - t.old[1] - t.old[2] - t.old[3]) / 4 / dt : 0, away = b.vy - gx * b.vx - gz * b.vz - up;
      if (b.y <= h + (was && away < 1.1 ? .07 : 0) && b.y > h - 1.1) { const L = 1 / Math.sqrt(1 + gx * gx + gz * gz), vn = away * L; b.y = h; if (vn < 0) { const f = vn * (vn < -4 ? 1.28 : 1) * L; b.vx += gx * f; b.vz += gz * f; b.vy -= f; } b.on = true;
        if (!was) { const fell = b.peak - h; if (mine && b.air > .12) this.say('land', { v: -vn }); if (!b.soft && fell > SMASH) { b.out = 'smash'; } else if (!b.soft && fell > DIZZY) { b.dizzy = 1.4; if (mine) this.say('dizzy'); } b.soft = false; } b.peak = h; b.floor = h; b.air = 0;
        if (t.kind === 'crumble' && mine) { const c = this.crumb.get(t); if (c === undefined || this.t - c >= 4.2) { this.crumb.set(t, this.t); this.say('crack', { x: t.x + .5, y: h, z: t.z + .5 }); } }
        if (t.kind === 'spring') { const T = .95, [x, y, z] = t.to; Object.assign(b, { vx: (x - b.x) / T * 1.05, vz: (z - b.z) / T * 1.05, vy: (y - b.y + .5 * G * T * T) / T, on: false, soft: true }); b.y += .08; t.hit = this.t; if (mine) this.say('spring'); } return t; } }
    b.air += dt; if (b.y < (b.floor ?? b.y) - 7) b.out = 'fall'; return null; }

  hazard(x, z, d) { return this.ents.some(e => !['bug', 'gold', 'tube', 'shroom'].includes(e.k) && !e.dead && Math.hypot((e.b?.x ?? e.x) - x, (e.b?.z ?? e.z) - z) < d || (e.k === 'sap' || e.k === 'gulp') && Math.hypot(e.hx - x, e.hz - z) < d || e.k === 'spin' && Math.hypot(e.x - x, e.z - z) < e.len + .5); }
  step(dt, px, pz, fast, jump, brake) { this.t += dt; this.shift(dt); const b = this.me; if (this.done) { b.vx *= .96; b.vz *= .96; this.roll(b, 0, 0, dt, true); b.out = 0; return; }
    if (b.ride) { this.pipe(b, dt); this.beasts(dt, true); return; }
    if (b.out) { if ((this.wait -= dt) <= 0) this.again(); this.beasts(dt, true); return; }
    if (jump && (b.on || b.air < .09 && b.vy <= 0) && b.dizzy <= 0) { b.vy = Math.max(b.vy, 0) * .5 + JUMP; b.y += .06; b.on = false; b.air = .1; this.say('jump'); }
    b.brake = !!brake; const a = brake ? 0 : fast ? 11.5 : 7.2, t = this.roll(b, px * a, pz * a, dt, true); this.beasts(dt, false);
    if (t && !b.out) { const [gx, gz] = this.lean(t, b.x, b.z); if (t.kind === 'goal') { this.done = true; this.say('goal'); return; }
      const flat = !t.move && !t.bx && !t.bz && t.kind !== 'crumble' && t.kind !== 'bar' && t.kind !== 'curb' && t.kind !== 'spring' && Math.abs(gx) + Math.abs(gz) < .12 && b.dizzy <= 0, solid = flat && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => { const q = this.tile(b.x + i * .55, b.z + j * .55); return q && !q.move && q.kind !== 'crumble' && Math.abs(this.high(q, b.x + i * .55, b.z + j * .55) - b.y) < .3; });
      this.calmT = solid ? this.calmT + dt : 0; if (this.calmT > .05 && !this.hazard(b.x, b.z, 2.4)) Object.assign(b.safe, { x: b.x, z: b.z, h: b.y });
      let i = this.reached; for (let j = i + 1; j <= Math.min(this.way.length - 1, i + 10); j++) if (Math.hypot(this.way[j].x - b.x, this.way[j].z - b.z) < 2.6 && Math.abs(this.way[j].h - b.y) < 1.6) i = j; if (i > this.reached) { this.say('way', { far: this.long[i] - this.long[this.reached] }); this.reached = i; const w = this.way[i], q = this.tile(w.x, w.z); if (q && !q.move && !q.bx && !q.bz && q.kind !== 'crumble' && q.kind !== 'spring' && !this.hazard(w.x, w.z, 1.5)) Object.assign(b.safe, { x: w.x, z: w.z, h: this.high(q, w.x, w.z) }); } }
    if (b.out) { this.broken++; this.wait = b.out === 'fall' ? .7 : 1.25; this.say('lost', { why: b.out, x: b.x, y: b.y, z: b.z }); } }
  again() { const s = this.me.safe, k = this.ents.filter(e => e.k === 'bully' && !e.dead); this.me = Object.assign(ball(s.x, s.h, s.z), { safe: s, floor: s.h }); this.calmT = 0; for (const e of k) { if (Math.hypot(e.b.x - s.x, e.b.z - s.z) < 4) e.b = ball(e.hx, e.h, e.hz); e.mode = 'home'; e.wait = .8; } this.say('back'); }
  pipe(b, dt) { const r = b.ride, e = r.e, [x, y, z] = e.to, d = Math.hypot(x - e.x, z - e.z); r.t += dt / Math.max(.6, d / 15); const s = Math.min(1, r.t); Object.assign(b, World.bend(e, s)); if (s >= 1) { b.vx = (x - e.x) / d * 5; b.vz = (z - e.z) / d * 5; b.vy = 0; b.y = y; b.floor = b.peak = y; b.ride = null; b.on = true; e.wait = .8; this.say('pop'); let j = this.reached; this.way.forEach((w, i) => { if (i > j && Math.hypot(w.x - x, w.z - z) < 4.5 && Math.abs(w.h - y) < 1.6) j = i; }); if (j > this.reached) { this.say('way', { far: this.long[j] - this.long[this.reached] }); this.reached = j; } } }
  static bend(e, s) { const [x, y, z] = e.to, k = s * s * (3 - 2 * s); return { x: e.x + (x - e.x) * k, y: e.y + (y - e.y) * k + Math.sin(Math.min(1, s) * Math.PI) * e.lift, z: e.z + (z - e.z) * k }; } // where the pipe runs

  static dot(e, n) { const S = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]], [a, b] = S[((n * (e.turn || 1)) % 8 + 8) % 8]; return [e.hx + a * e.s, e.hz + b * e.s]; } // the eight spots a gulper hops between
  beasts(dt, alone) { const m = this.me, close = (e, d, up = .8) => !alone && !m.out && Math.abs(m.y - e.y) < up && Math.hypot(m.x - e.x, m.z - e.z) < d;
    for (const e of this.ents) { if (e.dead) continue;
      if (e.k === 'bully') { const b = e.b, near = !alone && !m.out && Math.hypot(m.x - e.hx, m.z - e.hz) < e.r && Math.abs(m.y - b.y) < 1.2; let px = 0, pz = 0; e.wait -= dt; // the bully's plan never changes: go home, shake for a moment, then charge in a straight line at where you stood
        if (e.mode === 'home') { const dx = e.hx - b.x, dz = e.hz - b.z, d = Math.hypot(dx, dz) || 1; px = dx / d * Math.min(1, d) * .7 - b.vx * .25; pz = dz / d * Math.min(1, d) * .7 - b.vz * .25; if (near && e.wait <= 0) { e.mode = 'aim'; e.wait = .7; this.say('growl'); } }
        else if (e.mode === 'aim') { px = -b.vx * .5; pz = -b.vz * .5; e.a = Math.atan2(m.x - b.x, m.z - b.z); if (e.wait <= 0) { e.mode = near ? 'charge' : 'home'; e.wait = .75; } }
        else if (e.mode === 'charge') { px = Math.sin(e.a) * 1.75; pz = Math.cos(e.a) * 1.75; if (e.wait <= 0) { e.mode = 'home'; e.wait = 1.1; } }
        this.roll(b, px * 9, pz * 9, dt, false); e.x = b.x; e.y = b.y; e.z = b.z; if (b.out) { e.dead = true; this.say('bullydown', { x: b.x, y: b.y, z: b.z }); continue; }
        if (close(e, 2 * R)) { const nx0 = m.x - b.x, nz0 = m.z - b.z, D = Math.hypot(nx0, nz0) || .01, nx = nx0 / D, nz = nz0 / D, v = (m.vx - b.vx) * nx + (m.vz - b.vz) * nz, s = (2 * R - D) / 2; m.x += nx * s; m.z += nz * s; b.x -= nx * s; b.z -= nz * s; if (v < 0) { const j = -v * 1.05 + 1.2; m.vx += nx * j; m.vz += nz * j; b.vx -= nx * j; b.vz -= nz * j; this.say('bump', { v: -v }); if (e.mode === 'charge') { e.mode = 'home'; e.wait = 1.3; } } } }
      if (e.k === 'sap') { const s = Math.sin(this.t * e.s); e.x = e.hx + e.ax * s; e.z = e.hz + e.az * s; const q = this.tile(e.x, e.z); if (q) e.y = this.high(q, e.x, e.z); if (m.on && close(e, .72)) m.out = 'melt'; }
      if (e.k === 'gulp') { if (e.hop) { e.hop.t += dt / .36; const s = Math.min(1, e.hop.t); e.x = e.hop.x0 + (e.hop.x1 - e.hop.x0) * s; e.z = e.hop.z0 + (e.hop.z1 - e.hop.z0) * s; e.up = Math.sin(s * Math.PI) * .7; if (s >= 1) { e.hop = null; e.up = 0; } }
        else { e.beat = Math.floor(this.t / .62); if (e.beat !== e.was) { e.was = e.beat; const [x0, z0] = World.dot(e, e.beat), [x1, z1] = World.dot(e, e.beat + 1); e.a = Math.atan2(z1 - z0, x1 - x0); e.hop = { t: 0, x0, z0, x1, z1 }; if (!alone && Math.hypot(m.x - e.x, m.z - e.z) < 7) this.say('hop'); } }
        if ((e.up || 0) < .55 && close(e, .62)) { m.out = 'gulp'; e.full = this.t; } }
      if (e.k === 'gold' && close(e, .72, 1.1)) { e.dead = true; this.got.push(e.n); this.say('gold', { x: e.x, y: e.y, z: e.z, n: e.n }); }
      if (e.k === 'tube') { e.wait -= dt; if (e.wait <= 0 && m.on && close(e, .55)) { m.ride = { e, t: 0 }; m.on = false; this.say('tube'); } }
      if (e.k === 'shroom' && close(e, .5 + R, 1)) { const D = Math.hypot(m.x - e.x, m.z - e.z) || .01, nx = (m.x - e.x) / D, nz = (m.z - e.z) / D, v = m.vx * nx + m.vz * nz; m.x = e.x + nx * (.5 + R); m.z = e.z + nz * (.5 + R); if (v < .5) { const kick = Math.max(6.4, -v * 1.05); m.vx += (kick - v) * nx; m.vz += (kick - v) * nz; e.hit = this.t; this.say('boing', { x: e.x, y: e.y, z: e.z }); } }
      if (e.k === 'spin') { const arms = e.arms || 1; e.a = this.t * e.w; for (let i = 0; i < arms; i++) { const a = e.a + i * Math.PI / arms, ux = Math.cos(a), uz = Math.sin(a); if (alone || m.out || Math.abs(m.y - e.y) > .7) continue; const x = m.x - e.x, z = m.z - e.z, s = clamp(x * ux + z * uz, -e.len, e.len), qx = x - ux * s, qz = z - uz * s, D = Math.hypot(qx, qz); if (D > R + .15 || D < 1e-4) continue; const nx = qx / D, nz = qz / D, vx = -uz * s * e.w, vz = ux * s * e.w, rel = (m.vx - vx) * nx + (m.vz - vz) * nz; m.x = e.x + ux * s + nx * (R + .15); m.z = e.z + uz * s + nz * (R + .15); if (rel < 0) { m.vx -= rel * 1.35 * nx; m.vz -= rel * 1.35 * nz; if (rel < -1) this.say('log', { v: -rel }); } } }
      if (e.k === 'log') { const w = e.s, s = Math.sin(this.t * w + e.p * 6.28); e.x = e.hx + e.ax * e.amp * s; e.z = e.hz + e.az * e.amp * s; e.y = e.h + .05 + .35 * s * s; const v = e.amp * w * Math.cos(this.t * w + e.p * 6.28); if (close(e, .92, 1.1)) { const D = Math.hypot(m.x - e.x, m.z - e.z) || .01, nx = (m.x - e.x) / D, nz = (m.z - e.z) / D, rel = (m.vx - e.ax * v) * nx + (m.vz - e.az * v) * nz; if (rel < 0) { m.vx -= rel * 1.35 * nx; m.vz -= rel * 1.35 * nz; this.say('log', { v: -rel }); } m.x = e.x + nx * .92; m.z = e.z + nz * .92; } }
      if (e.k === 'fan') { const c = (this.t * e.s + e.p) % 1; e.power = c < .55 ? Math.min(1, c * 8, (.55 - c) * 8) : 0; e.soon = c > .85; const x = m.x - e.x, z = m.z - e.z, along = x * e.dx + z * e.dz, side = Math.abs(x * e.dz) + Math.abs(z * e.dx); if (e.power && !alone && along > -.3 && along < e.len && side < e.wide && Math.abs(m.y - e.y) < 1.6) { m.vx += e.dx * 11 * e.power * dt; m.vz += e.dz * 11 * e.power * dt; } }
      if (e.k === 'bug') { if ((e.wait -= dt) <= 0) { e.wait = .4 + this.random() * .8; e.a = Math.hypot(e.x - e.hx, e.z - e.hz) > e.r * .8 ? Math.atan2(e.hz - e.z, e.hx - e.x) : this.random() * 6.28; } e.x += Math.cos(e.a) * 1.3 * dt; e.z += Math.sin(e.a) * 1.3 * dt; if (close(e, .58, .5)) { e.dead = true; this.say('squash', { x: e.x, y: e.y, z: e.z }); } } } }
}
