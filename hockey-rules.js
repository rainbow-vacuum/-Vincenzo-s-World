// Vincenzo's ice hockey: the match itself. No drawing in here, only rules, so whole games can be tested by themselves. Nothing in here rolls dice: who wins the puck is decided by where you are and when you press.
// The rink lies flat: x across, z along. Your team shoots at the goal at -z. Skaters: 0 you, 1 Vincenzo, 2 and 3 the rivals. Keepers: 4 yours, 5 theirs.
export const W = 8.5, L = 16, CORNER = 4.5, LINE = 12.6, MOUTH = 1.75, NET = 1.3, CARRY = 1.12;
export const SWEET = [.6, .86], LONG = 1.12, WIND = .85, EDGE = 1.42; // a slap shot: let go inside SWEET for a perfect one, hold longer than LONG and you fluff it. WIND: seconds to wind all the way up. EDGE: how far from the middle of the goal you can aim
// Every team is a different puzzle. habit: what its skaters do to stop you. tell: how long they show it first. every: how long one of them rests after it. press: how long one must stay on your puck to take it.
// keeper.kind: flop (follows the puck too far), big (fills the goal, but hard shots knock snow off him), rush (comes out at you), swing (sways to his own beat and never looks at the puck)
export const TEAMS = [
  { name: 'The Waddlers', one: 'penguin', periods: 2, secs: 35, speed: 5.4, draw: .55, press: .75, habit: 'slide', tell: .7, every: 3.8, tough: 1.3, block: .55, keeper: { kind: 'flop', speed: 2, reach: 1 }, ours: 2.5, aim: 1.3, patience: 1.9, wind: .65 },
  { name: 'The Meltdowns', one: 'snowman', periods: 2, secs: 38, speed: 5, draw: .45, press: .65, habit: 'snow', tell: .7, every: 4.4, tough: 1.3, block: .75, keeper: { kind: 'big', speed: 1.2, reach: 1.36 }, ours: 2.4, aim: 1.42, patience: 1.6, wind: .6 },
  { name: 'The Fluffy Yetis', one: 'yeti', periods: 2, secs: 40, speed: 6.8, draw: .36, press: .5, habit: 'stomp', tell: .65, every: 3.6, tough: .9, block: .7, keeper: { kind: 'rush', speed: 2.7, reach: 1.05 }, ours: 2.3, aim: 1.52, patience: 1.3, wind: .55 },
  { name: 'The Woolly Bullies', one: 'mammoth', periods: 3, secs: 32, speed: 6.4, draw: .28, press: .55, habit: 'both', tell: .62, every: 3.3, tough: 0, dizzy: .8, block: .85, keeper: { kind: 'swing', speed: 0, reach: 1.3 }, ours: 2.3, aim: 1.6, patience: 1.2, wind: .5 },
];
export const GAMES = TEAMS;
export const legend = q => ({ ...q, speed: q.speed * 1.07, tell: q.tell * .8, every: q.every * .8, draw: q.draw * .6, press: q.press * .85, wind: q.wind * .8, patience: q.patience * .8, ours: q.ours * .95, keeper: { ...q.keeper, speed: q.keeper.speed * 1.15 } }); // the Legend run: the same habits, shown for a shorter time
export const starsFor = g => Math.max(0, Math.min(3, g.us - g.them)); // win by 1, 2 or 3
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const spots = [[0, 1.6], [-3.4, 4.2], [0, -1.6], [1, -5]];
export const aimAt = (steer, keeperX) => Math.abs(steer) > .2 ? clamp(steer * 1.7, -EDGE, EDGE) : keeperX > 0 ? -.8 : .8; // a first-time shot or a GOAT shot goes as far to the side as you push the stick. With the stick in the middle it goes a little to the side the keeper left open
export const quickAt = (steer, keeperX) => Math.abs(steer) > .3 ? Math.sign(steer) : keeperX > 0 ? -.8 : .8, SWEEP = 3, WIDE = 2, SWING = 3.3; // a quick tap never finds the corner. For the corners you wind up: the stick then slides your aim along the goal line at SWEEP a second, as far as WIDE, which is past the post
export const power = w => w > LONG ? ['weak', 14] : w >= SWEET[0] && w <= SWEET[1] ? ['perfect', 29] : w < .2 ? ['quick', 19] : ['slap', 20 + Math.min(w, 1) * 5]; // how good a shot is for how long you held the button

