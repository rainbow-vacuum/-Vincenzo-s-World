// Canopy Clash Wrestling: the rules. No drawing and no sound, so a script can play it. Each step returns nothing; what happened is put in match.ev.
import { MOVES } from './wrestling-moves.js';
export const R = 4.4, FLOOR = -1.1, TOP = 1.45, PIN = [.72, 1.5, 2.3];
const P = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a = 1, b = 0) => b + Math.random() * (a - b), wrap = a => ((a + P) % (2 * P) + 2 * P) % (2 * P) - P, lerp = (a, b, k) => a + (b - a) * k;
export const yawTo = (x, z) => Math.atan2(-x, -z);
// hit: when it lands, reach, dmg, fall: knocks down, big: slow enough to be countered
export const STRIKES = {
  jab: { hit: .12, dur: .27, reach: 1.45, dmg: 2.6 }, cross: { hit: .12, dur: .3, reach: 1.45, dmg: 3 }, hook: { hit: .2, dur: .46, reach: 1.55, dmg: 5.5, daze: 1 },
  haymaker: { hit: .52, dur: .95, reach: 1.6, dmg: 9, big: true, fall: true }, lariat: { hit: .1, dur: .5, reach: 1.55, dmg: 11, fall: true }, dropkick: { hit: .24, dur: .62, reach: 1.9, dmg: 12, fall: true, land: true },
  spear: { hit: .14, dur: .6, reach: 1.7, dmg: 11, fall: true, land: true }, boot: { hit: .12, dur: .5, reach: 1.95, dmg: 12, fall: true }, elbow: { hit: .46, dur: .95, reach: 1.7, dmg: 7, low: true }, stomp: { hit: .2, dur: .45, reach: 1.6, dmg: 4, low: true } };
// pow: strength, spd: speed, wt: weight class 1 to 3, sz: size. ai: how often each thing is tried (0 to 1)
export const RIVALS = [
  { id: 'pete', name: 'Slippery Pete', nick: 'He mopped the ring himself', pow: .75, spd: .95, wt: 2, sz: 1, tough: .75, fin: 'splash', finName: 'The Wet Floor', ai: { lv: 0, grab: .3, run: .35, climb: .05, hold: .05, counter: .04, slip: .3 } },
  { id: 'granny', name: 'Granny Knuckles', nick: 'Sweet. Until the bell rings', pow: .85, spd: .85, wt: 1, sz: .92, tough: .85, fin: 'drum', finName: 'Bedtime Story', ai: { lv: 1, grab: .35, run: .1, climb: .08, hold: .3, counter: .12, mad: true } },
  { id: 'disco', name: 'Disco Dante', nick: 'Dances like nobody can stop him', pow: .9, spd: 1.05, wt: 2, sz: 1, tough: .95, fin: 'swing', finName: 'Mirror Ball Spin', ai: { lv: 2, grab: .4, run: .25, climb: .12, hold: .08, counter: .15, taunt: .5 } },
  { id: 'mosca', name: 'La Mosquita', nick: 'Small, fast, and very annoying', pow: .85, spd: 1.35, wt: 1, sz: .82, tough: .95, fin: 'splash', finName: 'Midnight Mosquito', ai: { lv: 3, grab: .22, run: .55, climb: .65, hold: .1, counter: .22 } },
  { id: 'snooze', name: 'Doctor Snooze', nick: 'Your nap is overdue', pow: 1, spd: 1, wt: 2, sz: 1.02, tough: 1.05, fin: 'bananabomb', finName: 'General Anesthetic', ai: { lv: 4, grab: .65, run: .1, climb: .03, hold: .75, counter: .28 } },
  { id: 'bog', name: 'Big Bog', nick: 'Six hundred pounds of swamp', pow: 1.2, spd: .7, wt: 3, sz: 1.24, tough: 1.25, fin: 'splash', finName: 'Swamp Flop', ai: { lv: 4, grab: .5, run: .15, climb: 0, hold: .15, counter: .14 } },
  { id: 'volcano', name: 'The Volcano', nick: 'The more he hurts, the hotter he gets', pow: 1.16, spd: 1.08, wt: 2, sz: 1.08, tough: 1.2, fin: 'drum', finName: 'Eruption', ai: { lv: 5, grab: .42, run: .35, climb: .15, hold: .12, counter: .28, rage: true } },
  { id: 'nico', name: 'Dad (Nico)', nick: 'Champion. Dad. Undefeated at both', pow: 1.18, spd: 1.08, wt: 2, sz: 1.12, tough: 1.25, fin: 'hug', finName: 'The Big Dad Hug', grit: 1, ai: { lv: 6, grab: .48, run: .3, climb: .2, hold: .25, counter: .36, taunt: .15 } },
];
// the title run: one rival at a time, with a last-gorilla-standing match in the middle
export const RUN = ['pete', 'granny', 'disco', 'mosca', 'royal', 'snooze', 'bog', 'volcano', 'nico'];
export const FINISHERS = ['swing', 'bananabomb', 'drum', 'splash'];
const PLAYER = { pow: 1, spd: 1.08, wt: 2, sz: 1, tough: 1, fin: 'bananabomb' };
const OPEN = ['free', 'run', 'stun', 'hurt', 'whip', 'strike', 'grab', 'taunt', 'perch', 'climb'], LOW = ['down'];

