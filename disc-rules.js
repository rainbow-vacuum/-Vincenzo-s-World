// Vincenzo's World: the rules of the Disc Duel, with no pictures or sound in them, so they can be tested by themselves.
// The court is long in u (you are at minus u, the rival at plus u) and wide in v. Metres and seconds.
export const COURT = { L: 9, W: 4.6, net: .75, mid: 1.55 }; // half length, half width, how close to the net you can stand, half of the five-point goal
export const RULES = { set: 12, sets: 2, hold: 2.6, quick: .3 }; // points to win a set, sets to win, how long you may hold the disc, how fast is a quick throw
const { L, W, net, mid } = COURT, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), HAND = 1.15;

// speed: how fast they run. power: how hard they throw. trick: what the disc does on a power throw
export const TRICKS = { rocket: { v: 25, push: 3.4 }, snake: { v: 17, push: 2 }, hook: { v: 18, push: 2 }, pinball: { v: 19, push: 2 } };
// react: seconds before the rival moves. miss: how far off they judge the disc, in metres. run: part of their full speed. smart: how often they aim away from you
export const LEVELS = [{ react: .62, miss: 1.5, run: .56, smart: .15, wait: [.8, 1.4], lob: .14 }, { react: .42, miss: 1.0, run: .74, smart: .4, wait: [.5, 1], lob: .16 }, { react: .3, miss: .7, run: .88, smart: .7, wait: [.25, .65], lob: .2 }];

const body = (side, who) => ({ side, who, u: side * 6, v: 0, vu: 0, vv: 0, push: 0, dash: 0, rest: 0, du: 0, dv: 0, under: 0, power: false, score: 0, sets: 0, held: 0 });

export class Duel {
  constructor({ me, rival, level = 0, ease = 0, rnd = Math.random }) {
    this.soft = 1 + .22 * Math.min(4, ease); // each lost match makes the rival a little slower and less exact
    this.rnd = rnd; this.level = level; this.p = [body(-1, me), body(1, rival)]; this.events = []; this.t = 0; this.rally = 0;
    this.disc = { mode: 'held', by: 0, u: 0, v: 0, h: HAND, vu: 0, vv: 0, trick: '', age: 0, from: 0, n: 0 }; this.state = 'serve'; this.wait = 1.2; this.next = 0; this.ai = { see: 0, off: 0, wait: 1, plan: null }; this.serve(0); }
  get heat() { return 1 + Math.min(.6, Math.max(0, this.rally - 3) * .045); } // a long rally gets faster and faster
  say(kind, data = {}) { this.events.push({ kind, ...data }); }
  serve(to) { this.rally = 0; this.state = 'serve'; this.wait = 1.1; for (const p of this.p) { p.u = p.side * 6; p.v = p.push = p.dash = p.under = p.vu = p.vv = 0; p.power = false; } this.give(to); }
  give(i) { const d = this.disc, p = this.p[i]; d.mode = 'held'; d.by = i; d.trick = ''; d.vu = d.vv = 0; p.held = 0; p.dash = 0; const l = LEVELS[this.level]; this.ai.wait = l.wait[0] + this.rnd() * (l.wait[1] - l.wait[0]); this.carry(); }
  carry() { const d = this.disc, p = this.p[d.by]; d.u = p.u - p.side * .55; d.v = p.v; d.h = HAND; }

  // aim is -1 to 1 across the court. A quick throw goes faster
  throw(i, aim) { const d = this.disc, p = this.p[i]; if (this.state !== 'play' || d.mode !== 'held' || d.by !== i) return false;
    const quick = p.held < RULES.quick, a = clamp(aim, -1, 1) * 1.02, trick = p.power ? p.who.trick : '', v = trick ? TRICKS[trick].v : (10.5 + 4 * clamp(1 - p.held / 1.1, 0, 1)) * p.who.power * this.heat;
    Object.assign(d, { mode: 'fly', from: i, trick, age: 0, n: 0, vu: -p.side * Math.cos(a) * v, vv: Math.sin(a) * v, bend: aim > .15 ? -1 : aim < -.15 ? 1 : this.rnd() < .5 ? -1 : 1 });
    if (trick === 'hook') { d.vv = -d.bend * v * .8; d.vu = -p.side * v * .72; } if (trick === 'pinball') { d.vv = -d.bend * v * .86; d.vu = -p.side * v * .56; }
    p.power = false; this.look(1 - i); this.say(trick ? 'trick' : 'throw', { i, quick, trick }); return true; }
  // a lob goes up and over. deep is 0 (just over the net) to 1 (at the back)
  lob(i, aim, deep) { const d = this.disc, p = this.p[i]; if (this.state !== 'play' || d.mode !== 'held' || d.by !== i) return false;
    const tu = -p.side * (2.2 + clamp(deep, 0, 1) * (L - 3.4)), tv = clamp(p.v + aim * 4.5, -W + .7, W - .7);
    Object.assign(d, { mode: 'lob', from: i, trick: '', age: 0, time: 1.35, su: d.u, sv: d.v, tu, tv }); this.look(1 - i); this.say('lob', { i }); return true; }
  look(i) { if (i !== 1) return; const l = LEVELS[this.level], behind = clamp((this.p[1].score - this.p[0].score) / 10, 0, 1) + (this.p[1].sets > this.p[0].sets ? .35 : 0), fast = this.disc.trick ? 1.5 : 1; // the rival eases off when you are losing
    this.ai.see = l.react * this.soft * (1 + behind * .5); this.ai.off = (this.rnd() + this.rnd() - 1) * 2 * l.miss * this.soft * (1 + behind * .6) * fast; }

