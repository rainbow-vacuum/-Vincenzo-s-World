// Vincenzo's World: fast ways through the forest. Jungle vines to swing on, two more ziplines and three launch mushrooms.
// Everything here is added on top of the map from world.js, so this file can be changed or taken out by itself.
import * as THREE from './lib/three.module.min.js';
import { groundY } from './world.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DOWN = V(0, -1, 0), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), g = groundY;
const PULL = 26, FALL = 17, REACH = 3.6, CATCH = 1.7; // how hard a vine pulls back, gravity in the air, how far a vine swings to each side, how close is close enough to grab it
// Each line of vines hangs from one long rope, from `a` to `b`. `at`: where the vines are along it (0 to 1). `hang`: how high the player hangs on each. `ends`: where you land at both ends. `far`: the last vine is a long way from its deck, so a jump from there gets a little help
const LINES = [
  { id: 'quiet', a: V(-4.3, 13, -1), b: V(-37.2, 13.4, 1.7), at: [.285, .49, .695], hang: [3.5, 4.8, 6.1], ends: [V(-8, 2.1, -.7), V(-34.8, 5.6, 1)] },
  { id: 'grove', a: V(3.6, 13, .6), b: V(46, 15.3, -12.2), at: [.26, .4, .54, .675], hang: [3.5, 4.5, 5.6, 6.7], ends: [V(8.2, 2.1, -1.2), V(45.2, 6.6, -14)], far: true },
  { id: 'clearing', a: V(3.6, 12, .9), b: V(4.6, 10.6, 40.7), at: [.34, .5, .66], hang: [3.4, 3.4, 3.4], ends: [V(4, 2.1, 8), V(4.4, 1.4, 34.6)] },
];
const ZIPS = [ // [start, end, foot of the start posts]
  [V(7.9, 18.9, -46.2), V(-3.4, 4.7, -8.6), 16, 1.6], // High Canopy to the Gathering Tree
  [V(37.5, 9.9, -20.7), V(39.4, 0, 22), null, null], // Hanging Grove to the Lookout path
];
const PADS = [ // launch mushrooms: where they stand and where they send you
  { x: 6, z: -28, to: V(10.6, 16.5, -48), up: 3.4, tint: '#8a5bff' }, // up to the High Canopy
  { x: 21.5, z: 21, to: V(36, 24.5, 34), up: 3.6, tint: '#19b8ff' }, // up to the top of the Lookout
  { x: -15.3, z: -19.5, to: V(-27.7, 9.1, -28.6), up: 3.2, tint: '#ff5fb4' }, // up to the branch walk
];
const TIPS = { vine: ['Swing!', 'Tap Jump to fly to the next vine. Look the way you want to go'], pad: ['Whoosh!', 'Glowing mushrooms launch you up into the trees'] };

class Rope { // what the hands hold while swinging: a thin upright pole that follows the vine. Same questions as the shapes in world.js
  constructor() { this.a = V(); this.ab = V(); this.c = V(); this.br = 9; this.zip = true; this.vine = true; }
  set(top, hold) { this.a.copy(top); this.ab.copy(hold).sub(top).multiplyScalar(1.15); this.l2 = this.ab.lengthSq(); this.c.copy(hold); }
  near(p, o) { const t = clamp(o.n.copy(p).sub(this.a).dot(this.ab) / this.l2, 0, 1); o.n.copy(p).sub(this.a).addScaledVector(this.ab, -t); const d = o.n.length() || 1e-6; o.n.divideScalar(d); return d - .07; } }