export function begin(level, o = {}) { const base = TEAMS[level], q = o.legend ? legend(base) : base, shoot = o.mode === 'shoot';
  const g = { level, q, mode: o.mode || 'match', legend: !!o.legend, period: 1, periods: shoot ? 1 : q.periods, left: shoot ? 8 : q.secs, us: 0, them: 0, meter: o.meter || 0, extra: false, phase: 'face', wait: shoot ? 1.2 : 1.8, t: 0, events: [], balls: [], piles: [], habit: 2, turn: 0, shows: 0, was: false, early: false, drop: 0, gg: 0, keep: { reach: shoot ? Math.min(q.keeper.reach, 1.15) : q.keeper.reach, out: 0, ph: 0 },
    stats: { shots: [0, 0], saves: [0, 0], mine: 0, one: 0, perfect: 0, givego: 0, gold: 0, checks: 0, steals: 0, fakes: 0, draws: 0 }, puck: { x: 0, z: 0, vx: 0, vz: 0, owner: null, gold: false, from: null, aimed: null, how: '' },
    all: Array.from({ length: 6 }, (_, i) => ({ i, team: [0, 0, 1, 1, 0, 1][i], keeper: i > 3, out: shoot && i > 0 && i < 5, x: 0, z: 0, vx: 0, vz: 0, dx: 0, dz: 0, stun: 0, cool: 0, dash: 0, rest: 0, had: 0, swing: 0, mood: 0, max: i === 0 ? 7.4 : i === 1 ? 7 : q.speed })) }; line(g); return g; }
export function line(g) { g.all.forEach((s, i) => { [s.x, s.z] = i < 4 ? spots[i] : [0, i === 4 ? LINE - .55 : .55 - LINE]; if (s.out) s.x = 40 + i * 3; Object.assign(s, { vx: 0, vz: 0, dx: 0, dz: s.team ? 1 : -1, stun: 0, cool: 0, dash: 0, rest: 0, had: 0, swing: 0, mode: '', mt: 0, what: '', aim: null, press: 0, ready: 1.2 + (i === 3 ? 1.4 : 0), tired: 1, wind: 0, spin: 0, dk: 0, poke: 0, pk: 0, oneT: 0, hot: 0, ice: 0, ax: 0, late: 0, got: false, hits: null, lag: 0 }); });
  Object.assign(g.puck, { x: 0, z: 0, vx: 0, vz: 0, owner: null, gold: false, from: null, aimed: null, how: '' }); g.balls.length = 0; g.keep.out = 0; g.early = false; g.habit = 2;
  if (g.mode === 'shoot') { const you = g.all[0]; you.x = 0; you.z = 3.2; g.puck.owner = you; g.puck.z = 3.2 - CARRY; } }
const say = (g, k, s, o) => g.events.push({ k, s, o });
const fill = (g, n) => { g.meter = Math.min(1, g.meter + n * (g.legend ? .7 : 1)); };

function walls(o, r, bounce) { // the boards, with round corners; returns true on a hit
  const ax = Math.abs(o.x), az = Math.abs(o.z), cx = W - CORNER, cz = L - CORNER; let nx = 0, nz = 0, over = 0;
  if (ax > cx && az > cz) { const d = Math.hypot(ax - cx, az - cz); if (d > CORNER - r) { over = d - CORNER + r; nx = (ax - cx) / d; nz = (az - cz) / d; } } else if (ax > W - r) { over = ax - W + r; nx = 1; } else if (az > L - r) { over = az - L + r; nz = 1; }
  if (!over) return false; nx *= Math.sign(o.x); nz *= Math.sign(o.z); o.x -= nx * over; o.z -= nz * over; const v = o.vx * nx + o.vz * nz; if (v > 0) { o.vx -= nx * v * (1 + bounce); o.vz -= nz * v * (1 + bounce); } return v > 2; }
function nets(o, r, bounce) { // the goals are solid boxes from the sides and from behind
  const s = Math.sign(o.z) || 1, mid = LINE + NET / 2, hx = MOUTH + .16 + r, hz = NET / 2 + r, x = o.x, z = o.z * s - mid; if (Math.abs(x) >= hx || Math.abs(z) >= hz) return false;
  if (hx - Math.abs(x) < hz - Math.abs(z)) { o.x = Math.sign(x) * hx; o.vx = Math.sign(x) * Math.abs(o.vx) * bounce; } else { const q = Math.sign(z) || 1; o.z = (mid + q * hz) * s; o.vz = q * s * Math.abs(o.vz) * bounce; } return true; }