  // in: { x, y, a, b } for each side. x is along the court toward the plus end, y across it. a: throw or dash, b: lob. a and b are true for one step only
  step(dt, one, two = null) { this.t += dt; if (this.state === 'over') return;
    if (this.state !== 'play') { if ((this.wait -= dt) <= 0) { if (this.state === 'serve') { this.state = 'play'; this.p[this.disc.by].held = 0; this.say('go', { i: this.disc.by }); } else { if (this.wipe) this.clear(); this.serve(this.next); } } if (this.state === 'serve') { this.carry(); return; } }
    const cmd = [one, two || this.think(dt)]; this.p.forEach((p, i) => this.move(p, i, cmd[i], dt)); this.fly(dt); }

  move(p, i, c, dt) { const d = this.disc, mine = d.mode === 'held' && d.by === i; p.rest = Math.max(0, p.rest - dt); let { x, y } = c; const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; }
    if (mine && this.state === 'play') { p.held += dt; p.vu = p.vv = 0; const deep = clamp(.55 - x * p.side * .45, 0, 1); if (c.b) this.lob(i, y, deep); else if (c.a || p.held > RULES.hold) this.throw(i, this.aim(p, x, y)); }
    else { if (c.a && !p.rest && this.state === 'play' && !mine) { p.dash = .24; p.rest = .55; const m = n > .2 ? Math.hypot(x, y) : 0; p.du = m ? x / m : 0; p.dv = m ? y / m : Math.sign(d.v - p.v) || 1; this.say('dash', { i }); }
      if (p.dash > 0) { p.dash -= dt; p.vu = p.du * 13; p.vv = p.dv * 13; } else { const k = 1 - Math.exp(-16 * dt), s = 6.2 * p.who.speed; p.vu += (x * s - p.vu) * k; p.vv += (y * s - p.vv) * k; } }
    p.push *= Math.exp(-7 * dt); p.u = clamp(p.u + (p.vu + p.side * p.push * 7) * dt, p.side < 0 ? -L + .5 : net, p.side < 0 ? -net : L - .5); p.v = clamp(p.v + p.vv * dt, -W + .5, W - .5); if (d.mode === 'held' && d.by === i) this.carry(); }
  aim(p, x, y) { const f = Math.max(.35, 1 - Math.abs(y)); return Math.abs(y) < .15 ? 0 : clamp(Math.atan2(y, f) / 1.02, -1, 1); }

  fly(dt) { const d = this.disc; if (d.mode === 'held' || this.state !== 'play') return; d.age += dt;
    if (d.mode === 'lob') { const k = Math.min(1, d.age / d.time); d.u = d.su + (d.tu - d.su) * k; d.v = d.sv + (d.tv - d.sv) * k; d.h = HAND * (1 - k) + 4 * 4.4 * k * (1 - k); const i = 1 - d.from, p = this.p[i], far = Math.hypot(p.u - d.tu, p.v - d.tv);
      if (far < .7 && k > .3) p.under += dt; else p.under = 0; // stand on the mark and wait for it: that charges a power throw
      if (k > .84 && Math.hypot(p.u - d.u, p.v - d.v) < 1.25) return this.caught(i, p.under > .3); if (k >= 1) this.point(d.from, 2, 'floor'); return; }
    let left = Math.hypot(d.vu, d.vv) * dt; const steps = Math.max(1, Math.ceil(left / .2)), h = dt / steps;
    for (let s = 0; s < steps; s++) { if (d.trick === 'hook') { d.vv += d.bend * 26 * h; d.vv = clamp(d.vv, -14, 14); } let wave = 0; if (d.trick === 'snake') wave = Math.cos((d.age - dt + s * h) * 13) * 11 * d.bend;
      d.u += d.vu * h; d.v += (d.vv + wave) * h; const edge = W - .25; if (Math.abs(d.v) > edge) { const g = Math.sign(d.v); d.v = g * (2 * edge - Math.abs(d.v)); if (d.vv * g > 0) { d.vv *= -1; if (d.trick === 'hook') d.bend = 0; } d.n++; this.say('bounce', { u: d.u, v: g * W }); }
      const i = d.vu > 0 ? 1 : 0, p = this.p[i], reach = p.dash > 0 ? 1.05 : .85; if (Math.hypot(p.u - d.u, p.v - d.v) < reach) return this.caught(i, false);
      if (Math.abs(d.u) >= L) { d.u = Math.sign(d.u) * L; return this.point(1 - i, Math.abs(d.v) < mid ? 5 : 3, 'goal'); } } }
  caught(i, power) { const d = this.disc, p = this.p[i], fast = Math.hypot(d.vu, d.vv), lob = d.mode === 'lob', trick = d.trick; if (!lob) p.push = trick ? TRICKS[trick].push : clamp((fast - 9) / 6, 0, 1.4); p.under = 0; p.power = power; this.rally++; this.give(i); if (i === 1 && power) this.ai.wait += .35; this.say('catch', { i, fast, power, trick, lob }); }
  point(i, n, how) { const p = this.p[i], d = this.disc; p.score += n; d.mode = 'dead'; this.next = 1 - i; this.say('point', { i, n, how, u: d.u, v: d.v }); this.state = 'point'; this.wait = 1.9;
    if (p.score >= RULES.set) { p.sets++; if (p.sets >= RULES.sets) { this.state = 'over'; this.say('match', { i }); } else { this.say('set', { i }); this.wait = 2.9; this.wipe = true; } } }

  // where the disc will be when it gets to a place along the court
  ahead(u) { const d = this.disc, t = (u - d.u) / d.vu; if (!(t > 0)) return { t: 0, v: d.v }; const e = W - .25, span = 4 * e; let x = ((d.v + d.vv * t + e) % span + span) % span; if (x > 2 * e) x = span - x; return { t, v: x - e }; }
  think(dt) { const d = this.disc, p = this.p[1], you = this.p[0], l = LEVELS[this.level], c = { x: 0, y: 0, a: false, b: false }; if (this.state !== 'play') return c;
    const go = (u, v, k = l.run) => { const x = u - p.u, y = v - p.v, n = Math.hypot(x, y); if (n > .12) { const s = Math.min(1, n * 2.2) * k; c.x = x / n * s; c.y = y / n * s; } };
    if (d.mode === 'held' && d.by === 1) { if (p.held < this.ai.wait) return c; const r = this.rnd(); if (!p.power && r < l.lob) { c.b = true; c.y = clamp((-Math.sign(you.v || this.rnd() - .5) * 2.6 - p.v) / 4.5, -1, 1); c.x = you.u < -5 ? 1 : -1; return c; }
      let best = 0, most = -1; for (let k = 0; k < 7; k++) { const a = (k / 3 - 1) * .95; if (this.rnd() > l.smart && k) continue; const e = W - .25, w = 4 * e; let x = ((p.v + Math.tan(a * 1.02) * (p.u - you.u) + e) % w + w) % w; if (x > 2 * e) x = w - x; const far = Math.abs(x - e - you.v) + this.rnd() * 1.5; if (far > most) { most = far; best = a; } }
      this.throw(1, best); return c; }
    if (d.mode === 'fly' && d.vu > 0) { if ((this.ai.see -= dt) > 0) return c; const to = this.ahead(p.u); go(p.u, clamp(to.v + this.ai.off, -W, W)); if (this.level > 0 && !p.rest && to.t < .3 && to.t > .05 && Math.abs(to.v - p.v) > 1.7 && this.rnd() < dt * 9 * l.smart) { c.a = true; c.x = 0; c.y = Math.sign(to.v - p.v); } return c; }
    if (d.mode === 'lob' && d.from === 0) { if ((this.ai.see -= dt) <= 0) go(d.tu, d.tv + this.ai.off * .75); return c; }
    go(6.1, you.v * .25, .7); return c; }
  // called when the new set is about to start
  clear() { this.wipe = false; for (const p of this.p) p.score = 0; }
}
