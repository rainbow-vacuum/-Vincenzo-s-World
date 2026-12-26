// Banana Bastion: the rules. No drawing in here, so that a script can play it too.
// One cell is one wall block. A shore is W by D cells. Order of play: pick a castle, then cannons, battle, rebuild, over and over until the fleet is sunk.
export const W = 34, D = 22;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wave = (v, a, b, c = 0) => a * Math.sin(v * b + c);
const oval = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 + .05 * Math.sin(Math.atan2(y - cy, x - cx) * 5 + cx);

// ---------- the six shores. land(x, y) says where the ground is, castles are the top left cells of each 2 by 2 keep ----------
export const SHORES = [
  { name: 'Coconut Coast', land: (x, y) => x < 20.5 + wave(y, 1.3, .55), castles: [[4, 4], [13, 4], [4, 15], [13, 14], [8, 9]], fleet: { sloop: 11, barge: 1 }, sea: 4, gap: 5.4, build: 27, fight: 14 },
  { name: 'Half Moon Bay', land: (x, y) => x < 25 + wave(y, .8, .7) && !oval(x, y, 26, 10.5, 10, 3.1), castles: [[4, 4], [11, 4], [19, 3], [5, 14], [12, 15], [19, 17]], fleet: { sloop: 11, barge: 4 }, sea: 5, gap: 5, build: 26, fight: 15 },
  { name: 'Split River', land: (x, y) => x < 23 + wave(y, 1, .5, 1) && Math.abs(y - 10.6 - wave(x, 1, .4)) > 1.7, castles: [[4, 3], [11, 3], [18, 3], [4, 17], [11, 17], [18, 17]], fleet: { sloop: 10, barge: 4, red: 2 }, sea: 6, gap: 5.1, build: 25, fight: 15 },
  { name: 'Turtle Island', land: (x, y) => oval(x, y, 15, 10.5, 12.6, 9.3), castles: [[7, 9], [14, 5], [14, 13], [21, 9]], fleet: { sloop: 9, barge: 7, red: 4 }, sea: 6, gap: 5, build: 25, fight: 16 },
  { name: 'Shark Tooth Cape', land: (x, y) => x < 28 - Math.abs(y - 10.5) * 1.25 + wave(y, .6, 1.1), castles: [[4, 9], [11, 6], [11, 13], [19, 10], [4, 3], [4, 16]], fleet: { sloop: 8, barge: 8, red: 7 }, sea: 7, gap: 5, build: 24, fight: 16 },
  { name: 'The Twin Rocks', land: (x, y) => oval(x, y, 8, 10.5, 7.6, 9.8) || oval(x, y, 25, 10.5, 7.2, 9.4), castles: [[7, 6], [7, 14], [24, 6], [24, 14]], fleet: { sloop: 8, barge: 9, red: 10 }, sea: 7, gap: 4.9, build: 24, fight: 17 },
];
export const SHIPS = { sloop: { hp: 3, speed: 1.55, pay: 200 }, barge: { hp: 4, speed: 1.3, pay: 350 }, red: { hp: 6, speed: 1.1, pay: 600 } };
export const PICK = 12, ARM = 16, CONTINUES = 3;

// the wall pieces: [cells, how early they turn up (0 to 2)]
const P = s => { const c = []; s.split('/').forEach((row, y) => [...row].forEach((v, x) => v === '#' && c.push([x, y]))); return c; };
export const PIECES = [['#', 0], ['##', 0], ['###', 0], ['#./##', 0], ['####', .3], ['#../###', .3], ['..#/###', .3], ['.#./###', .3], ['##./.##', .5], ['.##/##.', .5], ['#.#/###', 1], ['##/#./##', 1], ['#../#../###', 1.2], ['.#./###/.#.', 1.4], ['##./.#./.##', 1.5], ['.##/.#./##.', 1.5], ['###/.#./.#.', 1.4]].map(([s, tier]) => ({ cells: P(s), tier }));
export const turn = cells => { const h = Math.max(...cells.map(c => c[1])); return cells.map(([x, y]) => [h - y, x]); };
export const middle = cells => [Math.max(...cells.map(c => c[0])) / 2, Math.max(...cells.map(c => c[1])) / 2];

