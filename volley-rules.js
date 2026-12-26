// Vincenzo's World: the rules of Power Volleyball, with no drawing in them, so that they can be tested by themselves.
// Two teams of three. Every gorilla has an energy bar. Bump, set, smash! A smash that nobody blocks takes energy, a ball on the floor takes a little,
// and a gorilla with none left takes a banana break. The team that still has somebody standing wins.
// Side 0 is the player's team, at x < 0. Side 1 is at x > 0. The net is at x = 0. z runs across the court.
export const COURT = { L: 4.6, W: 2.2, NET: 1.35, HIT: 1.95 };
const { L, W, NET, HIT } = COURT, LOW = .75, LEAD = .26, REACH = .9;
// Each power smash: how long it flies, how hard it hits, and how it bends. path(k, d) gives [x, y, z] offsets for k from 0 to 1. They are zero at both ends, so it always lands where it was aimed.
export const POWERS = {
  comet: { name: 'Comet', about: 'So fast it is on fire!', color: '#ff6a3c', time: .62, hit: 1.05 },
  banana: { name: 'Banana Bender', about: 'It bends like a giant banana!', color: '#ffe14a', time: .95, hit: 1, path: (k, d) => [0, 0, 1.7 * d * Math.sin(Math.PI * k)] },
  zigzag: { name: 'Zigzag', about: 'Left, right, left, right!', color: '#7dff6a', time: .95, hit: 1, path: k => [0, 0, .8 * Math.sin(Math.PI * 4 * k)] },
  pogo: { name: 'Pogo', about: 'It hops through the air!', color: '#ff66d0', time: 1, hit: 1, path: k => [0, .85 * Math.abs(Math.sin(Math.PI * 3 * k)), 0] },
  loop: { name: 'Loop the Loop', about: 'It does a loop like a roller coaster!', color: '#5cc8ff', time: 1.05, hit: 1.1, path: (k, d, s) => { const q = Math.max(0, Math.min(1, (k - .3) / .4)) * Math.PI * 2; return [s * .7 * Math.sin(q), .7 * (1 - Math.cos(q)), 0]; } },
  snowball: { name: 'Snowball', about: 'It grows bigger and bigger!', color: '#e8f8ff', time: 1.1, hit: 1.25, size: 1.9 },
  ghost: { name: 'Peekaboo', about: 'It disappears, then BOO!', color: '#c9a6ff', time: .95, hit: 1 },
  triple: { name: 'Triple Trouble', about: 'Three balls! Which one is real?', color: '#ffb347', time: .95, hit: 1 },
  goat: { name: 'GOAT Blast', about: 'The greatest smash of all time!', color: '#ffd21f', time: .78, hit: 1.3 },
};
export const DANGER = { ace: 7, smash: 11, super: 18 }, FLOOR = 8;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (p, x, z) => Math.hypot(p.x - x, p.z - z), side = s => s ? 1 : -1;

export class Match {
  // teams: two lists of { name, power, speed, energy, hit }. level 0 to 4. ease: how many times in a row this match was lost. float: slower, higher balls. slip: a slippery floor.
  constructor({ teams, level = 0, ease = 0, float = 1, slip = false, rng = Math.random }) {
    this.rng = rng; this.level = level; this.ease = Math.min(3, ease); this.float = float; this.slip = slip; this.events = []; this.first = true; this.rally = 0;
    this.gold = .125 + this.ease * .03 + (level ? 0 : .03); // half of the time you have to press at the right moment, in seconds
    this.ai = { block: [.12, .24, .32, .36, .46][level] - this.ease * .08, super: [.12, .25, .33, .37, .46][level] - this.ease * .08, smash: [.35, .45, .5, .5, .45][level], react: [.4, .3, .24, .18, .12][level], slow: [1.4, 1.25, 1.15, 1.05, .98][level] + this.ease * .08 };
    this.teams = teams.map((t, s) => t.map((who, i) => { const energy = Math.round((who.energy || 30) * (s ? [.62, .75, .88, .94, 1.06][level] : 1.12 + this.ease * .12)); return { who, s, i, x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, hp: energy, max: energy, out: false, down: 0, charge: 0, still: 0, dive: 0, dx: 0, dz: 0, swing: null, hold: 0 }; }));
    for (const t of this.teams) t.forEach(p => { const h = this.home(p); p.x = h[0]; p.z = h[1]; }); this.turn = [0, 0]; this.server = null; this.serve(0); }
  alive(s) { return this.teams[s].filter(p => !p.out); }
  home(p) { const a = this.teams[p.s].filter(q => !q.out), n = a.length, i = a.indexOf(p), spots = n > 2 ? [[2.1, 0], [3.5, -1.2], [3.5, 1.2]] : n > 1 ? [[2.7, -1], [2.7, 1]] : [[2.7, 0]], q = spots[Math.max(0, i)]; return [side(p.s) * q[0], q[1]]; }
  say(kind, o = {}) { this.events.push({ kind, ...o }); }
  serve(s) { const a = this.alive(s); this.state = 'serve'; this.serving = s; this.server = a[this.turn[s]++ % a.length]; this.ball = { mode: 'held', by: this.server, x: 0, y: 1, z: 0 }; this.wait = 1.3; this.idle = 0; this.active = s ? this.nearest(0, -2.7, 0) : this.server; this.spiker = this.setter = null; this.rally = 0; for (const p of this.teams.flat()) { p.swing = null; p.charge = 0; p.down = Math.min(p.down, .8); } this.say('serve', { s, p: this.server }); }
  nearest(s, x, z, skip) { let best = null, d = 1e9; for (const p of this.alive(s)) { if (p === skip) continue; const q = dist(p, x, z) + (p.down > 0 ? 3 : 0); if (q < d) { d = q; best = p; } } return best; }

