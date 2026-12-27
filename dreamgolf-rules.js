// Cannonball Golf: the rules and the physics, with no drawing in it, so that it can also be played by a test robot.
// A course is a grid of tiles. x goes right (east), z goes down the map (south), y is up. One height step is half a tile.
export const STEP = .5, BALL = .22, G = 14, RAIL = .3, MAXE = 4, GATE = 6;
const DIRS = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }, ARROW = { '^': [0, -1], '>': [1, 0], v: [0, 1], '<': [-1, 0] }, PAIR = { b: 'g', d: 'q' };
export const POWERS = { // what each critter gives you. The letter is the one used in the maps
  W: { id: 'zoom', name: 'Zoom Wheel', tip: 'Race straight ahead, over water and up hills' }, N: { id: 'burr', name: 'Sticky Burr', tip: 'Stop dead, even on a slope' },
  B: { id: 'boulder', name: 'Boulder', tip: 'Drop like a rock and shake the ground' }, F: { id: 'comet', name: 'Comet', tip: 'Blast forward and burn thorns' },
  I: { id: 'frost', name: 'Frost Glide', tip: 'Glide without slowing and freeze water' }, H: { id: 'spring', name: 'Super Spring', tip: 'Leap up high, any time' },
  U: { id: 'leaf', name: 'Leaf Glider', tip: 'Float down slowly and steer' }, R: { id: 'whirl', name: 'Whirlwind', tip: 'Steer anywhere, even up a ledge' },
  S: { id: 'saucer', name: 'Saucer', tip: 'Fly and steer for a few seconds' }, E: { id: 'spark', name: 'Spark Field', tip: 'Zap everything close to you' } };
const ENEMY = 'AD' + Object.keys(POWERS).join(''); // A: plain critter. D: bucket head, only a hop on its head (or a strong power) knocks it out

export function parse(level) {
  const rows = level.map.trim().split('\n').map(r => r.trim().split(/\s+/)), D = rows.length, W = Math.max(...rows.map(r => r.length)), cells = [], things = []; let tee = null, shots = 0;
  const put = (c, x, z, dx = 0, dz = 0, secs = 0) => { if (c === 'T') tee = { x, z }; else if (ENEMY.includes(c)) things.push({ kind: 'foe', c, x, z, hx: x, hz: z, dx, dz, secs, alive: true }); else if (c === 'O') things.push({ kind: 'peg', x, z }); else if (c === 'M') things.push({ kind: 'mine', x, z, hx: x, hz: z, dx, dz, secs, alive: true }); else if ('XYZ'.includes(c)) things.push({ kind: 'warp', c, x, z });
    else if (c === 'G') things.push({ kind: 'gold', x, z, up: level.float || 0, alive: true }); else if (c === 'C') { const to = level.cannons?.[shots++]; if (!to) throw Error(level.name + ': a barrel with nowhere to shoot'); things.push({ kind: 'cannon', x, z, tx: to[0] + .5, tz: to[1] + .5 }); } else throw Error('unknown thing ' + c); };
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const t = rows[z][x]; if (!t || t === '.') { cells.push(null); continue; }
    const c = { h: 0, slope: null, type: 'grass', open: false, dir: null }; let i = 0; if (!/\d/.test(t[0])) throw Error(`${level.name}: bad tile ${t}`); c.h = +t[i++];
    for (; i < t.length; i++) { const k = t[i]; if (DIRS[k]) c.slope = DIRS[k]; else if (ARROW[k]) { c.type = 'arrow'; c.dir = ARROW[k]; } else if (k === '~') c.type = 'water'; else if (k === '%') c.type = 'sand'; else if (k === '=') c.type = 'ice'; else if (k === '*') c.type = 'thorn'; else if (k === 'j') c.type = 'pad'; else if (k === '!') c.open = true;
      else if (k === 'g' || k === 'q') { c.gate = k; c.shut = true; } else if (PAIR[k]) { c.type = 'button'; c.key = PAIR[k]; } else if (k === 'p' || k === 'o') { c.type = 'spike'; c.phase = k === 'p' ? 0 : .5; } else if (k === 'c') c.type = 'crack'; else if (k === 'r') c.flip = true; else put(k, x + .5, z + .5); }
    cells.push(c); }
  for (const [c, x, z, dx, dz, s] of level.movers || []) put(c, x + .5, z + .5, dx, dz, s);
  if (!tee) throw Error(level.name + ': no tee'); return { W, D, cells, things, tee }; }

