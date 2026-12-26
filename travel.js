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
  [V(-5.9, 11.9, -2.6), V(-35, 0, -12), 9.6, null], // the nest to the Quiet Village
  [V(-1.4, 11.9, 6.3), V(-7, 0, 32), 9.6, null], // the nest to the clearing
];
const PADS = [ // launch mushrooms: where they stand and where they send you
  { x: 6, z: -28, to: V(10.6, 16.5, -48), up: 3.4, tint: '#8a5bff' }, // up to the High Canopy
  { x: 21.5, z: 21, to: V(36, 24.5, 34), up: 3.6, tint: '#19b8ff' }, // up to the top of the Lookout
  { x: -15.3, z: -19.5, to: V(-27.7, 9.1, -28.6), up: 3.2, tint: '#ff5fb4' }, // up to the branch walk
  { x: -34, z: 10, to: V(0, 10.4, 2.6), up: 4, tint: '#ffb21f', nest: true }, // these gold ones all throw you into the nest: from the Quiet Village,
  { x: -3, z: 50, to: V(0, 10.4, 2.6), up: 4, tint: '#ffb21f', nest: true }, // the clearing,
  { x: 44, z: -6, to: V(0, 10.4, 2.6), up: 4, tint: '#ffb21f', nest: true }, // the Hanging Grove,
  { x: 46, z: 28, to: V(0, 10.4, 2.6), up: 4, tint: '#ffb21f', nest: true }, // the Lookout
  { x: -5, z: -33, to: V(0, 10.4, -2.6), up: 4, tint: '#ffb21f', nest: true }, // and the High Canopy
];
const TIPS = { vine: ['Swing!', 'Tap Jump to fly the way you look. Look at the next vine to catch it'], pad: ['Whoosh!', 'Glowing mushrooms launch you up into the trees'], nest: ['The Treetop Nest!', 'Bounce on the net, ride a zipline, or take the twisty slide down'] };
// The nest in the top of the Gathering Tree. y: its floor, r: how far it reaches, net: the bouncy middle. doors: the glowing openings at the foot of the trunk that whoosh you up
const NEST = { y: 9.6, r: 6.2, net: 3.8, bounce: 7.6, doors: [1, -1] }, turn = (a, r, y) => V(Math.cos(a) * r, y, Math.sin(a) * r);
const CHUTE = new THREE.CatmullRomCurve3([[162, 5.3, 9.75], [172, 6.4, 9.6], [190, 7, 9.35], [225, 7, 8.8], [260, 7, 8.2], [295, 7, 7.55], [330, 7, 6.95], [365, 7, 6.4], [398, 7, 5.95], [425, 7, 4.8], [450, 7, 3.6], [474, 7.1, 2.5], [492, 7.3, 1.85], [502, 7.6, 1.75]].map(([a, r, y]) => turn(a * Math.PI / 180, r, y))); // once around the trunk, over the three side branches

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
    try { this.nest(scene, world); } catch (e) { console.warn('nest', e); }
    // the vines
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), glow = new THREE.MeshBasicMaterial({ color: '#ffe45c' }), bud = new THREE.OctahedronGeometry(.17);
    for (const l of LINES) { const dir = l.b.clone().sub(l.a).setY(0).normalize(); l.vines = l.at.map((u, i) => { const top = this.along(l, u), ground = g(top.x, top.z), y = ground + l.hang[i], long = top.y - ground - 1.3, m = new THREE.Mesh(vine(long, i + l.at.length), mat); m.position.copy(top); const b = new THREE.Mesh(bud, glow); b.position.y = -(top.y - y - .55); m.add(b); scene.add(m); const v = { l, i, top, dir, L: top.y - y, long, m, bud: b, a: 0, va: 0, cool: 0, ph: i * 1.7 + l.a.x }; this.vines.push(v); return v; }); }
    // the launch mushrooms
    const cap = new THREE.SphereGeometry(1.75, 16, 6, 0, 6.2832, 0, 1.571), dot = new THREE.CircleGeometry(.26, 9), ring = new THREE.TorusGeometry(1.1, .07, 5, 24); cap.scale(1, .42, 1); ring.rotateX(1.571);
    for (const p of PADS) { const o = new THREE.Group(), y = g(p.x, p.z), skin = new THREE.MeshLambertMaterial({ color: p.tint, emissive: p.tint, emissiveIntensity: .45 }), c = new THREE.Mesh(cap, skin); o.position.set(p.x, y + .42, p.z); o.add(c); const spots = new THREE.MeshBasicMaterial({ color: '#fff6c4', side: THREE.DoubleSide });
      for (let i = 0; i < 8; i++) { const a = i * 2.4, e = i ? .75 + (i % 3) * .3 : 0, d = new THREE.Mesh(dot, spots), h = .735 * Math.sqrt(1 - e * e / 3.0625), n = V(Math.cos(a) * e / 3.0625, h / .54, Math.sin(a) * e / 3.0625).normalize(); d.position.set(Math.cos(a) * e, h, Math.sin(a) * e).addScaledVector(n, .025); d.quaternion.setFromUnitVectors(V(0, 0, 1), n); c.add(d); }
      const rings = [0, 1, 2].map(() => { const q = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: '#fff6c4', transparent: true, opacity: .7, depthWrite: false })); o.add(q); return q; }); scene.add(o); this.pads.push({ ...p, y, c, skin, rings, squash: 0 }); }
    this.pose(0); }
  nest(scene, world) { const { y, r: R, net, bounce, doors } = NEST, at = (x, y, z) => new THREE.Matrix4().setPosition(x, y, z), wood = ['#c4975a', '#d3a96c', '#b5854c'], twig = ['#8a6a48', '#a9764a', '#6f5236'], ropes = ['#ff7a59', '#ffd23f', '#2fb8a6'];
    const r = world.raise(K => { const mid = (R + net) / 2, w = 2 * R * Math.tan(Math.PI / 12);
      for (let i = 0; i < 12; i++) { const a = (i + .5) * Math.PI / 6; K.block(w, .3, R - net + .3, Math.cos(a) * mid, y - .15 - (i % 2) * .012, Math.sin(a) * mid, wood[i % 3], true, Math.PI / 2 - a); if (i % 2) K.rod(turn(a, 1.3, 6.2), turn(a, mid, y - .3), .16, K.COL.bark2); }
      for (let i = 0; i < 3; i++) K.solid(net * 1.76, .2, net * 1.02, 0, y - .12, 0, i * Math.PI / 3); // the net
      for (let i = -5; i <= 5; i++) { const o = i * .7, h = Math.sqrt(net * net - o * o) + .1, c = ropes[(i + 6) % 3]; K.rod(V(-h, y - .03, o), V(h, y - .03, o), .045, c); K.rod(V(o, y - .03, -h), V(o, y - .03, h), .045, c); }
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, b = a + Math.PI / 12, deg = i * 15; if (deg > 145 && deg < 195) continue; K.post(turn(a, R, y + .3), turn(b, R, y + .3), .3); for (let j = 0; j < 4; j++) K.rod(turn(a - .12, R + ((i * 3 + j * 5) % 7 - 3) * .07, y + .06 + j * .17), turn(b + .12, R + ((i * 5 + j * 3) % 7 - 3) * .07, y + .12 + ((i + j * 2) % 4) * .17), .1, twig[(i + j) % 3]); } // the twiggy rim, open where the slide starts
      for (const a of [.75, 2.35, 3.95, 5.5]) { const p = turn(a, R - .15, y); K.rod(p, V(p.x, y + 2.1, p.z), .07, '#8a6a48'); K.shape(new THREE.OctahedronGeometry(.34), '#ffd23f', at(p.x, y + 2.35, p.z)); }
      for (let i = 1; i < 13; i++) { const p = CHUTE.getPointAt(i / 14), l = Math.hypot(p.x, p.z), k = Math.max(0, (p.y - 6) * .45); if (p.y > 3.2 && (p.y > 6 || Math.abs(p.x) > 3)) K.rod(V(p.x, p.y - .25, p.z), V(p.x / l * (2 + k), p.y - 1.1, p.z / l * (2 + k)), .1, K.COL.bark2); } // what holds the slide up
      for (const s of doors) { const lean = new THREE.Matrix4().makeRotationX(-.2 * s).setPosition(.18, 2.72, 2.4 * s), oval = new THREE.Matrix4().makeScale(.85, 1.12, 1); K.shape(new THREE.CircleGeometry(1, 20).applyMatrix4(oval).rotateY(s > 0 ? 0 : Math.PI), '#2a1a3d', lean); K.shape(new THREE.TorusGeometry(1, .13, 5, 20).applyMatrix4(oval), '#ffd23f', lean); } });
    for (const s of r.solids) if (Math.abs(s.c.y - y + .12) < .01 && Math.hypot(s.c.x, s.c.z) < .1) s.bounce = bounce; // you bounce on the net
    world.solids.push(...r.solids); this.solids.push(...r.solids); scene.add(r.group);
    // the slide: a half pipe swept along the curve
    const N = 110, P = [], C = [], I = [], col = new THREE.Color(), up = V(0, 1, 0); for (let i = 0; i <= N; i++) { const p = CHUTE.getPointAt(i / N), t = CHUTE.getTangentAt(i / N), side = V().crossVectors(t, up).normalize(), top = V().crossVectors(side, t); for (let j = 0; j <= 8; j++) { const a = (j / 8 - .5) * 2.9, q = p.clone().addScaledVector(side, Math.sin(a) * .95).addScaledVector(top, .95 - Math.cos(a) * .95); P.push(q.x, q.y, q.z); col.set(j < 1 || j > 7 ? '#ffd23f' : i % 10 < 5 ? '#2fb8a6' : '#3fcfb9'); C.push(col.r, col.g, col.b); if (i && j) { const n = i * 9 + j; I.push(n, n - 1, n - 10, n, n - 10, n - 9); } } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.computeVertexNormals(); scene.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    // the hollow trunk: a dark inside that only shows from within, and rings of light going up
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.5, 4.7, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#3b2559', side: THREE.BackSide })); tube.position.set(.1, 3.95, .05); scene.add(tube); const ring = new THREE.TorusGeometry(1, .06, 5, 24).rotateX(1.571);
    this.glow = [0, 1, 2, 3, 4].map(i => { const q = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: ['#ffd23f', '#ff7a59', '#2fe0c8'][i % 3], transparent: true, opacity: .8, depthWrite: false })); scene.add(q); return q; });
    this.lifts = doors.map(s => new THREE.CatmullRomCurve3([V(.18, 2.1, 2.9 * s), V(.15, 2.5, 1 * s), V(.1, 4.2, .05), V(0, 7, .15), V(0, 10.9, 0)])); this.chute = Array.from({ length: 61 }, (_, i) => CHUTE.getPointAt(i / 60)); this.chute.len = CHUTE.getLength(); }
  glide(me, path, d, speed, gain, most, lift, done) { this.ride = { path, len: path.getLength(), d, speed, gain, most, lift, done, t: 0, from: me.p.clone(), yaw: null }; me.held = null; me.auto = false; me.grounded = false; me.air = 1; me.events.push('whee'); } // carries the player along a curve
  enter(me) { const p = me.p, { y, r: R } = NEST, far = Math.hypot(p.x, p.z); if (!this.lifts || far > 9.5 || this.wait > 0) return; // the ways in and out of the nest
    if (p.y > 1.7 && p.y < 3.6 && me.in.y > .2) for (const [i, s] of NEST.doors.entries()) if (Math.abs(p.x - .18) < .85 && p.z * s > 1.9 && p.z * s < 3.35 && me.look().z * s < -.3) return this.glide(me, this.lifts[i], 0, 5, 9, 13, 0, () => { me.v.set(0, 5, 0); this.hint('nest'); });
    if (me.held?.big && me.in.y > .2 && far < R && p.y > y - 2.1 && p.y < y - .5) { const k = far > 4.6 || far < .1 ? 4.6 / (far || 1) : 1, to = V((p.x || .1) * k, y + .5, p.z * k); for (const [x, z] of [[-2.9, -.5], [2.5, .7]]) { const dx = to.x - x, dz = to.z - z, d = Math.hypot(dx, dz) || 1; if (d < 1.9) { to.x = x + dx / d * 1.9; to.z = z + dz / d * 1.9; } } this.fly(me, to, .75, null); me.events.push('push'); return this.hint('nest'); } // climbing up under the floor: pop through onto it
    for (let i = 0; i < 57; i++) { const q = this.chute[i], dx = p.x - q.x, dz = p.z - q.z, dy = p.y - q.y; if (dx * dx + dz * dz < .8 && dy > 0 && dy < 1.1 && me.v.y < 2 && (i > 4 ? !me.grounded : me.v.x * (this.chute[i + 1].x - q.x) + me.v.z * (this.chute[i + 1].z - q.z) > .15)) return this.glide(me, CHUTE, i / 60 * this.chute.len, 4.5, 3, 11, .5, t => me.v.copy(t).multiplyScalar(6.5)); } }
  along(l, u) { return l.a.clone().lerp(l.b, u).add(V(0, -2.2 * u * (1 - u), 0)); } // the long rope sags a little
  spot(v, a = v.a, L = v.L, out = V()) { return out.copy(v.top).addScaledVector(v.dir, Math.sin(a) * L).setY(v.top.y - Math.cos(a) * L); } // where the player hangs
  pose(dt) { this.t += dt; const d = V(); for (const v of this.vines) { if (this.ride?.v !== v) { const idle = this.calm ? 0 : Math.sin(this.t * .9 + v.ph) * .035; v.va += (-(v.a - idle) * 3 - v.va * 1.1) * dt; v.a += v.va * dt; } d.copy(v.dir).multiplyScalar(Math.sin(v.a)).setY(-Math.cos(v.a)); v.m.quaternion.setFromUnitVectors(DOWN, d); v.cool -= dt; }
    for (const p of this.pads) { p.squash *= Math.exp(-5 * dt); const s = this.calm ? 0 : Math.sin(this.t * 3 + p.x) * .03; p.c.scale.set(1 + p.squash * .2, 1 + s - p.squash * .5, 1 + p.squash * .2); p.skin.emissiveIntensity = .45 + (this.calm ? 0 : Math.sin(this.t * 3 + p.x) * .2); p.rings.forEach((q, i) => { const u = ((this.calm ? 0 : this.t * .45) + i / 3) % 1; q.position.y = .8 + u * 3.4; q.scale.setScalar(1 - u * .55); q.material.opacity = .75 * (1 - u) * Math.min(1, u * 6); }); }
    this.glow?.forEach((q, i) => { const u = ((this.calm ? 0 : this.t * .4) + i / 5) % 1; q.position.set(.15 * (1 - u), 2 + u * 7.4, .1); q.scale.setScalar(1.15 - .25 * u); q.material.opacity = .85 * Math.min(1, u * 6, (1 - u) * 6); }); }
  hint(k) { if (!this.told.has(k)) { this.told.add(k); this.tip = TIPS[k]; } }
  stop(me) { this.ride = null; me.held = null; me.auto = false; }
  fly(me, to, T, then) { const p = me.p; this.ride = { fly: true, from: p.clone(), to: to.clone(), T, t: 0, v0: V((to.x - p.x) / T, (to.y - p.y) / T + FALL * T / 2, (to.z - p.z) / T), then }; me.held = null; me.auto = false; me.grounded = false; me.air = 1; }
  grab(me, v) { const along = me.v.dot(v.dir), max = Math.asin(clamp(REACH / v.L, 0, .9)), dx = clamp(me.p.clone().sub(v.top).dot(v.dir) / v.L, -.9, .9); v.a = clamp(Math.asin(dx), -max, max); v.va = clamp(along / v.L, -1, 1) * 1; this.ride = { v, L: clamp(v.top.y - me.p.y, 2, v.long), max, from: me.p.clone(), t: 0 }; if (Math.abs(along) < 1) v.va = (me.look().dot(v.dir) < 0 ? -1 : 1) * .35; this.turn = me.look().dot(v.dir) < 0 ? -1 : 1; me.events.push('land'); this.hint('vine'); }
  leap(me) { const { v } = this.ride, s = me.look().dot(v.dir) < 0 ? -1 : 1, next = v.l.vines[v.i + s], back = me.in.y < -.3; v.cool = .7; me.events.push('push');
    if (back) { v.cool = 1.8; this.stop(me); me.v.multiplyScalar(.5); me.air = 1; me.lock = .3; return; } // pull back and jump: just drop down
    const look = me.look().setY(0).normalize(), aim = look.clone().add(V(-look.z, 0, look.x).multiplyScalar(clamp(me.in.x, -1, 1) * 1.2)).normalize(); // where the player looks, or where the stick points
    if (aim.dot(v.dir) * s < .82) { const keep = Math.max(0, me.v.dot(aim)); v.cool = 1.8; this.stop(me); me.v.copy(aim).multiplyScalar(7.5 + keep * .4).setY(7.5); me.air = 1; me.lock = .35; return; } // not along the line of vines: let go and fly freely
    const to = next ? this.spot(next, next.a - s * .12) : v.l.ends[s > 0 ? 1 : 0].clone(); if (!next && v.l.id === 'clearing' && s > 0) to.y = g(to.x, to.z) + .6; this.fly(me, to, clamp(Math.hypot(to.x - me.p.x, to.z - me.p.z) / 11, .55, 1.05), next); }
  step(dt, me) { // true while a vine or a launch is moving the player
    this.pose(dt); this.wait -= dt; const r = this.ride;
    if (r && this.was.distanceTo(me.p) > 1.5) { this.stop(me); return false; } // the map or a menu has put the player somewhere else
    if (!r) { if (me.held?.zip || me.grounded && this.wait > 0) return false; const p = me.p;
      if (!me.grounded && me.air > .06) for (const v of this.vines) { if (v.cool > 0) continue; const top = v.top, dx = p.x - top.x - v.dir.x * Math.sin(v.a) * v.L, dz = p.z - top.z - v.dir.z * Math.sin(v.a) * v.L; if (dx * dx + dz * dz < CATCH * CATCH && p.y > top.y - v.long - .3 && p.y < top.y - v.L + 1.6) { this.grab(me, v); break; } }
      if (!this.ride && !me.grounded && me.air > .06 && me.v.y > 0) for (const l of LINES) if (l.far && p.distanceTo(l.ends[1]) < 4.5 && p.y > l.ends[1].y - .4 && me.look().setY(0).normalize().dot(l.vines[0].dir) < -.8) { const v = l.vines.at(-1); if (v.cool <= 0) this.fly(me, this.spot(v, v.a + .1), 1.2, v); break; }
      if (!this.ride && this.wait <= 0) for (const q of this.pads) if (Math.hypot(p.x - q.x, p.z - q.z) < 1.55 && p.y - .45 < q.y + 1.5 && p.y > q.y) { q.squash = 1; const top = Math.max(q.to.y - p.y, 0) + q.up, T = Math.sqrt(2 * top / FALL) + Math.sqrt(2 * q.up / FALL); this.fly(me, q.to, T, null); this.ride.pad = true; me.events.push('boing', 'whee'); this.hint(q.nest ? 'nest' : 'pad'); break; }
      if (!this.ride) this.enter(me);
      if (!this.ride) return false; this.was.copy(me.p); me.in.push = false; return true; }
    const old = me.p.clone(); r.t += dt; me.grounded = false; me.air = 1;
    if (r.path) { r.speed = Math.min(r.most, r.speed + r.gain * dt); r.d = Math.min(r.len, r.d + r.speed * dt); const u = r.d / r.len, t = r.path.getTangentAt(u), k = Math.min(1, r.t / .2); r.path.getPointAt(u, me.p); me.p.y += r.lift; if (k < 1) me.p.lerpVectors(r.from, me.p, k); me.v.copy(t).multiplyScalar(r.speed); me.held = null;
      if (r.lift) { const yaw = Math.atan2(-t.x, -t.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); if (r.yaw !== null) me.yaw += wrap(yaw - r.yaw); if (r.t < .6) me.yaw += wrap(yaw - me.yaw) * (1 - Math.exp(-7 * dt)); r.yaw = yaw; } // the view turns with the slide, and you can still look around
      const hop = r.lift && r.t > .3 && me.in.push; me.in.push = false; if (hop || r.d >= r.len) { this.stop(me); this.wait = 1; if (hop) { const l = me.look().setY(0).normalize(); me.v.set(l.x * 7, 7, l.z * 7); me.events.push('push'); } else r.done(t); } this.was.copy(me.p); return true; }
    if (r.fly) { const t = Math.min(r.t, r.T); me.p.set(r.from.x + r.v0.x * t, r.from.y + r.v0.y * t - FALL * t * t / 2, r.from.z + r.v0.z * t); me.v.set(r.v0.x, r.v0.y - FALL * t, r.v0.z); if (!r.pad) me.in.push = false; me.held = null;
      if (r.t >= r.T) { const n = r.then; this.wait = 1; if (n) this.grab(me, n); else { this.stop(me); const s = Math.hypot(me.v.x, me.v.z), soft = Math.hypot(r.to.x, r.to.z) < 4 && r.to.y > 9 ? .6 : 3, k = s > soft ? soft / s : 1; me.v.set(me.v.x * k, -2, me.v.z * k); me.in.push = false; } } this.was.copy(me.p); return true; }
    const { v } = r, w2 = PULL / v.L; v.va += (-w2 * Math.sin(v.a) - v.va * .02) * dt; const E = (1 - Math.cos(v.a)) * w2 + v.va * v.va / 2, want = (1 - Math.cos(r.max)) * w2; if (E < want) v.va += Math.sign(v.va || 1) * .55 * dt; else v.va *= Math.exp(-1.8 * dt); v.a += v.va * dt; // it keeps itself swinging
    r.L += clamp(v.L - r.L, -7 * dt, 7 * dt); this.spot(v, v.a, r.L, me.p); const k = Math.min(1, r.t / .16); if (k < 1) me.p.lerpVectors(r.from, me.p, k); me.v.copy(me.p).sub(old).divideScalar(dt).clampLength(0, 14);
    const s = me.look().dot(v.dir) < 0 ? -1 : 1, flat = me.look().setY(0).normalize(), hold = me.p.clone().add(V(0, .62, 0)).addScaledVector(flat, .5); this.rope.set(v.top, hold); me.held = this.rope; me.auto = 'zip'; me.hn.copy(flat).negate(); me.hp.copy(hold);
    if (r.t < .5) { const yaw = Math.atan2(-v.dir.x * this.turn, -v.dir.z * this.turn), d = Math.atan2(Math.sin(yaw - me.yaw), Math.cos(yaw - me.yaw)); me.yaw += d * (1 - Math.exp(-7 * dt)); }
    if (me.in.push) { me.in.push = false; this.leap(me); } this.was.copy(me.p); return true; }
  chart() { const s = p => `${p.x.toFixed(1)} ${p.z.toFixed(1)}`; return `<circle r="6.2" fill="#c4975a" stroke="#ffd23f" stroke-width="1.4"/><path d="M${(this.chute || [V(), V()]).filter((_, i) => i % 3 === 0).map(s).join('L')}" stroke="#2fb8a6" stroke-width="1.5" fill="none"/>` + LINES.map(l => `<path d="M${s(l.ends[0])}L${s(l.ends[1])}" stroke="#2f8f3a" stroke-width="1.6" fill="none"/>` + l.vines.map(v => `<circle cx="${v.top.x}" cy="${v.top.z}" r="1.5" fill="#8fd14a" stroke="#2f6e3a" stroke-width=".6"/>`).join('')).join('') + this.zips.map(([a, b]) => `<path d="M${s(a)}L${s(b)}" stroke="#2f2a22" stroke-width="1" stroke-dasharray="5 1.5"/>`).join('') + PADS.map(p => `<circle cx="${p.x}" cy="${p.z}" r="2.6" fill="${p.tint}" stroke="#fff" stroke-width="1"/>`).join(''); }
}