export class Match {
  // list: [{ ...rival or player numbers, pad: 0 or 1 for a person }]; opts: royal, extra (fighters who come in later), boost (player help after losses)
  constructor(list, opts = {}) { this.o = opts; this.ev = []; this.t = 0; this.over = null; this.heat = .3; this.f = list.map((d, i) => this.make(d, i, list.length)); this.extra = (opts.extra || []).slice(); this.more = 9; }
  make(d, i, n) { const s = { ...PLAYER, ...d }, a = n === 2 ? (i ? 0 : P) : i / n * 2 * P + .4, r = n === 2 ? 2 : 2.8;
    return { d: s, i, name: s.name, pad: s.pad ?? null, ai: s.pad === undefined ? s.ai : null, x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0, vx: 0, vz: 0, vy: 0, yaw: yawTo(-Math.cos(a), -Math.sin(a)), st: 'free', t: 0, hp: 100, cap: 100, spirit: 0, combo: 0, comboT: 0, daze: 0, dazeT: 0, safe: 0, rock: 0, kicks: 0, grit: s.grit || 0, buf: null, bufT: 0, grabAt: -9, wait: rnd(1.4, .8), plan: null, side: Math.random() < .5 ? 1 : -1, dist: 0, last: '', same: 0, tgt: null, out: false }; }
  say(k, f, o = {}) { this.ev.push({ k, f, ...o }); }
  set(f, st, o) { f.st = st; f.t = 0; f.vx = f.vz = 0; Object.assign(f, o); }
  live() { return this.f.filter(f => !f.out); }
  mid(f) { if (f.st !== 'down' && f.st !== 'pinned' && f.st !== 'held') return [f.x, f.z]; const k = (f.face === 'front' ? -1 : 1) * .5 * f.d.sz; return [f.x + Math.sin(f.yaw) * k, f.z + Math.cos(f.yaw) * k]; }
  gap(a, b) { const [x, z] = this.mid(b); return Math.hypot(x - a.x, z - a.z); }
  target(f) { let best = null, bd = 1e9; for (const o of this.f) { if (o === f || o.out || o.st === 'out' || o.st === 'enter') continue; let d = this.gap(f, o); if (['move', 'taken', 'pin', 'pinned', 'hold', 'held'].includes(o.st)) d += 5; if (o === f.tgt) d -= .8; if (f.ai && o.pad !== null) d -= .5; if (d < bd) { bd = d; best = o; } } return f.tgt = best; }
  corner(f) { const x = Math.sign(f.x || 1) * (R - .25), z = Math.sign(f.z || 1) * (R - .25); return { x, z, d: Math.hypot(f.x - x, f.z - z) }; }
  nearRope(f) { return Math.max(Math.abs(f.x), Math.abs(f.z)) > R - 2.3; }
  // what the buttons do right now, also used for their labels
  menu(f) { const T = f.tgt, d = T ? this.gap(f, T) : 9, low = T && T.st === 'down' && d < 1.75;
    if (f.st === 'pinned' || f.st === 'held') { const w = f.st === 'held' ? 'Break free!' : 'Kick out!'; return { hit: w, grab: w, run: w, mash: true }; }
    if (f.st === 'hold') return { hit: 'Squeeze!', grab: 'Squeeze!', run: 'Squeeze!', mash: true }; if (f.st === 'down') return { hit: 'Get up!', grab: 'Get up!', run: 'Get up!', mash: true };
    if (f.st === 'lock') return { hit: 'Slam', grab: 'Suplex', run: this.o.royal && this.canToss(f.v) ? 'Throw out!' : 'Whip' }; if (f.st === 'perch') return { hit: 'Dive', grab: 'Backflip', run: 'Hop off' };
    return { hit: low ? 'Elbow' : f.st === 'run' ? 'Dropkick' : 'Punch', grab: low ? (this.o.royal ? 'Pick up' : 'Pin') : f.st === 'run' ? 'Spear' : 'Grab', run: low && !this.o.royal ? 'Hold' : f.st === 'free' && this.corner(f).d < 1.5 ? 'Climb' : 'Run', sig: f.spirit >= 100 }; }
  canToss(v) { return this.nearRope(v) && (v.hp < 62 || v.rock > 0); }
  // who is about to do something to f that a well-timed Grab turns around
  threat(f) { for (const a of this.f) { if (a === f || a.out || (f.st === 'locked' && f.by !== a)) continue; if (a.st === 'grab' && a.v === f && a.t < a.hitAt) return a; if (a.st === 'strike' && STRIKES[a.kind].big && a.v === f && a.t < STRIKES[a.kind].hit) return a; if (a.st === 'run' && a.mean === f && a.t > .15) { const d = this.gap(a, f); if (d < 3 && (f.x - a.x) * a.dx + (f.z - a.z) * a.dz > 0) return a; } if (a.st === 'lock' && a.v === f && a.t > a.wait - a.warn) return a; } return null; }