export class World {
  constructor(level, on = () => {}) { this.on = on; const p = parse(level); Object.assign(this, p); this.beat = level.beat || 2.4; this.wind = level.wind || []; this.start(); }
  start() { this.clock = 0; this.energy = MAXE; this.shots = 0; this.power = null; this.used = false; this.hole = null; this.state = 'aim'; this.active = null; this.left = 0; this.steer = { x: 0, z: 0 }; this.tapAt = -9; this.gold = false; this.combo = 0; this.best = 0; this.boosts = 0; this.breaks = []; this.onCrack = -1; this.stopNow = false; this.rimmed = false;
    this.b = { x: this.tee.x, y: 0, z: this.tee.z, vx: 0, vy: 0, vz: 0, air: false, curl: 0, top: 0, hx: 1, hz: 0 }; this.b.y = this.surf(this.b.x, this.b.z); this.from = { x: this.b.x, z: this.b.z }; this.still = 0; this.age = 0; this.warped = 0; this.check(); }
  copy() { const w = Object.create(World.prototype); Object.assign(w, this); w.on = () => {}; w.b = { ...this.b }; w.from = { ...this.from }; w.steer = { x: 0, z: 0 }; w.things = this.things.map(t => ({ ...t })); w.hole = this.hole && { ...this.hole }; w.breaks = this.breaks.slice(); w.shared = true; return w; } // tiles are only copied if one changes
  at(x, z) { const i = Math.floor(x), j = Math.floor(z); return i < 0 || j < 0 || i >= this.W || j >= this.D ? -1 : j * this.W + i; }
  cell(x, z) { const i = this.at(x, z); return i < 0 ? null : this.cells[i]; }
  surf(x, z) { const c = this.cell(x, z); if (!c || c.gone) return -99; const h = c.h + (c.shut ? GATE : 0); if (!c.slope) return h * STEP; const fx = x - Math.floor(x), fz = z - Math.floor(z), [a, b] = c.slope; return (h + (a > 0 ? fx : a < 0 ? 1 - fx : b > 0 ? fz : 1 - fz)) * STEP; }
  alter(i, patch) { if (this.shared) { this.cells = this.cells.slice(); this.shared = false; } this.cells[i] = { ...this.cells[i], ...patch }; this.on('tile', { i, x: i % this.W + .5, z: Math.floor(i / this.W) + .5, ...patch }); }
  foes() { return this.things.filter(t => t.kind === 'foe' && t.alive); }
  spikeUp(c) { return (this.clock / this.beat + c.phase) % 1 < .5; }
  flipped() { return Math.floor(this.clock / this.beat) % 2 === 1; }
  check() { const f = this.foes(); if (f.length === 1 && !this.hole) { const t = f[0]; t.alive = false; this.hole = { x: t.x, z: t.z }; this.on('hole', this.hole); } }

