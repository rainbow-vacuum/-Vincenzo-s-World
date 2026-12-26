// Vincenzo's World: things to do outside the mini games. Trampolines, slides from the trees and vine swings.
// Like travel.js, everything here is added on top of the map, so this file can be changed or taken out by itself.
import * as THREE from './lib/three.module.min.js';
import { groundY } from './world.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), DOWN = V(0, -1, 0), g = groundY, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BOUNCE = [10.5, 13, 15, 16.8, 18.4]; // each bounce in a row goes higher than the one before
export const TRAMPS = [ // [x, z, radius, color of the padded edge]
  [11.2, 11.8, 2, '#ff7a3d'], [-11, 17, 2, '#8a5bff'], [-25.6, -13, 2.2, '#19b8ff'], [-41, 19, 2, '#ffc93c'], [55, 21, 2.2, '#ff5fb4'],
  [14.8, 46, 2, '#ffc93c'], [22.5, 50.6, 2.3, '#19b8ff'], [16.5, 54.5, 2, '#ff5fb4'], // three close together, to hop from one to the next
];
const s = (x, y, z) => [x, y, z]; // a height of null means just above the ground there
export const SLIDES = [ // each starts at the edge of a deck up in a tree
  { id: 'lookout', look: 'wood', pts: [s(33.4, 24, 36), s(31, 23.6, 36), s(29.4, 21.6, 31), s(33, 19, 26), s(40, 16.6, 24), s(47.5, 14, 27.5), s(50.5, 11.4, 36), s(47.5, 8.8, 44.5), s(40, 6.4, 48), s(32.5, 4.2, 44.5), s(30, 2, 37), s(27, null, 40)] },
  { id: 'high', look: 'vine', pts: [s(-11.3, 10, -46), s(-13.5, 9.6, -46), s(-18, 7.8, -49), s(-23, 6, -46), s(-25, 4.2, -40), s(-22, 2.4, -34), s(-18, null, -31)] },
  { id: 'quiet', look: 'wood', pts: [s(-61, 8.9, 2.4), s(-63, 8.5, 1.5), s(-66, 7, -3), s(-64, 5, -9), s(-60, 3.4, -13), s(-56, null, -17)] },
  { id: 'branch', look: 'wood', pts: [s(-33.4, 8.6, -30), s(-35.5, 8.2, -30), s(-39, 6.6, -33), s(-39.5, 4.8, -39), s(-36, 3, -43), s(-31, null, -45)] },
  { id: 'grove', look: 'vine', pts: [s(55.4, 8, 9.6), s(57.5, 7.6, 10), s(61, 6, 13), s(61, 4.2, 19), s(57, 2.6, 22), s(52.5, null, 20)] },
  { id: 'canopy', look: 'vine', pts: [s(12.3, 16, -50), s(14.5, 15.6, -50), s(19, 13.6, -54), s(19, 11.2, -61), s(13, 9, -65), s(7, 7, -66), s(3.6, 5.2, -61), s(3.4, 3.4, -55), s(2, 2, -50), s(-1, null, -44)] },
];
export const SWINGS = [ // [x, z, way it faces, color of the seat]
  [-11.4, -24, .5, '#ffd23f'], [31, 11, -1.2, '#ff7a66'], [30, -52, 2.4, '#8fe9ff'],
];
const TIPS = { tramp: ['Boing!', 'Keep bouncing to go higher and higher. Walk off to stop'], slide: ['Wheee!', 'Hold on tight all the way down'], swing: ['Vine swing', 'Hold Go to swing higher. Tap Jump to fly off'] };