export class Ways {
  constructor(scene, world, calm) { this.calm = calm; this.t = 0; this.ride = null; this.wait = 0; this.vines = []; this.pads = []; this.rope = new Rope(); this.tip = null; this.told = new Set(); this.was = V(); this.lines = LINES;
    const zips = ZIPS.map(([a, b, f0, f1]) => { b = b.clone(); if (f1 === null) b.y = g(b.x, b.z) + 3.1; return { a, b, f0, f1: f1 ?? g(b.x, b.z) }; }); this.zips = zips.map(z => [z.a, z.b]);
    const r = world.raise(K => { K.trunk(4.6, 41, 11, .8, K.COL.bark2); const y = g(4.6, 41); K.leaves(4.6, y + 13, 41.4, 2.7, .8); K.leaves(6, y + 11.8, 42.2, 1.8, .8); // a new tree in the clearing holds up the third line
      for (const l of LINES) { const n = 14, P = Array.from({ length: n + 1 }, (_, i) => this.along(l, i / n)); for (let i = 0; i < n; i++) { K.rod(P[i], P[i + 1], .075, '#6f7f3a'); if (i % 2) K.shape(new THREE.ConeGeometry(.16, .5, 4), '#5fae3a', new THREE.Matrix4().setPosition(P[i].x, P[i].y - .2, P[i].z)); } }
      for (const z of zips) { const d = z.b.clone().sub(z.a).normalize(), side = V(-d.z, 0, d.x).normalize(); K.rod(z.a, z.b, .045, '#4a4438'); const c = K.post(z.a, z.b, .06); c.zip = d; const leg = (p, foot, back) => { for (const s of [-1, 1]) K.rod(p.clone().addScaledVector(side, s * .95).setY(foot), p.clone().setY(p.y + .35), .11, '#8a6a48'); K.shape(new THREE.OctahedronGeometry(.28), '#ffd23f', new THREE.Matrix4().setPosition(p.x, p.y + .75, p.z)); };
        if (z.f0 !== null) leg(z.a.clone().addScaledVector(d, -.5), z.f0); else { K.rod(z.a, V(z.a.x, 15.4, z.a.z - 2.3), .06, K.COL.rope); K.shape(new THREE.OctahedronGeometry(.28), '#ffd23f', new THREE.Matrix4().setPosition(z.a.x, z.a.y + .4, z.a.z)); } leg(z.b, z.f1 - .2); }
      for (const p of PADS) { const y = g(p.x, p.z); K.post(V(p.x, y - .3, p.z), V(p.x, y + .15, p.z), .5, .45); K.shape(new THREE.CylinderGeometry(.55, .8, .7, 9), '#efe6d2', new THREE.Matrix4().setPosition(p.x, y + .15, p.z)); } });
    this.solids = r.solids; world.solids.push(...r.solids); scene.add(r.group);
    // the vines
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), glow = new THREE.MeshBasicMaterial({ color: '#ffe45c' }), bud = new THREE.OctahedronGeometry(.17);
    for (const l of LINES) { const dir = l.b.clone().sub(l.a).setY(0).normalize(); l.vines = l.at.map((u, i) => { const top = this.along(l, u), ground = g(top.x, top.z), y = ground + l.hang[i], long = top.y - ground - 1.3, m = new THREE.Mesh(vine(long, i + l.at.length), mat); m.position.copy(top); const b = new THREE.Mesh(bud, glow); b.position.y = -(top.y - y - .55); m.add(b); scene.add(m); const v = { l, i, top, dir, L: top.y - y, long, m, bud: b, a: 0, va: 0, cool: 0, ph: i * 1.7 + l.a.x }; this.vines.push(v); return v; }); }
    // the launch mushrooms
    const cap = new THREE.SphereGeometry(1.75, 16, 6, 0, 6.2832, 0, 1.571), dot = new THREE.CircleGeometry(.26, 9), ring = new THREE.TorusGeometry(1.1, .07, 5, 24); cap.scale(1, .42, 1); ring.rotateX(1.571);
    for (const p of PADS) { const o = new THREE.Group(), y = g(p.x, p.z), skin = new THREE.MeshLambertMaterial({ color: p.tint, emissive: p.tint, emissiveIntensity: .45 }), c = new THREE.Mesh(cap, skin); o.position.set(p.x, y + .42, p.z); o.add(c); const spots = new THREE.MeshBasicMaterial({ color: '#fff6c4', side: THREE.DoubleSide });
      for (let i = 0; i < 8; i++) { const a = i * 2.4, e = i ? .75 + (i % 3) * .3 : 0, d = new THREE.Mesh(dot, spots), h = .735 * Math.sqrt(1 - e * e / 3.0625), n = V(Math.cos(a) * e / 3.0625, h / .54, Math.sin(a) * e / 3.0625).normalize(); d.position.set(Math.cos(a) * e, h, Math.sin(a) * e).addScaledVector(n, .025); d.quaternion.setFromUnitVectors(V(0, 0, 1), n); c.add(d); }
      const rings = [0, 1, 2].map(() => { const q = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: '#fff6c4', transparent: true, opacity: .7, depthWrite: false })); o.add(q); return q; }); scene.add(o); this.pads.push({ ...p, y, c, skin, rings, squash: 0 }); }
    this.pose(0); }
  along(l, u) { return l.a.clone().lerp(l.b, u).add(V(0, -2.2 * u * (1 - u), 0)); } // the long rope sags a little
  spot(v, a = v.a, L = v.L, out = V()) { return out.copy(v.top).addScaledVector(v.dir, Math.sin(a) * L).setY(v.top.y - Math.cos(a) * L); } // where the player hangs
  pose(dt) { this.t += dt; const d = V(); for (const v of this.vines) { if (this.ride?.v !== v) { const idle = this.calm ? 0 : Math.sin(this.t * .9 + v.ph) * .035; v.va += (-(v.a - idle) * 3 - v.va * 1.1) * dt; v.a += v.va * dt; } d.copy(v.dir).multiplyScalar(Math.sin(v.a)).setY(-Math.cos(v.a)); v.m.quaternion.setFromUnitVectors(DOWN, d); v.cool -= dt; }
    for (const p of this.pads) { p.squash *= Math.exp(-5 * dt); const s = this.calm ? 0 : Math.sin(this.t * 3 + p.x) * .03; p.c.scale.set(1 + p.squash * .2, 1 + s - p.squash * .5, 1 + p.squash * .2); p.skin.emissiveIntensity = .45 + (this.calm ? 0 : Math.sin(this.t * 3 + p.x) * .2); p.rings.forEach((q, i) => { const u = ((this.calm ? 0 : this.t * .45) + i / 3) % 1; q.position.y = .8 + u * 3.4; q.scale.setScalar(1 - u * .55); q.material.opacity = .75 * (1 - u) * Math.min(1, u * 6); }); } }
  hint(k) { if (!this.told.has(k)) { this.told.add(k); this.tip = TIPS[k]; } }
  stop(me) { this.ride = null; me.held = null; me.auto = false; }
  fly(me, to, T, then) { const p = me.p; this.ride = { fly: true, from: p.clone(), to: to.clone(), T, t: 0, v0: V((to.x - p.x) / T, (to.y - p.y) / T + FALL * T / 2, (to.z - p.z) / T), then }; me.held = null; me.auto = false; me.grounded = false; me.air = 1; }
  grab(me, v) { const along = me.v.dot(v.dir), max = Math.asin(clamp(REACH / v.L, 0, .9)), dx = clamp(me.p.clone().sub(v.top).dot(v.dir) / v.L, -.9, .9); v.a = clamp(Math.asin(dx), -max, max); v.va = clamp(along / v.L, -1, 1) * 1; this.ride = { v, L: clamp(v.top.y - me.p.y, 2, v.long), max, from: me.p.clone(), t: 0 }; if (Math.abs(along) < 1) v.va = (me.look().dot(v.dir) < 0 ? -1 : 1) * .35; this.turn = me.look().dot(v.dir) < 0 ? -1 : 1; me.events.push('land'); this.hint('vine'); }
  leap(me) { const { v } = this.ride, s = me.look().dot(v.dir) < 0 ? -1 : 1, next = v.l.vines[v.i + s], back = me.in.y < -.3; v.cool = .7; me.events.push('push');
    if (back) { v.cool = 1.8; this.stop(me); me.v.multiplyScalar(.5); me.air = 1; me.lock = .3; return; } // pull back and jump: just drop down
    const to = next ? this.spot(next, next.a - s * .12) : v.l.ends[s > 0 ? 1 : 0].clone(); if (!next && v.l.id === 'clearing' && s > 0) to.y = g(to.x, to.z) + .6; this.fly(me, to, clamp(Math.hypot(to.x - me.p.x, to.z - me.p.z) / 11, .55, 1.05), next); }
  step(dt, me) { // true while a vine or a launch is moving the player
    this.pose(dt); this.wait -= dt; const r = this.ride;
    if (r && this.was.distanceTo(me.p) > 1.5) { this.stop(me); return false; } // the map or a menu has put the player somewhere else
    if (!r) { if (me.held?.zip || me.grounded && this.wait > 0) return false; const p = me.p;
      if (!me.grounded && me.air > .06) for (const v of this.vines) { if (v.cool > 0) continue; const top = v.top, dx = p.x - top.x - v.dir.x * Math.sin(v.a) * v.L, dz = p.z - top.z - v.dir.z * Math.sin(v.a) * v.L; if (dx * dx + dz * dz < CATCH * CATCH && p.y > top.y - v.long - .3 && p.y < top.y - v.L + 1.6) { this.grab(me, v); break; } }
      if (!this.ride && !me.grounded && me.air > .06 && me.v.y > 0) for (const l of LINES) if (l.far && p.distanceTo(l.ends[1]) < 4.5 && p.y > l.ends[1].y - .4 && me.look().setY(0).normalize().dot(l.vines[0].dir) < -.8) { const v = l.vines.at(-1); if (v.cool <= 0) this.fly(me, this.spot(v, v.a + .1), 1.2, v); break; }
      if (!this.ride && this.wait <= 0) for (const q of this.pads) if (Math.hypot(p.x - q.x, p.z - q.z) < 1.55 && p.y - .45 < q.y + 1.5 && p.y > q.y) { q.squash = 1; const top = Math.max(q.to.y - p.y, 0) + q.up, T = Math.sqrt(2 * top / FALL) + Math.sqrt(2 * q.up / FALL); this.fly(me, q.to, T, null); this.ride.pad = true; me.events.push('boing', 'whee'); this.hint('pad'); break; }
      if (!this.ride) return false; this.was.copy(me.p); me.in.push = false; return true; }
    const old = me.p.clone(); r.t += dt; me.grounded = false; me.air = 1;
    if (r.fly) { const t = Math.min(r.t, r.T); me.p.set(r.from.x + r.v0.x * t, r.from.y + r.v0.y * t - FALL * t * t / 2, r.from.z + r.v0.z * t); me.v.set(r.v0.x, r.v0.y - FALL * t, r.v0.z); if (!r.pad) me.in.push = false; me.held = null;
      if (r.t >= r.T) { const n = r.then; this.wait = 1; if (n) this.grab(me, n); else { this.stop(me); const s = Math.hypot(me.v.x, me.v.z), k = s > 3 ? 3 / s : 1; me.v.set(me.v.x * k, -2, me.v.z * k); me.in.push = false; } } this.was.copy(me.p); return true; }
    const { v } = r, w2 = PULL / v.L; v.va += (-w2 * Math.sin(v.a) - v.va * .02) * dt; const E = (1 - Math.cos(v.a)) * w2 + v.va * v.va / 2, want = (1 - Math.cos(r.max)) * w2; if (E < want) v.va += Math.sign(v.va || 1) * .55 * dt; else v.va *= Math.exp(-1.8 * dt); v.a += v.va * dt; // it keeps itself swinging
    r.L += clamp(v.L - r.L, -7 * dt, 7 * dt); this.spot(v, v.a, r.L, me.p); const k = Math.min(1, r.t / .16); if (k < 1) me.p.lerpVectors(r.from, me.p, k); me.v.copy(me.p).sub(old).divideScalar(dt).clampLength(0, 14);
    const s = me.look().dot(v.dir) < 0 ? -1 : 1, flat = me.look().setY(0).normalize(), hold = me.p.clone().add(V(0, .62, 0)).addScaledVector(flat, .5); this.rope.set(v.top, hold); me.held = this.rope; me.auto = 'zip'; me.hn.copy(flat).negate(); me.hp.copy(hold);
    if (r.t < .5) { const yaw = Math.atan2(-v.dir.x * this.turn, -v.dir.z * this.turn), d = Math.atan2(Math.sin(yaw - me.yaw), Math.cos(yaw - me.yaw)); me.yaw += d * (1 - Math.exp(-7 * dt)); }
    if (me.in.push) { me.in.push = false; this.leap(me); } this.was.copy(me.p); return true; }
  chart() { const s = p => `${p.x.toFixed(1)} ${p.z.toFixed(1)}`; return LINES.map(l => `<path d="M${s(l.ends[0])}L${s(l.ends[1])}" stroke="#2f8f3a" stroke-width="1.6" fill="none"/>` + l.vines.map(v => `<circle cx="${v.top.x}" cy="${v.top.z}" r="1.5" fill="#8fd14a" stroke="#2f6e3a" stroke-width=".6"/>`).join('')).join('') + this.zips.map(([a, b]) => `<path d="M${s(a)}L${s(b)}" stroke="#2f2a22" stroke-width="1" stroke-dasharray="5 1.5"/>`).join('') + PADS.map(p => `<circle cx="${p.x}" cy="${p.z}" r="2.6" fill="${p.tint}" stroke="#fff" stroke-width="1"/>`).join(''); }
}