  // ---------- the ball: always on its way from a to b in T seconds ----------
  fly(kind, a, b, T, up, o = {}) { const f = { kind, a: { ...a }, b: { ...b }, T: T * this.float, t: 0, arc: up * (kind === 'bump' || kind === 'set' || kind === 'toss' || kind === 'free' || kind === 'serve' ? 1 + (this.float - 1) * 1.6 : 1), bend: this.rng() < .5 ? -1 : 1, ...o };
    if (a.x * b.x < 0) { const k = a.x / (a.x - b.x), y = a.y + (b.y - a.y) * k, need = NET + .28 - y; if (f.arc * 4 * k * (1 - k) < need) f.arc = need / (4 * k * (1 - k)); }
    this.ball = { mode: 'fly', f, x: a.x, y: a.y, z: a.z }; return f; }
  where(f, k) { const o = f.power && POWERS[f.power].path && k > 0 && k < 1 ? POWERS[f.power].path(k, f.bend, Math.sign(f.b.x - f.a.x)) : [0, 0, 0]; return { x: f.a.x + (f.b.x - f.a.x) * k + o[0], y: f.a.y + (f.b.y - f.a.y) * k + f.arc * 4 * k * (1 - k) + o[1], z: f.a.z + (f.b.z - f.a.z) * k + o[2] }; }
  over(p, kind, x, z) { const r = 1 - p.s, pw = kind === 'super' ? POWERS[p.who.power] : null, b = { x: side(r) * clamp(Math.abs(x), .9, L - .3), y: LOW, z: clamp(z, -W + .25, W - .25) }, a = { x: this.ball.x, y: this.ball.y, z: this.ball.z };
    let T = pw ? pw.time : { ace: 1.05, serve: 1.45, free: 1.6, hit: 1.15, smash: .8, drop: .82 }[kind]; T *= p.s ? this.ai.slow : 1.05; this.rally++;
    const f = this.fly(kind, a, b, T, { ace: .7, serve: 1.5, free: 1.8, hit: .7, smash: 0, drop: 1, super: pw?.path ? .35 : 0 }[kind], { by: p, power: pw ? p.who.power : '' }); f.danger = DANGER[kind] || 0; f.to = r; f.judged = null; this.setter = this.spiker = null;
    const who = this.nearest(r, b.x, b.z); f.who = who; f.block = r ? this.rng() < this.ai.block * (kind === 'super' ? .7 : 1) : false; if (r === 0) this.active = who; this.say(kind === 'super' ? 'super' : 'over', { p, how: kind, power: f.power }); }
  // The stick picks a rival: forward is deep, back is close to the net, and sideways is sideways.
  target(p, x = 0, z = 0) { const fwd = -side(p.s) * x, tx = 2.8 + fwd * 1.4, tz = z * 1.7; if (Math.abs(x) + Math.abs(z) < .2) return this.pick || this.alive(1 - p.s)[0]; let best = null, d = 1e9; for (const q of this.alive(1 - p.s)) { const e = Math.hypot(Math.abs(q.x) - tx, q.z - tz); if (e < d) { d = e; best = q; } } return best; }
  gap(s) { let best = [2, 0], d = -1; for (const x of [1.1, 1.9, 3, 4.1]) for (const z of [-1.8, -.9, 0, .9, 1.8]) { const e = Math.min(...this.alive(s).map(p => Math.hypot(Math.abs(p.x) - x, p.z - z))) + this.rng() * .5; if (e > d) { d = e; best = [x, z]; } } return best; }

