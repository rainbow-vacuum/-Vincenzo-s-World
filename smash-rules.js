// Gorilla Prime Time: the rules. No drawing and no sound in here, so that a script can play it too.
// The room lies flat: x runs from -HX to HX, z from -HZ to HZ. "N" is -z. Speeds are in metres a second.
export const HX = 9.5, HZ = 7, DOOR = 1.25, KEYS_NEEDED = 10, LIVES = 5, CONTINUES = 4, EXTRA_LIFE = 300000;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
export const DIRS = { E: [1, 0], W: [-1, 0], N: [0, -1], S: [0, 1] };
const BACK = { E: 'W', W: 'E', N: 'S', S: 'N' };

export const FOES = { // r: size, hp: hits, v: speed, pts: money for beating it
  clubber: { r: .4, hp: 1, v: 2.55, pts: 100 }, bruiser: { r: .62, hp: 7, v: 1.75, pts: 500 }, popper: { r: .45, hp: 3, v: 2.2, pts: 400 }, buzzer: { r: .28, hp: 1, v: 4.1, pts: 150 },
  orb: { r: .45, hp: 5, v: 1.5, pts: 600 }, tank: { r: .7, hp: 14, v: 1.25, pts: 1000 }, gunner: { r: .5, hp: 6, v: 1.6, pts: 800 }, snake: { r: .36, hp: 2, v: 3.3, pts: 200 }, mine: { r: .36, hp: 1e9, v: 0, pts: 0 } };
const SQUAD = { clubber: 7, bruiser: 2, popper: 3, buzzer: 9, orb: 2, tank: 1, gunner: 1, snake: 1 };
export const WEAPONS = { split: { name: 'Triple Split', secs: 11 }, rocket: { name: 'Coconut Rockets', secs: 10 }, melon: { name: 'Melon Lobber', secs: 11 } };
export const POWERS = ['split', 'rocket', 'melon', 'split', 'rocket', 'melon', 'blades', 'shield', 'shoes', 'boom', 'blades', 'shoes', 'life'];
export const PRIZES = ['TV', 'toaster', 'drum', 'trophy', 'hoverboard']; // what is inside the gift boxes
const MONEY = { cash: 1000, silver: 2500, gold: 5000, gift: 3000 };

// Rooms: x and y on the map, name, kind, foes, and how many may be in the room at once. Links say which doors open afterwards.
const R = (name, w, cap, kind = 'fight', every = 1.35) => ({ name, w: Object.fromEntries(Object.entries(w).map(([k, n]) => [k, k === 'mine' ? n : Math.round(n * 1.6)])), cap: kind === 'boss' ? cap : Math.round(cap * 1.35), kind, every }); // the counts below are for a short show; the real one is 1.6 times as big
export const AREAS = [
  { name: 'Tin Can Alley', start: '0,0', rooms: {
    '0,0': R('Meet the Clubbers', { clubber: 55 }, 14), '1,0': R('Rush Hour', { clubber: 85, bruiser: 4 }, 20), '1,1': R('Pop Quiz', { clubber: 60, popper: 14 }, 20), '2,0': R('Buzz Off', { clubber: 45, buzzer: 54 }, 24),
    '2,1': R('Snake Break', { clubber: 60, snake: 6 }, 26, 'power'), '3,0': R('Cash Corner', { clubber: 80, bruiser: 4, mine: 6 }, 22, 'cash'), '3,1': R('Wall to Wall', { clubber: 95, bruiser: 7, popper: 8, gunner: 4 }, 26), '4,1': R('Colonel Crunch', {}, 7, 'boss') },
    links: ['0,0>1,0', '1,0>1,1', '1,0>2,0', '1,1>2,1', '2,0>2,1', '2,0>3,0', '2,1>3,1', '3,0>3,1', '3,1>4,1'], boss: 'croc' },
  { name: 'The Boiler Room', start: '0,1', rooms: {
    '0,1': R('Zap Happy', { clubber: 85, orb: 8 }, 24), '1,1': R('Watch Your Step', { clubber: 80, popper: 20, mine: 9 }, 25), '1,2': R('Money Hive', { buzzer: 90, gunner: 6 }, 28, 'cash'), '1,0': R('Heavyweights', { clubber: 70, bruiser: 24 }, 25, 'power'),
    '2,2': R('Snakes on a Stage', { clubber: 60, snake: 10 }, 32), '2,0': R('Tank You Very Much', { clubber: 80, tank: 9 }, 26), '3,2': R('Laser Lounge', { buzzer: 60, orb: 15 }, 26, 'power'), '3,0': R('Shooting Gallery', { clubber: 70, popper: 18, gunner: 10 }, 27, 'cash'),
    '3,1': R('The Squeeze', { clubber: 120, bruiser: 14, tank: 5 }, 32), '4,1': R('Everybody Out', { clubber: 90, popper: 12, buzzer: 36, snake: 4, orb: 6, tank: 3 }, 34), '5,1': R('The Big Tiki', {}, 8, 'boss') },
    links: ['0,1>1,1', '1,1>1,2', '1,1>1,0', '1,2>2,2', '1,0>2,0', '2,2>3,2', '2,0>3,0', '3,2>3,1', '3,0>3,1', '3,1>4,1', '4,1>5,1'], boss: 'tiki' },
  { name: 'Neon Nights', start: '0,0', rooms: {
    '0,0': R('Late Show', { clubber: 110, orb: 8, bruiser: 6 }, 30), '0,1': R('Minefield Mambo', { clubber: 90, popper: 24, mine: 12 }, 30), '1,0': R('Tank Parade', { clubber: 90, tank: 14 }, 30, 'power'), '0,2': R('Vegas Vines', { snake: 12, buzzer: 54 }, 38, 'cash'),
    '1,1': R('Crossfire', { clubber: 90, gunner: 14, orb: 8 }, 32), '2,0': R('Payday', { clubber: 120, bruiser: 14 }, 32, 'cash'), '1,2': R('Pop Stars', { popper: 46, clubber: 60 }, 30, 'power'), '2,1': R('Swarm Warning', { buzzer: 140, bruiser: 10 }, 36),
    '2,2': R('Serpent Spin', { clubber: 80, snake: 12, orb: 8 }, 38), '3,1': R('Gold Rush', { clubber: 130, gunner: 8, tank: 6 }, 34, 'cash'), '3,2': R('Sudden Death', { clubber: 130, bruiser: 18, popper: 18, gunner: 6 }, 38), '4,2': R('The Whole Gang', { clubber: 120, bruiser: 12, buzzer: 54, snake: 6, orb: 8, tank: 8, popper: 12 }, 42),
    '5,2': R('Zig and Zag', {}, 8, 'boss') },
    links: ['0,0>0,1', '0,0>1,0', '0,1>0,2', '0,1>1,1', '1,0>1,1', '1,0>2,0', '0,2>1,2', '1,1>1,2', '1,1>2,1', '2,0>2,1', '1,2>2,2', '2,1>2,2', '2,1>3,1', '2,2>3,2', '3,1>3,2', '3,2>4,2', '4,2>5,2'], boss: 'twins' },
  { name: 'The Grand Final', start: '1,0', rooms: { '0,0': R('The Golden Vault', {}, 0, 'vault'), '1,0': R('Beat the Host', {}, 10, 'boss') }, links: ['0,0>1,0'], boss: 'host' },
];
const spot = k => k.split(',').map(Number);
export function exits(area, key) { const [x, y] = spot(key), out = {}; for (const l of AREAS[area].links) { const [a, b] = l.split('>'); if (a !== key) continue; const [u, v] = spot(b); out[u > x ? 'E' : u < x ? 'W' : v > y ? 'N' : 'S'] = b; } return out; }

