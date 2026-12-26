// The player's own treehouse, standing in the world: its walls are solid, the slide can be ridden and the swing swings. What it looks like comes from house.js.
import * as THREE from './lib/three.module.min.js';
import { groundY } from './world.js';
import { build, tidy, fresh, LOTS, SWING, swingModel, HW, ZF, PF, BASE, floorY } from './house.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), KEY = 'canopy.house', clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const loadHouse = () => { try { return tidy(JSON.parse(localStorage.getItem(KEY))); } catch { return fresh(); } }, saveHouse = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
export class Home {
  constructor(scene, world) { this.scene = scene; this.world = world; this.solids = []; this.ride = null; this.a = 0; this.va = 0; this.t = 0; this.wait = 0; this.key = ''; this.refresh(); }
  get at() { return this.s.lot === null ? null : LOTS[this.s.lot]; }
  refresh() { // builds the house again when something about it has changed
    this.s = loadHouse(); const key = JSON.stringify({ ...this.s, own: 0 }); if (key === this.key) return false; this.key = key; this.ride = null; if (this.group) { this.scene.remove(this.group); this.group.traverse(o => o.geometry?.dispose()); this.group = this.swing = null; } if (this.solids.length) { const old = new Set(this.solids), all = this.world.solids; let n = 0; for (const s of all) if (!old.has(s)) all[n++] = s; all.length = n; this.solids = []; }
    const L = this.at; if (!L) return true; let made; const r = this.world.raise(K => made = build(K, this.s, { x: L.x, z: L.z })); this.group = r.group; for (const m of this.group.children) m.receiveShadow = false; for (const m of made.meshes) { m.castShadow = false; this.group.add(m); } this.solids = r.solids; this.world.solids.push(...r.solids); this.o = V(L.x, made.y0, L.z); this.curve = made.curve; if (this.curve) this.len = this.curve.getLength();
    if (this.s.swing !== 'none') { this.swing = swingModel(this.s.swing); this.swing.position.set(L.x + SWING.x, made.y0 + SWING.top, L.z + SWING.z); this.low = groundY(L.x + SWING.x, L.z + SWING.z) - made.y0; this.group.add(this.swing); } this.scene.add(this.group); return true; }
  spawn() { const L = this.at; return L && [L.x - 15, groundY(L.x - 15, L.z + 11.6), L.z + 11.6, -1.3]; } // at the foot of the ramp, looking up at the house
  foot() { const L = this.at; return L && [L.x - 3, groundY(L.x - 3, L.z + 18), L.z + 18, 0]; }
  inside(p) { const o = this.o; return !!this.at && Math.abs(p.x - o.x) < HW && p.z > o.z + 1.8 && p.z < o.z + ZF && p.y > o.y + BASE - .5 && p.y < o.y + floorY(this.s.size); }
  seat(p = V()) { const a = this.a, r = SWING.rope - .15; return p.copy(this.swing.position).add(V(0, -Math.cos(a) * r, Math.sin(a) * r)); }
  floorOf(p) { return this.inside(p) ? clamp(Math.floor((p.y - .45 - this.o.y - BASE + .5) / (floorY(1) - floorY(0))), 0, this.s.size - 1) : -1; } // which floor of the house someone is on, -1 outside
  offer(me) { // what the round button at the bottom offers here
    if (this.ride || !this.at) return null; if (this.swing && this.seat().distanceTo(me.p) < 2.4) return 'swing'; const L = this.at; if (Math.hypot(me.p.x - L.x - 3.9, me.p.z - L.z - PF + .9) < 1.9 && Math.abs(me.p.y - .45 - this.o.y - BASE) < 1) return 'fix'; return this.inside(me.p) ? 'decorate' : null; }
  hop(me) { if (!this.swing) return; this.ride = 'swing'; this.va += .5; me.yaw = Math.PI; me.pitch = 0; me.held = null; }
  step(dt, me, calm) { // true while the slide or the swing is moving the player
    this.t += dt; this.wait -= dt; if (!this.at) return false;
    if (this.swing) { const on = this.ride === 'swing', push = on ? Math.abs(me.in.y) > .2 ? 1 : .35 : 0; this.va += (-9.8 / SWING.rope * Math.sin(this.a) - this.va * (on ? .06 : .35)) * dt; const high = 1 - Math.cos(this.a) + this.va * this.va * SWING.rope / 19.6; if (on && high < .42) this.va += Math.sign(this.va || 1) * push * .9 * dt; if (!on && !calm && Math.abs(this.va) < .05 && Math.abs(this.a) < .06) this.va += Math.sin(this.t) * .02 * dt * 10; this.a += this.va * dt; this.swing.rotation.x = -this.a; this.swing.updateMatrix(); }
    if (this.ride === 'swing') { const was = me.p.clone(); this.seat(me.p); me.p.y += .5; me.v.copy(me.p).sub(was).divideScalar(dt).clampLength(0, 14); me.grounded = false; me.held = null; if (me.in.push) { me.in.push = false; this.ride = null; this.wait = 1; me.v.y += 5; me.v.x -= 1.5; me.air = 1; me.lock = .5; me.events.push('push'); } return true; }
    if (this.ride === 'slide') { const p = this.curve.getPointAt(clamp(this.u, 0, 1)), t = this.curve.getTangentAt(clamp(this.u, 0, 1)); this.v = clamp(this.v + (-t.y * 15 - .8) * dt, 3.4, 12.5); this.u += this.v * dt / this.len; me.p.copy(p).add(this.o); me.p.y += .62; me.v.copy(t).multiplyScalar(this.v); me.grounded = false; me.held = null; const want = Math.atan2(-t.x, -t.z), d = Math.atan2(Math.sin(want - me.yaw), Math.cos(want - me.yaw)); me.yaw += d * (1 - Math.exp(-5 * dt)); me.pitch += (clamp(t.y * .5, -.5, .1) - me.pitch) * (1 - Math.exp(-3 * dt)); if (this.u >= 1) { this.ride = null; this.wait = 1; me.v.multiplyScalar(.5); me.v.y = 1; me.events.push('land'); } return true; }
    if (this.curve && this.wait < 0) { const s = this.curve.getPointAt(0); if (Math.hypot(me.p.x - this.o.x - s.x - .75, me.p.z - this.o.z - s.z) < .75 && Math.abs(me.p.y - this.o.y - s.y - .5) < 1) { this.ride = 'slide'; this.u = .02; this.v = 3.4; me.events.push('whee'); me.in.push = false; return true; } }
    return false; }

}
