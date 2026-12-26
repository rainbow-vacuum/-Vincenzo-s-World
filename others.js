// Vincenzo's World: the other gorillas. They are played by the computer and use the same movement rules as the player.
import * as THREE from './lib/three.module.min.js';
import { Player, TUNE } from './player.js';
import { Gorilla } from './character.js';
import { FAMILY, host, stranger } from './cast.js';
import { groundY } from './world.js';

// A stop is [x, z, height or null, options]. c: climb (hold on and go up until this height), g: hold on, p: leap, w: rest for seconds, r: how close is close enough
const C = { c: 1, g: 1 }, spiral = Array.from({ length: 50 }, (_, i) => { const a = Math.PI / 2 + .1 + i * .25; return [40 + Math.cos(a) * 4.3, 36 + Math.sin(a) * 4.3, null, { r: .7 }]; });
const ROUTES = [ // fifteen ways through the forest. Anybody can take any of them
  [[-27, 14.5], [-34.7, 5.4, 5], [-38.5, -1.8, 5], [-42, -1.6, 5], [-44.6, -4, 6], [-48, -7.3, 7], [-51, -13.4, 7, { w: 3 }], [-47.6, -13, 7], [-40, -21, 7.5], [-33, -27.6, 8.6], [-30, -32.6, 8.6], [-27.2, -32.5, 8.6], [-10.9, -44.2, 10], [-10.8, -46, 10, { w: 2 }], [-13.5, -43], [-20, -20], [-26, 5]],
  [[38, -1], [44.3, -12.9, 6], [46, -15, 6], [44, -17.2, 6], [39.4, -21.8, 7], [37.5, -24, 7, { w: 2 }], [39.4, -26.3, 7], [44.1, -31.3, 9], [46, -33.5, 9], [48, -31.3, 9], [53, -26.2, 8], [55, -24, 8, { w: 3 }], [53, -21.9, 8], [48.1, -17, 6], [46, -15, 6], [47, -12.2, 6], [43, -8], [38, 2]],
  [[40.5, 42], ...spiral, [36, 36, 24, { w: 4 }], [35.5, 31.5, 24], [32, 27, null, { p: 1 }], [28, 32], [31, 44]],
  [[-8, -41.5], [-8, -46, 11.6, C], [-10.6, -44.6, 10, { w: 1 }], [-8, -42.6, 10], [-8, -46, 28.4, C], [-10.2, -45, 27, { w: 4 }], [-14, -42, null, { p: 1 }], [-15, -34], [-8, -37]],
  [[-14.5, 46], [-11, 46], [-9, 46, 0, { p: 1, g: 1, r: 1.2 }], [2.6, 46, null, { g: 1, r: 1 }], [5, 44.6], [7, 44, null, { p: 1, t: 1, r: .9 }], [9, 49.2, null, { p: 1, t: 1, r: .9 }], [4, 54, null, { p: 1 }], [-6, 57], [-15, 50, null, { w: 2 }]],
  [[0, 16], [0, 9, 1.6], [0, 0, 6.4, C], [6, 5.5, 1.6, { w: 3 }], [9, 0, 1.6], [16, 0], [18, 10], [6, 20]],
  [[-14, 24], [0, 28], [6, 24, null, { p: 1 }], [16, 16], [22, 4, null, { p: 1 }], [22, -12], [8, -22, null, { p: 1 }], [-8, -22], [-18, -10, null, { p: 1 }], [-20, 8]],
  [[0, 28], [7, 24, null, { w: 3 }], [16, 17], [17, 24], [8, 30, null, { w: 3 }], [-6, 33], [-12, 27, null, { w: 2 }]],
  [[-27, 14], [-31, 22, null, { w: 3 }], [-29, 31], [-20, 34, null, { w: 2 }], [-14, 28], [-17, 20, null, { w: 3 }], [-22, 12]],
  [[40.5, 42], [46, 45, null, { w: 3 }], [51, 42], [49, 33, null, { w: 2 }], [47, 24], [38, 26, null, { w: 3 }], [31, 33], [31, 44]],
  [[0, 16], [0, 9, 1.6], [6, 5.5, 1.6, { w: 3 }], [9, 0, 1.6], [16, 0], [18, 10], [6, 20, null, { w: 3 }]],
  [[33, 46, null, { w: 3 }], [24, 47], [17, 43, null, { w: 2 }], [18, 34], [17, 27], [32, 18, null, { w: 3 }], [38, 26], [31, 33]],
  [[-2, 38], [-9, 35, null, { w: 3 }], [-16, 33, null, { w: 2 }], [-14, 28], [-6, 24, null, { p: 1 }], [2, 32, null, { w: 2 }]],
  [[0, 28], [6, 24, null, { p: 1 }], [16, 16], [22, 4, null, { p: 1 }], [22, -12], [8, -22, null, { p: 1 }], [-8, -22], [-18, -10, null, { p: 1 }], [-20, 8], [-14, 24]],
  [[-8, -37], [-8, -41.5], [-8, -46, 11.6, C], [-10.6, -44.6, 10], [-10.9, -47.2, 10], [-8, -49, 10], [-5.3, -48, 10], [-8, -46, 14.6, C], [-2.6, -47.8, 13.4, { r: .8 }], [.6, -48.4, null, { r: .7 }], [9, -50, 17.4, { p: 1, c: 1, g: 1, far: 1 }], [6.3, -51.4, 16, { r: .8 }], [8, -53, 16], [11, -52.4, 16], [12.4, -49, 16, { w: 2 }], [12.7, -49.2, 16], [43.4, -34.7, 9], [46, -33.5, 9, { w: 2 }], [42, -38], [28, -42], [8, -38]],
];