export class Playground {
  constructor(scene, world, calm) { this.calm = calm; this.t = 0; this.ride = null; this.wait = 0; this.combo = 0; this.last = null; this.tip = null; this.told = new Set(); this.was = V(); this.tramps = []; this.swings = []; this.slides = [];
    for (const d of SLIDES) { const pts = d.pts.map(([x, y, z]) => V(x, y ?? g(x, z) + .4, z)), curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); this.slides.push({ ...d, curve, len: curve.getLength(), at: pts[0] }); }
    const frames = SWINGS.map(([x, z, face, tint]) => { const dir = V(Math.sin(face), 0, Math.cos(face)), side = V(dir.z, 0, -dir.x), y = g(x, z); return { x, z, y, dir, side, tint, top: V(x, y + 7.6, z), foot: V(x, 0, z).addScaledVector(side, 4.2) }; });
    const r = world.raise(K => {
      for (const sl of this.slides) this.chute(K, sl);
      for (const f of frames) { const { x, y, z, side, foot } = f, ty = K.trunk(foot.x, foot.z, 10, .65, K.COL.bark2); K.limb([V(foot.x, ty + 7.4, foot.z), V(x, y + 7.9, z), V(x - side.x * 1.6, y + 7.6, z - side.z * 1.6)], [.4, .3, .2], K.COL.bark2, 8); K.leaves(foot.x, ty + 11, foot.z, 2.8, .8); K.leaves(x - side.x * 2, y + 9, z - side.z * 2, 1.5, .8); }
      for (const [x, z, rad, tint] of TRAMPS) { const y = g(x, z), n = 14, at = (i, q, h) => V(x + Math.cos(i / n * TAU) * q, y + h, z + Math.sin(i / n * TAU) * q);
        for (let i = 0; i < n; i++) { K.rod(at(i, rad + .18, .55), at(i + 1, rad + .18, .55), .17, i % 2 ? tint : '#fff1cf'); K.rod(at(i, rad + .18, .46), at(i + 1, rad + .18, .46), .08, '#7a5636'); if (i % 2 === 0) K.rod(at(i, rad + .42, -.3), at(i, rad + .16, .52), .12, '#8a6a48'); } } });
    scene.add(r.group); world.solids.push(...r.solids);
    // trampoline mats, which dip when you land
    const mat = c => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .12, side: THREE.DoubleSide });
    for (const [x, z, rad, tint] of TRAMPS) { const o = new THREE.Group(), y = g(x, z), geo = new THREE.CircleGeometry(rad, 24, 0, TAU); geo.rotateX(-Math.PI / 2); o.position.set(x, y + .52, z); o.add(new THREE.Mesh(geo, mat('#2f5d50')));
      for (const [a, b, c] of [[.3, .42, tint], [.66, .76, '#fff1cf']]) { const q = new THREE.RingGeometry(rad * a, rad * b, 24); q.rotateX(-Math.PI / 2); const m = new THREE.Mesh(q, mat(c)); m.position.y = .012; o.add(m); }
      scene.add(o); this.tramps.push({ x, z, r: rad, y: y + .55, tint, o, dip: 0, vd: 0 }); }
    // vine swings
    const wood = new THREE.MeshLambertMaterial({ color: '#5a9c36', flatShading: true }), leaf = mat('#7cc653');
    for (const f of frames) { const o = new THREE.Group(), L = 6.4; o.position.copy(f.top); o.rotation.order = 'YXZ'; o.rotation.y = Math.atan2(f.dir.x, f.dir.z);
      for (const sx of [-.62, .62]) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, L, 5), wood); rope.position.set(sx, -L / 2, 0); o.add(rope); for (let i = 1; i < 9; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(.13, .42, 4), leaf); l.position.set(sx + (i % 2 ? .13 : -.13), -i * L / 10, 0); l.rotation.z = i % 2 ? -1.9 : 1.9; o.add(l); } }
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.5, .16, .6), mat(f.tint)); seat.position.y = -L; o.add(seat); scene.add(o); this.swings.push({ ...f, L, o, a: 0, va: 0, ph: f.x }); }
  }
  chute(K, sl) { // the trough of a slide, its gold gateway and the poles that hold it up
    const { curve, len, look } = sl, n = Math.ceil(len / .9), P = [], C = [], col = new THREE.Color(), vine = look === 'vine';
    const prof = [[-1.05, .62], [-.78, .08], [-.4, -.06], [.4, -.06], [.78, .08], [1.05, .62]], cross = u => { const p = curve.getPointAt(u), t = curve.getTangentAt(u), x = V().crossVectors(t, UP).normalize(); return { p, x, q: prof.map(([a, b]) => p.clone().addScaledVector(x, a).add(V(0, b, 0))) }; };
    let a = cross(0);
    for (let i = 0; i < n; i++) { const b = cross((i + 1) / n);
      for (let k = 0; k < prof.length - 1; k++) { const edge = k === 0 || k === 4; col.set(vine ? edge ? '#4c8a2f' : i % 2 ? '#8fc75a' : '#7cb64c' : edge ? '#9c6b45' : i % 2 ? '#d3a96c' : '#c4975a');
        for (const v of [a.q[k], b.q[k], b.q[k + 1], a.q[k], b.q[k + 1], a.q[k + 1]]) { P.push(v.x, v.y, v.z); C.push(col.r, col.g, col.b); } }
      for (const k of [0, 5]) { K.rod(a.q[k], b.q[k], .11, vine ? '#5a7f2c' : '#7a5636'); if (vine && i % 2 === 0) K.shape(new THREE.ConeGeometry(.2, .6, 4), i % 4 ? '#5fae3a' : '#7cc653', new THREE.Matrix4().compose(a.q[k].clone().add(V(0, .05, 0)).addScaledVector(a.x, k ? .2 : -.2), new THREE.Quaternion().setFromAxisAngle(curve.getTangentAt(i / n), k ? -1.9 : 1.9), V(1, 1, .4))); }
      a = b; }
    for (let i = 0; i < P.length; i += 18) for (const flip of [false, true]) { const pos = []; for (let j = 0; j < 6; j += 3) for (const k of flip ? [j, j + 2, j + 1] : [j, j + 1, j + 2]) pos.push(P[i + k * 3], P[i + k * 3 + 1] - (flip ? .04 : 0), P[i + k * 3 + 2]); const one = new THREE.BufferGeometry(); one.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); K.shape(one, '#' + col.setRGB(C[i], C[i + 1], C[i + 2]).getHexString(), null); }
    for (let d = 6; d < len - 4; d += 7.5) { const u = d / len, p = curve.getPointAt(u), y = g(p.x, p.z); if (p.y - y > 1.2 && !this.crossed(sl, u)) K.rod(V(p.x, y - .3, p.z), V(p.x, p.y - .15, p.z), .16, '#8a6a48'); }
    const p = curve.getPointAt(0), t = curve.getTangentAt(0), x = V().crossVectors(t, UP).normalize(), L = p.clone().addScaledVector(x, -1.15), R = p.clone().addScaledVector(x, 1.15), up = V(0, 2.5, 0);
    for (const q of [L, R]) K.rod(q, q.clone().add(up), .13, '#d8a63e'); K.rod(L.clone().add(up), R.clone().add(up), .13, '#d8a63e'); K.shape(new THREE.OctahedronGeometry(.34), '#ffd23f', new THREE.Matrix4().setPosition(p.x, p.y + 3, p.z));
  }
  crossed(sl, u) { const p = sl.curve.getPointAt(u); for (let k = u + 6 / sl.len; k <= 1; k += 1 / sl.len) { const q = sl.curve.getPointAt(k); if (Math.hypot(p.x - q.x, p.z - q.z) < 1.4 && q.y < p.y) return true; } return false; } // no pole through a lower loop of the same slide
  hint(k) { if (!this.told.has(k)) { this.told.add(k); this.tip = TIPS[k]; } }
  seat(w, out = V()) { return out.copy(w.top).addScaledVector(w.dir, Math.sin(w.a) * w.L).setY(w.top.y - Math.cos(w.a) * w.L); }
  pose(dt) { this.t += dt;
    for (const q of this.tramps) { q.vd += (-q.dip * 160 - q.vd * 9) * dt; q.dip += q.vd * dt; q.o.position.y = q.y - .03 + clamp(q.dip, -.45, .3); }
    for (const w of this.swings) { const on = this.ride?.w === w; if (!on) { const idle = this.calm ? 0 : Math.sin(this.t * .8 + w.ph) * .05; w.va += (-(w.a - idle) * 2.6 - w.va * .7) * dt; w.a += w.va * dt; } w.o.rotation.x = -w.a; } }
  turn(me, dir, dt, rate) { const want = Math.atan2(-dir.x, -dir.z), d = Math.atan2(Math.sin(want - me.yaw), Math.cos(want - me.yaw)); me.yaw += d * (1 - Math.exp(-rate * dt)); }
  step(dt, me) { // true while a slide or a swing is moving the player
    this.pose(dt); this.wait -= dt; const r = this.ride, p = me.p;
    if (r && this.was.distanceTo(p) > 1.5) { this.ride = null; return false; } // the map or a menu has put the player somewhere else
    if (r?.sl) { const { curve, len } = r.sl, u = clamp(r.u, 0, 1), t = curve.getTangentAt(u); r.v = clamp(r.v + (-t.y * 17 - 1) * dt, 4, 15); r.u += r.v * dt / len; p.copy(curve.getPointAt(clamp(r.u, 0, 1))); p.y += .62; me.v.copy(t).multiplyScalar(r.v); me.grounded = false; me.air = 1; me.held = null; me.in.push = false;
      this.turn(me, t, dt, 5); me.pitch += (clamp(t.y * .5, -.5, .1) - me.pitch) * (1 - Math.exp(-3 * dt));
      if (r.u >= 1) { this.ride = null; this.wait = .8; me.v.multiplyScalar(.45); me.v.y = 4; me.events.push('push'); } this.was.copy(p); return true; }
    if (r?.w) { const w = r.w, go = Math.abs(me.in.y) > .2; w.va += (-9.8 / w.L * Math.sin(w.a) - w.va * .05) * dt; const high = 1 - Math.cos(w.a) + w.va * w.va * w.L / 19.6; if (high < (go ? .55 : .09)) w.va += Math.sign(w.va || 1) * (go ? .75 : .3) * dt; else if (!go) w.va *= Math.exp(-.3 * dt); w.a += w.va * dt; w.o.rotation.x = -w.a;
      r.t += dt; const old = p.clone(); this.seat(w, p); p.y += .75; const k = Math.min(1, r.t / .25); if (k < 1) p.lerpVectors(r.from, p, k); me.v.copy(p).sub(old).divideScalar(dt).clampLength(0, 14); me.grounded = false; me.air = 1; me.held = null; if (r.t < .5) this.turn(me, w.dir, dt, 7);
      if (me.in.push) { me.in.push = false; this.ride = null; this.wait = 1.4; me.v.x *= 1.15; me.v.z *= 1.15; me.v.y += 7; me.lock = .5; me.events.push('push', 'whee'); } this.was.copy(p); return true; }
    if (this.wait > 0 || me.held) return false;
    for (const sl of this.slides) if (Math.hypot(p.x - sl.at.x, p.z - sl.at.z) < 1.15 && Math.abs(p.y - .45 - sl.at.y) < 1 && me.v.dot(sl.curve.getTangentAt(0)) > 1) { /* only when you walk into the gateway, not past it */ this.ride = { sl, u: .01, v: 4.5 }; me.auto = false; me.events.push('whee'); this.hint('slide'); this.was.copy(p); return true; }
    for (const w of this.swings) { const q = this.seat(w); if (Math.hypot(p.x - q.x, p.z - q.z) < 1.25 && Math.abs(p.y - q.y - .5) < 1.3) { this.ride = { w, t: 0, from: p.clone() }; w.va += .25; me.auto = false; me.pitch = 0; me.in.push = false; me.events.push('land'); this.hint('swing'); this.was.copy(p); return true; } }
    return false; }
  bounce(me) { // called after the player has moved: trampolines throw you back up
    if (this.ride || me.held) return; const p = me.p, L = this.last, idle = Math.hypot(me.in.x, me.in.y) < .2;
    if (L && !me.grounded && idle) { const k = 1 - Math.exp(-3 * 1 / 120); me.v.x += ((L.x - p.x) * 1.5 - me.v.x) * k; me.v.z += ((L.z - p.z) * 1.5 - me.v.z) * k; } // hands off: you stay over the mat
    if (me.grounded && this.last && Math.hypot(p.x - this.last.x, p.z - this.last.z) > this.last.r + .3) { this.last = null; this.combo = 0; }
    for (const q of this.tramps) if (me.v.y <= .5 && Math.hypot(p.x - q.x, p.z - q.z) < q.r + .15 && p.y - .45 < q.y && p.y > q.y - 1.3) {
      this.combo = this.last ? Math.min(BOUNCE.length - 1, this.combo + 1) : 0; this.last = q; p.y = q.y + .46; me.v.y = BOUNCE[this.combo]; me.v.x *= .3; me.v.z *= .3; if (!L) this.landed = true; me.grounded = false; me.air = 1; me.lock = Math.max(me.lock, .15); q.vd = -4 - this.combo; me.events.push('boing'); this.hint('tramp');
      if (this.combo === BOUNCE.length - 1) { me.events.push('whee'); if (!this.told.has('high')) { this.told.add('high'); this.tip = ['Sky high!', 'That is as high as a trampoline goes']; } } break; } }
  chart() { return this.tramps.map(q => `<circle cx="${q.x}" cy="${q.z}" r="${q.r}" fill="#2f5d50" stroke="${q.tint}" stroke-width=".9"/>`).join('') + this.slides.map(sl => `<path d="M${sl.curve.getSpacedPoints(30).map(p => `${p.x.toFixed(1)} ${p.z.toFixed(1)}`).join('L')}" stroke="${sl.look === 'vine' ? '#5fae3a' : '#b9803f'}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`).join('') + this.swings.map(w => `<path d="M${w.x - 1.6} ${w.z + 1.4}L${w.x} ${w.z - 1.6}L${w.x + 1.6} ${w.z + 1.4}" stroke="${w.tint}" stroke-width="1" fill="none"/>`).join(''); }
}