export class Show {
  constructor({ area = 0, rnd = Math.random } = {}) { this.rnd = rnd; this.events = []; this.t = 0; this.score = 0; this.lives = LIVES; this.conts = CONTINUES; this.used = 0; this.keys = 0; this.nextLife = EXTRA_LIFE; this.kills = 0; this.first = area; this.haul = this.noHaul();
    this.p = { x: 0, z: 0, vx: 0, vz: 0, ax: 0, az: -1, fire: 0, inv: 0, dead: 0, weapon: '', wt: 0, blades: 0, shield: 0, shoes: 0, firing: false }; this.goArea(area); }
  noHaul() { return { cash: 0, silver: 0, gold: 0, gifts: Object.fromEntries(PRIZES.map(p => [p, 0])), kills: 0 }; }
  say(kind, o = {}) { this.events.push({ kind, ...o }); }
  r(a, b) { return a + this.rnd() * (b - a); }
  pick(a) { return a[this.rnd() * a.length | 0]; }
  goArea(n, key) { this.area = n; this.seen = []; this.haul = this.noHaul(); this.enter(key || AREAS[n].start, null); }
  enter(key, dir) { const p = this.p; this.key = key; this.seen.push(key); this.room = AREAS[this.area].rooms[key]; this.depth = this.seen.length - 1; this.foes = []; this.shots = []; this.balls = []; this.items = []; this.marks = []; this.beams = []; this.queue = []; this.pending = []; this.boss = null;
    this.phase = 'ready'; this.wait = 1.7; this.time = 0; this.open = null; this.keyIn = this.r(5, 16); this.cashIn = 1; this.powerIn = this.room.kind === 'power' ? 1.5 : this.r(3, 6); this.key2 = this.room.kind === 'cash';
    const [dx, dz] = dir ? DIRS[dir] : [0, 0]; p.x = -dx * (HX - .8); p.z = -dz * (HZ - .8); p.vx = p.vz = 0; p.dead = 0; p.inv = 2;
    const w = this.room.w; for (let i = 0; i < (w.mine || 0); i++) for (let t = 0; t < 30; t++) { const x = this.r(-HX + 1.4, HX - 1.4), z = this.r(-HZ + 1.4, HZ - 1.4); if (hyp(x - p.x, z - p.z) < 3 || this.foes.some(f => hyp(f.x - x, f.z - z) < 1.8)) continue; this.foe('mine', x, z); break; }
    const parts = []; for (const k in w) if (k !== 'mine') { const n = Math.ceil(w[k] / SQUAD[k]); for (let i = 0, left = w[k]; i < n; i++, left -= SQUAD[k]) parts.push({ k, n: Math.min(left, SQUAD[k]), o: (i + this.rnd() * .8) / n }); }
    this.queue = parts.sort((a, b) => a.o - b.o); this.total = Math.max(1, this.queue.length); this.squadIn = 0;
    if (this.room.kind === 'boss') this.boss = new Boss(this, AREAS[this.area].boss); if (this.room.kind === 'vault') { this.left = 20; for (let i = 0; i < 70; i++) this.item(this.pick(['gold', 'gold', 'gold', 'silver', 'gift', 'gift']), this.r(-HX + .8, HX - .8), this.r(-HZ + .8, HZ - .8), 99); }
    this.say('enter'); }
  get speed() { return 1.04 + this.area * .1 + Math.min(8, this.depth) * .02; }
  foe(k, x, z, more) { const f = FOES[k], e = { k, x, z, vx: 0, vz: 0, r: f.r, hp: f.hp, v: f.v * this.r(.88, 1.14) * this.speed, t: this.r(0, 2), off: this.r(-1, 1), a: 0, fuse: 0, hit: 0, in: false, cool: 0, ...more }; this.foes.push(e); return e; }
  item(k, x, z, life = 9) { const o = { k, x, z, life, age: 0 }; if (k === 'gift') o.prize = this.pick(PRIZES); this.items.push(o); return o; }
  ball(x, z, a, v, kind = 'ball', r = .2) { if (this.balls.length < 220) this.balls.push({ x, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, r, kind, life: 5 }); }
  ring(x, z, n, v, a = 0, kind) { for (let i = 0; i < n; i++) this.ball(x, z, a + i / n * TAU, v, kind); }
  mark(x, z, r, wait) { this.marks.push({ x, z, r, t: 0, wait }); }
  pay(n) { this.score += n; if (this.score >= this.nextLife) { this.nextLife += EXTRA_LIFE; this.lives++; this.say('life'); } }
  door(d) { return d === 'E' || d === 'W' ? [DIRS[d][0] * (HX + .7), this.r(-.9, .9)] : [this.r(-.9, .9), DIRS[d][1] * (HZ + .7)]; }
  farDoor() { const p = this.p, ok = Object.keys(DIRS).filter(d => hyp(DIRS[d][0] * HX - p.x, DIRS[d][1] * HZ - p.z) > 3.6); return this.pick(ok.length ? ok : ['N']); }
  squad(k, n) { if (k === 'gunner') { const s = this.rnd() < .5 ? -1 : 1, side = this.rnd() < .5, e = this.foe(k, side ? this.r(-7, 7) : s * HX, side ? s * HZ : this.r(-5, 5), { in: true, side, s, dir: 1, cool: 1.2 }); return this.say('pop', { x: e.x, z: e.z }); }
    const d = this.farDoor(); this.pending.push({ k, n, d, t: 0 }); this.say('door', { d }); }