  // ---------- energy ----------
  hurt(p, n, from) { p.hp = Math.max(0, p.hp - Math.round(n)); this.say('hurt', { p, n: Math.round(n) }); if (p.hp > 0) return false; p.out = true; p.swing = null; this.say('out', { p, from }); return true; }
  dead(s, wait = 1.5) { this.ball.mode = 'dead'; this.state = 'dead'; this.wait = wait; this.next = s; const over = this.alive(0).length ? this.alive(1).length ? -1 : 0 : 1; if (over >= 0) { this.state = 'over'; this.winner = over; this.say('end', { s: over }); } }
  land(s, x, z) { this.ball.y = .16; const p = this.nearest(s, x, z); this.say('floor', { s, x, z }); if (p) this.hurt(p, FLOOR); this.dead(1 - s); }
  arrive(f) { const s = f.to, big = f.power ? POWERS[f.power].size || 1 : 1, reach = REACH * (big > 1 ? 1.25 : 1), at = f.b; let p = f.who && !f.who.out && dist(f.who, at.x, at.z) < reach ? f.who : null; if (!p) for (const q of this.alive(s)) if (dist(q, at.x, at.z) < reach && (!p || dist(q, at.x, at.z) < dist(p, at.x, at.z))) p = q; if (p && p.down > 0) p = null; if (!p) return this.land(s, at.x, at.z);
    if (f.danger) { const good = s ? f.block : f.judged === 'gold', near = !s && f.judged === 'near'; if (good) { this.say('block', { p, how: f.kind }); p.charge = 1; p.still = -.6; }
      else { const n = f.danger * (f.by.who.hit || 1) * (f.power ? POWERS[f.power].hit : 1) * (near ? .5 : 1) * (f.by.s ? [.62, .72, .8, .82, .9][this.level] * (1 - this.ease * .08) : 1); p.down = near ? .4 : 1.1; p.vx = side(s) * 3.4; this.say('slam', { p, how: f.kind, near });
        if (f.kind === 'super' && !near) for (const q of this.alive(s)) if (q !== p && dist(q, p.x, p.z) < 1.2) { q.down = .8; q.vx = side(s) * 2.5; this.hurt(q, n * .4, f.by); }
        if (this.hurt(p, n, f.by)) return this.dead(1 - s, 2.1); } }
    this.say('bump', { p }); this.pass(p); }
  pass(p) { const s = p.s, mates = this.alive(s).filter(q => q !== p && q.down <= 0), you = this.teams[0][0], q = mates.filter(m => m !== you); let setter = null, spiker = null;
    if (!mates.length) setter = spiker = p; else { const pool = s === 0 && q.length ? q : mates; setter = pool.reduce((a, b) => Math.abs(a.x) < Math.abs(b.x) ? a : b); const rest = this.alive(s).filter(m => m !== setter && (m.down <= .9 || m === p)); spiker = rest.length ? rest[this.rng() * rest.length | 0] : p; if (s === 0 && rest.includes(you) && this.rng() < .6) spiker = you; }
    this.setter = setter; this.spiker = spiker; const z = (this.rng() * 2 - 1) * 1.2; this.contact = { x: side(s) * .95, y: HIT, z }; if (s === 0) this.active = spiker; const foes = this.alive(1 - s); this.pick = foes[this.rng() * foes.length | 0];
    if (s) { const r = this.rng(); this.plan = r < this.ai.super ? 'super' : r < this.ai.super + this.ai.smash ? 'smash' : r < .9 ? 'hit' : 'drop'; }
    this.fly('bump', { x: this.ball.x, y: LOW, z: this.ball.z }, { x: side(s) * 1.5, y: 1.25, z: clamp(z - .8 * Math.sign(z || 1), -W, W) }, 1.2, 1.3, { to: s }); }
  strike(p, kind, aim) { p.swing = null; if (kind === 'drop') { const [x, z] = this.gap(1 - p.s); return this.over(p, 'drop', x, z); } const q = aim || this.pick, t = q && !q.out ? q : this.alive(1 - p.s)[0], n = p.s && kind !== 'super' ? .5 : .15; this.over(p, kind, t.x + (this.rng() - .5) * n, t.z + (this.rng() - .5) * n * 2); }