  shoot(angle, power, loft, curl = 0, top = 0) { // power 0 to 1, a little more for a super shot. curl: -1 to 1. top: -1 backspin to 1 topspin
    if (this.state !== 'aim') return false; const b = this.b, dx = Math.cos(angle), dz = Math.sin(angle), s = .9 + power * 8;
    this.from = { x: b.x, z: b.z }; this.energy--; this.shots++; this.used = false; this.state = 'move'; this.still = 0; this.age = 0; this.active = null; this.tapAt = -9; this.combo = 0; this.boosts = 0; this.rimmed = false; this.lastArrow = null; b.hx = dx; b.hz = dz; b.curl = curl; b.top = top; b.stick = false;
    for (const t of this.things) if (t.kind === 'mine') t.safe = Math.hypot(t.x - b.x, t.z - b.z) < .75; // a mine that drifted onto a resting ball lets it leave
    if (loft) { b.vx = dx * (.4 + power * 5); b.vz = dz * (.4 + power * 5); b.vy = 1.6 + power * 5.8; b.air = true; b.first = true; b.y += .01; } else { b.vx = dx * s; b.vz = dz * s; b.vy = 0; b.air = false; b.first = false; }
    this.on('shoot', { power, loft }); return true; }
  tap() { if (this.state === 'move' && this.clock - this.tapAt > .3) this.tapAt = this.clock; } // tap just before landing to bounce high
  use() { if (this.state !== 'move' || this.used || !this.power) return false; const b = this.b, id = this.power, sp = Math.hypot(b.vx, b.vz); this.used = true; this.active = id; if (sp > .3) { b.hx = b.vx / sp; b.hz = b.vz / sp; } b.curl = 0;
    if (id === 'zoom') { this.left = 1.5; b.vy = Math.min(b.vy, 0); } else if (id === 'burr') { b.vx = b.vz = 0; b.vy = Math.min(0, b.vy); b.stick = true; this.left = 9; if (!b.air) this.stopNow = true; }
    else if (id === 'boulder') { b.vx = b.vz = 0; this.left = 9; if (b.air) b.vy = -13; else { this.slam(); this.stopNow = true; } } else if (id === 'comet') { this.left = .75; b.vy = 0; if (!b.air) { b.y += .02; b.air = true; } }
    else if (id === 'frost') this.left = 3; else if (id === 'spring') { b.vy = 8.4; b.air = true; b.y += .01; b.first = false; this.left = .1; } else if (id === 'leaf') { this.left = 3; if (!b.air) { b.vy = 5; b.air = true; b.y += .01; } b.first = false; }
    else if (id === 'whirl') this.left = 2.4; else if (id === 'saucer') { this.left = 3.2; b.air = true; b.vy = 0; this.fly = Math.max(b.y, this.surf(b.x, b.z)) + .55; } else if (id === 'spark') this.left = 1.4;
    this.on('use', id); return true; }
  slam() { this.on('slam'); this.active = null; for (const t of this.foes()) if (Math.hypot(t.x - this.b.x, t.z - this.b.z) < 1.35) this.bonk(t); this.b.vx = this.b.vz = 0; }
  bonk(t) { if (!t.alive) return; t.alive = false; this.energy = Math.min(MAXE, this.energy + 1); this.combo++; this.best = Math.max(this.best, this.combo); const p = POWERS[t.c]; if (p) this.power = p.id; this.on('bonk', { t, power: p, combo: this.combo }); this.check(); }
  rest() { const b = this.b, c = this.cell(b.x, b.z); this.stopNow = false; b.vx = b.vy = b.vz = 0; b.air = false;
    if (!this.back && c && !c.gone && (c.type === 'water' || c.type === 'thorn')) return this.lost(c.type === 'water' ? 'splash' : 'ouch'); // nobody rests on water
    const s = this.surf(b.x, b.z); if (s > -50) b.y = s; this.active = null; b.curl = b.top = 0; this.state = this.energy > 0 ? 'aim' : 'out'; this.on('rest', this.state); }
  lost(why) { const b = this.b, f = this.surf(this.from.x, this.from.z) > -50 ? this.from : this.tee; this.energy = Math.max(0, this.energy - 1); this.on('lost', why); b.x = f.x; b.z = f.z; b.y = this.surf(b.x, b.z); this.onCrack = -1; this.back = true; this.rest(); this.back = false; }

  wall(px, pz, y, x, z) { // is there something in the way at p, for a ball now at x, z with its underside at y?
    const c = this.cell(px, pz); if (!c) { const m = this.cell(x, z); return !!m && !m.gone && !m.open && y < this.surf(x, z) + RAIL && y > this.surf(x, z) - .6; } if (c.gone) return false;
    const s = this.surf(px, pz), up = this.active === 'whirl' ? STEP + .2 : .17; return s > y + up; }
  bump(t, dx, dz, d, keep, least) { const b = this.b, n = [dx / d, dz / d], v = b.vx * n[0] + b.vz * n[1]; if (v >= 0) return false; const pow = Math.max(least, -v * keep); b.vx += (pow - v) * n[0]; b.vz += (pow - v) * n[1]; const q = Math.hypot(b.vx, b.vz), m = Math.min(1, 9.5 / q); b.vx *= m; b.vz *= m; b.hx = b.vx / (q * m); b.hz = b.vz / (q * m); b.curl = 0; return true; }

