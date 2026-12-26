// Vincenzo's World: arm-style movement. No drawing in here, only physics, so it can be tested by itself.
import * as THREE from './lib/three.module.min.js';
import { groundY, EDGE } from './world.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0), _z = V();

export const TUNE = { gravity: 17, walk: 7, climb: 4.2, swing: 7.5, pushUp: 8.8, pushOut: 3, reach: 2.2, hold: .95, foot: .45, head: .38 };

export class Player {
  constructor(solids) { this.solids = solids; this.p = V(); this.v = V(); this.yaw = 0; this.pitch = 0; this.in = { x: 0, y: 0, grab: false, push: false };
    this.grounded = false; this.gn = V(0, 1, 0); this.air = 0; this.held = null; this.hn = V(); this.hp = V(); this.lock = 0; this.stride = 0; this.boost = 0; this.floor = null; this.auto = false; this.press = 0; this.rest = false; this.from = 0; this.events = []; this._o = { n: V() }; this._q = V(); this._b = V(); }
  place(x, y, z, yaw = 0) { this.p.set(x, y + .5, z); this.v.set(0, 0, 0); this.yaw = yaw; this.pitch = 0; this.held = null; this.auto = false; this.press = 0; }
  get chest() { return this._c ? this._c.set(this.p.x, this.p.y + .55, this.p.z) : (this._c = V(this.p.x, this.p.y + .55, this.p.z)); }
  look() { const c = Math.cos(this.pitch); return V(-Math.sin(this.yaw) * c, Math.sin(this.pitch), -Math.cos(this.yaw) * c); }
  dist(s, p) { const q = this._q.copy(p); if (s.off) q.sub(s.off); const dx = q.x - s.c.x, dy = q.y - s.c.y, dz = q.z - s.c.z, R = s.br + 3; if (dx * dx + dy * dy + dz * dz > R * R) return 99; return s.near(q, this._o); }
  findHold(reach, only) { // nearest solid to the chest, preferring what you look at
    const c = this.chest, l = this.look(); let best = null, bs = 99;
    for (const s of this.solids) { if (only && !(only === 'zip' ? s.zip : s.ab && !s.zip)) continue; const d = this.dist(s, c); if (d > reach) continue; const score = d + this._o.n.dot(l) * (this.held ? 0 : .5) - (s === this.held ? .08 : 0); if (score < bs) { bs = score; best = s; this.hn.copy(this._o.n); this.hd = d; } }
    if (best) this.hp.copy(c).addScaledVector(this.hn, -this.hd);
    return best;
  }
  easyHold(dt, wish) { // climbing without a button: press against a trunk and the hands take hold by themselves. They also catch the zipline
    if (wish.lengthSq() < .04) this.rest = false; // after stepping onto a deck, the thumb has to let go once before the next climb
    if (this.auto) { if (this.grounded && this.in.y < -.2) this.auto = false; return this.auto; }
    if (this.lock > 0) { this.press = 0; return false; }
    if (!this.grounded && this.findHold(TUNE.reach, 'zip')) return this.auto = 'zip';
    if (this.rest) { this.press = 0; return false; }
    const s = wish.lengthSq() > .1 ? this.findHold(1.35) : null, trunk = s?.big && s.ab && Math.abs(s.ab.y) > .8 * s.ab.length() && Math.abs(this.hn.y) < .62 && wish.dot(this.hn) < -.8 * wish.length();
    this.press = trunk ? this.press + dt : 0; if (this.press < .16) return false; this.from = this.p.y; return this.auto = 'trunk'; }
  deckBeside() { // a floor next to the trunk at foot height, to step onto at the end of a climb
    for (const a of [0, .8, -.8, 1.2, -1.2]) { const c = Math.cos(a), s = Math.sin(a), d = V(this.hn.x * c - this.hn.z * s, 0, this.hn.x * s + this.hn.z * c).normalize(), q = V(this.p.x - this.hn.x, this.p.y - .3, this.p.z - this.hn.z).addScaledVector(d, 2.3); for (const f of this.solids) if (!f.big && !f.zip && this.dist(f, q) < .42 && this._o.n.y > .7) return q.sub(this.p).setY(0).normalize(); } return null; }
  step(dt) {
    const { p, v } = this, I = this.in, f = V(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)), r = V(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const wish = f.clone().multiplyScalar(I.y).addScaledVector(r, I.x); if (wish.lengthSq() > 1) wish.normalize();
    this.lock -= dt; this.air = this.grounded ? 0 : this.air + dt;
    const carrier = this.held ? this.held.mv : this.grounded && this.floor ? this.floor.mv : null; if (carrier && this.carry) p.add(carrier.d);
    // --- hands ---
    const was = this.held; const easy = I.auto && this.easyHold(dt, wish); this.held = (I.grab || easy) && this.lock <= 0 ? this.findHold(was ? TUNE.reach + .3 : TUNE.reach, I.grab ? null : this.auto) : null;
    if (this.held && !was) this.events.push('grab'); if (!this.held && was) this.events.push('release');
    if (this.auto && !this.held) this.auto = false;
    if (this.auto && !I.grab && !this.held.zip && I.y > .3 && this.p.y > this.from + 1.6) { const d = this.deckBeside(); if (d) { v.copy(d).multiplyScalar(4.6); v.y = 3.2; this.held = null; this.auto = false; this.rest = true; this.lock = .5; this.grounded = false; this.air = 1; this.events.push('release'); } }
    if (I.push) { I.push = false;
      if (this.held) { const l = this.look(); if (l.dot(this.hn) < 0) l.addScaledVector(this.hn, -l.dot(this.hn)); // never push into the surface
        v.multiplyScalar(.4).addScaledVector(this.hn, 3).addScaledVector(l, 7).addScaledVector(wish, 1.5); v.y += this.hn.y < -.5 ? 2.5 : 5.5; const slid = this.held.zip; this.held = null; if (this.auto) { this.auto = false; this.rest = true; } this.lock = slid ? 1 : .32; this.grounded = false; this.air = 1; this.events.push('push'); }
      else if (this.air < .14) { v.y = Math.max(v.y, 0) + TUNE.pushUp; v.addScaledVector(wish, TUNE.pushOut); this.grounded = false; this.air = 1; this.lock = Math.max(this.lock, .12); this.events.push('push'); } }
    if (this.held) {
      const n = this.hn, goal = V(); let k = 14;
      if (Math.abs(n.y) < .62) { const up = UP.clone().addScaledVector(n, -n.y).normalize(), side = r.clone().addScaledVector(n, -r.dot(n)); if (side.lengthSq() < .1) side.crossVectors(UP, n); side.y = 0; side.normalize(); goal.addScaledVector(up, I.y * TUNE.climb).addScaledVector(side, I.x * TUNE.climb); }
      else { goal.copy(wish).addScaledVector(n, -wish.dot(n)).multiplyScalar(n.y < 0 ? TUNE.swing : TUNE.climb); if (n.y < 0) k = wish.lengthSq() > .02 ? 2.6 : 5; } // under a branch you build up speed
      const zip = this.held.zip; if (zip) { goal.copy(zip).multiplyScalar(17); k = 1.1; if (_z.copy(this.held.a).add(this.held.ab).sub(p).dot(zip) < 2.2) { this.held = null; this.lock = .5; v.multiplyScalar(.45); this.events.push('release'); } } // slide along the cable
      goal.addScaledVector(n, (TUNE.hold - this.hd) * 9);
      const vn = v.dot(n), gn = goal.dot(n), a = 1 - Math.exp(-k * dt), b = 1 - Math.exp(-18 * dt);
      v.addScaledVector(n, -vn); goal.addScaledVector(n, -gn); v.lerp(goal, a).addScaledVector(n, vn + (gn - vn) * b);
      this.stride += v.length() * dt;
    } else if (this.grounded) {
      const beat = .8 + .4 * Math.abs(Math.sin(this.stride * 1.35)); // each arm push gives a small surge
      const goal = wish.clone().multiplyScalar(TUNE.walk * beat * (1 + this.boost)); goal.addScaledVector(this.gn, -goal.dot(this.gn));
      const fast = Math.hypot(v.x, v.z) > TUNE.walk * 1.2 && wish.lengthSq() > .2; // keep momentum after a landing
      v.lerp(goal, 1 - Math.exp(-(fast ? 2.5 : 10) * dt)); v.addScaledVector(this.gn, -.6); this.stride += Math.hypot(v.x, v.z) * dt;
    } else { v.y -= TUNE.gravity * dt; const s = Math.hypot(v.x, v.z); v.addScaledVector(wish, 11 * dt); const s2 = Math.hypot(v.x, v.z), cap = Math.max(s, TUNE.walk); if (s2 > cap) { v.x *= cap / s2; v.z *= cap / s2; } }
    if (v.length() > 27) v.setLength(27);
    p.addScaledVector(v, dt);
    // --- collisions ---
    const wasG = this.grounded, fall = v.y; this.grounded = false; this.floor = null;
    for (let it = 0; it < 2; it++) {
      for (const s of this.solids) { this.hit(s, this.dist(s, p), TUNE.foot); const h = this._b.set(p.x, p.y + .85, p.z); this.hit(s, this.dist(s, h), TUNE.head); }
      const gy = groundY(p.x, p.z); if (p.y - TUNE.foot < gy) { p.y = gy + TUNE.foot; const e = .3; this._o.n.set(groundY(p.x - e, p.z) - groundY(p.x + e, p.z), 2 * e, groundY(p.x, p.z - e) - groundY(p.x, p.z + e)).normalize(); this.touch(this._o.n, null); }
    }
    if (this.grounded && !wasG && fall < -4) this.events.push('land');
    const R = Math.hypot(p.x, p.z); if (R > EDGE) { p.x *= EDGE / R; p.z *= EDGE / R; }
  }
  hit(s, d, r) { if (d >= r) return; this.p.addScaledVector(this._o.n, r - d); this.touch(this._o.n, s); }
  touch(n, s) { if (s?.bounce && n.y > .6 && this.v.y < 1) { this.v.y = s.bounce; this.grounded = false; this.air = 1; this.events.push('boing'); return; } const vn = this.v.dot(n); if (vn < 0) this.v.addScaledVector(n, -vn); if (n.y > .6) { this.grounded = true; this.gn.copy(n); this.floor = s; } }
}