export class Siege {
  constructor({ level = 0, sunk = 0, score = 0, rng = Math.random }) { this.rng = rng; this.level = level; this.shore = SHORES[level]; this.score = score; this.events = []; const n = W * D;
    this.land = new Uint8Array(n); this.wall = new Uint8Array(n); this.fire = new Uint8Array(n); this.mine = new Uint8Array(n); this.keep = new Int8Array(n).fill(-1); // fire: rounds left of a burning hole. mine: inside closed walls
    for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) this.land[y * W + x] = this.shore.land(x, y) ? 1 : 0;
    this.castles = this.shore.castles.map(([x, y], i) => { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) this.keep[(y + b) * W + x + a] = i; return { x, y, home: false, held: false }; });
    this.cannons = []; this.ships = []; this.crabs = []; this.shots = []; this.gifts = []; this.round = 0; this.left = 0; this.turnGun = 0; this.home = -1;
    this.queue = []; for (const k in this.shore.fleet) for (let i = 0; i < this.shore.fleet[k]; i++) this.queue.push(k); this.total = this.queue.length;
    const small = this.queue.filter(k => k === 'sloop'), big = this.mix(this.queue.filter(k => k !== 'sloop')); this.queue = []; const all = small.length + big.length; for (let i = 0; i < all; i++) this.queue.push(small.length && (i < 2 || !big.length || this.rng() < small.length / (small.length + big.length)) ? small.pop() : big.pop());
    this.queue.splice(0, sunk); this.sunk = sunk;
    this.deep = []; this.sea = new Uint8Array(n); for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) { let ok = 1; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (this.isLand(x + a, y + b)) ok = 0; this.sea[y * W + x] = ok; if (ok) this.deep.push([x, y]); }
    this.phase = 'pick'; this.time = PICK; this.wait = 0; }
  mix(a) { for (let i = a.length - 1; i > 0; i--) { const j = this.rng() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
  on(x, y) { return x >= 0 && y >= 0 && x < W && y < D; }
  isLand(x, y) { return this.on(x, y) && this.land[y * W + x] === 1; }
  say(kind, more = {}) { this.events.push({ kind, ...more }); }
  gain(n) { this.score += n; }
  gunAt(x, y) { return this.cannons.find(c => x >= c.x && x < c.x + 2 && y >= c.y && y < c.y + 2); }
  crabAt(x, y) { return this.crabs.find(c => c.x === x && c.y === y); }
  free(x, y) { const i = y * W + x; return this.isLand(x, y) && !this.wall[i] && !this.fire[i] && this.keep[i] < 0 && !this.gunAt(x, y) && !this.crabAt(x, y); }

  // ---------- walls: water and gaps let the outside in, also through corners ----------
  close() { const seen = new Uint8Array(W * D), todo = [], look = (x, y) => { if (!this.on(x, y)) return; const i = y * W + x; if (seen[i] || this.wall[i]) return; seen[i] = 1; todo.push(x, y); };
    for (let x = 0; x < W; x++) { look(x, 0); look(x, D - 1); } for (let y = 0; y < D; y++) { look(0, y); look(W - 1, y); }
    while (todo.length) { const y = todo.pop(), x = todo.pop(); for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) look(x + a, y + b); }
    for (let i = 0; i < seen.length; i++) this.mine[i] = !seen[i] && !this.wall[i] && this.land[i] ? 1 : 0;
    this.castles.forEach((c, i) => { const was = c.held; c.held = !!this.mine[c.y * W + c.x]; if (c.held && !was && this.phase === 'build') this.say('claim', { i }); });
    for (const c of [...this.crabs]) if (this.mine[c.y * W + c.x]) { this.crabs.splice(this.crabs.indexOf(c), 1); this.gain(100); this.say('squash', { x: c.x, y: c.y }); }
    for (const g of [...this.gifts]) if (this.mine[g.y * W + g.x]) { this.gifts.splice(this.gifts.indexOf(g), 1); this.gain(500); this.say('gift', { x: g.x, y: g.y }); } }
  ring(i) { const c = this.castles[i], out = []; for (let y = c.y - 3; y <= c.y + 4; y++) for (let x = c.x - 3; x <= c.x + 4; x++) if (x === c.x - 3 || x === c.x + 4 || y === c.y - 3 || y === c.y + 4) out.push([x, y]); return out; }

  // ---------- what the player does ----------
  pick(i) { if (this.phase !== 'pick' || this.wait > 0 || !this.castles[i]) return false; this.home = i; this.castles[i].home = true; for (const [x, y] of this.ring(i)) if (this.isLand(x, y) && this.keep[y * W + x] < 0) this.wall[y * W + x] = 1; this.close(); this.say('picked', { i }); this.toArm(); return true; }
  canGun(x, y) { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (!this.free(x + a, y + b) || !this.mine[(y + b) * W + x + a]) return false; return true; }
  room() { for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) if (this.canGun(x, y)) return true; return false; }
  gun(x, y) { if (this.phase !== 'arm' || this.wait > 0 || this.left < 1 || !this.canGun(x, y)) return false; this.cannons.push({ x, y, live: true, busy: 0, tx: W, ty: y }); this.left--; this.say('gun', { x, y }); if (!this.left || !this.room()) this.time = Math.min(this.time, .5); return true; }
  shoot(x, y) { if (this.phase !== 'fight' || this.wait > 0 || this.time <= 0) return false; const n = this.cannons.length; for (let k = 0; k < n; k++) { const j = (this.turnGun + k) % n, g = this.cannons[j]; if (!g.live || g.busy) continue; this.turnGun = j + 1; const x0 = g.x + .5, y0 = g.y + .5, d = Math.hypot(x - x0, y - y0); g.busy = 1; g.tx = x; g.ty = y; this.shots.push({ x0, y0, x, y, age: 0, time: .22 + d / 30, gun: g, high: 1 + d * .13 }); this.say('shoot', { x: x0, y: y0, gun: g }); return true; } return false; }
  deal() { const hard = this.round * .22 + this.level * .16, pool = PIECES.filter(p => p.tier <= hard + .3), w = pool.map(p => p.tier < .1 && hard > .8 ? .6 : 1); let r = this.rng() * w.reduce((a, b) => a + b, 0), k = 0; while ((r -= w[k]) > 0 && k < pool.length - 1) k++; this.piece = pool[k].cells; for (let i = this.rng() * 4 | 0; i > 0; i--) this.piece = turn(this.piece); }
  spin() { if (this.phase !== 'build' || !this.piece) return false; this.piece = turn(this.piece); this.say('spin'); return true; }
  fits(x, y, cells = this.piece) { return cells.every(([a, b]) => this.free(x + a, y + b)); }
  lay(x, y) { if (this.phase !== 'build' || this.wait > 0 || this.time <= 0) return false; if (!this.fits(x, y)) { this.say('nope'); return false; } const cells = this.piece.map(([a, b]) => [x + a, y + b]); for (const [a, b] of cells) this.wall[b * W + a] = 1; this.say('lay', { cells }); this.deal(); this.close(); return true; }

  // ---------- the phases ----------
  toArm() { this.phase = 'arm'; this.time = ARM; this.wait = 1.1; const others = this.castles.filter(c => c.held && !c.home).length, home = this.castles[this.home].held; this.left = this.round ? (home ? 2 : 0) + others : 3; if (!this.left) this.left = 1; for (const g of this.cannons) g.live = this.aliveGun(g); this.say('arm', { n: this.left }); if (!this.room()) { this.left = 0; this.say('full'); this.time = .3; } }
  aliveGun(g) { return [[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => this.mine[(g.y + b) * W + g.x + a]); }
  toFight() { this.phase = 'fight'; this.time = this.shore.fight; this.wait = 2.6; this.shots = []; for (const g of this.cannons) { g.live = this.aliveGun(g); g.busy = 0; } this.call(); this.say('fight'); }
  toBuild() { this.phase = 'build'; this.time = this.shore.build; this.wait = 1.3; this.round++; this.gifts = [];
    for (let i = 0; i < this.wall.length; i++) if (this.wall[i]) { const x = i % W, y = i / W | 0; if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => this.on(x + a, y + b) && this.wall[i + a + b * W])) this.wall[i] = 0; } // a block all alone crumbles
    this.close(); for (let k = 0; k < 40 && this.gifts.length < 2; k++) { const x = this.rng() * W | 0, y = this.rng() * D | 0; if (this.free(x, y) && !this.mine[y * W + x]) this.gifts.push({ x, y }); } this.deal(); this.say('build'); }
  endBuild() { this.close(); const held = this.castles.filter(c => c.held); if (!held.length) { this.phase = 'lost'; this.say('lost'); return; }
    const land = this.mine.reduce((a, b) => a + b, 0), points = held.length * 500 + (this.castles[this.home].held ? 500 : 0) + land * 10; this.gain(points); for (let i = 0; i < this.fire.length; i++) if (this.fire[i]) this.fire[i]--; this.gifts = []; this.say('kept', { held: held.length, land, points }); this.toArm(); }

  // ---------- ships ----------
  clear(x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2); for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / (n || 1)), y = Math.round(y0 + (y1 - y0) * i / (n || 1)); if (this.on(x, y) && !this.sea[y * W + x]) return false; } return true; }
  call() { const rim = this.deep.filter(([x]) => x === W - 1); while (this.ships.length < this.shore.sea - Math.max(0, 2 - this.round) && this.queue.length) { let [x, y] = rim[this.rng() * rim.length | 0]; for (let k = 0; k < 12 && this.ships.some(s => Math.hypot(s.x - x - 2, s.y - y) < 3); k++) [x, y] = rim[this.rng() * rim.length | 0]; const kind = this.queue.shift(); this.ships.push({ kind, hp: SHIPS[kind].hp, x: x + 2 + this.rng(), y, dir: Math.PI, tx: x - 1 - this.rng() * 2, ty: y, gun: 1 + this.rng() * this.shore.gap, crew: kind === 'barge' ? 3 : 0, id: this.rng() }); } }
  course(s) { let best = null, top = -1e9; for (let k = 0; k < 16; k++) { const [x, y] = this.deep[this.rng() * this.deep.length | 0], d = Math.hypot(x - s.x, y - s.y); if (d < 3 || !this.clear(s.x, s.y, x, y)) continue; let v = this.rng() * 5 - Math.max(0, d - 12) - this.ships.filter(o => o !== s && Math.hypot((o.tx ?? o.x) - x, (o.ty ?? o.y) - y) < 3).length * 6; if (s.crew) v -= this.coast(x, y).d * 1.6; if (v > top) { top = v; best = [x, y]; } } if (best) [s.tx, s.ty] = best; }
  coast(x, y) { let d = 99, at = null; for (let b = -5; b < 6; b++) for (let a = -5; a < 6; a++) { const p = Math.round(x) + a, q = Math.round(y) + b, e = Math.hypot(a, b); if (e < d && this.free(p, q) && !this.mine[q * W + p]) { d = e; at = [p, q]; } } return { d, at }; }
  sail(s, dt) { const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), v = SHIPS[s.kind].speed; if (d < .15) { if (s.crew) { const c = this.coast(s.x, s.y); if (c.d < 3.4 && this.crabs.length < 14) { s.drop = (s.drop || .5) - dt; if (s.drop <= 0) { s.drop = .8; s.crew--; this.crabs.push({ x: c.at[0], y: c.at[1], step: this.rng() * 1.5, fx: s.x, fy: s.y, id: this.rng() }); this.say('land', { x: c.at[0], y: c.at[1] }); } return; } } this.course(s); return; }
    const want = Math.atan2(dy, dx), turnBy = Math.atan2(Math.sin(want - s.dir), Math.cos(want - s.dir)); s.dir += clamp(turnBy, -dt * 3, dt * 3); const go = Math.min(d, v * dt * (Math.abs(turnBy) > 1 ? .4 : 1)); s.x += dx / d * go; s.y += dy / d * go; }
  target(s) { const near = []; for (let i = 0; i < this.wall.length; i++) if (this.wall[i]) { const x = i % W, y = i / W | 0; near.push([x, y, Math.hypot(x - s.x, y - s.y) + this.rng() * 14]); } if (!near.length) return null; near.sort((a, b) => a[2] - b[2]); return near[0]; }
  hit(x, y) { let best = null, d = 1.25; for (const s of this.ships) { const c = Math.cos(s.dir), n = Math.sin(s.dir), a = (x - s.x) * c + (y - s.y) * n, b = (y - s.y) * c - (x - s.x) * n, e = Math.hypot(a / 1.35, b / .85) * 1.0; if (e < d && e < 1) { d = e; best = s; } } if (best) { best.hp--; this.gain(20); if (best.hp <= 0) { this.ships.splice(this.ships.indexOf(best), 1); this.sunk++; this.gain(SHIPS[best.kind].pay); this.say('sunk', { x: best.x, y: best.y, ship: best }); } else this.say('hit', { x, y, ship: best }); return; }
    const crab = this.crabs.find(c => Math.hypot(c.x - x, c.y - y) < .8); if (crab) { this.crabs.splice(this.crabs.indexOf(crab), 1); this.gain(50); this.say('squash', { x: crab.x, y: crab.y }); return; } this.say(this.isLand(Math.round(x), Math.round(y)) ? 'dirt' : 'splash', { x, y }); }
  crawl(dt) { let moved = false; for (const c of this.crabs) { if ((c.step -= dt) > 0) continue; c.step = 1.15 + this.rng() * .5; let to = null, near = 1e9; for (const k of this.castles) { const d = Math.abs(k.x + .5 - c.x) + Math.abs(k.y + .5 - c.y); if (d < near) { near = d; to = k; } } const opts = this.mix([[1, 0], [-1, 0], [0, 1], [0, -1]]).filter(([a, b]) => this.free(c.x + a, c.y + b)).map(([a, b]) => [a, b, Math.abs(to.x + .5 - c.x - a) + Math.abs(to.y + .5 - c.y - b) + (this.rng() < .25 ? this.rng() * 4 : 0)]).sort((a, b) => a[2] - b[2]); if (opts.length && near > 2) { c.x += opts[0][0]; c.y += opts[0][1]; moved = true; } } if (moved) this.close(); }

  step(dt) { const p = this.phase; if (p === 'lost' || p === 'won') return; if (this.wait > 0) { this.wait -= dt; if (p === 'fight') for (const s of this.ships) this.sail(s, dt); if (this.wait <= 0) this.say('go'); return; }
    this.time = Math.max(0, this.time - dt); const over = this.time <= 0;
    if (p === 'pick') { if (over) this.pick(this.hint ?? 0); return; }
    if (p === 'arm') { if (over) this.toFight(); return; }
    if (p === 'build') { this.crawl(dt); if (over) this.endBuild(); return; }
    // the battle
    for (const s of this.ships) { this.sail(s, dt); if (!over && (s.gun -= dt) <= 0) { s.gun = this.shore.gap * (.75 + this.rng() * .5); const t = this.target(s); if (t) { const d = Math.hypot(t[0] - s.x, t[1] - s.y); this.shots.push({ x0: s.x, y0: s.y, x: t[0], y: t[1], age: 0, time: .7 + d / 11, foe: true, hot: s.kind === 'red', high: 1.5 + d * .18 }); this.say('foe', { x: s.x, y: s.y }); } } }
    for (const b of [...this.shots]) { if ((b.age += dt) < b.time) continue; this.shots.splice(this.shots.indexOf(b), 1); if (b.gun) { b.gun.busy = 0; this.hit(b.x, b.y); continue; } const i = b.y * W + b.x; if (this.wall[i]) { this.wall[i] = 0; this.say('smash', { x: b.x, y: b.y }); } else this.say('dirt', { x: b.x, y: b.y }); if (b.hot && this.land[i]) this.fire[i] = 3; }
    if (!this.ships.length && !this.queue.length && !this.shots.some(b => b.foe)) { this.phase = 'won'; const bonus = 1000 * (this.level + 1); this.gain(bonus); this.say('won', { bonus }); return; }
    if (over && !this.shots.length) this.toBuild(); }
}