  // ---------- one step ----------
  step(dt, inp) { this.t += dt; const p = this.p;
    if (this.phase === 'over' || this.phase === 'gone') return;
    this.time += dt; this.player(dt, inp); if (this.phase === 'over' || this.phase === 'gone') return;
    if (this.phase === 'ready' && (this.wait -= dt) <= 0) { this.phase = 'fight'; this.say('fight'); }
    if (this.phase === 'fight') { this.spawn(dt); this.boss?.step(dt); if (this.room.kind === 'vault') { this.left -= dt; if (this.left <= 0 || !this.items.length) { this.phase = 'gone'; this.say('vaultdone'); return; } } else if (this.boss ? this.boss.dead : !this.queue.length && !this.pending.length && !this.foes.some(f => f.k !== 'mine')) this.clear(); }
    this.moveFoes(dt); this.moveShots(dt); this.moveBalls(dt); this.dangers(dt); this.moveItems(dt);
    if (this.phase === 'bossdown' && (this.wait -= dt) <= 0) { this.phase = 'gone'; this.say(this.area === 3 ? 'win' : 'areaclear'); }
    p.inv = Math.max(0, p.inv - dt); }
  clear() { this.balls.length = this.beams.length = this.marks.length = 0; for (const f of this.foes) this.say('burst', { x: f.x, z: f.z, k: f.k }); this.foes.length = 0; if (this.boss) { this.phase = 'bossdown'; this.wait = 5; for (const i of this.items) i.life = Math.max(i.life, 6); return; } this.phase = 'clear'; this.open = exits(this.area, this.key); this.say('clear'); }
  player(dt, { mx = 0, mz = 0, ax = 0, az = 0 }) { const p = this.p; if (p.dead > 0) { if ((p.dead -= dt) > 0) return; if (this.lives <= 0) { this.phase = 'over'; return this.say('over'); } this.back(); }
    const n = Math.max(1, hyp(mx, mz)), v = p.shoes > 0 ? 9 : 6.3, k = 1 - Math.exp(-22 * dt); p.vx += (mx / n * v - p.vx) * k; p.vz += (mz / n * v - p.vz) * k; p.x += p.vx * dt; p.z += p.vz * dt;
    const out = d => this.phase === 'clear' && this.open[d], lane = (q, s) => Math.abs(q) < DOOR - .2 || s; let past = null;
    if (p.x > HX - .45) { if (out('E') && lane(p.z)) past = 'E'; else p.x = HX - .45; } if (p.x < -HX + .45) { if (out('W') && lane(p.z)) past = 'W'; else p.x = -HX + .45; } if (p.z < -HZ + .45) { if (out('N') && lane(p.x)) past = 'N'; else p.z = -HZ + .45; } if (p.z > HZ - .45) { if (out('S') && lane(p.x)) past = 'S'; else p.z = HZ - .45; }
    if (past && (Math.abs(p.x) > HX + .3 || Math.abs(p.z) > HZ + .3)) { this.phase = 'gone'; return this.say('leave', { dir: past, to: this.open[past] }); }
    for (const w of ['blades', 'shield', 'shoes']) if (p[w] > 0 && this.phase !== 'clear') { p[w] = Math.max(0, p[w] - dt); if (!p[w]) this.say('ends', { w }); }
    const m = hyp(ax, az); p.firing = m > .2; p.fire -= dt; if (p.firing) { p.ax = ax / m; p.az = az / m; if (p.fire <= 0) this.shoot(); } else if (hyp(mx, mz) > .3) { p.ax = mx / hyp(mx, mz); p.az = mz / hyp(mx, mz); }
    if (p.weapon && this.phase !== 'clear' && (p.wt -= dt * (p.firing ? 1 : .35)) <= 0) { this.say('ends', { w: p.weapon }); p.weapon = ''; } }
  back() { const p = this.p; p.inv = 2.6; p.fire = 0; p.vx = p.vz = 0; this.say('back'); for (const f of this.foes) if (f.k !== 'mine' && hyp(f.x - p.x, f.z - p.z) < 2.6) this.hurt(f, 5, f.x - p.x, f.z - p.z); }
  shoot() { const p = this.p, a = Math.atan2(p.az, p.ax), w = p.weapon, add = (b, v, o) => this.shots.push({ x: p.x + Math.cos(b) * .75, z: p.z + Math.sin(b) * .75, vx: Math.cos(b) * v, vz: Math.sin(b) * v, r: .2, dmg: 1, kind: 'pip', life: 1.6, ...o });
    if (w === 'split') { for (const o of [-.24, 0, .24]) add(a + o, 18); p.fire = .115; } else if (w === 'rocket') { add(a, 20, { kind: 'rocket', dmg: 4, r: .42, seen: new Set() }); p.fire = .17; } else if (w === 'melon') { add(a, 12, { kind: 'melon', r: .34, life: .55 }); p.fire = .24; } else { add(a, 18); p.fire = .1; } this.say('shot', { w }); }
  die() { const p = this.p; if (p.dead > 0 || p.inv > 0 || p.shield > 0 || this.phase === 'clear' || this.phase === 'bossdown' || this.phase === 'gone') return false; p.dead = 1.7; p.weapon = ''; p.wt = p.blades = p.shoes = 0; p.firing = false; this.lives--; this.say('die', { x: p.x, z: p.z }); return true; }
  carryOn() { this.conts--; this.used++; this.lives = LIVES; this.phase = this.phase === 'over' ? 'fight' : this.phase; this.p.dead = 0; this.back(); }