  // ---------- buttons, for the player's team ----------
  press(b, cx, cz) { const p = this.active, f = this.ball.f; if (!p || p.out || this.state === 'over') return;
    if (this.state === 'serve' && this.serving === 0) { if (this.ball.mode === 'held') return this.toss(p); if (f?.kind === 'toss' && !p.swing) { const e = f.T - f.t - LEAD; if (e > .3) return this.say('early', { p }); this.jump(p); p.swing = { at: Math.max(f.T, f.t + .1), kind: Math.abs(e) <= this.gold ? 'ace' : 'serve' }; } return; }
    if (this.state !== 'play' || !f) return;
    if (f.to === 0 && f.by && f.by.s === 1) { if (b) { if (p.dive <= 0 && p.down <= 0) { let x = f.b.x - p.x, z = f.b.z - p.z; if (Math.hypot(cx, cz) > .3) { x = cx; z = cz; } const n = Math.hypot(x, z); if (n > .15) { p.dive = .55; p.dx = x / n; p.dz = z / n; p.far = Math.hypot(cx, cz) > .3 ? 9 : n; this.say('dive', { p }); } } return; }
      if (!f.danger || f.judged) return; const e = f.T - f.t; if (e > .75) return this.say('early', { p }); f.judged = e <= this.gold * 2 ? 'gold' : 'near'; p.hold = .4; return; }
    if (p === this.spiker && !p.swing && p.down <= 0) { if (f.kind !== 'set') return; const e = f.T - f.t - LEAD; if (e > .4) { if (p.y <= 0) this.say('early', { p }); return; }
      const good = Math.abs(e) <= this.gold; this.jump(p); p.swing = { at: Math.max(f.T, f.t + .1), kind: b ? 'drop' : good && p.charge >= 1 ? 'super' : good ? 'smash' : 'hit', aim: true }; this.say('leap', { p, gold: good && !b }); } }
  jump(p) { p.vy = 3.9 / Math.sqrt(this.float); }
  toss(p) { this.fly('toss', { x: p.x, y: 1.1, z: p.z }, { x: p.x - side(p.s) * .25, y: HIT, z: p.z }, .95, .9, { to: p.s }); this.say('toss', { p }); }
  // What the player has to time right now, for the ring around the ball: seconds left until the right moment, or null.
  get cue() { const f = this.ball.f, p = this.active; if (this.ball.mode !== 'fly' || !p) return null; if (f.kind === 'toss' && f.to === 0) return p.swing ? null : { e: f.T - f.t - LEAD, half: this.gold, what: 'serve' }; if (f.kind === 'set' && f.to === 0) return p.swing ? null : { e: f.T - f.t - LEAD, half: this.gold, what: 'smash' }; if (f.danger && f.to === 0) return f.judged ? null : { e: f.T - f.t - this.gold, half: this.gold, what: 'block' }; return null; }

  // ---------- moving ----------
  run(p, x, z, speed, dt) { const k = 1 - Math.exp(-(this.slip ? 4.5 : 14) * dt); p.vx += (x * speed - p.vx) * k; p.vz += (z * speed - p.vz) * k; }
  goto(p, x, z, speed, dt) { const dx = x - p.x, dz = z - p.z, n = Math.hypot(dx, dz), v = Math.min(speed, n * 7); this.run(p, n > .02 ? dx / n : 0, n > .02 ? dz / n : 0, v, dt); return n; }
  move(p, dt, cmd) { const f = this.ball.mode === 'fly' ? this.ball.f : null, top = p.who.speed || 4, mine = p === this.active && p.s === 0; p.down = Math.max(0, p.down - dt); p.hold = Math.max(0, p.hold - dt); if (p.y > 0 || p.vy > 0) { p.y += p.vy * dt; p.vy -= 12 / this.float * dt; if (p.y <= 0) p.y = p.vy = 0; }
    if (p.out) return; const want = mine && cmd ? Math.hypot(cmd.x, cmd.z) : 0;
    if (p.dive > 0) { p.dive -= dt; const v = p.dive > .2 && p.far > 0 ? 7 : 0; p.far -= 7 * dt; p.vx = p.dx * v; p.vz = p.dz * v; }
    else if (p.down > 0) { p.vx *= Math.exp(-3 * dt); p.vz *= Math.exp(-3 * dt); }
    else if (this.state === 'serve' && p === this.server) this.goto(p, side(p.s) * (L - .4), 0, 6, dt);
    else if (want > .2) { this.run(p, cmd.x, cmd.z, top, dt); if (p === this.spiker && f?.kind === 'set') p.vz += clamp(this.contact.z - p.z, -1, 1) * 9 * dt; }
    else if (f && f.to === p.s && f.by && f.who === p) { if (p.s === 0) this.goto(p, f.b.x, f.b.z, 2.7, dt); else if (f.t > this.ai.react + (f.kind === 'drop' ? .25 : 0)) this.goto(p, f.b.x, f.b.z, top * .85, dt); else this.run(p, 0, 0, 0, dt); }
    else if (f && p === this.setter && f.kind === 'bump') this.goto(p, f.b.x + side(p.s) * .12, f.b.z, 6, dt);
    else if (f && p === this.spiker && (f.kind === 'bump' || f.kind === 'set')) { const c = this.contact, x = c.x + side(p.s) * .1, left = (f.kind === 'bump' ? 1.35 * this.float : 0) + f.T - f.t; if (p.s === 0) this.goto(p, x, c.z, 2.1, dt); else if (left > .75) this.goto(p, side(1) * 3.1, c.z, top, dt); else this.goto(p, x, c.z, 5.5, dt); }
    else { const h = this.home(p); this.goto(p, h[0], h[1], top * .6, dt); }
    p.x += p.vx * dt; p.z += p.vz * dt; const m = side(p.s), a = clamp(p.x * m, .5, L + .5); if (a !== p.x * m) { p.x = a * m; p.vx = 0; } const z = clamp(p.z, -W - .3, W + .3); if (z !== p.z) { p.z = z; p.vz = 0; }
    const v = Math.hypot(p.vx, p.vz); if (mine && want > .2 && v > 2.4 && p.dive <= 0 && p.down <= 0) { p.charge = Math.min(1, p.charge + v * dt / 1.7); p.still = 0; } else if ((p.still += dt) > .7) p.charge = Math.max(0, p.charge - 2 * dt); }

