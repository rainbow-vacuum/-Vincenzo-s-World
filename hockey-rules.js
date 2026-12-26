// Vincenzo's ice hockey: the match itself. No drawing in here, only rules, so whole games can be tested by themselves.
// The rink lies flat: x across, z along. Your team shoots at the goal at -z. Skaters: 0 you, 1 Vincenzo, 2 and 3 the rivals. Keepers: 4 yours, 5 theirs.
export const W = 8.5, L = 16, CORNER = 4.5, LINE = 12.6, MOUTH = 1.75, NET = 1.3, CARRY = 1.12;
export const GAMES = [
  { name: 'The Waddlers', secs: 60, speed: 5.6, keeper: 1.7, ours: 2.3, steal: .8, aim: 1, patience: 1.8 },
  { name: 'The Meltdowns', secs: 70, speed: 6.1, keeper: 2.2, ours: 2.2, steal: 1.1, aim: .9, patience: 1.4 },
  { name: 'The Fluffy Yetis', secs: 80, speed: 6.5, keeper: 2.6, ours: 2.1, steal: 1.3, aim: .85, patience: 1.2 },
];
export const starsFor = g => Math.max(0, Math.min(3, g.us - g.them)); // win by 1, 2 or 3
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const spots = [[0, 1.6], [-3.4, 4.2], [0, -1.6], [3.4, -4.2]];

export function begin(level) { const q = GAMES[level], g = { level, q, left: q.secs, us: 0, them: 0, meter: 0, extra: false, phase: 'face', wait: 1.6, events: [], puck: { x: 0, z: 0, vx: 0, vz: 0, owner: null, gold: false, from: null, aimed: null },
    all: Array.from({ length: 6 }, (_, i) => ({ i, team: [0, 0, 1, 1, 0, 1][i], keeper: i > 3, x: 0, z: 0, vx: 0, vz: 0, dx: 0, dz: 0, stun: 0, cool: 0, dash: 0, rest: 0, had: 0, swing: 0, mood: 0, max: i === 0 ? 7.4 : i === 1 ? 7 : q.speed })) }; line(g); return g; }
export function line(g) { g.all.forEach((s, i) => { [s.x, s.z] = i < 4 ? spots[i] : [0, i === 4 ? LINE - .55 : .55 - LINE]; Object.assign(s, { vx: 0, vz: 0, dx: 0, dz: s.team ? 1 : -1, stun: 0, cool: 0, dash: 0, rest: 0, had: 0, swing: 0 }); }); Object.assign(g.puck, { x: 0, z: 0, vx: 0, vz: 0, owner: null, gold: false, from: null, aimed: null }); }
const say = (g, k, s, o) => g.events.push({ k, s, o });

function walls(o, r, bounce) { // the boards, with round corners; returns true on a hit
  const ax = Math.abs(o.x), az = Math.abs(o.z), cx = W - CORNER, cz = L - CORNER; let nx = 0, nz = 0, over = 0;
  if (ax > cx && az > cz) { const d = Math.hypot(ax - cx, az - cz); if (d > CORNER - r) { over = d - CORNER + r; nx = (ax - cx) / d; nz = (az - cz) / d; } } else if (ax > W - r) { over = ax - W + r; nx = 1; } else if (az > L - r) { over = az - L + r; nz = 1; }
  if (!over) return false; nx *= Math.sign(o.x); nz *= Math.sign(o.z); o.x -= nx * over; o.z -= nz * over; const v = o.vx * nx + o.vz * nz; if (v > 0) { o.vx -= nx * v * (1 + bounce); o.vz -= nz * v * (1 + bounce); } return v > 2; }
function nets(o, r, bounce) { // the goals are solid boxes from the sides and from behind
  const s = Math.sign(o.z) || 1, mid = LINE + NET / 2, hx = MOUTH + .16 + r, hz = NET / 2 + r, x = o.x, z = o.z * s - mid; if (Math.abs(x) >= hx || Math.abs(z) >= hz) return false;
  if (hx - Math.abs(x) < hz - Math.abs(z)) { o.x = Math.sign(x) * hx; o.vx = Math.sign(x) * Math.abs(o.vx) * bounce; } else { const q = Math.sign(z) || 1; o.z = (mid + q * hz) * s; o.vz = q * s * Math.abs(o.vz) * bounce; } return true; }