  spawn(dt) { const alive = this.foes.reduce((n, f) => n + (f.k !== 'mine' && !f.lead), 0), room = this.room;
    if (this.queue.length && alive < room.cap && (this.squadIn -= dt) <= 0) { const s = this.queue.shift(), done = 1 - this.queue.length / this.total; this.squadIn = room.every * (1 - done * .5); if (!alive) this.squadIn *= .5; this.squad(s.k, s.n); }
    for (const q of this.pending) if ((q.t -= dt) <= 0) { const [x, z] = this.door(q.d), [dx, dz] = DIRS[q.d]; q.t = q.k === 'buzzer' ? .07 : .16; q.n--; const e = this.foe(q.k, x, z, { a: Math.atan2(-dz, -dx) }); if (q.k === 'snake') { let lead = e; for (let i = 1; i < 8; i++) lead = this.foe('snake', x + dx * i * .5, z + dz * i * .5, { lead }); } }
    this.pending = this.pending.filter(q => q.n > 0);
    if (room.kind === 'vault') return; const free = () => [this.r(-HX + 1, HX - 1), this.r(-HZ + 1, HZ - 1)], cash = room.kind === 'cash';
    if ((this.cashIn -= dt) <= 0) { this.cashIn = cash ? .75 : 2.3; this.item(this.pick(['cash', 'cash', 'cash', 'silver', 'silver', 'gold', 'gift', 'gift']), ...free()); }
    if ((this.powerIn -= dt) <= 0) { this.powerIn = room.kind === 'power' ? 4 : this.boss ? 7.5 : 8.5; let k = this.pick(POWERS); if (k === 'life' && this.rnd() < .6) k = 'split'; this.item(k, ...free()); }
    if (!this.boss && (this.keyIn -= dt) <= 0) { this.keyIn = this.key2 ? 9 : 1e9; this.key2 = false; this.item('key', ...free(), 10); } }