  step(dt, cmd = {}) { const cx = cmd.x || 0, cz = cmd.z || 0; if (this.state === 'over') { for (const p of this.teams.flat()) this.move(p, dt); return; }
    if (cmd.a) this.press(0, cx, cz); if (cmd.b) this.press(1, cx, cz); for (const p of this.teams.flat()) this.move(p, dt, { x: cx, z: cz });
    const b = this.ball; if (this.state === 'dead') { b.vy = (b.vy || 0) - 9 * dt; b.y += b.vy * dt; if (b.y < .2) { b.y = .2; b.vy = Math.abs(b.vy) > 1 ? -b.vy * .55 : 0; } if ((this.wait -= dt) <= 0) this.serve(this.next); return; }
    if (b.mode === 'held') { const p = b.by; b.x = p.x - side(p.s) * .4; b.y = .95; b.z = p.z; if (p.s) { if ((this.wait -= dt) <= 0) this.toss(p); } else if ((this.idle += dt) > 9) this.toss(p); return; }
    const f = b.f; f.t += dt; const k = f.t / f.T; Object.assign(b, this.where(f, k));
    if (f.kind === 'toss') { const p = this.server; if (p.s) { if (f.t > f.T - LEAD && p.y === 0 && p.vy === 0 && !p.swing) { this.jump(p); p.swing = { at: f.T, kind: this.rng() < this.ai.super * .8 ? 'ace' : 'serve' }; } } if (p.swing ? f.t >= p.swing.at : f.t >= f.T + .3) { const kind = p.swing?.kind || 'serve'; this.state = 'play'; this.pick = null; const foes = this.alive(1 - p.s), q = foes[this.rng() * foes.length | 0], aim = p.s === 0 ? (this.pick = q, this.target(p, cx, cz)) : q; this.strike(p, kind, aim); } return; }
    if (f.kind === 'bump') { if (k >= 1) { const c = this.contact; this.say('set', { p: this.setter }); this.fly('set', { x: b.x, y: b.y, z: b.z }, c, 1.35, 1.15, { to: f.to }); } return; }
    if (f.kind === 'set') { const p = this.spiker, near = p && !p.out && dist(p, this.contact.x, this.contact.z) < (p.s ? 1.6 : 1.15); if (p && p.s && f.t > f.T - LEAD && !p.swing && p.down <= 0) { this.jump(p); p.swing = { at: f.T, kind: this.plan }; }
      if (p?.swing && f.t >= p.swing.at) { if (near) return this.strike(p, p.swing.kind, p.swing.aim ? this.target(p, cx, cz) : null); p.swing = null; this.say('whiff', { p }); }
      if (!p?.swing && f.t > f.T + .3 && near) { const h = this.gap(1 - p.s); return this.over(p, 'free', h[0] * .5 + 1.4, h[1] * .4); } if (b.y < .16) this.land(f.to, b.x, b.z); return; }
    if (k >= 1) this.arrive(f); }
}