function send(g, s, tx, tz, speed, gold = false, aimed = null) { const p = g.puck, d = Math.hypot(tx - p.x, tz - p.z) || 1; p.owner = null; p.vx = (tx - p.x) / d * speed; p.vz = (tz - p.z) / d * speed; p.gold = gold; p.from = s; p.aimed = aimed; p.how = ''; s.cool = .45; s.had = 0; s.swing = 1; s.wind = 0; s.got = false; if (s.mode === 'wind') s.mode = ''; if (!s.keeper) { s.dx = p.vx / speed; s.dz = p.vz / speed; } }
function shoot(g, s, x, how, speed) { send(g, s, x, (s.team ? 1 : -1) * (LINE + .3), speed, how === 'gold'); g.puck.how = how; g.stats.shots[s.team]++; say(g, how === 'gold' ? 'gold' : 'shot', s, how); }
function pass(g, s, to) { const d = far(s, to), v = clamp(d * 1.7, 10, 15), t = d / v; send(g, s, to.x + to.vx * t * .8, to.z + to.vz * t * .8, v, false, to); say(g, 'pass', s, to); if (s.i === 0 && to.i === 1) g.gg = 3; }
function loose(g, by, from, push) { const p = g.puck; p.owner = null; p.from = by; p.aimed = null; p.gold = false; p.how = ''; from.had = 0; from.cool = .75; from.wind = 0; if (from.mode === 'wind') from.mode = ''; const d = far(by, from) || 1; p.vx = (from.x - by.x) / d * push + by.vx * .4; p.vz = (from.z - by.z) / d * push + by.vz * .4; }
function take(g, s, from) { const p = g.puck; p.owner = s; p.aimed = null; p.gold = false; p.from = s; s.had = 0; s.got = false; from.had = 0; from.cool = .8; from.wind = 0; if (from.mode === 'wind') from.mode = ''; for (const o of g.all) o.press = 0; } // the puck changes hands
function bump(g, by, o, stun, push) { const d = far(by, o) || 1; if (g.puck.owner === o) loose(g, by, o, 5); o.stun = stun; o.wind = 0; o.vx = (o.x - by.x) / d * push; o.vz = (o.z - by.z) / d * push; say(g, 'bump', by, o); } // somebody gets knocked over
const clear = (g, a, b) => { let best = 9; for (const o of g.all) if (o.team !== a.team && !o.keeper && !o.out) { const vx = b.x - a.x, vz = b.z - a.z, l = vx * vx + vz * vz || 1, t = clamp(((o.x - a.x) * vx + (o.z - a.z) * vz) / l, .1, 1); best = Math.min(best, Math.hypot(a.x + vx * t - o.x, a.z + vz * t - o.z)); } return best; }; // how much room a pass has
const toward = (s, t) => { if (Math.abs(s.z) > LINE - .3 && Math.abs(s.x) < MOUTH + 1 && Math.abs(t.z) < Math.abs(s.z) - .5) t = { x: (s.x >= 0 ? 1 : -1) * (MOUTH + 1.8), z: s.z }; /* behind a goal: go around it, not through it */ const x = t.x - s.x, z = t.z - s.z, d = Math.hypot(x, z), k = d < .15 ? 0 : Math.min(1, d / 1.2); return [x / (d || 1) * k, z / (d || 1) * k]; };
const face = (s, o) => { const d = far(s, o) || 1; s.dx = (o.x - s.x) / d; s.dz = (o.z - s.z) / d; };

function start(g, s, what, target) { s.mode = 'tell'; s.what = what; s.mt = g.q.tell; s.aim = target; g.habit = 1.3; say(g, 'tell', s, what); } // a rival shows what it is about to do
function fire(g, s) { const q = g.q, o = s.aim; s.mode = ''; s.ready = q.every;
  if (s.what === 'slide') { const tx = o.x + o.vx * .18 - s.x, tz = o.z + o.vz * .18 - s.z, d = Math.hypot(tx, tz) || 1; s.dx = tx / d; s.dz = tz / d; s.vx = s.dx * 13.5; s.vz = s.dz * 13.5; s.mode = 'slide'; s.mt = 2.6; s.hits = []; say(g, 'slide', s); } // straight at where you were: turn or spin and it slides past
  else if (s.what === 'throw') { const d = far(s, o) || 1; g.balls.push({ x: s.x, z: s.z, fx: s.x, fz: s.z, tx: o.x + o.vx * .12, tz: o.z + o.vz * .12, t: 0, T: Math.max(.45, d / 12) }); s.swing = 1; say(g, 'throw', s); }
  else { if (q.habit === 'stomp') s.tired -= .3; say(g, 'stomp', s); for (const a of g.all) if (!a.team && !a.keeper && !a.out && far(s, a) < 3.3) { if (a.spin > 0) { fill(g, .06); g.stats.fakes++; say(g, 'fake', a, s); } else bump(g, s, a, .8, 8); } } }