  // ---------- the other side ----------
  hurt(f, dmg, dx = 0, dz = 0) { if (f.k === 'mine' || f.gone) return; f.hp -= dmg; f.hit = .1; if (f.hp > 0) { const n = hyp(dx, dz) || 1, k = f.k === 'tank' ? .02 : .09; if (f.k !== 'gunner' && !f.lead) { f.x += dx / n * k; f.z += dz / n * k; } return this.say('tick', { x: f.x, z: f.z }); }
    if (f.k === 'popper' && !f.fuse) { f.hp = 1; f.fuse = .22; f.gone = false; return; } this.kill(f); }
  kill(f) { if (f.gone) return; f.gone = true; this.kills++; this.haul.kills++; this.pay(FOES[f.k].pts); this.say('kill', { x: f.x, z: f.z, k: f.k, pts: FOES[f.k].pts }); if (f.k === 'popper') this.ring(f.x, f.z, 8 + this.area * 2, 5.2, this.r(0, 1), 'shard'); }
  moveFoes(dt) { const p = this.p, live = p.dead <= 0, F = this.foes;
    for (const e of F) { if (e.gone) continue; e.t += dt; e.hit = Math.max(0, e.hit - dt); let dx = p.x - e.x, dz = p.z - e.z; const d = hyp(dx, dz) || 1; let v = e.v; if (!live) v *= .35;
      if (e.k === 'mine') { if (live && d < e.r + .26 && p.inv <= 0) { e.gone = true; this.say('boom', { x: e.x, z: e.z, r: 1.4 }); this.die(); } continue; }
      if (e.k === 'gunner') { e.cool -= dt; if (e.side) { e.x += Math.sign(clamp(p.x, -8, 8) - e.x) * Math.min(Math.abs(p.x - e.x), v * dt); } else e.z += Math.sign(clamp(p.z, -5.6, 5.6) - e.z) * Math.min(Math.abs(p.z - e.z), v * dt); if (e.cool <= 0 && live) { e.cool = 1.5 / this.speed; this.ball(e.x, e.z, e.side ? (e.s > 0 ? -Math.PI / 2 : Math.PI / 2) : e.s > 0 ? Math.PI : 0, 8); this.say('zap', { x: e.x, z: e.z }); } e.a = e.side ? (e.s > 0 ? -Math.PI / 2 : Math.PI / 2) : e.s > 0 ? Math.PI : 0; }
      else if (e.lead) { const L = e.lead; if (L.gone) e.lead = null; else { const lx = L.x - e.x, lz = L.z - e.z, l = hyp(lx, lz) || 1; if (l > .5) { e.x += lx / l * (l - .5); e.z += lz / l * (l - .5); } e.a = Math.atan2(lz, lx); } }
      else { let want = Math.atan2(dz, dx);
        if (!e.in) want = Math.abs(e.x) > HX - .3 ? (e.x > 0 ? Math.PI : 0) : Math.abs(e.z) > HZ - .3 ? (e.z > 0 ? -Math.PI / 2 : Math.PI / 2) : want;
        else if (e.k === 'snake') want += Math.sin(e.t * 2.6) * .9; else if (e.k === 'buzzer') want += Math.sin(e.t * 5 + e.off * 9) * .75; else if (e.k === 'orb') want += d < 4 ? Math.PI * .6 * Math.sign(e.off) : e.off * .6; else want += e.off * clamp(d * .16, 0, .95); // spread out and close in from the sides
        const turn = e.k === 'snake' ? 2.8 : e.k === 'buzzer' ? 5 : e.k === 'tank' ? 2 : 9, da = Math.atan2(Math.sin(want - e.a), Math.cos(want - e.a)); e.a += clamp(da, -turn * dt, turn * dt);
        if (e.k === 'popper') { if (!e.fuse && live && d < 1.9) e.fuse = .6; if (e.fuse) { e.fuse -= dt; v = 0; if (e.fuse <= 0) { this.kill(e); this.say('boom', { x: e.x, z: e.z, r: 1.1 }); continue; } } }
        if (e.k === 'tank') { e.cool -= dt; if (e.cool <= 0 && e.in && live) { e.cool = 2.1 / this.speed; this.ball(e.x, e.z, Math.atan2(dz, dx), 6.6, 'shell', .27); this.say('zap', { x: e.x, z: e.z }); } if (d < 3.5) v *= .5; }
        if (e.k === 'orb') { e.cool -= dt; if (e.cool <= 0 && e.in && live) { e.cool = 2.3 / this.speed; e.spin = (e.spin || 0) + .6; this.ring(e.x, e.z, 4, 5.4, e.spin); this.say('zap', { x: e.x, z: e.z }); } }
        e.x += Math.cos(e.a) * v * dt; e.z += Math.sin(e.a) * v * dt; }
      if (Math.abs(e.x) < HX - .45 && Math.abs(e.z) < HZ - .45) e.in = true; if (e.in && !e.lead && e.k !== 'gunner') { e.x = clamp(e.x, -HX + .4, HX - .4); e.z = clamp(e.z, -HZ + .4, HZ - .4); }
      if (live && hyp(p.x - e.x, p.z - e.z) < e.r + .27) { if (p.shield > 0) this.hurt(e, dt * 40, e.x - p.x, e.z - p.z); else if (p.inv <= 0) { this.die(); if (e.hp <= 1) this.kill(e); } } }
    for (let i = 0; i < F.length; i++) { const a = F[i]; if (a.k === 'snake' || a.k === 'mine' || a.k === 'gunner' || a.gone) continue; for (let j = i + 1; j < F.length; j++) { const b = F[j]; if (b.k === 'snake' || b.k === 'mine' || b.k === 'gunner' || b.gone) continue; const x = b.x - a.x, z = b.z - a.z, m = (a.r + b.r) * .95, q = x * x + z * z; if (q > m * m || q < 1e-6) continue; const l = Math.sqrt(q), s = (m - l) / l * .3, ka = b.r / (a.r + b.r), kb = 1 - ka; a.x -= x * s * ka; a.z -= z * s * ka; b.x += x * s * kb; b.z += z * s * kb; } }
    this.foes = F.filter(f => !f.gone);
    if (p.blades > 0 && live) { const n = 4; for (let i = 0; i < n; i++) { const a = this.t * 6 + i / n * TAU, x = p.x + Math.cos(a) * 1.55, z = p.z + Math.sin(a) * 1.55; for (const f of this.foes) if (hyp(f.x - x, f.z - z) < f.r + .38) this.hurt(f, dt * 45, x - p.x, z - p.z); this.boss?.touch(x, z, .38, dt * 12); } } }
  blast(x, z, r, dmg) { this.say('boom', { x, z, r, mine: true }); for (const f of this.foes) if (hyp(f.x - x, f.z - z) < r + f.r) this.hurt(f, dmg, f.x - x, f.z - z); this.boss?.touch(x, z, r, dmg); }
  moveShots(dt) { for (const s of this.shots) { s.x += s.vx * dt; s.z += s.vz * dt; s.life -= dt;
      const wall = Math.abs(s.x) > HX + .1 || Math.abs(s.z) > HZ + .1; if (s.kind === 'melon' && (s.life <= 0 || wall)) { s.life = 0; this.blast(clamp(s.x, -HX, HX), clamp(s.z, -HZ, HZ), 1.75, 5); continue; } if (wall) { s.life = 0; this.say('spark', { x: s.x, z: s.z }); continue; }
      for (const f of this.foes) { if (f.k === 'mine' || f.gone || s.seen?.has(f)) continue; const x = f.x - s.x, z = f.z - s.z, m = f.r + s.r; if (x * x + z * z > m * m) continue; if (s.kind === 'melon') { s.life = 0; this.blast(s.x, s.z, 1.75, 5); break; } this.hurt(f, s.dmg, s.vx, s.vz); if (s.seen) s.seen.add(f); else { s.life = 0; break; } }
      if (s.life > 0 && this.boss && !this.boss.dead && !s.seen?.has(this.boss)) { const h = this.boss.touch(s.x, s.z, s.r, s.kind === 'melon' ? 0 : s.dmg); if (h) { if (s.kind === 'melon') this.blast(s.x, s.z, 1.75, 5); if (h === 2) this.say('clank', { x: s.x, z: s.z }); s.life = 0; } } }
    this.shots = this.shots.filter(s => s.life > 0); }
  moveBalls(dt) { const p = this.p; for (const b of this.balls) { b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt; if (Math.abs(b.x) > HX || Math.abs(b.z) > HZ) b.life = 0; else if (p.dead <= 0 && hyp(b.x - p.x, b.z - p.z) < b.r + .26) { if (p.shield > 0) { b.life = 0; this.say('clank', { x: b.x, z: b.z }); } else if (this.die()) b.life = 0; } } this.balls = this.balls.filter(b => b.life > 0); }
  dangers(dt) { const p = this.p, live = p.dead <= 0; for (const m of this.marks) { m.t += dt; if (m.t >= m.wait && !m.done) { m.done = true; this.say('boom', { x: m.x, z: m.z, r: m.r }); if (live && hyp(m.x - p.x, m.z - p.z) < m.r + .15) this.die(); } } this.marks = this.marks.filter(m => !m.done);
    for (const b of this.beams) { b.t += dt; b.a += b.turn * dt; if (b.t > b.warn && live) { const x = p.x - b.x, z = p.z - b.z, along = x * Math.cos(b.a) + z * Math.sin(b.a), side = Math.abs(-x * Math.sin(b.a) + z * Math.cos(b.a)); if (along > 0 && side < .22 + .2) this.die(); } } this.beams = this.beams.filter(b => b.t < b.warn + b.on); }
  moveItems(dt) { const p = this.p; for (const o of this.items) { o.age += dt; o.life -= dt; if (this.phase === 'clear' && o.life < .5) o.life = .5; if (p.dead <= 0 && hyp(o.x - p.x, o.z - p.z) < .85) { o.life = -1; this.take(o); } } this.items = this.items.filter(o => o.life > 0); }
  take(o) { const p = this.p, k = o.k; if (MONEY[k]) { this.pay(MONEY[k]); if (k === 'gift') this.haul.gifts[o.prize]++; else this.haul[k]++; } else if (WEAPONS[k]) { p.weapon = k; p.wt = WEAPONS[k].secs; p.fire = 0; } else if (k === 'blades') p.blades = 12; else if (k === 'shield') p.shield = 8; else if (k === 'shoes') p.shoes = 13; else if (k === 'life') this.lives++; else if (k === 'key') { this.keys++; this.pay(2000); } else if (k === 'boom') { for (const f of [...this.foes]) if (f.k !== 'mine') { f.fuse = 1; f.hp = 0; this.kill(f); } this.foes = this.foes.filter(f => !f.gone && f.k !== 'mine'); this.balls.length = 0; this.boss?.touch(0, 0, 99, 14); }
    this.say('take', { k, x: o.x, z: o.z, n: MONEY[k] || 0, prize: o.prize }); }
}