  step(dt, ctl) { if (this.over) { this.t += dt; for (const f of this.f) { f.t += dt; if (f.st === 'fall') this.fly(f, dt); } return; } this.t += dt; this.heat = Math.max(.15, this.heat - dt * .05);
    for (const f of this.f) { if (f.out) { f.t += dt; continue; } f.t += dt; for (const k of ['safe', 'rock', 'dazeT', 'comboT', 'bufT']) f[k] = Math.max(0, f[k] - dt); if (!f.dazeT) f.daze = 0; if (!f.bufT) f.buf = null;
      if (f.hp < f.cap && ['free', 'run'].includes(f.st)) f.hp = Math.min(f.cap, f.hp + dt * 1.1); this.target(f);
      const c = f.ai ? this.think(f, dt) : ctl[f.pad] || {}; if (f.ai) { if (c.act) this.press(f, c.act, c); } else for (const k of ['hit', 'grab', 'run', 'sig']) if (c[k]) this.press(f, k, c); this.act(f, c, dt); if (this.over) return; }
    this.apart(); if (this.o.royal && this.extra.length) { this.more -= dt; if (this.more <= 0 || this.live().length < 3) { this.more = 14; const n = this.make(this.extra.shift(), this.f.length, 4); n.i = this.f.length; Object.assign(n, { x: 0, z: -R + 1.4, y: 0, yaw: P, st: 'enter', t: 0 }); this.f.push(n); this.say('enter', n); } } }
  apart() { const L = this.f.filter(f => !f.out && ['free', 'run', 'stun', 'hurt', 'strike', 'grab', 'taunt'].includes(f.st)); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], x = b.x - a.x, z = b.z - a.z, d = Math.hypot(x, z) || .01, m = .42 * (a.d.sz + b.d.sz); if (d < m) { const k = (m - d) / d / 2; a.x -= x * k; a.z -= z * k; b.x += x * k; b.z += z * k; } } for (const f of L) this.fence(f); }
  fence(f, m = .35) { f.x = clamp(f.x, m - R, R - m); f.z = clamp(f.z, m - R, R - m); }
  hurt(v, n, by, why) { const pow = by ? by.d.pow * (by.fury || 1) * (by.pad !== null && !v.pad && this.o.boost || 1) : 1; n *= pow / v.d.tough * (this.o.royal ? .8 : .47); v.hp = Math.max(0, v.hp - n); v.cap = Math.max(12, v.cap - n * .6); if (by) by.spirit = Math.min(100, by.spirit + n * 1.9); v.spirit = Math.min(100, v.spirit + n * .8); this.heat = Math.min(1, this.heat + n * .02);
    if (v.ai?.rage && !v.fury && v.hp < 45) { v.fury = 1.35; this.say('fury', v); } if (v.ai?.mad && !v.fury && v.hp < 70) { v.fury = 1.3; this.say('mad', v); } this.say('hurt', v, { n, by, why }); }
  knock(v, by, push = 3.4, up = 2.6) { const x = v.x - by.x, z = v.z - by.z, d = Math.hypot(x, z) || 1; if (this.o.royal && v.hp < 26 && this.nearRope(v) && this.outward(v, x / d, z / d)) return this.sail(v, by, x / d, z / d);
    this.set(v, 'fall', { yaw: yawTo(-x, -z), face: 'back', by }); v.vx = x / d * push; v.vz = z / d * push; v.vy = up; if (v.y < .02) v.y = .02; }
  outward(v, x, z) { return (Math.abs(v.x) > R - 1.7 && x * v.x > 0 && Math.abs(x) > .5) || (Math.abs(v.z) > R - 1.7 && z * v.z > 0 && Math.abs(z) > .5); }
  sail(v, by, x, z) { this.set(v, 'sail', { yaw: yawTo(-x, -z), face: 'back', by }); v.vx = x * 5.5; v.vz = z * 5.5; v.vy = 5.4; v.y = .1; this.say('over', v, { by }); }
  gone(v, by) { v.out = true; v.st = 'gone'; v.t = 0; this.say('gone', v, { by }); this.heat = 1; if (by) by.spirit = Math.min(100, by.spirit + 25); const L = this.f.filter(f => !f.out); const people = this.f.filter(f => f.pad !== null && !f.out);
    if (!people.length) this.end(L[0], v, 'over'); else if (L.length === 1 && !this.extra.length) this.end(L[0], v, 'over'); }
  end(w, l, how) { if (this.over) return; this.over = { w, l, how }; this.heat = 1; this.say('end', w, { l, how }); }

  press(f, k, c) { if (k === 'grab') { const early = this.t - f.grabAt < .35; f.grabAt = this.t; const a = this.threat(f); if (a && !early && ['free', 'locked', 'hurt', 'run', 'grab'].includes(f.st)) return this.reverse(f, a); }
    if (['pinned', 'held', 'hold', 'down'].includes(f.st)) { f.mash = (f.mash || 0) + 1; return; } if (f.st === 'locked') return; f.buf = k; f.bufT = .22; f.bx = c.x || 0; f.bz = c.z || 0; }
  reverse(f, a) { this.say('reverse', f, { by: a }); f.spirit = Math.min(100, f.spirit + 14); if (a.st === 'run') { a.st = 'free'; return this.pair(f, a, 'backdrop'); } this.pair(f, a, 'armdrag'); }
  strike(f, kind, v = f.tgt) { this.set(f, 'strike', { kind, v, did: false }); if (v && kind !== 'x') { const [x, z] = this.mid(v); f.yaw = yawTo(x - f.x, z - f.z); } this.say('swing', f, { kind }); }

  act(f, c, dt) { const T = f.tgt, spd = 3.5 * f.d.spd * (.78 + .22 * f.hp / 100) * (f.fury ? 1.1 : 1);
    if ((f.st === 'locked' && (f.by.st !== 'lock' || f.by.v !== f)) || (f.st === 'taken' && (f.by.st !== 'move' || f.by.v !== f)) || (f.st === 'lock' && f.v.st !== 'locked')) this.set(f, 'free');
    switch (f.st) {
      case 'enter': f.y = Math.max(0, 2.6 * (1 - f.t / .5) - (f.t < .5 ? 0 : 1)); if (f.t > .8) { f.y = 0; this.set(f, 'free'); } break;
      case 'free': { const cx = c.x || 0, cz = c.z || 0, m = Math.min(1, Math.hypot(cx, cz)), k = 1 - Math.exp(-14 * dt); f.vx += (cx * spd - f.vx) * k; f.vz += (cz * spd - f.vz) * k; f.x += f.vx * dt; f.z += f.vz * dt; f.dist += Math.hypot(f.vx, f.vz) * dt; this.fence(f);
        const near = T && this.gap(f, T) < 5, want = near ? yawTo(this.mid(T)[0] - f.x, this.mid(T)[1] - f.z) : m > .2 ? yawTo(cx, cz) : f.yaw; f.yaw += wrap(want - f.yaw) * (1 - Math.exp(-12 * dt)); if (f.buf) { const b = f.buf; f.buf = null; this.go(f, b, f.bx, f.bz); } break; }
      case 'run': { const s = 7.4 * f.d.spd; f.x += f.dx * s * dt; f.z += f.dz * s * dt; f.dist += s * dt; const b = f.buf; f.buf = null; if (b === 'run') { this.set(f, 'free'); break; } const d = T ? this.gap(f, T) : 9;
        if (b === 'hit' || (f.mean && d < 1.55 && OPEN.includes(T.st))) { this.strike(f, f.mean ? (Math.random() < .5 ? 'lariat' : 'dropkick') : T && (T.st === 'run' || T.st === 'whip') ? 'lariat' : 'dropkick'); f.vx = f.dx * 5; f.vz = f.dz * 5; break; } if (b === 'grab') { this.strike(f, 'spear'); f.vx = f.dx * 5; f.vz = f.dz * 5; break; }
        f.yaw += wrap(yawTo(f.dx, f.dz) - f.yaw) * (1 - Math.exp(-16 * dt)); this.ropes(f); if (f.t > 2.6 || f.hops > 2) { if (f.ai?.slip && Math.random() < f.ai.slip * 1.6) { this.say('slip', f); this.set(f, 'fall', { face: 'back', by: null }); f.vx = f.dx * 3; f.vz = f.dz * 3; f.vy = 2.6; f.y = .02; } else this.set(f, 'free'); } break; }
      case 'whip': { const s = 7.2; f.x += f.dx * s * dt; f.z += f.dz * s * dt; f.dist += s * dt; f.yaw += wrap(yawTo(f.dx, f.dz) - f.yaw) * (1 - Math.exp(-16 * dt)); const e = R - .3; if (Math.abs(f.x) > e - .9 && Math.abs(f.z) > e - .9) { this.fence(f, .5); this.hurt(f, 7, f.by, 'corner'); this.say('post', f); this.set(f, 'stun', { len: 1.9 }); f.yaw = yawTo(-f.x, -f.z); break; } this.ropes(f); if (f.hops > 1 || f.t > 1.7) this.set(f, 'stun', { len: .7 }); break; }
      case 'strike': { const S = STRIKES[f.kind]; f.x += f.vx * dt; f.z += f.vz * dt; f.vx *= 1 - 5 * dt; f.vz *= 1 - 5 * dt; this.fence(f); if (!S.big && !f.vx && !S.low && f.v && f.t < S.hit && !f.v.out) { const d = this.gap(f, f.v); if (d > 1.05 && d < 2.1) { f.x -= Math.sin(f.yaw) * 2.4 * dt; f.z -= Math.cos(f.yaw) * 2.4 * dt; } }
        if (!f.did && f.t >= S.hit) { f.did = true; this.land(f, S); if (f.st !== 'strike') break; } if (f.t >= S.dur) { if (S.land) this.set(f, 'rise', { len: .4, face: 'front' }); else this.set(f, 'free'); } break; }
      case 'grab': { const v = f.v; if (v && f.t < f.hitAt && !v.out) { f.yaw += wrap(yawTo(v.x - f.x, v.z - f.z) - f.yaw) * .2; if (this.gap(f, v) > 1) { f.x -= Math.sin(f.yaw) * 2.6 * dt; f.z -= Math.cos(f.yaw) * 2.6 * dt; } this.fence(f); }
        if (!f.did && f.t >= f.hitAt) { const ok = v && !v.out && this.gap(f, v) < 1.65 && OPEN.includes(v.st) && !v.safe && v.st !== 'climb' && v.st !== 'perch'; if (!ok) { if (f.t > f.hitAt + .16) { f.did = true; this.say('miss', f); } } else { f.did = true; if (v.ai && v.st !== 'stun' && v.st !== 'hurt' && Math.random() < this.foils(v, f)) return this.reverse(v, f); this.lock(f, v); } } if (f.st === 'grab' && f.t > f.hitAt + .5) this.set(f, 'free'); break; }
      case 'lock': { const v = f.v; f.yaw = yawTo(v.x - f.x, v.z - f.z); v.yaw = f.yaw + P; const b = f.buf; f.buf = null; if (b) return this.throwIt(f, v, b, f.bx, f.bz);
        if (!f.ai && v.ai && !f.asked && f.t > .55) { f.asked = true; if (Math.random() < this.foils(v, f) * .9) return this.reverse(v, f); } if (f.t > (f.ai ? f.wait : 2.2)) { if (f.ai) this.throwIt(f, v, f.pick, f.px || 0, f.pz || 0); else { this.say('slipout', v); this.set(v, 'free', { safe: .5 }); this.set(f, 'hurt', { len: .35 }); } } break; }
      case 'move': return this.moving(f, dt);
      case 'hurt': case 'stun': f.x += f.vx * dt; f.z += f.vz * dt; f.vx *= 1 - 6 * dt; f.vz *= 1 - 6 * dt; this.fence(f); if (f.t > f.len) this.set(f, 'free'); break;
      case 'fall': this.fly(f, dt); break;
      case 'sail': f.x += f.vx * dt; f.z += f.vz * dt; f.vy -= 15 * dt; f.y += f.vy * dt; if (f.y <= FLOOR) { f.y = FLOOR; this.gone(f, f.by); } break;
      case 'down': { const s = 1.5; if (!f.ai) { const m = Math.hypot(c.x || 0, c.z || 0); if (m > .4) { f.x += c.x * s * dt; f.z += c.z * s * dt; f.dist += dt * 4; f.roll = true; } else f.roll = false; } else if (f.dodge > 0) { f.dodge -= dt; f.x += f.ddx * 3.2 * dt; f.z += f.ddz * 3.2 * dt; f.roll = true; } else f.roll = false; this.fence(f, .5); if (f.mash) { f.len -= f.mash * .13; f.mash = 0; } if (f.t > f.len) this.set(f, 'rise', { len: .45 }); break; }
      case 'rise': if (f.t > f.len) { this.set(f, 'free', { safe: .35 }); } break;
      case 'climb': { const C = f.at; const k = Math.min(1, f.t / .5); f.x = lerp(f.fx, C.x, k); f.z = lerp(f.fz, C.z, k); f.y = TOP * Math.max(0, k * 1.6 - .6); f.yaw = yawTo(-C.x, -C.z); if (k >= 1) this.set(f, 'perch', { y: TOP }); break; }
      case 'perch': { if (T) f.yaw += wrap(yawTo(this.mid(T)[0] - f.x, this.mid(T)[1] - f.z) - f.yaw) * .15; const b = f.buf; f.buf = null; if (b === 'run' || f.t > 5) { f.x *= .8; f.z *= .8; f.y = 0; this.set(f, 'free'); } else if (b) this.leap(f, b === 'grab' ? 'flip' : 'dive'); break; }
      case 'leap': { const k = Math.min(1, f.t / f.len); f.x = lerp(f.fx, f.tx, k); f.z = lerp(f.fz, f.tz, k); f.y = lerp(TOP, .1, k) + Math.sin(k * P) * (f.kind === 'flip' ? 2.1 : 1.3); if (k >= 1) this.crash(f); break; }
      case 'taunt': if (f.t > 1.15) { f.spirit = Math.min(100, f.spirit + 16); this.heat = Math.min(1, this.heat + .15); this.set(f, 'free'); } break;
      case 'pin': this.pinning(f, dt); break;
      case 'hold': this.holding(f, dt); break;
    } }
  fly(f, dt) { f.x += f.vx * dt; f.z += f.vz * dt; f.vy -= 13 * dt; f.y += f.vy * dt; this.fence(f, .6); if (f.y <= 0) { f.y = 0; this.say('thud', f); this.lie(f); } }
  lie(f, extra = 0) { this.set(f, 'down', { y: 0, mash: 0, len: (f.ai ? .95 : .9) + (1 - f.hp / 100) * 1.7 + extra + (f.rock ? 1.4 : 0), seen: false }); }
  ropes(f) { const e = R - .3; let b = false; if (Math.abs(f.x) > e && f.x * f.dx > 0) { f.x = Math.sign(f.x) * e; f.dx *= -1; b = true; } if (Math.abs(f.z) > e && f.z * f.dz > 0) { f.z = Math.sign(f.z) * e; f.dz *= -1; b = true; } if (b) { f.hops++; this.say('rope', f); if (f.mean && f.tgt) { const x = f.tgt.x - f.x, z = f.tgt.z - f.z, d = Math.hypot(x, z) || 1; f.dx = x / d; f.dz = z / d; } } }
  foils(v, f) { const lv = v.ai.counter; let p = lv * (.35 + .65 * v.hp / 100); if (v.rock) p = 0; if (f.same > 2) p += .12 * (f.same - 2); return Math.min(.75, p); }

  go(f, b, cx, cz) { const T = f.tgt, d = T ? this.gap(f, T) : 9, low = T && T.st === 'down' && d < 1.75, M = Math.hypot(cx, cz);
    if (b === 'sig') { if (f.spirit >= 100 && T && d < 1.9 && ['free', 'stun', 'hurt', 'down', 'rise', 'taunt', 'grab', 'strike'].includes(T.st)) { f.spirit = 0; return this.pair(f, T, f.d.fin); } if (f.spirit < 100) { this.set(f, 'taunt'); this.say('taunt', f); } else this.say('far', f); return; }
    if (b === 'hit') { if (low) return this.strike(f, f.last === 'elbow' && Math.random() < .5 ? 'stomp' : 'elbow'); if (T && (T.st === 'run' || T.st === 'whip') && d < 3.2) return this.strike(f, 'boot'); if (!f.comboT) f.combo = 0; const k = ['jab', 'cross', 'hook'][f.combo % 3]; f.combo++; f.comboT = .75; return this.strike(f, k); }
    if (b === 'grab') { if (low) { if (this.o.royal) { T.st = 'stun'; T.t = 0; T.len = 3; return this.lock(f, T); } return this.pin(f, T); } if (T && (T.st === 'run' || T.st === 'whip') && d < 2.4 && (T.x - f.x) * T.dx + (T.z - f.z) * T.dz < 0) return this.pair(f, T, 'backdrop'); return this.set(f, 'grab', { v: T, did: false, hitAt: f.ai ? .56 - f.ai.lv * .03 : .13 }); }
    if (b === 'run') { if (low && !this.o.royal) return this.lockOn(f, T); const C = this.corner(f); if (C.d < 1.5 && !f.ai) return this.climb(f, C); let x = cx, z = cz; if (M < .3) { x = -Math.sin(f.yaw); z = -Math.cos(f.yaw); } const n = Math.hypot(x, z) || 1; this.set(f, 'run', { dx: x / n, dz: z / n, hops: 0, mean: null }); this.say('dash', f); } }
  climb(f, C) { this.set(f, 'climb', { at: C, fx: f.x, fz: f.z }); }
  leap(f, kind) { const T = f.tgt; let [x, z] = T ? this.mid(T) : [0, 0]; const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz) || 1, m = Math.min(d, 6.2); this.set(f, 'leap', { kind, fx: f.x, fz: f.z, tx: f.x + dx / d * m, tz: f.z + dz / d * m, len: (kind === 'flip' ? .95 : .72) + m * .02, yaw: yawTo(dx, dz), v: T }); this.say('leap', f, { kind });
    if (T?.ai && T.st === 'down' && Math.random() < .1 + T.ai.lv * .05 && T.hp > 20 && !T.rock) { T.dodge = .55; const a = Math.random() < .5 ? 1 : -1; T.ddx = dz / d * a; T.ddz = -dx / d * a; } }
  crash(f) { const v = f.v, flip = f.kind === 'flip'; f.y = 0; if (v && !v.out && this.gap(f, v) < 1.3 && ['down', 'free', 'stun', 'hurt', 'taunt', 'grab', 'strike', 'rise', 'run', 'whip'].includes(v.st)) { this.hurt(v, flip ? 19 : 14, f, 'leap'); this.heat = Math.min(1, this.heat + .3); this.say('crash', f, { v, flip }); if (v.st === 'down') this.lie(v, .8); else { this.knock(v, f, 2.2, 2); if (v.st === 'fall') v.len = 2; } f.face = 'front'; this.set(f, 'rise', { len: .55, face: 'front' }); }
    else { this.hurt(f, 7, null, 'miss'); this.say('splat', f); f.face = 'front'; this.lie(f, .5); f.face = 'front'; } }
  land(f, S) { const v = f.v, d = v && !v.out ? this.gap(f, v) : 9; if (d > S.reach * (.6 + .4 * f.d.sz) || (S.low ? v.st !== 'down' : !OPEN.includes(v.st)) || (v.safe && !S.low)) { this.say('whiff', f); return; }
    if (v.st === 'perch' || v.st === 'climb') { this.hurt(v, 9, f, 'perch'); this.set(v, 'fall', { face: 'front', by: f, yaw: v.yaw }); v.vx = -v.x * .7; v.vz = -v.z * .7; v.vy = 2; this.say('hit', v, { by: f, big: true, kind: f.kind }); return; }
    if (v.ai && f.kind === 'hook' && v.st !== 'stun' && Math.random() < this.foils(v, f)) return this.reverse(v, f); if (v.ai && (f.kind === 'dropkick' || f.kind === 'spear') && Math.random() < this.foils(v, f) * .6) { this.say('whiff', f); v.x += f.vz * .15; v.z -= f.vx * .15; return; }
    this.hurt(v, S.dmg, f, f.kind); this.say('hit', v, { by: f, big: !!S.fall, kind: f.kind }); f.last = f.kind; f.same = 0; if (S.low) { v.t = Math.max(0, v.t - .25); return; } const x = v.x - f.x, z = v.z - f.z, n = Math.hypot(x, z) || 1;
    if (S.fall && !(v.d.wt === 3 && v.hp > 65 && f.kind !== 'haymaker')) { this.knock(v, f, 3.6, f.kind === 'boot' ? 2.2 : 3); return; } v.daze += S.daze ? 2 : 1; v.dazeT = 1.7; const long = v.daze >= 4 || (S.daze && v.hp < 45) || S.fall, was = v.st === 'stun' ? Math.max(0, v.len - v.t) : 0; this.set(v, long ? 'stun' : was ? 'stun' : 'hurt', { len: long ? 1.5 : was || (S.daze ? .42 : .3) }); if (long) { v.daze = 0; this.say('dizzy', v); } v.vx = x / n * 1.6; v.vz = z / n * 1.6; v.yaw = yawTo(-x, -z); }

  lock(f, v) { this.set(f, 'lock', { v, asked: false, buf: null }); this.set(v, 'locked', { by: f }); const x = v.x - f.x, z = v.z - f.z, d = Math.hypot(x, z) || 1, g = .5 * (f.d.sz + v.d.sz); v.x = f.x + x / d * g; v.z = f.z + z / d * g; this.say('lock', f, { v });
    if (f.ai) { f.warn = .62 - f.ai.lv * .035; f.wait = f.warn + rnd(.45, .1); f.pick = this.o.royal && this.canToss(v) ? 'run' : ['hit', 'grab', 'hit', 'grab', 'run'][Math.random() * 5 | 0]; f.px = f.pz = 0; if (Math.random() < .3) { f.px = Math.sin(f.yaw); f.pz = Math.cos(f.yaw); } } }
  throwIt(f, v, b, cx, cz) { const push = Math.hypot(cx, cz) > .4;
    if (b === 'sig') { if (f.spirit >= 100) { f.spirit = 0; return this.pair(f, v, f.d.fin); } b = 'hit'; }
    if (b === 'run') { if (this.o.royal && this.canToss(v)) { const ax = Math.abs(v.x) > Math.abs(v.z), dx = ax ? Math.sign(v.x) : 0, dz = ax ? 0 : Math.sign(v.z); f.yaw = yawTo(dx, dz); if (ax) { f.x = dx * (R - 1.2); } else f.z = dz * (R - 1.2); return this.pair(f, v, 'over', true); } if (push) f.yaw = yawTo(cx, cz); return this.pair(f, v, 'whip', true); }
    if (v.d.wt === 3 && f.d.wt < 3 && v.hp > 68) { this.say('heavy', f, { v }); this.hurt(f, 3, v, 'heavy'); this.set(f, 'hurt', { len: .8 }); return this.set(v, 'free', { safe: .3 }); }
    const away = push && cx * -Math.sin(f.yaw) + cz * -Math.cos(f.yaw) < .2, tier = v.hp > 62 ? 0 : v.hp > 30 ? 1 : 2; const id = b === 'hit' ? (push ? (tier < 2 ? 'breaker' : 'airplane') : ['slam', 'bomb', 'planter'][tier]) : (push ? (tier < 2 ? 'toss' : 'airplane') : ['suplex', 'german', 'german'][tier]); if (away && id === 'toss') f.yaw += P; this.pair(f, v, id); }
  pair(a, v, id, keep) { const m = MOVES[id]; if (a.st !== 'lock' && !keep) a.yaw = yawTo(this.mid(v)[0] - a.x, this.mid(v)[1] - a.z); a.same = a.last === id ? a.same + 1 : 1; a.last = id; this.set(a, 'move', { mv: id, v, n: 0, y: 0, buf: null }); this.set(v, 'taken', { by: a, mv: id, y: 0, buf: null, dodge: 0 }); if (m.big) this.heat = 1;
    // slide the pair so that both finish inside the ropes
    const L = m.V[m.V.length - 1], E = this.spot(a, L); a.fx = a.x; a.fz = a.z; a.tx = a.x; a.tz = a.z; if (!m.out) { const e = R - 1, ox = clamp(E.x, -e, e) - E.x, oz = clamp(E.z, -e, e) - E.z; a.tx = clamp(a.x + ox, -e, e); a.tz = clamp(a.z + oz, -e, e); } this.say('move', a, { v, id, big: m.big }); }
  spot(a, p) { const s = Math.sin(a.yaw), c = Math.cos(a.yaw), f = p.f || 0, r = p.s || 0; return { x: a.x + r * c - f * s, z: a.z - r * s - f * c }; }
  moving(a, dt) { const m = MOVES[a.mv], k = a.t / m.dur, v = a.v, q = Math.min(1, a.t / .35); a.x = lerp(a.fx, a.tx, q); a.z = lerp(a.fz, a.tz, q);
    while (a.n < m.hit.length && k >= m.hit[a.n]) { a.n++; const last = a.n === m.hit.length; if (m.dmg) this.hurt(v, m.dmg / m.hit.length, a, a.mv); if (last && m.big) v.rock = 8; this.say('slam', v, { by: a, id: a.mv, big: m.big, last }); if (m.dmg && last) this.heat = Math.min(1, this.heat + .15); }
    if (k < 1) return; const La = m.A[m.A.length - 1], Lv = m.V[m.V.length - 1], pv = this.spot(a, Lv), pa = this.spot(a, La); v.x = pv.x; v.z = pv.z; v.yaw = wrap(a.yaw + (Lv.yaw || 0)); v.face = Math.sin(Lv.pitch || 0) >= 0 ? 'back' : 'front'; a.x = pa.x; a.z = pa.z; a.yaw = wrap(a.yaw + (La.yaw || 0)); this.fence(a);
    if (m.out) { this.set(a, 'free'); v.y = FLOOR; return this.gone(v, a); } if (m.vend === 'whip') { const x = -Math.sin(a.yaw), z = -Math.cos(a.yaw); this.fence(v, .4); this.set(v, 'whip', { dx: x, dz: z, hops: 0, by: a }); return this.set(a, 'free'); }
    this.fence(v, .6); this.lie(v, m.big ? 1.6 : .25); if (m.end === 'rise') { a.face = 'back'; this.set(a, 'rise', { len: .45, face: 'back' }); } else this.set(a, 'free', { safe: .15 }); }

  pin(f, v) { this.set(f, 'pin', { v, n: 0 }); this.set(v, 'pinned', { by: f, kick: 0, mash: 0, rate: this.kickRate(v) }); this.say('pin', f, { v }); }
  kickRate(v) { const r = .16 + v.hp * .0205; return r * rnd(1.2, .85) * (v.rock ? .42 : 1) * Math.max(.6, 1 - v.kicks * .06) * (v.ai ? 1 + v.ai.lv * .03 : 1); }
  pinning(f, dt) { const v = f.v; if (v.ai) v.kick += v.rate * dt * (f.t < .3 ? 0 : 1); else { v.kick += v.mash * (.05 + .0024 * v.hp) * (v.rock ? .72 : 1); v.mash = 0; }
    if (v.kick >= 1 && f.t > .35) { if (v.grit && v.rock) v.grit--; return this.kickout(f, v); } while (f.n < 3 && f.t >= PIN[f.n]) { if (f.n === 2 && v.grit > 0) { v.grit--; return this.kickout(f, v); } f.n++; this.say('count', f, { n: f.n, v }); if (f.n === 3) return this.end(f, v, 'pin'); } }
  kickout(f, v) { v.kicks++; v.spirit = Math.min(100, v.spirit + 12); this.heat = Math.min(1, this.heat + .12 * f.n + .05); this.say('kickout', v, { by: f, n: f.n }); this.set(v, 'rise', { len: .5 }); v.safe = .9; v.rock = 0; const [x, z] = this.mid(v), dx = f.x - x || .1, dz = f.z - z, d = Math.hypot(dx, dz) || 1; this.set(f, 'hurt', { len: .5 }); f.vx = dx / d * 3.5; f.vz = dz / d * 3.5; }
  lockOn(f, v) { this.set(f, 'hold', { v, bar: .4, mash: 0 }); this.set(v, 'held', { by: f, mash: 0 }); this.say('hold', f, { v }); }
  holding(f, dt) { const v = f.v; if (f.ai && v.ai) f.bar += dt * (.25 - v.hp * .006); else if (f.ai) { f.bar += dt * (.13 + .24 * (1 - v.hp / 100) + f.ai.lv * .014) - v.mash * .046; v.mash = 0; } else { f.bar += f.mash * .052 - dt * (v.ai ? .09 + .0048 * v.hp * (1 + v.ai.lv * .04) : 0); f.mash = 0; if (!v.ai) { f.bar -= v.mash * (.03 + .0004 * v.hp); v.mash = 0; } }
    v.hp = Math.max(0, v.hp - 2.4 * dt * f.d.pow); v.cap = Math.max(12, v.cap - 1.2 * dt); if (f.bar >= 1) return this.end(f, v, 'tap'); if (f.bar <= 0 || f.t > 9) { v.kicks++; this.say('escape', v, { by: f }); this.set(v, 'rise', { len: .4 }); v.safe = .7; this.set(f, 'hurt', { len: .55 }); } }

  think(f, dt) { const c = { x: 0, z: 0 }, A = f.ai, T = f.tgt, lv = A.lv; f.wait -= f.st === 'free' ? dt : 0; if (!T) return c; const [tx, tz] = this.mid(T), dx = tx - f.x, dz = tz - f.z, d = Math.hypot(dx, dz) || .01, ux = dx / d, uz = dz / d, to = k => { c.x = ux * k; c.z = uz * k; };
    if (f.st === 'perch') { if (f.t > .45 && (T.st === 'down' || f.t > 1.1)) c.act = T.st === 'down' && Math.random() < .4 ? 'grab' : 'hit'; return c; } if (f.st !== 'free') return c;
    const pace = lerp(1.5, .5, lv / 6), busy = ['move', 'taken', 'pin', 'pinned', 'hold', 'held', 'sail', 'enter', 'lock', 'locked'].includes(T.st);
    if (busy) { if (d < 2.4) to(-.6); else { c.x = -uz * f.side * .4; c.z = ux * f.side * .4; } return c; }
    if (T.st === 'down') { if (f.plan?.of !== T || f.plan.n !== T.len) { const r = Math.random(), weak = T.hp < 30 || T.rock > 0, near = this.corner(f); f.plan = { of: T, n: T.len, k: this.o.royal ? (T.hp < 60 || r < .4 ? 'grab' : 'hit') : weak && r < .85 ? 'grab' : r < A.climb && T.len > .8 ? 'climb' : r < A.climb + A.hold ? 'hold' : r < .62 + A.climb * .3 ? 'hit' : r < .75 && T.hp < 65 ? 'grab' : A.taunt && Math.random() < A.taunt ? 'taunt' : 'wait' }; f.plan.C = near; if (f.plan.k === 'climb') T.len = f.plan.n += 1.1; f.wait = Math.min(f.wait, rnd(.5, .1)); }
      const p = f.plan; if (p.k === 'climb') { const C = p.C, x = C.x - f.x, z = C.z - f.z, m = Math.hypot(x, z); if (m < 1.3) { this.climb(f, C); p.k = 'wait'; } else { c.x = x / m; c.z = z / m; } return c; }
      if (f.spirit >= 100 && d < 1.7 && f.wait <= 0) { c.act = 'sig'; return c; } if (p.k === 'taunt') { c.act = 'sig'; if (f.spirit >= 100) p.k = 'hit'; p.k = 'wait'; return c; } if (p.k === 'wait') { if (d < 1.9) to(-.5); return c; } if (d > 1.35) to(1); else if (f.wait <= 0) { c.act = p.k === 'hold' ? 'run' : p.k; f.wait = pace * rnd(1, .5); if (p.k === 'hit' && Math.random() < .5) p.k = 'wait'; } return c; }
    if (T.st === 'rise' || T.st === 'fall' || T.st === 'leap' || T.st === 'climb') { if (T.st === 'leap' && lv > 1 && Math.random() < lv * .02) { c.x = -uz; c.z = ux; } else if (T.st === 'climb' && d < 2.5) to(1); else if (d < 1.7) to(-.6); return c; }
    if (f.spirit >= 100 && d < 1.7 && (T.st === 'stun' || Math.random() < dt * (.5 + lv * .25))) { c.act = 'sig'; return c; }
    if (T.st === 'stun') { if (d > 1.25) to(1); else { c.act = Math.random() < .8 ? 'grab' : 'hit'; f.wait = pace * .7; } return c; }
    if (T.st === 'perch') { if (d > 1.3) to(1); else if (f.wait <= .3) { c.act = 'hit'; f.wait = .6; } return c; }
    if ((T.st === 'run' || T.st === 'whip') && d < 2.4 && d > 1 && !f.saw) { f.saw = true; if (Math.random() < .15 + lv * .07) { c.act = Math.random() < .5 ? 'hit' : 'grab'; return c; } } if (T.st !== 'run' && T.st !== 'whip') f.saw = false;
    if (f.combo2 > 0 && d < 1.7) { if (!f.buf) { c.act = 'hit'; f.combo2--; } return c; } f.combo2 = 0;
    if (f.wait <= 0) { if (d > 2.6 && Math.random() < A.run) { this.set(f, 'run', { dx: ux, dz: uz, hops: 0, mean: T }); this.say('dash', f); f.wait = pace; return c; } if (d > 1.4) { to(1); return c; } const r = Math.random(); f.wait = pace * rnd(1.25, .7);
      if (A.taunt && r < A.taunt * .25) c.act = 'sig'; else if (Math.random() < A.grab) c.act = 'grab'; else if (Math.random() < .35) this.strike(f, 'haymaker', T); else { c.act = 'hit'; f.combo2 = 1 + (Math.random() * 2 | 0); } if (c.act === 'sig' && f.spirit >= 100) c.act = 'grab'; return c; }
    // wait for a chance: keep a little distance and circle
    const want = 1.9; to(clamp((d - want) * 1.2, -.7, .8)); c.x += -uz * f.side * .45; c.z += ux * f.side * .45; if (Math.random() < dt * .5) f.side *= -1; if (Math.max(Math.abs(f.x), Math.abs(f.z)) > R - .8) { c.x -= f.x * .12; c.z -= f.z * .12; } return c; }
}