function rival(g, s, dt) { // one of their skaters: returns the direction to skate
  const p = g.puck, own = p.owner, q = g.q, mate = g.all[5 - s.i], you = g.all[0], vin = g.all[1], goal = { x: 0, z: LINE }; let t;
  if (s.mode === 'tell') { if (s.aim) face(s, s.aim); s.mt -= dt; if (s.mt <= 0) fire(g, s); return [0, 0]; }
  if (s.mode === 'pant') { s.mt -= dt; if (s.mt <= 0) { s.mode = ''; s.tired = 1; } }
  if (own === s) { if (s.mode === 'wind') { s.mt -= dt; if (s.mt <= 0) shoot(g, s, s.aimX, 'shot', 20); return [s.dx * .35, s.dz * .35]; } // the stick goes up before every shot: poke it away now
    const near = far(s, goal), foe = vin.out || far(you, p) < far(vin, p) ? you : vin, open = Math.abs(s.z) < LINE - .6;
    if (open && s.z > 1 && s.mode === '' && (near < 6 && s.had > .5 || near < 10.5 && s.had > q.patience)) { const k = g.all[4]; s.mode = 'wind'; s.mt = q.wind; s.aimX = (Math.abs(k.x) < .05 ? g.turn++ % 2 ? 1 : -1 : k.x > 0 ? -1 : 1) * q.aim; say(g, 'aim', s); return [0, 0]; }
    if (far(foe, p) < 1.9 && s.had > .6 && !mate.out && mate.stun <= 0 && mate.mode === '' && clear(g, s, mate) > 1.2 && mate.z > s.z - 2) { pass(g, s, mate); return [0, 0]; }
    t = { x: Math.sin(g.t * 1.1 + s.i * 2) * 3.6, z: 7.5 }; if (far(foe, s) < 2.6 && foe.z - s.z > -.3) t.x = s.x + (s.x >= foe.x ? 1 : -1) * 4; if (Math.abs(t.x) > W - 1.5) t.x = -t.x * .4; return toward(s, t); }
  if (own && own.team) return toward(s, { x: own.keeper ? (s.i % 2 ? -4.5 : 4) : own.x > 0 ? -3.9 : 3.9, z: own.keeper ? own.z + 6 : clamp(own.z + 3.6, -9.6, 9.6) });
  const busy = o => o.out || o.stun > 0 || o.mode === 'slide' || o.mode === 'pant', mine = far(s, p) - (g.chaser === s.i ? 1.2 : 0), his = busy(mate) ? 99 : far(mate, p) - (g.chaser === mate.i ? 1.2 : 0), chase = mine <= his; if (chase) g.chaser = s.i;
  if (s.ready <= 0 && g.habit <= 0 && s.mode === '' && g.mode !== 'shoot') { const h = q.habit, target = own && !own.keeper ? own : null, d = target ? far(s, target) : 99; // own is one of yours here, or nobody
    if ((h === 'slide' || h === 'both' && s.i === 2) && target && d > 2.4 && d < 7.5) { start(g, s, 'slide', target); return [0, 0]; }
    if ((h === 'stomp' || h === 'both' && s.i === 3) && target && d < 3) { start(g, s, 'stomp', target); return [0, 0]; }
    if (h === 'snow' && !chase && !own?.keeper && far(s, target || you) > 3.5) { start(g, s, 'throw', target || you); return [0, 0]; } }
  if (own?.keeper) t = { x: s.i % 2 ? -3 : 3, z: -1 }; else t = chase ? { x: p.x + (own ? own.vx : p.vx) * (own ? .25 : .35), z: p.z + (own ? own.vz : p.vz) * (own ? .25 : .35) } : own && (own.wind > 0 || Math.hypot(own.x, own.z + LINE) < 5.5) ? p : own ? lane(own) : { x: p.x * .45, z: (p.z - LINE) / 2 }; return toward(s, t); } // close to the goal, or when your stick goes up, he comes at you
const lane = c => { const d = Math.hypot(c.x, c.z + LINE) || 1, gap = clamp(d * .3, 1.9, 2.8); return { x: c.x - c.x / d * gap, z: c.z - (c.z + LINE) / d * gap }; }; // the second defender stands between you and the goal, so a straight shot hits him

function goat(g, s) { // Vincenzo would rather set you up than score himself
  const p = g.puck, own = p.owner, you = g.all[0], goal = { x: 0, z: -LINE }, keeper = g.all[5]; let t;
  if (own === s) { const near = far(s, goal), far2 = (keeper.x > 0 ? -1 : 1) * 1.3, room = clear(g, s, you), foes = [g.all[2], g.all[3]].filter(o => !o.out), foe = foes.reduce((a, b) => far(a, s) < far(b, s) ? a : b);
    if (s.got && s.had < .12 && near < 7.6 && s.z > -LINE + 1) { shoot(g, s, far2, 'onetimer', 26); return [0, 0]; } // you found him in front of the goal: he hits it first time
    if (s.had < .013) s.solo = ++g.shows % 3 === 0; // every third time he shows off
    if (foes.some(o => o.mode === 'tell' && o.aim === s) && room > 1 && s.had > .25) { pass(g, s, you); return [0, 0]; } // he sees what they are up to and gets rid of it
    if (s.solo && near < 8.5 && s.had > .5) { shoot(g, s, far2, 'shot', 22); return [0, 0]; }
    if (!s.solo && s.had > .8 && room > 1.2 && (you.z < s.z + 3 || s.had > 2.2) && you.stun <= 0) { pass(g, s, you); return [0, 0]; } if (near < 9 && s.had > 3) { shoot(g, s, far2 * .9, 'shot', 22); return [0, 0]; }
    t = { x: Math.sin(g.t * 1.1 + 2) * 3.6, z: -7.5 }; if (far(foe, s) < 2.6 && s.z - foe.z > -.3) t.x = s.x + (s.x >= foe.x ? 1 : -1) * 4; if (Math.abs(t.x) > W - 1.5) t.x = -t.x * .4;
  } else if (own && !own.team) t = { x: own.keeper ? -4.5 : own.x > 0 ? -3.4 : 3.4, z: own.keeper ? own.z - 6 : clamp(own.z - 3.2, -9.4, 9.6) }; // he waits on the other side, a little ahead of you: that is the pass that beats a keeper
  else { const mine = far(s, p), his = far(you, p), chase = mine < his * .8 || mine < 3; if (own?.keeper) t = { x: -3, z: 1 }; else t = chase ? { x: p.x + (own ? own.vx : p.vx) * .3, z: p.z + (own ? own.vz : p.vz) * .3 } : { x: p.x * .45, z: (p.z + LINE) / 2 }; }
  return toward(s, t); }