// ---------- the bosses ----------
// A boss is a set of parts. Only the parts of the current stage can be hurt; the rest just goes clank. When a stage's parts are gone the next stage begins.
export const BOSSES = {
  croc: { name: 'Colonel Crunch', parts: [['armL', .7, 70], ['armR', .7, 70], ['chest', 1.05, 110], ['head', .85, 110]], stages: [[0, 1], [2], [3]], pts: 100000 },
  tiki: { name: 'The Big Tiki', parts: [...Array.from({ length: 8 }, (_, i) => ['plate' + i, .55, 24]), ['mask', 1.35, 240]], stages: [[0, 1, 2, 3, 4, 5, 6, 7], [8]], pts: 150000 },
  twins: { name: 'Zig and Zag', parts: [['zig', .85, 230], ['zag', .85, 230]], stages: [[0, 1]], pts: 200000 },
  host: { name: 'The Host', parts: [['gloveL', .75, 85], ['gloveR', .75, 85], ['wheel', 1.15, 160], ['pod', 1, 150]], stages: [[0, 1], [2], [3]], pts: 500000 } };
class Boss {
  constructor(g, kind) { const b = BOSSES[kind]; this.g = g; this.kind = kind; this.name = b.name; this.x = 0; this.z = -3; this.a = Math.PI / 2; this.t = 0; this.tx = 0; this.tz = -2; this.vx = 2; this.vz = 1.4; this.stage = 0; this.cool = 1.5; this.cool2 = 4; this.addIn = 6; this.mode = ''; this.mt = 0; this.dead = false; this.spin = 0; this.stages = b.stages; this.pts = b.pts;
    this.parts = b.parts.map(([id, r, hp]) => ({ id, r, hp, max: hp, x: 0, z: 0, on: true, hit: 0, out: 0 })); if (kind === 'twins') this.parts.forEach((p, i) => { p.bx = i ? 5.2 : -5.2; p.bz = -1.5; p.x = p.bx; p.z = p.bz + 1; p.mode = 'sway'; p.cool = 1.5 + i * 1.3; p.up = 1; }); this.place(); }
  get left() { return this.parts.reduce((s, p) => s + Math.max(0, p.hp), 0) / this.parts.reduce((s, p) => s + p.max, 0); }
  live(p) { return p.on && this.stages[this.stage]?.includes(this.parts.indexOf(p)); }
  get core() { return this.kind === 'croc' ? (this.stage < 2 ? 1.25 : .9) : this.kind === 'tiki' ? 1.35 : this.kind === 'host' ? 1.3 : 0; }
  place() { const c = Math.cos(this.a), s = Math.sin(this.a), put = (p, f, l) => { p.x = this.x + c * f - s * l; p.z = this.z + s * f + c * l; }; const P = this.parts;
    if (this.kind === 'croc') { put(P[0], .45, -1.65); put(P[1], .45, 1.65); put(P[2], .35, 0); put(P[3], .3, 0); }
    if (this.kind === 'tiki') { P.forEach((p, i) => { if (i === 8) { p.x = this.x; p.z = this.z; } else { const a = this.spin + i / 8 * TAU; p.x = this.x + Math.cos(a) * 2.35; p.z = this.z + Math.sin(a) * 2.35; } }); }
    if (this.kind === 'host') { for (const i of [0, 1]) if (P[i].mode !== 'punch') put(P[i], .8, i ? 1.9 : -1.9); put(P[2], .7, 0); put(P[3], 0, 0); } }
  touch(x, z, r, dmg) { if (this.dead || this.g.phase !== 'fight') return 0; let hit = 0; for (const p of this.parts) if (p.on && hyp(p.x - x, p.z - z) < p.r + r) { if (this.live(p)) { hit = 1; p.hp -= dmg; if (dmg) p.hit = .1; if (p.hp <= 0) this.lose(p); if (r < 1) break; } else hit ||= 2; } if (!hit && this.core && hyp(this.x - x, this.z - z) < (this.stage && this.kind !== 'tiki' ? .4 : this.core) + r) hit = 2; return hit; }
  lose(p) { const g = this.g; p.on = false; g.pay(10000); g.say('part', { x: p.x, z: p.z, id: p.id }); for (let i = 0; i < 3; i++) g.item(g.pick(['cash', 'gold', 'silver', 'gift']), clamp(p.x + g.r(-1.6, 1.6), -HX + .7, HX - .7), clamp(p.z + g.r(-1.6, 1.6), -HZ + .7, HZ - .7), 8);
    if (this.stages[this.stage].some(i => this.parts[i].on)) return; this.stage++; this.mode = ''; this.mt = 0; this.cool = 1.2; this.cool2 = 2.5; g.beams.length = 0; if (this.stage >= this.stages.length) { this.dead = true; g.pay(this.pts); g.say('bossdown', { x: this.x, z: this.z, name: this.name, kind: this.kind }); } else g.say('stage', { n: this.stage }); }
  toward(tx, tz, v, dt) { const dx = tx - this.x, dz = tz - this.z, d = hyp(dx, dz); if (d < .1) return true; const k = Math.min(1, v * dt / d); this.x += dx * k; this.z += dz * k; return d < .3; }
  face(a, k, dt) { const d = Math.atan2(Math.sin(a - this.a), Math.cos(a - this.a)); this.a += clamp(d, -k * dt, k * dt); }
  adds(k, n, every) { const g = this.g; if (g.foes.length < g.room.cap) { this.addIn = every; g.squad(k, n); } }
  step(dt) { if (this.dead) return; const g = this.g, p = g.p, live = p.dead <= 0; this.t += dt; for (const q of this.parts) q.hit = Math.max(0, q.hit - dt); this.cool -= dt; this.cool2 -= dt; this.addIn -= dt; this.mt -= dt; const aim = Math.atan2(p.z - this.z, p.x - this.x); this[this.kind](dt, g, p, aim, live); this.place();
    if (live && p.inv <= 0 && p.shield <= 0) { if (this.core && hyp(p.x - this.x, p.z - this.z) < this.core + .2) g.die(); else for (const q of this.parts) if (q.on && !(this.kind === 'twins' && q.up > .75) && hyp(q.x - p.x, q.z - p.z) < q.r + .15) { g.die(); break; } } }
  croc(dt, g, p, aim, live) { const s = this.stage; this.face(aim, s === 2 ? 2.4 : 1.1, dt); if (this.mode !== 'beam') { if (this.toward(this.tx, this.tz, s === 2 ? 3.4 : 1.7, dt)) { this.tx = clamp(p.x + g.r(-3, 3), -6.5, 6.5); this.tz = clamp(p.z + g.r(-3, 3), -4.4, 4.4); } }
    if (!live) return; if (s === 0 && this.cool <= 0) { const arms = this.parts.slice(0, 2).filter(q => q.on), q = arms[(this.n = (this.n || 0) + 1) % arms.length]; for (const o of [-.22, 0, .22]) g.ball(q.x, q.z, Math.atan2(p.z - q.z, p.x - q.x) + o, 6.4, 'shell', .26); g.say('zap', { x: q.x, z: q.z, big: 1 }); this.cool = arms.length > 1 ? .95 : .75; }
    if (s === 1) { if (this.cool <= 0) { g.ring(this.x, this.z, 14, 5, g.r(0, 1)); g.say('zap', { x: this.x, z: this.z, big: 1 }); this.cool = 1.7; } }
    if (s >= 1) { if (this.mode === 'beam') { for (const b of g.beams) { b.x = this.x; b.z = this.z; } if (this.mt <= 0) { this.mode = ''; this.cool2 = 3; } } else if (this.cool2 <= 0) { this.mode = 'beam'; this.mt = 2.2; const w = g.rnd() < .5 ? 1 : -1; for (const o of s === 2 ? [-.5, .5] : [0]) g.beams.push({ x: this.x, z: this.z, a: aim + o - w * .7, turn: w * .85, t: 0, warn: .7, on: 1.5 }); g.say('beam'); } if (s === 2 && this.cool <= 0) { for (const o of [-.4, -.2, 0, .2, .4]) g.ball(this.x, this.z, aim + o, 6.2); this.cool = 1.5; g.say('zap', { x: this.x, z: this.z }); } }
    if (this.addIn <= 0) this.adds('clubber', 5, 5.5); }
  tiki(dt, g, p, aim, live) { const s = this.stage, m = s ? 5.6 : 6, n = s ? 5 : 3.4, low = s && this.parts[8].hp < 120; this.spin += dt * (1 + (8 - this.parts.filter(q => q.on).length) * .22);
    if (this.mode === 'aim') { if (this.mt <= 0) { this.mode = 'rush'; this.vx = Math.cos(aim) * 11; this.vz = Math.sin(aim) * 11; g.say('rush'); } } else { const k = this.mode === 'rush' ? 1 : s ? (low ? 1.9 : 1.5) : 1; this.x += this.vx * dt * k; this.z += this.vz * dt * k; let wall = false; if (Math.abs(this.x) > m) { this.x = Math.sign(this.x) * m; this.vx *= -1; wall = true; } if (Math.abs(this.z) > n) { this.z = Math.sign(this.z) * n; this.vz *= -1; wall = true; } if (wall && this.mode === 'rush') { this.mode = ''; const a = Math.atan2(this.vz, this.vx); this.vx = Math.cos(a) * 2.4; this.vz = Math.sin(a) * 2.4; g.ring(this.x, this.z, low ? 20 : 15, 5.4, g.r(0, 1)); g.say('slam', { x: this.x, z: this.z }); this.cool2 = low ? 2 : 3.2; } }
    this.a = Math.PI / 2; if (!live) return; if (!s) { if (this.cool <= 0) { const on = this.parts.slice(0, 8).filter(q => q.on); for (let i = 0; i < Math.min(3, on.length); i++) { const q = g.pick(on); g.ball(q.x, q.z, Math.atan2(p.z - q.z, p.x - q.x), 5.8); } g.say('zap', { x: this.x, z: this.z }); this.cool = 1.15; } if (this.cool2 <= 0) { g.ring(this.x, this.z, 10, 4.6, this.spin, 'shard'); this.cool2 = 4; } }
    else { if (this.cool2 <= 0 && !this.mode) { this.mode = 'aim'; this.mt = .65; g.say('beam'); } if (this.cool <= 0 && !this.mode) { for (const o of [-.3, 0, .3]) g.ball(this.x, this.z, aim + o, 6.6, 'shell', .26); this.cool = low ? .8 : 1.1; g.say('zap', { x: this.x, z: this.z, big: 1 }); } }
    if (this.addIn <= 0) this.adds(g.rnd() < .5 ? 'buzzer' : 'clubber', 6, 6); }
  twins(dt, g, p, aim, live) { const alone = this.parts.filter(q => q.on).length === 1; for (const q of this.parts) { if (!q.on) continue; q.cool -= dt; q.mt = (q.mt || 0) - dt; const k = 1 - Math.exp(-3 * dt), go = (x, z, v) => { const dx = x - q.x, dz = z - q.z, d = hyp(dx, dz) || 1, m = Math.min(d, v * dt); q.x += dx / d * m; q.z += dz / d * m; return d < .25; };
      if (q.mode === 'sway') { const a = Math.atan2(p.z - q.bz, p.x - q.bx), r = 2.3; go(q.bx + Math.cos(a) * r + Math.sin(this.t * 2 + q.bx) * 1.2, q.bz + Math.sin(a) * r + Math.cos(this.t * 1.6 + q.bx) * 1, 4.5); q.up += (1 - q.up) * k;
        if (q.cool <= 0 && live) { q.n = (q.n || 0) + 1; if (q.n % 3) { const b = Math.atan2(p.z - q.z, p.x - q.x), m = alone ? 4 : 2; for (let i = -m; i <= m; i++) g.ball(q.x, q.z, b + i * .2, 6.2, 'spit', .24); g.say('zap', { x: q.x, z: q.z, big: 1 }); q.cool = alone ? .95 : 1.7; } else { q.mode = 'aim'; q.mt = alone ? .5 : .7; q.lx = p.x; q.lz = p.z; g.mark(p.x, p.z, 1.25, q.mt + .22); g.say('beam'); } } }
      else if (q.mode === 'aim') { if (q.mt <= .15) q.mode = 'lunge'; } else if (q.mode === 'lunge') { q.up = Math.max(0, q.up - dt * 5); if (go(q.lx, q.lz, 26)) { q.mode = 'down'; q.mt = alone ? .55 : .85; if (alone) g.ring(q.x, q.z, 10, 5, g.r(0, 1), 'shard'); } } else if (q.mode === 'down') { if (q.mt <= 0) { q.mode = 'sway'; q.cool = alone ? .5 : 1; } } }
    if (this.addIn <= 0) this.adds(g.rnd() < .6 ? 'buzzer' : 'popper', alone ? 4 : 6, 6.5); }
  host(dt, g, p, aim, live) { const s = this.stage; this.face(aim, 1.6, dt); const v = s === 2 ? 4.6 : s === 1 ? 1.8 : 2.2; if (this.mode !== 'wheel' && this.toward(this.tx, this.tz, v, dt)) { this.tx = g.r(-6, 6); this.tz = g.r(-4.2, 4.2); if (hyp(this.tx - p.x, this.tz - p.z) < 3) { this.tx = -p.x * .6; this.tz = -p.z * .6; } }
    if (s === 0) { for (const q of this.parts.slice(0, 2)) if (q.on && q.mode === 'punch') { q.mt -= dt; if (q.mt > .9) { q.x += q.vx * dt * .02; } else if (q.mt > 0) { q.x = clamp(q.x + q.vx * dt, -HX + .5, HX - .5); q.z = clamp(q.z + q.vz * dt, -HZ + .5, HZ - .5); } else { const dx = this.x - q.x, dz = this.z - q.z, d = hyp(dx, dz); q.x += dx / d * 9 * dt; q.z += dz / d * 9 * dt; if (d < 2.1) q.mode = ''; } }
      if (live && this.cool2 <= 0) { const q = g.pick(this.parts.slice(0, 2).filter(o => o.on && o.mode !== 'punch')); if (q) { const a = Math.atan2(p.z - q.z, p.x - q.x); q.mode = 'punch'; q.mt = 1.45; q.vx = Math.cos(a) * 12.5; q.vz = Math.sin(a) * 12.5; g.say('rush'); } this.cool2 = 1.5; } if (live && this.cool <= 0) { for (const o of [-.35, 0, .35]) g.ball(this.x, this.z, aim + o, 6.2); g.say('zap', { x: this.x, z: this.z }); this.cool = 1.3; } }
    else if (live && s === 1) { if (this.mode !== 'wheel' && this.cool2 <= 0) { this.mode = 'wheel'; this.act = g.pick(['spiral', 'gifts', 'gang', 'lasers'].filter(a => a !== this.act)); this.mt = 1 + 2.6; this.sp = 0; g.say('wheel', { act: this.act }); }
      if (this.mode === 'wheel') { if (this.mt < 2.6) { this.sp -= dt; const fresh = !this.fired; if (this.act === 'spiral' && this.sp <= 0) { this.sp = .09; this.sa = (this.sa || 0) + .33; for (const o of [0, TAU / 3, TAU * 2 / 3]) g.ball(this.x, this.z, this.sa + o, 5.2, 'shard'); } if (this.act === 'gifts' && this.sp <= 0) { this.sp = .3; g.mark(clamp(p.x + g.r(-2.4, 2.4), -HX + 1, HX - 1), clamp(p.z + g.r(-2.4, 2.4), -HZ + 1, HZ - 1), 1.25, .95); } if (fresh && this.act === 'gang') { g.squad('clubber', 7); g.squad('popper', 2); } if (fresh && this.act === 'lasers') { const a = g.r(0, TAU), w = g.rnd() < .5 ? .75 : -.75; for (let i = 0; i < 4; i++) g.beams.push({ x: this.x, z: this.z, a: a + i * TAU / 4, turn: w, t: 0, warn: .75, on: 1.8 }); g.say('beam'); } this.fired = true; } if (this.mt <= 0) { this.mode = ''; this.fired = false; this.cool2 = 1.3; } }
      else if (this.cool <= 0) { for (const o of [-.15, .15]) g.ball(this.x, this.z, aim + o, 6.8, 'shell', .26); g.say('zap', { x: this.x, z: this.z }); this.cool = .8; } }
    else if (live && s === 2) { if (this.cool <= 0) { for (const o of [-.4, -.2, 0, .2, .4]) g.ball(this.x, this.z, aim + o, 6.6); g.say('zap', { x: this.x, z: this.z }); this.cool = 1; } if (this.cool2 <= 0) { g.ring(this.x, this.z, 16, 4.8, g.r(0, 1), 'shard'); for (let i = 0; i < 3; i++) g.mark(clamp(p.x + g.r(-2, 2), -HX + 1, HX - 1), clamp(p.z + g.r(-2, 2), -HZ + 1, HZ - 1), 1.2, .95); this.cool2 = 2.6; } }
    if (this.addIn <= 0 && s !== 1) this.adds('clubber', 5, 7); }
}