function send(g, s, tx, tz, speed, gold = false, aimed = null) { const p = g.puck, d = Math.hypot(tx - p.x, tz - p.z) || 1; p.owner = null; p.vx = (tx - p.x) / d * speed; p.vz = (tz - p.z) / d * speed; p.gold = gold; p.from = s; p.aimed = aimed; s.cool = .45; s.had = 0; s.swing = 1; if (!s.keeper) { s.dx = p.vx / speed; s.dz = p.vz / speed; } }
function shoot(g, s, x, gold) { send(g, s, x, (s.team ? 1 : -1) * (LINE + .3), gold ? 31 : s.team ? 20 : 22, gold); say(g, gold ? 'gold' : 'shot', s); }
function pass(g, s, to) { const d = far(s, to), v = clamp(d * 1.7, 10, 15), t = d / v; send(g, s, to.x + to.vx * t * .8, to.z + to.vz * t * .8, v, false, to); say(g, 'pass', s, to); }
export const corner = (keeperX, steer) => Math.abs(steer) > .35 ? Math.sign(steer) * 1.32 : keeperX > 0 ? -1.32 : 1.32; // where your shot goes: the side you push to, or else the side the keeper left open
function loose(g, by, from, push) { const p = g.puck; p.owner = null; p.from = by; p.aimed = null; p.gold = false; from.had = 0; from.cool = .75; const d = far(by, from) || 1; p.vx = (from.x - by.x) / d * push + by.vx * .4 + (by.team ? 0 : 0); p.vz = (from.z - by.z) / d * push + by.vz * .4; }
const clear = (g, a, b) => { let best = 9; for (const o of g.all) if (o.team !== a.team && !o.keeper) { const vx = b.x - a.x, vz = b.z - a.z, l = vx * vx + vz * vz || 1, t = clamp(((o.x - a.x) * vx + (o.z - a.z) * vz) / l, .1, 1); best = Math.min(best, Math.hypot(a.x + vx * t - o.x, a.z + vz * t - o.z)); } return best; }; // how much room a pass has

function think(g, s, dt, r) { // the computer's skaters: returns the direction to skate
  const p = g.puck, own = p.owner, sg = s.team ? 1 : -1, mate = g.all[[1, 0, 3, 2][s.i]], goal = { x: 0, z: sg * LINE }, home = { x: 0, z: -sg * LINE }; let t;
  if (own === s) { const near = far(s, goal), foes = g.all.filter(o => o.team !== s.team && !o.keeper), foe = foes.reduce((a, b) => far(a, s) < far(b, s) ? a : b);
    if (s.i === 1) { // Vincenzo would rather set you up than score himself
      if (s.had < .05) s.solo = r() < .4; if (s.solo && near < 8.5 && s.had > .5) { shoot(g, s, corner(g.all[5].x, 0), false); return [0, 0]; }
      if (!s.solo && s.had > .8 && clear(g, s, mate) > 1.2 && (mate.z < s.z + 3 || s.had > 2.2)) { pass(g, s, mate); return [0, 0]; } if (near < 9 && s.had > 3) { shoot(g, s, corner(g.all[5].x, 0) * (.75 + r() * .4), false); return [0, 0]; }
    } else { const open = (Math.abs(s.z) < LINE - .6 || sg * s.z < 0); if (open && sg * s.z > 1 && (near < 6 && s.had > .5 || near < 10.5 && s.had > g.q.patience)) { shoot(g, s, (r() < .5 ? -1 : 1) * (.75 + r() * g.q.aim), false); return [0, 0]; } if (far(foe, s) < 2 && s.had > .7 && r() < dt * 1.4 && clear(g, s, mate) > 1) { pass(g, s, mate); return [0, 0]; } }
    t = { x: Math.sin(g.left * 1.1 + s.i * 2) * 3.6, z: sg * 7.5 }; if (far(foe, s) < 2.6 && sg * (foe.z - s.z) > -.3) t.x = s.x + (s.x >= foe.x ? 1 : -1) * 4; if (Math.abs(t.x) > W - 1.5) t.x = -t.x * .4;
  } else if (own && own.team === s.team) { t = { x: own.keeper ? (s.i % 2 ? -4.5 : 4) : own.x > 0 ? -3.9 : 3.9, z: own.keeper ? own.z + sg * 6 : clamp(own.z + sg * 3.6, -9.6, 9.6) };
  } else { const mine = far(s, p), his = far(mate, p), first = s.i === 1 ? mine < his * .8 : mine <= his, lead = own ? .25 : .35; const chase = first || (s.i === 1 && mine < 3); if (own?.keeper) t = { x: s.i % 2 ? -3 : 3, z: -sg * 1 }; else t = chase ? { x: p.x + (own ? own.vx : p.vx) * lead, z: p.z + (own ? own.vz : p.vz) * lead } : { x: p.x * .45, z: (p.z + home.z) / 2 }; }
  const x = t.x - s.x, z = t.z - s.z, d = Math.hypot(x, z), k = d < .15 ? 0 : Math.min(1, d / 1.2); return [x / (d || 1) * k, z / (d || 1) * k]; }

