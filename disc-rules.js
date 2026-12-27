// Vincenzo's World: the rules of the Glow Disc Duel, with no pictures or sound in them, so they can be tested by themselves.
// The court is long in u (side 0 is at minus u, side 1 at plus u) and wide in v. Metres and seconds.
//
// How a rival is hard: by how it plays, never by cheating. A rival does not read your buttons, does not work out where a bounce or a bend
// will end up, and does not get better or worse with the score. It follows the disc it can see, it throws in an order that repeats
// (so it can be learned), and a red arrow shows where its next throw goes. The numbers for every rival are in disc-tour.js.
export const COURT = { L: 9, W: 4.6, net: .75, mid: 1.55 }; // half length, half width, how close to the net you can stand, half of the five-point goal
export const RULES = { set: 12, sets: 2, hold: 2.6, quick: .3, brace: .34, smash: 60 }; // points for a set, sets for a match, seconds you may hold the disc, a quick throw, how long a pop-up press lasts, seconds of Target Smash
const { L, W, net, mid } = COURT, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), HAND = 1.15, EDGE = W - .25, WIDE = 1.02, FASTEST = 22;

// power throws. v: speed, push: how far a catch shoves you back
export const TRICKS = { snake: { v: 17, push: 2 }, hook: { v: 18, push: 2 }, rocket: { v: 25, push: 3.4 }, pinball: { v: 19, push: 2 }, ghost: { v: 17, push: 1.6 }, twin: { v: 16, push: 1.6 }, yoyo: { v: 17, push: 2.4 }, meteor: { v: 0, push: 0 } };
export const ITEMS = ['power', 'shoes', 'hands', 'double']; // prizes that float over the net: a free power throw, fast shoes, giant hands, double points

const body = (side, who) => ({ side, who, u: side * 6, v: 0, vu: 0, vv: 0, push: 0, dash: 0, rest: 0, du: 0, dv: 0, under: 0, brace: 0, stun: 0, safe: false, shoes: 0, hands: 0, double: false, gift: false, power: false, score: 0, sets: 0, held: 0 });
const tally = () => ({ bank: 0, lob: 0, power: 0, five: 0, pop: 0, curve: 0, save: 0, trick: 0, item: 0, goals: 0, quick: 0, dash: 0, curved: false });
const fold = v => { const s = 4 * EDGE; let x = ((v + EDGE) % s + s) % s; if (x > 2 * EDGE) x = s - x; return x - EDGE; }; // where a straight throw ends up after the side walls
const REST = { x: 0, y: 0, a: false, b: false, c: false };

export class Duel {
  // me, rival: { speed, power, trick }. A rival that the computer plays also has a `mind`. court: what the court does (disc-tour.js).
  // smash: Target Smash, with nobody on the other side. boost: points that side 0 starts every set with (a head start the player asked for)
  constructor({ me, rival = null, court = {}, smash = false, boost = 0, rnd = Math.random }) {
    this.rnd = rnd; this.court = court; this.smash = smash; this.boost = boost; this.t = 0; this.events = []; this.made = 0;
    this.p = [body(-1, me), body(1, rival || { speed: 1, power: 1, trick: 'snake' })]; this.p[0].score = boost; this.stats = [tally(), tally()]; this.rally = 0; this.best = 0;
    this.disc = { mode: 'held', by: 0, from: 0, dir: 1, u: 0, v: 0, h: HAND, vu: 0, vv: 0, trick: '', age: 0, n: 0, curve: 0, bend: 1, jump: 0, hot: false, twin: null, base: 0 };
    this.next = 0; this.turn = 0; this.flip = 1; this.shot = null; this.ai = { see: 0, wait: 1, fooled: false, jumped: false };
    this.pegs = (court.pegs || []).map(p => ({ ...p, u0: p.u, v0: p.v, hit: 0 })); this.vents = (court.vents || []).map(p => ({ ...p, state: 'off', t: 0 })); this.ventIn = 4;
    this.wind = 0; this.gust = 0; this.gustIn = 3; this.goalMid = [0, 0]; this.item = null; this.itemIn = 8; this.targets = []; this.left = RULES.smash; this.combo = 0; this.serve(0); }
  get heat() { return 1 + Math.min(.5, Math.max(0, this.rally - 3) * .04); } // a long rally gets faster and faster
  say(kind, data = {}) { this.events.push({ kind, ...data }); }
  serve(to) { this.rally = 0; this.state = 'serve'; this.wait = 1.1; for (const p of this.p) { p.u = p.side * 6; p.v = p.push = p.dash = p.under = p.vu = p.vv = p.brace = p.stun = 0; p.power = false; } this.give(to); }
  give(i) { const d = this.disc, p = this.p[i]; d.mode = 'held'; d.by = i; d.trick = ''; d.vu = d.vv = d.curve = 0; d.twin = null; p.held = 0; p.dash = p.brace = 0; if (p.gift) { p.gift = false; p.power = true; } this.carry(); if (p.who.mind) this.choose(p.who.mind); }
  carry() { const d = this.disc, p = this.p[d.by]; d.u = p.u - p.side * .55; d.v = p.v; d.h = HAND; }
  trickOf(p) { const t = p.who.trick; return Array.isArray(t) ? t[(p.tricks || 0) % t.length] : t; }