function vine(long, seed) { // a wavy green rope with leaves, hanging down from its own top
  const P = [], C = [], col = new THREE.Color(), put = (geo, m, c) => { geo = geo.index ? geo.toNonIndexed() : geo; geo.applyMatrix4(m); const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { if (i % 3 === 0) col.set(c).offsetHSL(0, 0, ((i * 7 + seed * 5) % 9 - 4) * .008); P.push(a.getX(i), a.getY(i), a.getZ(i)); C.push(col.r, col.g, col.b); } };
  const n = Math.round(long / .9), at = i => V(Math.sin(i * 1.1 + seed) * .07, -long * i / n, Math.cos(i * 1.4 + seed) * .07), up = V(0, 1, 0), one = V(1, 1, 1); for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1), d = b.clone().sub(a), l = d.length(); put(new THREE.CylinderGeometry(.075, .075, l * 1.06, 5), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(up, d.normalize()), one), i % 2 ? '#4c8a2f' : '#5a9c36');
    for (let j = 0; j < 2; j++) { const r = i * 2.4 + j * 3 + seed; put(new THREE.ConeGeometry(.13, .46, 4), new THREE.Matrix4().compose(b.clone().add(V(Math.cos(r) * .2, 0, Math.sin(r) * .2)), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(r) * 1.9, 0, -Math.cos(r) * 1.9)), V(1, 1, .4)), j ? '#7cc653' : '#5fae3a'); } }
  put(new THREE.IcosahedronGeometry(.17, 0), new THREE.Matrix4().setPosition(at(n)), '#4c8a2f'); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); q.computeVertexNormals(); return q; }