export function tag(name) { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.font = '800 34px Grandstander, system-ui, sans-serif'; const w = Math.min(250, x.measureText(name).width + 34); x.fillStyle = 'rgba(23,59,44,.82)'; x.beginPath(); x.roundRect((256 - w) / 2, 6, w, 52, 24); x.fill(); x.fillStyle = '#fff8e4'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, 128, 34, 240);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(1.5, .375, 1); return s; }

const blot = new THREE.MeshBasicMaterial({ color: '#17301f', transparent: true, opacity: .28, depthWrite: false }), disc = new THREE.CircleGeometry(.5, 10); disc.rotateX(-Math.PI / 2);
const onGround = s => (s[2] === undefined || s[2] === null) && !s[3], any = a => a[Math.random() * a.length | 0];
const isHost = o => o.id.startsWith('home:host:'), isNew = o => o.id.startsWith('home:new:'), isKin = o => o.id.startsWith('home:kin:'); let count = 0;
export class Others { // `list` is who is out in the world now: the family, a few hosts from the treehouses, the gorillas people made, and random new ones. When there are more than `max`, they take turns
  constructor(scene, solids) { this.scene = scene; this.solids = solids; this.max = 15; this.list = []; this.pals = []; this.t = 0; this.gone = new Set(); this.fill(); }
  add(p, near) { const o = { b: new Player(this.solids), body: new Gorilla(this.scene, p.look), shade: new THREE.Mesh(disc, blot), i: 0, wait: 0, wave: 0, shy: Math.random() * 20, stuck: 0, best: 1e9, off: null, drift: new THREE.Vector3(), dn: new THREE.Vector3(), resets: 0, laps: 0 }; this.scene.add(o.shade); this.list.push(o); this.become(o, p, near); return o; }
  become(o, p, near) { if (o.id !== undefined) o.body.setLook(p.look); this.label(o, p); let route = p.route, i = p.at || 0; // whose turn it is, and where they set off from
    if (!route) { route = this.quiet(o); i = Math.random() * route.length | 0; if (near) { let best = 1e9; for (const c of ROUTES) c.forEach((s, j) => { const d = Math.hypot(s[0] - near.x, s[1] - near.z); if (onGround(s) && d > 3 && d < best) { best = d; route = c; i = j; } }); } }
    o.route = route; o.wait = 0; o.wave = near ? 3 : 0; this.start(o, i); if (near) { o.wait = 2.5; o.hello = true; } }
  quiet(me) { const n = ROUTES.map(r => this.list.filter(o => o !== me && o.route === r).length), low = Math.min(...n); return any(ROUTES.filter((_, i) => n[i] === low)); } // a way that few others are taking
  names(but) { return new Set([...FAMILY.map(l => l.name), ...this.pals.map(p => p.look.name), ...this.list.filter(o => o !== but).map(o => o.name)]); }
  someHost(but) { const l = host(this.names(but)); return l && { id: 'home:host:' + l.name, look: l }; }
  someNew(but) { return { id: 'home:new:' + ++count, look: stranger(this.names(but)) }; }
  label(o, p) { if (o.tag) { this.scene.remove(o.tag); o.tag.material.map.dispose(); o.tag.material.dispose(); } o.id = p.id; o.look = p.look; o.name = p.look.name || 'Gorilla'; o.tag = tag(o.name); this.scene.add(o.tag); }
  drop(o) { this.list.splice(this.list.indexOf(o), 1); o.body.dispose(); this.scene.remove(o.shade, o.tag); o.tag.material.map.dispose(); o.tag.material.dispose(); }
  setPals(pals, near) { const by = new Map(pals.map(p => [p.id, p])); this.pals = pals; for (const o of [...this.list]) { if (o.id.startsWith('home')) continue; const p = by.get(o.id); if (!p) this.drop(o); else if (JSON.stringify(p.look) !== JSON.stringify(o.look)) { o.body.setLook(p.look); this.label(o, p); if (o.hidden) o.body.show(false); } } this.fill(near); }
  greet(id, near) { const p = this.pals.find(q => q.id === id); if (!p) return; let o = this.list.find(q => q.id === id); if (o) return this.become(o, p, near); if (this.list.length >= this.max) this.drop(this.list.reduce((m, q) => (near && q.b.p.distanceTo(near) > m.b.p.distanceTo(near) ? q : m))); this.add(p, near); } // a new gorilla sets off from close by
  bench() { const out = new Set(this.list.map(o => o.id)); return this.pals.filter(p => !out.has(p.id)); }
  fill() { const H = this.max > 10 ? 4 : 3, room = this.max - H - FAMILY.length, wait = this.bench(), n = f => this.list.filter(f).length, out = f => { const o = this.list.find(f); if (o) this.drop(o); return !!o; }, pal = o => !o.id.startsWith('home:'); // the family always, four hosts, then the gorillas people made, then new ones
    while (n(pal) > room) out(pal); while (n(isHost) > H) out(isHost); while (this.list.length > this.max) if (!out(isNew)) out(pal);
    for (const l of FAMILY) { const id = 'home:kin:' + l.name; if (this.list.some(o => o.id === id)) continue; if (this.list.length >= this.max && !out(isNew)) out(pal); this.add({ id, look: l }); }
    while (n(isHost) < H) { const h = this.someHost(); if (!h) break; if (this.list.length >= this.max && !out(isNew)) out(pal); this.add(h); }
    while (wait.length && n(pal) < room) { if (this.list.length >= this.max) out(isNew); this.add(wait.splice(Math.random() * wait.length | 0, 1)[0]); }
    while (this.list.length < this.max) this.add(this.someNew()); }
  turns(dt, camera) { this.t += dt; const wait = this.bench(); if (this.t < (wait.length ? 6 : 20)) return; this.t = 0; const f = camera.getWorldDirection(new THREE.Vector3()), v = new THREE.Vector3(); let pick = null, best = 0; // swap somebody the player can't see for somebody else of the same kind
    for (const o of this.list) { if (isKin(o)) continue; v.copy(o.b.p).sub(camera.position); const d = v.length(), q = Math.random(); if (d > 18 && (v.dot(f) / d < .2 || d > 45) && q > best) { best = q; pick = o; } } if (!pick) return; const next = isHost(pick) ? this.someHost(pick) : isNew(pick) ? this.someNew(pick) : wait.length && any(wait); if (next && next.look.name !== pick.name) this.become(pick, next); }
  start(o, i = 0) { while (i > 0 && (o.route[i][2] !== undefined && o.route[i][2] !== null || o.route[i][3])) i--; const [x, z] = o.route[i]; o.b.place(x, groundY(x, z) + (Math.hypot(x, z) < 10 ? 1.6 : 0), z); o.i = (i + 1) % o.route.length; o.stuck = 0; o.best = 1e9; o.body.first = true; o.used = false; }
  next(o) { const w = o.route[o.i][3]?.w; if (w) { o.wait = w; if (Math.random() < .5) o.wave = 1.8; } o.i++; if (o.i >= o.route.length) { o.i = 0; o.laps++; } o.stuck = 0; o.best = 1e9; o.used = false; }
  think(o, dt, you) { const { b } = o, I = b.in, [x, z, y, q = {}] = o.route[o.i], dx = x - b.p.x, dz = z - b.p.z, d = Math.hypot(dx, dz), feet = b.p.y - .45; I.x = 0; o.wave -= dt; o.shy -= dt; o.wait -= dt;
    const near = you ? Math.hypot(you.x - b.p.x, you.y - b.p.y, you.z - b.p.z) : 99; if (near < 6 && o.shy < 0 && b.grounded) { o.shy = 18 + Math.random() * 15; o.wave = 2.2; o.wait = Math.max(o.wait, 2.2); o.hello = true; } // stop and wave at the player
    if (o.wait > 0) { I.y = 0; I.grab = false; o.face = o.hello && you ? Math.atan2(b.p.x - you.x, b.p.z - you.z) : undefined; return; } o.hello = false; o.face = undefined;
    b.yaw = Math.atan2(-dx, -dz); b.pitch = q.far ? .45 : 0; I.y = q.t && !b.grounded && d < 1.3 ? -.5 : d < .5 && !q.c ? .5 : 1; I.grab = !!q.g && !(q.p && !o.used); if (q.p && !o.used && (b.grounded || b.air < .1)) { I.push = true; o.used = true; I.grab = false; }
    const done = q.c ? b.p.y > y && b.held : d < (q.r || 1) && (y === undefined || y === null || q.g || Math.abs(feet - y) < 1.5) && !(q.p && (!o.used || (q.t && !b.grounded))); if (q.t && o.used && b.grounded && !done && d > 1.4 && (o.again = (o.again || 0) + dt) > .5) { o.used = false; o.again = 0; } if (done) return this.next(o);
    const left = q.c ? Math.abs(y - b.p.y) + d * .2 : d; if (left < o.best - .15) { o.best = left; o.stuck = 0; } else o.stuck += dt; if (o.stuck > 3 && o.stuck < 3 + dt * 1.5) I.push = true; if (o.stuck > 7) { o.resets++; o.fail = (o.fail || []).concat(o.i); this.start(o); } }
  step(dt, you) { for (const o of this.list) { this.think(o, dt, you); const { b } = o, m = b.held?.mv || (b.grounded && b.floor?.mv) || null; o.drift.set(0, 0, 0); if (m) { if (o.on === m && o.off) o.drift.copy(m.off).sub(o.off); b.p.add(o.drift); o.off = (o.off || new THREE.Vector3()).copy(m.off); } o.on = m; o.shift = (o.shift || new THREE.Vector3()).add(o.drift); b.step(dt); b.events.length = 0; } }
  draw(dt, eye, clear) {  for (const o of this.list) { const { b } = o, hide = !!clear && b.p.distanceTo(clear) < 7 || this.gone.has(o.id); if (hide !== !!o.hidden) { o.hidden = hide; o.body.show(!hide); } if (hide) { o.tag.visible = o.shade.visible = false; continue; } const far = eye.distanceTo(b.p); o.lag = (o.lag || 0) + dt; o.skip = !o.skip; if (far > 45 && o.skip) continue; // distant ones move at half rate
      o.body.update({ p: b.p, v: b.v, grounded: b.grounded || b.air < .12, held: b.held, hn: b.hn, hp: b.hp, stride: b.stride, wave: o.wave, faceYaw: o.face, drift: o.shift, dn: o.dn, dist: p => { const d = b.held ? b.dist(b.held, p) : 9; o.dn.copy(b._o.n); return d; } }, o.lag); o.lag = 0; o.shift?.set(0, 0, 0);
      o.tag.position.set(b.p.x, b.p.y + 1.75, b.p.z); o.tag.visible = far < 38; o.shade.visible = b.grounded && b.gn.y > .9; if (o.shade.visible) o.shade.position.set(b.p.x, b.p.y - .42, b.p.z); } }
}