  // ---------- throws ----------
  // aim: -1 to 1 across the court. curve: a throw that swings out and bends back in. A quick throw (soon after the catch) goes faster
  throw(i, aim, curve = false) { const d = this.disc, p = this.p[i], o = this.p[1 - i], st = this.stats[i]; if (this.state !== 'play' || d.mode !== 'held' || d.by !== i) return false;
    const quick = p.held < RULES.quick, trick = p.power ? this.trickOf(p) : '', a = clamp(aim, -1, 1) * WIDE, dir = -p.side;
    const base = trick ? TRICKS[trick].v : Math.min(FASTEST, (10.5 + 4 * clamp(1 - p.held / 1.1, 0, 1)) * p.who.power * (this.court.fast || 1) * this.heat), bend = aim > .15 ? -1 : aim < -.15 ? 1 : this.rnd() < .5 ? -1 : 1;
    p.power = false; st.curved = false; if (quick) st.quick++; if (trick) { st.trick++; p.tricks = (p.tricks || 0) + 1; } this.watch(1 - i, trick);
    if (trick === 'meteor') { this.toss(i, clamp(dir * (3 + this.rnd() * 4.5), -L + 1, L - 1), clamp(aim * (W - .8) + (this.rnd() - .5) * 1.6, -W + .8, W - .8), .95, 9, 3); d.trick = trick; this.say('trick', { i, trick }); return true; }
    Object.assign(d, { mode: 'fly', from: i, dir, trick, age: 0, n: 0, base, bend, curve: 0, twin: null, hot: false, jump: 0, h: HAND, vu: dir * Math.cos(a) * base, vv: Math.sin(a) * base });
    if (curve && !trick) { const side = Math.abs(aim) > .15 ? Math.sign(aim) : o.v > p.v ? -1 : 1; d.vv = side * base * .74; d.vu = dir * base * .78; d.curve = -side * 17 * (base / 13); st.curved = true; }
    if (trick === 'hook') { d.vv = -bend * base * .8; d.vu = dir * base * .72; } if (trick === 'pinball') { d.vv = -bend * base * .86; d.vu = dir * base * .56; } if (trick === 'twin') { d.vv = bend * base * .42; d.vu = dir * base * .9; d.twin = { v: d.v, vv: -d.vv }; this.ai.fooled = this.rnd() < .5; }
    this.say(trick ? 'trick' : curve ? 'curve' : 'throw', { i, quick, trick }); return true; }
  // a lob goes up and over. deep: 0 (just over the net) to 1 (at the back)
  lob(i, aim, deep) { const d = this.disc, p = this.p[i]; if (this.state !== 'play' || d.mode !== 'held' || d.by !== i) return false;
    p.power = false; this.toss(i, -p.side * (2.2 + clamp(deep, 0, 1) * (L - 3.4)), clamp(p.v + clamp(aim, -1, 1) * 4.5, -W + .7, W - .7), 1.2 / Math.sqrt(this.court.fast || 1), 4.4, 2); this.watch(1 - i); this.say('lob', { i }); return true; }
  toss(from, tu, tv, time, top, pts) { const d = this.disc; Object.assign(d, { mode: 'lob', from, dir: -this.p[from].side, trick: '', age: 0, time, su: d.u, sv: d.v, sh: d.h, top, tu, tv, pts, twin: null, curve: 0, vu: 0, vv: 0 }); for (const p of this.p) p.under = 0; }
  watch(i, trick) { const m = this.p[i].who.mind; if (m) { this.ai.see = m.react + (trick === 'ghost' ? .3 : 0); this.ai.fooled = false; this.ai.jumped = false; } }