  step(dt) {
    this.clock += dt; for (const t of this.things) if (t.secs) { const k = (1 - Math.cos(this.clock / t.secs * Math.PI * 2)) / 2; t.x = t.hx + t.dx * k; t.z = t.hz + t.dz * k; }
    if (this.breaks.length) this.breaks = this.breaks.filter(k => this.clock < k.t || (this.alter(k.i, { gone: true, type: 'gone' }), false)); // cracked tiles fall a moment after the ball leaves them
    if (this.state !== 'move') return; const b = this.b; this.age += dt; this.warped -= dt; let act = this.active; if (act && (this.left -= dt) <= 0) { if (act === 'zoom') { b.vx = b.hx * 3.5; b.vz = b.hz * 3.5; } if (act === 'comet') { b.vx = b.hx * 4; b.vz = b.hz * 4; } this.active = act = null; this.on('end'); }
    let sp = Math.hypot(b.vx, b.vz); const c = this.cell(b.x, b.z);
    // ---- speed ----
    if (act === 'zoom') { b.vx = b.hx * 9; b.vz = b.hz * 9; } else if (act === 'comet') { b.vx = b.hx * 10.5; b.vz = b.hz * 10.5; b.vy = 0; }
    else if (act === 'whirl' || act === 'saucer') { const s = this.steer, m = Math.hypot(s.x, s.z), want = act === 'whirl' ? 5.4 : 5; if (m > .2) { b.hx = s.x / m; b.hz = s.z / m; } const go = act === 'whirl' ? 1 : Math.min(1, m); b.vx += (b.hx * want * go - b.vx) * Math.min(1, dt * 6); b.vz += (b.hz * want * go - b.vz) * Math.min(1, dt * 6); }
    else if (act === 'leaf') { b.vx += this.steer.x * 7 * dt; b.vz += this.steer.z * 7 * dt; const q = Math.hypot(b.vx, b.vz); if (q > 4.2) { b.vx *= 4.2 / q; b.vz *= 4.2 / q; } }
    if (act !== 'zoom' && act !== 'comet') for (const z of this.wind) if (b.x >= z[0] && b.x < z[2] + 1 && b.z >= z[1] && b.z < z[3] + 1) { const k = b.air ? 1 : .5; b.vx += z[4] * k * dt; b.vz += z[5] * k * dt; }
    if (!b.air && c && !c.gone && act !== 'zoom' && act !== 'whirl') { if (c.slope && !b.stick) { const k = G * STEP / (1 + STEP * STEP); b.vx -= c.slope[0] * k * dt; b.vz -= c.slope[1] * k * dt; }
      if (c.type === 'arrow') { if (this.lastArrow !== c) { this.lastArrow = c; this.boosts++; if (this.boosts <= 4) this.on('boost'); } if (this.boosts <= 4) { const f = c.flip && this.flipped() ? -8.6 : 8.6; b.vx = c.dir[0] * f; b.vz = c.dir[1] * f; b.curl = 0; } } else this.lastArrow = null; // after four boosts in one shot the arrows let the ball go
      sp = Math.hypot(b.vx, b.vz); const fr = act === 'frost' ? 0 : c.type === 'sand' ? 13 : c.type === 'ice' ? .45 : 2.3 + sp * .12; if (sp > 0) { const n = Math.max(0, sp - fr * dt); b.vx *= n / sp; b.vz *= n / sp; sp = n; } if (act === 'frost' && sp < 4 && !c.slope) { b.vx = b.hx * 4; b.vz = b.hz * 4; } }
    if (b.curl && sp > .4) { const a = b.curl * (b.air ? .75 : 1.15) * dt, x = b.vx; b.vx = x * Math.cos(a) - b.vz * Math.sin(a); b.vz = x * Math.sin(a) + b.vz * Math.cos(a); }
    if (!b.air && b.top && sp > .4) { b.vx += b.vx / sp * b.top * 1.1 * dt; b.vz += b.vz / sp * b.top * 1.1 * dt; }
    // ---- moving, one axis at a time, bouncing off anything too high to roll over ----
    const was = b.y, slope0 = !b.air && c?.slope ? (c.slope[0] * b.vx + c.slope[1] * b.vz) * STEP : 0; let hit = false;
    const nx = b.x + b.vx * dt; if (b.vx && this.wall(nx + Math.sign(b.vx) * BALL, b.z, b.y, b.x, b.z)) { b.vx *= -.82; b.hx *= -1; hit = true; } else b.x = nx;
    const nz = b.z + b.vz * dt; if (b.vz && this.wall(b.x, nz + Math.sign(b.vz) * BALL, b.y, b.x, b.z)) { b.vz *= -.82; b.hz *= -1; hit = true; } else b.z = nz;
    if (hit) { b.curl *= .4; if (Math.hypot(b.vx, b.vz) > .8) this.on('wall', Math.hypot(b.vx, b.vz)); }
    // ---- up and down ----
    const c2 = this.cell(b.x, b.z), s = this.surf(b.x, b.z);
    if (act === 'saucer') { this.fly = Math.max(this.fly, s + .45); b.y += (this.fly - b.y) * Math.min(1, dt * 7); b.vy = 0; }
    else if (act === 'zoom' && s < -50) { b.air = true; b.vy -= G * dt; b.y += b.vy * dt; }
    else if (act === 'zoom' && !b.air) { if (s < b.y - .1) { b.air = true; b.vy = 0; } else b.y = s; }
    else if (b.air) { if (act !== 'comet') b.vy -= G * dt; if (act === 'leaf' && b.vy < -1.1) b.vy = -1.1; b.y += b.vy * dt; if (b.y <= s && s > -50) this.land(c2, s); }
    else { const slope1 = c2?.slope ? (c2.slope[0] * b.vx + c2.slope[1] * b.vz) * STEP : 0; if (s < b.y - .1 && s < was - .1) { b.air = true; b.vy = Math.max(0, slope0); b.first = false; } else if (slope0 - slope1 > 1.9) { b.air = true; b.vy = slope0; b.y = Math.max(s, was + slope0 * dt) + .001; b.first = false; } else b.y = s; }
    if (b.y < -5) return this.lost('fell');
    // ---- the tile under the ball ----
    const low = !b.air || b.y < s + .06, here = c2 && !c2.gone && low ? this.at(b.x, b.z) : -1, crack = here >= 0 && c2.type === 'crack' ? here : -1;
    if (this.onCrack >= 0 && this.onCrack !== crack) { this.breaks.push({ i: this.onCrack, t: this.clock + .12 }); this.on('crack', this.onCrack); } this.onCrack = crack;
    if (here >= 0) {
      if (c2.type === 'water' && act !== 'zoom' && act !== 'whirl' && act !== 'saucer' && act !== 'comet') { if (act === 'frost') this.alter(here, { type: 'ice' }); else return this.lost('splash'); }
      if (c2.type === 'thorn') { if (act === 'comet') this.alter(here, { type: 'grass' }); else if (act !== 'zoom' && act !== 'whirl') return this.lost('ouch'); }
      if (c2.type === 'spike' && this.spikeUp(c2) && this.age > .35 && act !== 'zoom' && act !== 'whirl' && act !== 'comet') return this.lost('ouch');
      if (c2.type === 'button' && !c2.down) { const key = c2.key; this.alter(here, { down: true }); this.cells.forEach((m, i) => { if (m && m.gate === key && m.shut) this.alter(i, { shut: false }); }); this.on('gate', key); }
      if (c2.type === 'pad' && !b.stick && !this.stopNow && Math.hypot(b.x % 1 - .5, b.z % 1 - .5) < .4) { b.vy = 7.4; b.air = true; b.first = false; b.y += .02; this.on('pad'); } }
    // ---- things ----
    for (const t of this.things) { const dx = b.x - t.x, dz = b.z - t.z, d = Math.hypot(dx, dz), ty = this.surf(t.x, t.z);
      if (t.kind === 'foe') { if (!t.alive) continue; const near = d < .5 && b.y < ty + .72 && b.y > ty - .4, zap = this.active === 'spark' && d < 1.45;
        if (t.c === 'D' && near && !zap) { if (b.air && b.vy < -.5 && b.y > ty + .1) { this.bonk(t); b.vy = 5.2; b.first = false; this.on('stomp'); } else if (this.active === 'zoom' || this.active === 'comet') this.bonk(t); else if (d > 0 && this.bump(t, dx, dz, d, .8, 1.5)) this.on('clank', t); }
        else if (near || zap) { this.bonk(t); if (!this.active) { b.vx *= .93; b.vz *= .93; } } }
      else if (t.kind === 'peg') { if (d < .3 + BALL && b.y < ty + .75 && b.y > ty - .4 && d > 0 && this.bump(t, dx, dz, d, 1.05, 3.4)) this.on('peg', t); }
      else if (t.kind === 'mine') { if (!t.alive) continue; if (this.active === 'spark' && d < 1.45) { t.alive = false; this.on('zap', t); } else if (t.safe) { if (d > .8) t.safe = false; } else if (d < .52 && b.y < ty + .7 && b.y > ty - .4 && this.active !== 'zoom' && this.active !== 'comet') return this.lost('ouch'); }
      else if (t.kind === 'gold') { if (t.alive && d < .55 && Math.abs(b.y + BALL - (ty + .5 + t.up)) < .65) { t.alive = false; this.gold = true; this.on('gold', t); } }
      else if (t.kind === 'cannon') { if (this.warped <= 0 && d < .42 && b.y < ty + .2 && b.y > ty - .3 && !['zoom', 'comet', 'saucer', 'whirl'].includes(this.active)) { const T = Math.max(.95, Math.hypot(t.tx - t.x, t.tz - t.z) / 5.5), y1 = this.surf(t.tx, t.tz); b.x = t.x; b.z = t.z; b.y = ty + .45; b.vx = (t.tx - t.x) / T; b.vz = (t.tz - t.z) / T; b.vy = (y1 - b.y + .5 * G * T * T) / T; b.air = true; b.first = false; b.stick = false; b.curl = b.top = 0; const q = Math.hypot(b.vx, b.vz) || 1; b.hx = b.vx / q; b.hz = b.vz / q; if (this.active === 'leaf') this.active = null; this.warped = .6; this.on('cannon', t); } }
      else if (t.kind === 'warp' && this.warped <= 0 && d < .36 && b.y < ty + .15) { const o = this.things.find(u => u !== t && u.kind === 'warp' && u.c === t.c); if (o) { const y = b.y - ty; b.x = o.x; b.z = o.z; b.y = this.surf(o.x, o.z) + y; this.warped = .5; this.on('warp', { from: t, to: o }); } } }
    if (this.hole) { const h = this.hole, d = Math.hypot(b.x - h.x, b.z - h.z), hy = this.surf(h.x, h.z); if (d < .33 && b.y < hy + .1 && act !== 'zoom' && act !== 'saucer' && act !== 'comet') { if (Math.hypot(b.vx, b.vz) < 7.2) { b.x = h.x; b.z = h.z; b.y = hy; b.vx = b.vy = b.vz = 0; this.state = 'in'; this.active = null; this.stopNow = false; return this.on('in'); } if (!this.rimmed) { this.rimmed = true; b.vx *= .82; b.vz *= .82; this.on('rim'); } } }
    // ---- has it stopped? ----
    if (this.stopNow) return this.rest();
    const v = Math.hypot(b.vx, b.vz); if (!b.air && v < .12 && !c2?.slope && !this.active) return this.rest(); this.still = !b.air && v < .5 && !this.active ? this.still + dt : Math.max(0, this.still - dt * .5); if (this.still > 1.1 || this.age > 14) this.rest(); }