function keeps(g, s, dt) { const p = g.puck, q = g.q, K = g.keep, side = s.team ? -1 : 1, near = Math.abs(p.z - side * LINE), slow = g.extra ? Math.max(.15, 1 - g.left / 40) : 1; let want = s.x, fast = (s.team ? q.keeper.speed : q.ours) * slow, kind = s.team ? q.keeper.kind : '';
  if (p.gold && s.team) fast = 0; // nobody stops a GOAT shot: they just stare
  if (kind === 'swing') { if (!(p.gold)) K.ph += dt * slow; s.vx = (Math.sin(K.ph * SWING) * .8 - s.x) / dt; s.x = Math.sin(K.ph * SWING) * .8; s.z = side * (LINE - .55); }
  else { if (p.owner !== s) want = kind === 'flop' ? clamp(p.x * .85, -1.3, 1.3) : kind === 'big' ? clamp(p.x * .3, -.4, .4) : clamp(p.x * (near < 5 ? .62 : .25), -1.1, 1.1);
    if (kind === 'big' && g.mode !== 'shoot') K.reach = Math.min(q.keeper.reach, K.reach + dt * .022); // the snow grows back, slowly
    if (kind === 'rush') { const own = p.owner, rush = own && !own.team && !own.keeper && near < 9 && near > 2.6 && Math.abs(p.x) < 4.2; K.out = clamp(K.out + clamp((rush ? 2.3 : 0) - K.out, -2 * dt, 3.4 * dt), 0, 2.3); want = clamp(p.x * clamp((.55 + K.out) / Math.max(1.5, near), .25, .7), -1.3, 1.3); }
    s.lag += (want - s.lag) * (1 - Math.exp(-dt * 7)); const m = clamp(s.lag - s.x, -fast * dt, fast * dt); s.x += m; s.vx = m / dt; s.z = side * (LINE - .55 - (kind === 'rush' ? K.out : 0)); }
  if (p.owner === s && s.had > .75) { const a = g.all.filter(o => o.team === s.team && !o.keeper && !o.out).sort((a, b) => clear(g, s, b) - clear(g, s, a))[0]; if (a) pass(g, s, a); } }