export function step(g, input, dt, r = Math.random) { // input: x and z from the thumb, shoot and pass are true on the tap
  g.events.length = 0; const p = g.puck, you = g.all[0], vin = g.all[1];
  if (g.phase === 'over') return g.events; if (g.phase === 'face') { g.wait -= dt; if (g.wait <= 0) { g.phase = 'play'; say(g, 'go'); } return g.events; }
  if (g.phase === 'goal') { g.wait -= dt; if (g.wait <= 0) { if (g.extra || g.left <= 0) { g.phase = 'over'; say(g, 'over'); } else { line(g); g.phase = 'face'; g.wait = 1.2; say(g, 'face'); } } return g.events; }
  if (!g.extra) { g.left -= dt; if (g.left <= 0) { g.left = 0; if (g.us !== g.them) { g.phase = 'over'; say(g, 'over'); return g.events; } g.extra = true; g.meter = 1; say(g, 'extra'); } } else g.left += dt; // a draw: the next goal wins, and your golden shot is ready
  // what you do
  if (input.shoot && you.stun <= 0) { if (p.owner === you) { const gold = g.meter >= 1; shoot(g, you, corner(g.all[5].x, input.x), gold); if (gold) g.meter = 0; } else if (you.rest <= 0) { you.dash = .34; you.rest = 1; const o = p.owner && p.owner.team ? p.owner : p, d = far(you, o) || 1; if (d < 4.5) { you.dx = (o.x - you.x) / d; you.dz = (o.z - you.z) / d; } you.vx = you.dx * 12; you.vz = you.dz * 12; say(g, 'dash', you); } }
  if (input.pass && you.stun <= 0) { if (p.owner === you) pass(g, you, vin); else if (p.owner === vin) pass(g, vin, you); }
  for (const s of g.all) { for (const k of ['stun', 'cool', 'dash', 'rest', 'mood']) s[k] = Math.max(0, s[k] - dt); s.swing = Math.max(0, s.swing - dt * 3.5); if (p.owner === s) s.had += dt;
    if (s.keeper) { const side = s.team ? -1 : 1, fast = (s.team ? g.q.keeper : g.q.ours) * (g.extra ? Math.max(.15, 1 - g.left / 40) : 1), want = p.owner === s ? s.x : clamp(p.x * (Math.abs(p.z - side * LINE) < 5 ? .62 : .25), -1.1, 1.1), go = p.gold && s.team ? 0 : fast; s.lag = (s.lag ?? 0) + (want - (s.lag ?? 0)) * (1 - Math.exp(-dt * 7)); const m = clamp(s.lag - s.x, -go * dt, go * dt); s.x += m; s.vx = m / dt; s.z = side * (LINE - .55);
      if (p.owner === s && s.had > .75) { const a = g.all.filter(o => o.team === s.team && !o.keeper).sort((a, b) => clear(g, s, b) - clear(g, s, a))[0]; pass(g, s, a); } continue; }
    let x = 0, z = 0; if (s.stun <= 0) { if (s.i === 0) { x = input.x; z = input.z; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } } else [x, z] = think(g, s, dt, r); }
    const l = Math.hypot(x, z), max = s.max * (p.owner === s ? .93 : 1), k = s.dash > 0 ? .5 : l > .1 ? 3.6 : 1.3; s.vx += (x * max - s.vx) * (1 - Math.exp(-k * dt)); s.vz += (z * max - s.vz) * (1 - Math.exp(-k * dt)); if (l > .15 && s.dash <= 0) { const q = 1 - Math.exp(-11 * dt); s.dx += (x / l - s.dx) * q; s.dz += (z / l - s.dz) * q; const n = Math.hypot(s.dx, s.dz) || 1; s.dx /= n; s.dz /= n; }
    s.x += s.vx * dt; s.z += s.vz * dt; walls(s, .65, 0); nets(s, .55, 0); }
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const a = g.all[i], b = g.all[j], d = far(a, b) || .01, m = 1.15 - d; if (m <= 0) continue; const nx = (b.x - a.x) / d, nz = (b.z - a.z) / d, ka = a.keeper ? 0 : b.keeper ? 1 : .5; a.x -= nx * m * ka; a.z -= nz * m * ka; b.x += nx * m * (b.keeper ? 0 : a.keeper ? 1 : .5); b.z += nz * m * (b.keeper ? 0 : a.keeper ? 1 : .5); }
  // taking the puck away
  const own = p.owner; if (own && !own.keeper) for (const s of g.all) if (!s.keeper && s.team !== own.team && s.stun <= 0) { const d = Math.min(far(s, own), far(s, p) + .25); if (s.i === 0 && s.dash > 0 && d < 2) { own.stun = 1.3; loose(g, s, own, 2.5); g.meter = Math.min(1, g.meter + .2); say(g, 'check', s, own); break; } if (d < 1.4 && own.had > (own.i === 0 ? 1.1 : .7) && r() < dt * (s.i === 0 ? 2.6 : s.i === 1 ? 1 : g.q.steal)) { loose(g, s, own, 4); if (!s.i) g.meter = Math.min(1, g.meter + .1); say(g, 'poke', s, own); break; } }
  // the puck
  if (p.owner) { const s = p.owner, c = s.keeper ? .55 : CARRY, sd = s.keeper ? (s.team ? 1 : -1) : 0, tx = s.x + (sd ? 0 : s.dx * c), tz = s.z + (sd ? sd * c : s.dz * c), q = 1 - Math.exp(-22 * dt); p.x += (tx - p.x) * q; p.z += (tz - p.z) * q; p.vx = s.vx; p.vz = s.vz; walls(p, .2, 0); nets(p, .2, 0); return g.events; }
  const before = p.z; p.x += p.vx * dt; p.z += p.vz * dt; const f = Math.exp(-.4 * dt); p.vx *= f; p.vz *= f; const v = Math.hypot(p.vx, p.vz);
  for (const k of [g.all[4], g.all[5]]) { const side = Math.sign(k.z), toward = p.vz * side > 0; if (!toward || k.cool > 0 || p.gold && k.team) continue; if (Math.abs(p.z - k.z) < .5 && Math.abs(p.x - k.x) < .92) { if (v > 9 && r() < .3) { p.vz = -side * (5 + r() * 3); p.vx = (r() < .5 ? -1 : 1) * (3 + r() * 3); p.from = k; k.cool = .4; say(g, 'save', k); } else { p.owner = k; k.had = 0; p.gold = false; say(g, v > 9 ? 'save' : 'hold', k); } k.mood = .8; return g.events; } }
  for (const side of [-1, 1]) if (before * side < LINE && p.z * side >= LINE) { if (Math.abs(p.x) < MOUTH) { side < 0 ? g.us++ : g.them++; g.phase = 'goal'; g.wait = 3; p.z = side * (LINE + .7); p.vx = p.vz = 0; say(g, 'goal', p.from, side < 0 ? 0 : 1); p.gold = false; return g.events; } if (Math.abs(p.x) < MOUTH + .3) { p.z = side * (LINE - .1); p.vz *= -.6; say(g, 'post'); } }
  const open = Math.abs(p.z) < LINE && Math.abs(p.x) < MOUTH + .3; /* in front of the goal there is nothing to hit but the posts */ if ((!open && nets(p, .15, .5)) | walls(p, .2, .72)) { if (p.gold) p.gold = false; p.aimed = null; if (v > 4) say(g, 'wall'); }
  for (const s of g.all) { if (s.keeper || s.cool > 0 || s.stun > 0 || p.gold) continue; const reach = v > 15.5 ? .5 : p.aimed && p.aimed !== s ? .8 : s.i === 0 ? 1.55 : 1.1; if (Math.hypot(s.x + s.dx * .4 - p.x, s.z + s.dz * .4 - p.z) < reach) { if (p.aimed === s && p.from && p.from.team === s.team && !p.from.keeper && !s.team) { g.meter = Math.min(1, g.meter + .2); say(g, 'got', s, p.from); } else say(g, 'take', s); p.owner = s; p.aimed = null; s.had = 0; break; } }
  return g.events; }