  land(c, s) { const b = this.b, act = this.active; b.y = s; const m = c.slope ? Math.hypot(1, STEP) : 1, n = c.slope ? [-c.slope[0] * STEP / m, 1 / m, -c.slope[1] * STEP / m] : [0, 1, 0], vn = b.vx * n[0] + b.vy * n[1] + b.vz * n[2];
    if (act === 'boulder') { b.air = false; b.vy = 0; this.slam(); this.stopNow = true; return; } if (b.stick) { b.air = false; b.vy = 0; this.on('land', 2); this.stopNow = true; return; }
    if (vn >= 0) { b.air = false; b.vy = 0; return; }
    const timed = this.clock - this.tapAt < .13 && c.type !== 'sand', e = timed ? .92 : c.type === 'sand' ? .1 : c.type === 'ice' ? .35 : .46, keep = c.type === 'sand' ? .35 : timed ? 1 : .86; b.vx -= (1 + e) * vn * n[0]; b.vz -= (1 + e) * vn * n[2]; b.vx *= keep; b.vz *= keep; let up = b.vy - (1 + e) * vn * n[1]; if (timed) { up = Math.max(up, 4.6); this.on('boing'); this.tapAt = -9; }
    if (b.first) { b.first = false; const h = Math.hypot(b.vx, b.vz); if (h > .1 && b.top) { const k = b.top > 0 ? 1 + b.top * .55 : 1 + b.top * 1.35; b.vx *= k; b.vz *= k; } b.top = 0; }
    this.on('land', -vn); if (-vn * e < 1 && !timed) { b.air = false; b.vy = 0; } else b.vy = up; }
}