export function step(g, input, dt) { // input: x and z from the thumb; shoot is true for as long as the button is down; pass and move are true on the tap
  const ev = g.events, p = g.puck, you = g.all[0], vin = g.all[1], q = g.q, down = !!input.shoot, on = g.all.filter(s => !s.out), shootout = g.mode === 'shoot'; let hit = down && !g.was; ev.length = 0; g.was = down; g.t += dt; // on = g.all.filter(s => !s.out), shootout = g.mode === 'shoot'; ev.length = 0; g.was = down; g.t += dt;
  if (g.phase === 'over') return ev;
  if (g.phase === 'play' && g.drop > 0) { g.drop -= dt; if (hit && !g.early) { g.drop = 0; for (const s of on) if (!s.team) s.late = 0; g.stats.draws++; send(g, you, vin.x, vin.z, 13, false, vin); hit = false; say(g, 'draw', you); } else if (g.drop <= 0) { const c = g.all[2], d = g.all[3]; send(g, c, d.x, d.z, 13, false, d); say(g, 'lost', c); } } // the face-off: press Shoot as the puck drops, not before, and it goes back to Vincenzo
  if (g.phase === 'face') { if (hit && g.wait < .6 && !shootout && !g.early) { g.early = true; say(g, 'early'); } for (const w of [1, .5]) if (g.wait > w && g.wait - dt <= w) say(g, 'beep'); g.wait -= dt; if (g.wait <= 0) { g.phase = 'play'; g.drop = shootout ? 0 : q.draw; if (!shootout) for (const s of on) if (!s.keeper) s.late = q.draw; say(g, 'go'); } return ev; }
  if (g.phase === 'goal' || g.phase === 'break') { g.wait -= dt; if (g.wait <= 0) { if (g.phase === 'goal' && (g.extra || shootout)) { g.phase = 'over'; say(g, 'over'); } else { if (g.phase === 'break') { g.period++; g.left = q.secs; g.piles.length = 0; } line(g); g.phase = 'face'; g.wait = 1.5; say(g, 'face'); } } return ev; }
  if (!g.extra) { g.left -= dt; if (g.left <= 0) { g.left = 0; return endOf(g); } } else g.left += dt;
  g.habit -= dt; g.gg -= dt;
  // what you do
  if (you.stun <= 0) { const mine = p.owner === you, coming = !p.owner && p.aimed === you && p.from && !p.from.team;
    if (mine) { if (hit && g.meter >= 1) { g.meter = 0; g.stats.gold++; shoot(g, you, aimAt(input.x, g.all[5].x), 'gold', 31); }
      else if (hit && you.got && you.had < .25) { g.stats.one++; shoot(g, you, aimAt(input.x, g.all[5].x), 'onetimer', 27); }
      else if (hit) { you.wind = dt; you.ax = 0; say(g, 'wind', you); } else if (you.wind > 0 && down) { you.wind += dt / WIND; you.ax = clamp(you.ax + input.x * SWEEP * dt, -WIDE, WIDE); if (you.wind > LONG + .08) shoot(g, you, you.ax, 'weak', 14); }
      else if (you.wind > 0) { const [how, v] = power(you.wind); if (how === 'perfect') g.stats.perfect++; shoot(g, you, how === 'quick' ? quickAt(input.x, g.all[5].x) : you.ax, how, v + (you.hot > 0 ? 2 : 0)); }
      if (input.move && you.dk <= 0 && p.owner === you) { let x = input.x, z = input.z; const l = Math.hypot(x, z); if (l < .3) { x = you.dx; z = you.dz; } else { x /= l; z /= l; } you.spin = .42; you.dk = 1.5; you.wind = 0; you.vx = x * 9.5; you.vz = z * 9.5; say(g, 'spin', you); for (const o of on) if (o.team && !o.keeper && o.stun <= 0 && o.mode !== 'slide' && far(o, you) < 2) { o.stun = .55; o.press = 0; fill(g, .06); g.stats.fakes++; say(g, 'fake', you, o); } }
    } else { you.wind = 0; if (hit && coming) you.oneT = .45; // a pass is on its way: press just before it gets to you
      else if (hit && you.pk <= 0) { you.poke = .2; you.pk = .85; you.swing = 1; you.vx += you.dx * 3; you.vz += you.dz * 3; say(g, 'reach', you); }
      if (input.move && you.rest <= 0) { let x = input.x, z = input.z; const l = Math.hypot(x, z), o = p.owner && p.owner.team && !p.owner.keeper ? p.owner : null; if (l < .3) { x = you.dx; z = you.dz; } else { x /= l; z /= l; } if (o) { const d = far(you, o) || 1, ox = (o.x - you.x) / d, oz = (o.z - you.z) / d; if (d < 3.8 && ox * x + oz * z > .6) { x = ox; z = oz; } } you.dash = .34; you.rest = 1.6; you.dx = x; you.dz = z; you.vx = x * 12; you.vz = z * 12; you.hits = []; say(g, 'dash', you); } }
    if (input.pass) { if (p.owner === you && !vin.out) pass(g, you, vin); else if (p.owner === vin && vin.stun <= 0) pass(g, vin, you); } }
  // everybody moves
  for (const s of on) { for (const k of ['stun', 'cool', 'dash', 'rest', 'mood', 'ready', 'spin', 'dk', 'poke', 'pk', 'oneT', 'hot', 'ice', 'late']) s[k] = Math.max(0, s[k] - dt); s.swing = Math.max(0, s.swing - dt * 3.5); if (p.owner === s) s.had += dt;
    if (s.keeper) { keeps(g, s, dt); continue; }
    if (s.mode === 'slide') { s.mt -= dt; s.x += s.vx * dt; s.z += s.vz * dt; const crash = walls(s, .65, 0) | nets(s, .55, 0); for (const o of on) if (!o.team && !o.keeper && !s.hits.includes(o) && far(s, o) < 1.15) { s.hits.push(o); if (o.spin > 0) { fill(g, .06); g.stats.fakes++; say(g, 'fake', o, s); } else if (o.stun <= 0 && o.dash <= 0) bump(g, s, o, .6, 5); }
      if (crash) { s.mode = ''; s.stun = q.dizzy || 1.5; s.vx = s.vz = 0; say(g, 'crash', s); } else if (s.mt <= 0) { s.mode = ''; s.stun = .4; } continue; }
    if (s.stun > 0 && s.mode !== '' && s.mode !== 'pant') s.mode = ''; // knocked out of whatever it was up to
    let x = 0, z = 0; if (s.stun <= 0 && s.late <= 0) { if (s.i === 0) { if (s.wind <= 0) { x = input.x; z = input.z; } const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } } else [x, z] = s.team ? rival(g, s, dt) : goat(g, s); }
    if (s.team && q.habit === 'stomp' && s.mode !== 'pant') { if (Math.hypot(s.vx, s.vz) > 4.5) s.tired -= dt * .085; else s.tired = Math.min(1, s.tired + dt * .04); if (s.tired <= 0) { s.mode = 'pant'; s.mt = 2.6; say(g, 'pant', s); } } // yetis run out of puff
    let slow = p.owner === s ? .93 : 1; if (s.mode === 'pant') slow = .3; if (q.one !== 'snowman' || !s.team) for (const m of g.piles) if (Math.hypot(m.x - s.x, m.z - s.z) < 1.1) slow *= .55;
    const l = Math.hypot(x, z), max = s.max * slow, k = s.dash > 0 || s.spin > 0 ? .5 : l > .1 || s.wind > 0 ? 3.6 : 1.3; s.vx += (x * max - s.vx) * (1 - Math.exp(-k * dt)); s.vz += (z * max - s.vz) * (1 - Math.exp(-k * dt)); if (l > .15 && s.dash <= 0 && s.mode !== 'tell') { const f = 1 - Math.exp(-11 * dt); s.dx += (x / l - s.dx) * f; s.dz += (z / l - s.dz) * f; const n = Math.hypot(s.dx, s.dz) || 1; s.dx /= n; s.dz /= n; }
    s.x += s.vx * dt; s.z += s.vz * dt; walls(s, .65, 0); nets(s, .55, 0); }
  for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) { const a = on[i], b = on[j], d = far(a, b) || .01, m = 1.15 - d; if (m <= 0 || a.spin > 0 || b.spin > 0) continue; const nx = (b.x - a.x) / d, nz = (b.z - a.z) / d, ka = a.keeper ? 0 : b.keeper ? 1 : .5; a.x -= nx * m * ka; a.z -= nz * m * ka; b.x += nx * m * (b.keeper ? 0 : a.keeper ? 1 : .5); b.z += nz * m * (b.keeper ? 0 : a.keeper ? 1 : .5); }
  // your body check: it knocks over whoever it hits, with the puck or without
  if (you.dash > 0) for (const o of on) if (o.team && !o.keeper && !you.hits.includes(o) && o.mode !== 'slide' && far(you, o) < 1.35) { you.hits.push(o); if (!q.tough) { you.dash = 0; you.stun = .45; you.vx *= -.5; you.vz *= -.5; say(g, 'bounce', you, o); break; } const had = p.owner === o; if (had) loose(g, you, o, 2.5); o.stun = q.tough; o.mode = ''; o.ready = Math.max(o.ready, q.every * .5); o.press = 0; g.stats.checks++; fill(g, had ? .15 : .05); say(g, 'check', you, o); }
  // taking the puck away: stay on it long enough, or poke at the right moment
  const own = p.owner; if (own && !own.keeper) { if (you.poke > 0 && own.team && own.had > .3 && Math.hypot(you.x + you.dx * .9 - p.x, you.z + you.dz * .9 - p.z) < 1.25) { take(g, you, own); own.stun = Math.max(own.stun, .3); you.poke = 0; g.stats.steals++; fill(g, .1); say(g, 'steal', you, own); }
    else for (const s of on) if (!s.keeper && s.team !== own.team) { const able = s.stun <= 0 && s.mode !== 'slide' && s.mode !== 'pant' && s.mode !== 'tell' && own.spin <= 0 && own.had > .45; if (able && far(s, p) < 1.25) { s.press += dt * (own.wind > 0 ? 2 : 1); if (s.press > (s.i === 0 ? .5 : s.i === 1 ? .8 : q.press)) { take(g, s, own); if (s.i === 0) { g.stats.steals++; fill(g, .07); } say(g, s.i === 0 ? 'steal' : 'poke', s, own); break; } } else s.press = Math.max(0, s.press - dt * (own.spin > 0 ? 9 : .7)); } }
  else if (!own && you.poke > 0 && you.cool <= 0 && !p.gold && Math.hypot(you.x + you.dx * .9 - p.x, you.z + you.dz * .9 - p.z) < 1.3 && Math.hypot(p.vx, p.vz) < 15.5) { p.owner = you; p.aimed = null; you.had = 0; you.got = false; you.poke = 0; say(g, 'take', you); }
  // snowballs, and the snow they leave on the ice
  for (let i = g.balls.length - 1; i >= 0; i--) { const b = g.balls[i]; b.t += dt; const k = Math.min(1, b.t / b.T); b.x = b.fx + (b.tx - b.fx) * k; b.z = b.fz + (b.tz - b.fz) * k; if (k < 1) continue; g.balls.splice(i, 1); const o = on.find(o => !o.team && !o.keeper && Math.hypot(o.x - b.tx, o.z - b.tz) < 1);
    if (o && o.spin <= 0 && o.dash <= 0) { if (p.owner === o) loose(g, { x: b.fx, z: b.fz, vx: 0, vz: 0 }, o, 3); o.stun = 1; o.ice = 1; o.wind = 0; o.vx *= .2; o.vz *= .2; say(g, 'splat', o, b); } else { if (o) { fill(g, .06); g.stats.fakes++; say(g, 'fake', o, null); } g.piles.push({ x: clamp(b.tx, -W + 1, W - 1), z: clamp(b.tz, -LINE + 1.5, LINE - 1.5), t: 14 }); if (g.piles.length > 6) g.piles.shift(); say(g, 'splat', null, b); } }
  for (let i = g.piles.length - 1; i >= 0; i--) if ((g.piles[i].t -= dt) <= 0) g.piles.splice(i, 1);
  // the puck
  if (p.owner) { const s = p.owner, c = s.keeper ? .55 : CARRY, sd = s.keeper ? (s.team ? 1 : -1) : 0, tx = s.x + (sd ? 0 : s.dx * c), tz = s.z + (sd ? sd * c : s.dz * c), f = 1 - Math.exp(-22 * dt); p.x += (tx - p.x) * f; p.z += (tz - p.z) * f; p.vx = s.vx; p.vz = s.vz; walls(p, .2, 0); nets(p, .2, 0); return ev; }
  const before = p.z; p.x += p.vx * dt; p.z += p.vz * dt; let drag = .4; if (!p.gold) for (const m of g.piles) if (Math.hypot(m.x - p.x, m.z - p.z) < 1.1) drag = 6; const f = Math.exp(-drag * dt); p.vx *= f; p.vz *= f; const v = Math.hypot(p.vx, p.vz);
  for (const k of [g.all[4], g.all[5]]) { if (k.out) continue; const side = Math.sign(k.z), reach = k.team ? g.keep.reach : .92; if (p.vz * side <= 0 || k.cool > 0 || p.gold && k.team) continue; if (Math.abs(p.z - k.z) < .3 && Math.abs(p.x - k.x) < reach) { const off = p.x - k.x; g.stats.saves[k.team]++;
      if (k.team && q.keeper.kind === 'big' && v > 21) { g.keep.reach = Math.max(.85, g.keep.reach - .17); say(g, 'melt', k); } // a hard shot knocks a lump of snow off him
      if (v > 17 && Math.abs(off) > reach * .5) { p.vz = -side * 6; p.vx = Math.sign(off) * 4.5; p.from = k; p.aimed = null; p.how = ''; k.cool = .4; say(g, 'save', k, v); } else { p.owner = k; k.had = 0; p.gold = false; p.aimed = null; say(g, v > 9 ? 'save' : 'hold', k, v); } k.mood = .8; if (shootout) { g.phase = 'goal'; g.wait = 1.6; } return ev; } }
  for (const side of [-1, 1]) if (before * side < LINE && p.z * side >= LINE) { if (Math.abs(p.x) < MOUTH) { side < 0 ? g.us++ : g.them++; g.phase = 'goal'; g.wait = 3; p.z = side * (LINE + .7); p.vx = p.vz = 0; if (side < 0 && p.from === you) g.stats.mine++; say(g, 'goal', p.from, side < 0 ? 0 : 1); g.last = { how: p.how, gg: p.from === you && you.hot > 0 }; p.gold = false; return ev; } if (Math.abs(p.x) < MOUTH + .3) { p.z = side * (LINE - .1); p.vz *= -.6; say(g, 'post'); } }
  const open = Math.abs(p.z) < LINE && Math.abs(p.x) < MOUTH + .3; /* in front of the goal there is nothing to hit but the posts */ if ((!open && nets(p, .15, .5)) | walls(p, .2, .72)) { if (p.gold) p.gold = false; p.aimed = null; if (v > 4) say(g, 'wall'); }
  for (const s of on) { if (s.keeper || s.cool > 0 || s.stun > 0 || p.gold || s.mode === 'slide' || s.mode === 'tell' || g.drop > 0) continue; const hard = v > 15.5, reach = hard ? s.team ? q.block : .5 : p.aimed && p.aimed !== s ? .8 : s.i === 0 ? 1.55 : 1.1, off = hard ? 0 : .4; if (Math.hypot(s.x + s.dx * off - p.x, s.z + s.dz * off - p.z) < reach) { if (hard) say(g, 'block', s); const passed = p.aimed === s && p.from && p.from.team === s.team && !p.from.keeper;
      p.owner = s; p.aimed = null; s.had = 0; s.got = !!passed; if (passed && !s.team) { fill(g, .14); say(g, 'got', s, p.from); if (s === you && g.gg > 0 && p.from === vin) { g.gg = 0; g.stats.givego++; you.hot = 2.5; fill(g, .1); say(g, 'givego', you); } } else say(g, 'take', s);
      if (s === you && passed && you.oneT > 0) { you.oneT = 0; g.stats.one++; shoot(g, you, aimAt(input.x, g.all[5].x), 'onetimer', 27); } break; } }
  return ev; }
function endOf(g) { // the clock ran out
  if (g.mode === 'shoot') { g.phase = 'over'; say(g, 'over'); } else if (g.period < g.periods) { g.phase = 'break'; g.wait = 4.5; say(g, 'period', null, g.period); } else if (g.us !== g.them) { g.phase = 'over'; say(g, 'over'); } else { g.extra = true; g.meter = 1; g.left = 0; say(g, 'extra'); } return g.events; } // a draw: the next goal wins, and your golden shot is ready