function vine(long, seed) { // a wavy green rope with leaves, hanging down from its own top
  const P = [], C = [], col = new THREE.Color(), put = (geo, m, c) => { geo = geo.index ? geo.toNonIndexed() : geo; geo.applyMatrix4(m); const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { if (i % 3 === 0) col.set(c).offsetHSL(0, 0, ((i * 7 + seed * 5) % 9 - 4) * .008); P.push(a.getX(i), a.getY(i), a.getZ(i)); C.push(col.r, col.g, col.b); } };
  const n = Math.round(long / .9), at = i => V(Math.sin(i * 1.1 + seed) * .07, -long * i / n, Math.cos(i * 1.4 + seed) * .07), up = V(0, 1, 0), one = V(1, 1, 1); for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1), d = b.clone().sub(a), l = d.length(); put(new THREE.CylinderGeometry(.075, .075, l * 1.06, 5), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(up, d.normalize()), one), i % 2 ? '#4c8a2f' : '#5a9c36');
    for (let j = 0; j < 2; j++) { const r = i * 2.4 + j * 3 + seed; put(new THREE.ConeGeometry(.13, .46, 4), new THREE.Matrix4().compose(b.clone().add(V(Math.cos(r) * .2, 0, Math.sin(r) * .2)), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(r) * 1.9, 0, -Math.cos(r) * 1.9)), V(1, 1, .4)), j ? '#7cc653' : '#5fae3a'); } }
  put(new THREE.IcosahedronGeometry(.17, 0), new THREE.Matrix4().setPosition(at(n)), '#4c8a2f'); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); q.computeVertexNormals(); return q; }