  // in: { x, y, a, b, c } for each side. x is along the court toward the plus end, y across it.
  // With the disc: a throws, b lobs, c throws a curve. Without it: a dashes, b gets ready to pop the disc up. a, b and c are true for one step only
  step(dt, one, two = null) { this.t += dt; if (this.state === 'over') return; this.scenery(dt);
    if (this.state !== 'play') { if ((this.wait -= dt) <= 0) { if (this.state === 'serve') { this.state = 'play'; this.p[this.disc.by].held = 0; this.say('go', { i: this.disc.by }); } else { if (this.wipe) this.clear(); this.serve(this.next); } } if (this.state === 'serve') { this.carry(); return; } }
    if (this.smash) { this.gallery(dt); if (this.state === 'over') return; }
    const cmd = [one, two || (this.p[1].who.mind ? this.think(dt) : REST)]; this.p.forEach((p, i) => this.move(p, i, cmd[i] || REST, dt)); this.fly(dt); }

  move(p, i, c, dt) { const d = this.disc, mine = d.mode === 'held' && d.by === i, play = this.state === 'play', ice = this.court.ice; for (const k of ['rest', 'brace', 'shoes', 'hands', 'stun']) p[k] = Math.max(0, p[k] - dt);
    let x = c.x || 0, y = c.y || 0, n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; n = 1; } const out = p.stun > 0; if (out) { x = y = n = 0; p.dash = 0; }
    if (mine && play) { p.held += dt; p.vu = p.vv = 0; const aim = this.aim(y); if (c.b) this.lob(i, y, clamp(.55 - x * p.side * .45, 0, 1)); else if (c.c) this.throw(i, aim, true); else if (c.a || p.held > RULES.hold) this.throw(i, aim); }
    else { if (play && !out && !p.rest) { if (c.a) { p.dash = .24; p.rest = .55; if (n > .25) { p.du = x / n; p.dv = y / n; } else { p.du = 0; p.dv = Math.sign(d.v - p.v) || 1; } this.stats[i].dash++; this.say('dash', { i }); } else if (c.b) { p.brace = RULES.brace; p.rest = .6; this.say('brace', { i }); } }
      if (p.dash > 0) { p.dash -= dt; p.vu = p.du * 13; p.vv = p.dv * 13; } else { const k = 1 - Math.exp(-(ice ? 3.2 : 16) * dt), s = 6.2 * p.who.speed * (p.shoes > 0 ? 1.4 : 1) * (ice ? 1.12 : 1); p.vu += (x * s - p.vu) * k; p.vv += (y * s - p.vv) * k; } }
    p.push *= Math.exp(-7 * dt); p.u = clamp(p.u + (p.vu + p.side * p.push * 7) * dt, p.side < 0 ? -L + .5 : net, p.side < 0 ? -net : L - .5); const v = p.v + p.vv * dt; p.v = clamp(v, -W + .5, W - .5); if (v !== p.v) p.vv *= -.3; if (d.mode === 'held' && d.by === i) this.carry(); }
  aim(y) { return Math.abs(y) < .15 ? 0 : clamp(Math.atan2(y, Math.max(.35, 1 - Math.abs(y))) / WIDE, -1, 1); } // from the stick to a throw. The further sideways, the wider

  // ---------- what the court does ----------
  scenery(dt) { const c = this.court, t = this.t, play = this.state === 'play';
    for (const p of this.pegs) { p.hit = Math.max(0, p.hit - dt * 3); if (p.roll) p.v = p.v0 + Math.sin(t * p.roll + (p.off || 0)) * p.far; if (p.spin) { const a = t * p.spin + (p.off || 0); p.u = Math.cos(a) * p.far * .55; p.v = Math.sin(a) * p.far; } }
    if (c.slide) for (const i of [0, 1]) this.goalMid[i] = Math.sin(t * c.slide + i * Math.PI) * (W - mid - .1);
    if (c.wind) { if ((this.gustIn -= dt) <= 0) { this.gust = this.gust ? 0 : this.rnd() < .5 ? -1 : 1; this.gustIn = this.gust ? 4.5 : 2.5; if (this.gust) this.say('wind', { way: this.gust }); } this.wind += (this.gust * c.wind - this.wind) * (1 - Math.exp(-2 * dt)); }
    if (this.vents.length) { if (play && (this.ventIn -= dt) <= 0) { for (const s of [-1, 1]) { const off = this.vents.filter(v => v.state === 'off' && Math.sign(v.u) === s); if (off.length) { const v = off[Math.floor(this.rnd() * off.length)]; v.state = 'warn'; v.t = 1.3; } } this.say('rumble'); this.ventIn = 3.6; }
      let on = false; for (const v of this.vents) { if (v.state !== 'off' && (v.t -= dt) <= 0) { if (v.state === 'warn') { v.state = 'on'; v.t = .8; this.say('blast', { u: v.u, v: v.v }); } else v.state = 'off'; } if (v.state === 'on') { on = true; this.p.forEach((p, i) => { if (!p.safe && Math.hypot(p.u - v.u, p.v - v.v) < v.r + .2 && !(this.disc.mode === 'held' && this.disc.by === i)) { p.stun = .85; p.safe = true; p.vu = p.vv = 0; this.say('ouch', { i }); } }); } } if (!on) for (const p of this.p) p.safe = false; }
    if (this.smash || c.items === false) return; const it = this.item;
    if (it) { it.life -= dt; it.v = it.v0 + Math.sin(t * 1.3) * .45; if (it.life <= 0) this.item = null; }
    else if (play && (this.itemIn -= dt) <= 0) { let v = 0; for (let k = 0; k < 8; k++) { v = (this.rnd() * 2 - 1) * (W - 1.6); if (![...this.pegs.filter(p => !p.roll && !p.spin), ...(c.gates || [])].some(p => Math.abs(p.u) < 1 && Math.abs(p.v - v) < 1.5)) break; } this.item = { kind: ITEMS[Math.floor(this.rnd() * ITEMS.length)], u: 0, v, v0: v, life: 9 }; this.itemIn = 9 + this.rnd() * 5; this.say('item'); } }
  grab(i) { const it = this.item, p = this.p[i]; if (it.kind === 'power') p.gift = true; if (it.kind === 'shoes') p.shoes = 9; if (it.kind === 'hands') p.hands = 9; if (it.kind === 'double') p.double = true; this.stats[i].item++; this.item = null; this.say('got', { i, item: it.kind, u: it.u, v: it.v }); }

  // ---------- the disc ----------
  fly(dt) { const d = this.disc; if (d.mode !== 'fly' && d.mode !== 'lob' || this.state !== 'play') return; d.age += dt;
    if (d.mode === 'lob') { const k = Math.min(1, d.age / d.time), i = 1 - d.from, p = this.p[i], nobody = this.smash && i === 1; d.u = d.su + (d.tu - d.su) * k; d.v = d.sv + (d.tv - d.sv) * k; d.h = d.sh * (1 - k) + 4 * d.top * k * (1 - k);
      if (k > .3 && p.stun <= 0 && Math.hypot(p.u - d.tu, p.v - d.tv) < .75) p.under += dt; else p.under = 0; // stand on the mark and wait for it: that charges a power throw
      if (!nobody && k > .84 && p.stun <= 0 && Math.hypot(p.u - d.u, p.v - d.v) < 1.25) return this.caught(i, p.under > .38 && d.trick !== 'meteor');
      if (k >= 1) { if (!nobody) return this.point(d.from, d.pts, 'floor'); for (const t of [...this.targets]) if (Math.hypot(t.u - d.u, t.v - d.v) < t.r + .8) this.hit(t); Object.assign(d, { mode: 'fly', from: 1, dir: -1, vu: -11, vv: (this.rnd() - .5) * 8, h: HAND, age: 0, trick: '', curve: 0 }); this.say('bounce', { u: d.u, v: d.v }); } return; }
    const steps = Math.max(1, Math.ceil(Math.hypot(d.vu, d.vv) * dt / .2)), h = dt / steps;
    for (let s = 0; s < steps; s++) { const now = d.age - dt + s * h; let wave = 0;
      if (d.trick === 'hook') d.vv = clamp(d.vv + d.bend * 26 * h, -14, 14); if (d.trick === 'snake') wave = Math.cos(now * 13) * 11 * d.bend; if (d.trick === 'yoyo') d.vu = d.dir * (now < .34 ? 17 : now < .72 ? -7 : 25);
      if (d.curve) d.vv += d.curve * h; if (this.wind && !d.trick) d.vv = clamp(d.vv + this.wind * h, -16, 16);
      d.u += d.vu * h; d.v += (d.vv + wave) * h; if (d.twin) { d.twin.v += d.twin.vv * h; if (Math.abs(d.twin.v) > EDGE) { d.twin.v = Math.sign(d.twin.v) * EDGE; d.twin.vv *= -1; } }
      if (Math.abs(d.v) > EDGE) { const g = Math.sign(d.v); d.v = g * Math.max(0, 2 * EDGE - Math.abs(d.v)); if (d.vv * g > 0) d.vv *= -1; if (d.trick === 'hook') d.bend = 0; if (d.trick === 'snake') d.bend = -d.bend; d.curve = 0; d.n++; this.say('bounce', { u: d.u, v: g * W }); }
      if (d.trick !== 'rocket') for (const p of this.pegs) { const x = d.u - p.u, y = d.v - p.v, r = Math.hypot(x, y); if (r >= p.r + .4 || !r) continue; const nx = x / r, ny = y / r, dot = d.vu * nx + d.vv * ny; d.u = p.u + nx * (p.r + .41); d.v = clamp(p.v + ny * (p.r + .41), -EDGE, EDGE); if (dot >= 0) continue;
        d.vu -= 2 * dot * nx; d.vv -= 2 * dot * ny; const v = Math.hypot(d.vu, d.vv); if (Math.abs(d.vu) < v * .45) { d.vu = (Math.sign(d.vu) || d.dir) * v * .45; d.vv = (Math.sign(d.vv) || 1) * v * .89; } d.curve = 0; d.trick = ''; d.twin = null; d.n++; p.hit = 1; this.say('peg', { u: p.u, v: p.v });
        if (Math.sign(d.vu) !== d.dir) { d.dir = -d.dir; d.from = 1 - d.from; this.watch(1 - d.from); } } // it came back: now the thrower has to catch it
      const gates = this.court.gates; d.jump -= h; if (gates && d.jump <= 0) for (const g of [0, 1]) if (Math.hypot(d.u - gates[g].u, d.v - gates[g].v) < .8) { const o = gates[1 - g]; this.say('gate', { u: gates[g].u, v: gates[g].v, tu: o.u, tv: o.v }); d.u = o.u + d.dir * .3; d.v = o.v; d.jump = .6; d.curve = 0; break; }
      for (const v of this.vents) if (v.state === 'on' && !d.hot && Math.hypot(d.u - v.u, d.v - v.v) < v.r + .3) { d.vu *= 1.35; d.vv *= 1.35; d.hot = true; this.say('hot', { u: d.u, v: d.v }); }
      const it = this.item; if (it && Math.hypot(d.u - it.u, d.v - it.v) < 1) this.grab(d.from);
      const i = 1 - d.from, p = this.p[i];
      if (this.smash && i === 1) { for (const t of [...this.targets]) if (Math.hypot(d.u - t.u, d.v - t.v) < t.r + .4) this.hit(t); if (d.u >= L - .2) { Object.assign(d, { u: L - .2, vu: -clamp(Math.abs(d.vu), 9, 15), vv: clamp(d.vv + (this.rnd() - .5) * 6, -9, 9), from: 1, dir: -1, curve: 0, trick: '', twin: null }); this.say('bounce', { u: L, v: d.v }); } continue; }
      const away = d.trick === 'yoyo' && now >= .34 && now < .72, reach = (p.dash > 0 ? 1.05 : .85) + (p.hands > 0 ? .55 : 0);
      if (!away && p.stun <= 0 && Math.hypot(p.u - d.u, p.v - d.v) < reach) return this.caught(i, false);
      if (d.twin && p.stun <= 0 && Math.hypot(p.u - d.u, p.v - d.twin.v) < reach) { this.say('fake', { u: d.u, v: d.twin.v }); d.twin = null; this.ai.fooled = false; }
      if (Math.abs(d.u) >= L) { d.u = Math.sign(d.u) * L; const side = d.u < 0 ? 0 : 1; if (!this.smash) return this.point(1 - side, Math.abs(d.v - this.goalMid[side]) < mid ? 5 : 3, 'goal'); this.combo = 0; this.next = 0; d.mode = 'dead'; this.state = 'point'; this.wait = .8; this.say('miss', { u: d.u, v: d.v }); return; } } }
  caught(i, power) { const d = this.disc, p = this.p[i], st = this.stats[i], fast = Math.hypot(d.vu, d.vv), lob = d.mode === 'lob', trick = d.trick, dash = p.dash > 0; this.rally++; this.best = Math.max(this.best, this.rally); if (trick) st.save++; if (power) st.power++;
    if (p.brace > 0 && !lob && !trick) { p.brace = 0; st.pop++; d.h = HAND + .4; this.toss(1 - i, clamp(p.u + p.side * this.rnd() * .9, -L + 1, L - 1), clamp(p.v + (this.rnd() < .5 ? -1 : 1) * (.7 + this.rnd() * .8), -W + .8, W - .8), 1.15, 3.6, 2); this.say('pop', { i }); if (p.who.mind) this.ai.see = .12; return; } // popped up: now get under it
    if (!lob) p.push = trick ? TRICKS[trick].push : clamp((fast - 9) / 6, 0, 1.4); p.under = 0; p.power = power; this.give(i); this.say('catch', { i, fast, power, trick, lob, dash }); }
  point(i, n, how) { const p = this.p[i], d = this.disc, st = this.stats[i], two = p.double, trick = d.trick, five = n === 5; if (two) { n *= 2; p.double = false; } p.score += n; st.goals++;
    if (how === 'floor') st.lob++; else if (d.from === i) { if (d.n) st.bank++; if (five) st.five++; if (st.curved) st.curve++; }
    d.mode = 'dead'; d.twin = null; this.next = 1 - i; this.state = 'point'; this.wait = 1.9; this.say('point', { i, n, how, two, five, trick, u: d.u, v: d.v });
    if (p.score >= RULES.set) { p.sets++; if (p.sets >= RULES.sets) { this.state = 'over'; this.say('match', { i }); } else { this.wait = 2.9; this.wipe = true; this.say('set', { i }); } } }
  clear() { this.wipe = false; this.p[0].score = this.boost; this.p[1].score = 0; this.turn = 0; this.flip = 1; }

  // ---------- a rival's mind ----------
  // mind: { react: seconds before they move, run: part of full speed, lead: seconds they look ahead along the disc's straight path, bank: do they think of a bounce off the wall, home: where they wait,
  //         plan: their throws in order, tell: how long the red arrow shows, wait: how long they hold the disc, dash, charge: do they do those, pop: how often they pop the disc up }
  // a throw in the plan: a number is where to aim (it swaps sides every round), 'curve', 'lob' (deep), 'drop' (short), 'you' (straight at you), 'gap' (where you are not)
  choose(m) { const p = this.p[1], you = this.p[0], s = m.plan[this.turn % m.plan.length]; if (this.turn && this.turn % m.plan.length === 0) this.flip = -this.flip; this.turn++; const o = { kind: 'throw', aim: 0, deep: 0 };
    if (typeof s === 'number') o.aim = s * this.flip; else if (s === 'curve') { o.kind = 'curve'; o.aim = .8 * this.flip; } else if (s === 'lob' || s === 'drop') { o.kind = 'lob'; o.deep = s === 'lob' ? .85 : 0; o.aim = clamp((this.flip * 2.4 - p.v) / 4.5, -1, 1); }
    else { const v = s === 'you' ? you.v : you.v > 0 ? -W + 1.2 : W - 1.2; o.aim = clamp(Math.atan2(v - p.v, p.u - (s === 'you' ? you.u : -L)) / WIDE, -1, 1); }
    this.shot = o; this.ai.wait = m.wait + (p.power ? .35 : 0); }
  get tell() { const d = this.disc, p = this.p[1], m = p.who.mind; return m && this.shot && this.state === 'play' && d.mode === 'held' && d.by === 1 && p.held > this.ai.wait - m.tell ? this.shot : null; } // what the red arrow shows
  think(dt) { const d = this.disc, p = this.p[1], m = p.who.mind, c = { x: 0, y: 0, a: false, b: false, c: false }; if (this.state !== 'play') return c;
    const go = (u, v, k = m.run) => { const x = u - p.u, y = v - p.v, n = Math.hypot(x, y); if (n > .12) { const s = Math.min(1, n * 2.2) * k; c.x = x / n * s; c.y = y / n * s; } }, hot = this.vents.find(v => v.state !== 'off' && Math.hypot(p.u - v.u, p.v - v.v) < v.r + .5);
    if (d.mode === 'held' && d.by === 1) { if (p.held >= this.ai.wait) { const s = this.shot; if (s.kind === 'lob' && !p.power) this.lob(1, s.aim, s.deep); else this.throw(1, s.aim, s.kind === 'curve'); } return c; }
    if (d.mode === 'fly' && d.from === 0) { if ((this.ai.see -= dt) > 0) return c; const seen = d.twin && this.ai.fooled ? d.twin.v : d.v, left = (p.u - d.u) / Math.max(4, Math.abs(d.vu)), gap = Math.abs(d.v - p.v);
      const on = seen + d.vv * clamp(left, 0, m.lead); go(p.u, clamp(fold(on), -W + .5, W - .5)); // they go where the disc they see is heading, in a straight line. Only the best think of one bounce. A bend, a fake or a bumper sends them the wrong way
      if (!this.ai.jumped && !p.rest && left > .04 && left < .22) { if (m.dash && gap > 1.1) { this.ai.jumped = true; c.a = true; c.x = 0; c.y = Math.sign(d.v - p.v); } else if (m.pop && gap < .6 && !d.trick) { this.ai.jumped = true; if (this.rnd() < m.pop) { c.b = true; c.x = c.y = 0; } } } return c; }
    if (d.mode === 'lob' && d.from === 0) { if ((this.ai.see -= dt) <= 0) { const k = d.age / d.time; if (m.charge || k > .62) go(d.tu, d.tv); else go(d.tu + 1.3, d.tv); } return c; } // only some know to wait under it
    if (hot) go(p.u, p.v + (p.v > hot.v ? 2 : -2)); else go(m.home, 0, .7); return c; }

  // ---------- Target Smash ----------
  gallery(dt) { if (this.state !== 'serve') this.left -= dt; for (const t of [...this.targets]) { t.life -= dt; if (t.move) t.v = clamp(t.v0 + Math.sin(this.t * t.move) * 1.6, -W + .7, W - .7); if (t.life <= 0) this.targets.splice(this.targets.indexOf(t), 1); }
    for (let tries = 0; this.targets.length < 4 && tries < 12; tries++) { const gold = this.rnd() < .14, small = !gold && this.rnd() < .35, v = (this.rnd() * 2 - 1) * (W - 1), u = 1.8 + this.rnd() * 6; if (this.targets.some(t => Math.hypot(t.u - u, t.v0 - v) < 1.7)) continue;
      this.targets.push({ id: ++this.made, u, v, v0: v, r: small || gold ? .5 : .78, pts: gold ? 50 : small ? 20 : 10, gold, life: gold ? 4.5 : 9 + this.rnd() * 4, move: this.left < 35 && this.rnd() < .6 ? 1 + this.rnd() * 1.4 : 0 }); }
    if (this.left <= 0) { this.left = 0; this.state = 'over'; this.disc.mode = 'dead'; this.say('time'); } }
  hit(t) { this.targets.splice(this.targets.indexOf(t), 1); this.combo++; const times = Math.min(5, 1 + Math.floor(this.combo / 4)), n = t.pts * times; this.p[0].score += n; this.say('smash', { u: t.u, v: t.v, n, gold: t.gold, combo: this.combo, times }); }
}
export { WIDE, EDGE, HAND };
