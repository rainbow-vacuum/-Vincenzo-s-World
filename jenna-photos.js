// The photo booth in Mom (Jenna)'s Style Studio: poses, backdrops, the camera that takes the pictures, and the gallery they hang in.
// A photo is kept as a short recipe (who, which poses, which backdrop), not as a picture, and is drawn again wherever it hangs.
import * as THREE from './lib/three.module.min.js';
import { Gorilla, cleanLook } from './character.js';

// ---------- poses: for the left and right hand: sideways, up, forward, and where the back of the hand looks (f front, b behind, o outward, u up) ----------
const HIP = s => [s * .5, .16, .12, 'o'];
export const POSES = [
  ['cheer', 'Hooray!', { h: [[-.72, 1.36, .12, 'b'], [.72, 1.36, .12, 'b']] }],
  ['wave', 'Hi there!', { h: [HIP(-1), [.78, 1.2, .22, 'b']], roll: -.06 }],
  ['muscle', 'Muscles', { h: [[-.72, 1.14, .1, 'o'], [.72, 1.14, .1, 'o']] }],
  ['star', 'Superstar', { h: [HIP(-1), [.86, 1.42, .1, 'b']], roll: .16, turn: .25 }],
  ['kiss', 'Blow a kiss', { h: [HIP(-1), [.16, .84, .62, 'u']], roll: .1 }],
  ['cheeks', 'So cute', { h: [[-.29, .84, .4, 'f'], [.29, .84, .4, 'f']], nod: -.08, roll: -.1 }],
  ['peek', 'Peekaboo', { h: [[-.13, .98, .46, 'f'], [.13, .98, .46, 'f']] }],
  ['think', 'Big thinker', { h: [[-.12, .4, .46, 'f'], [.13, .74, .42, 'f']], roll: .08, turn: -.2 }],
  ['monkey', 'Monkey time', { h: [[-.52, .3, .1, 'o'], [.12, 1.42, .1, 'u']], roll: -.14 }],
  ['tough', 'Tough guy', { h: [[.2, .46, .42, 'f'], [-.2, .36, .44, 'f']], turn: .3 }],
  ['jump', 'Big jump', { h: [[-.86, 1.05, .1, 'b'], [.86, 1.05, .1, 'b']], up: .36, roll: .12 }],
  ['silly', 'Silly', { h: [[-.42, 1.12, .12, 'b'], [.42, 1.12, .12, 'b']], roll: .3, nod: .12 }],
];
const POSE = new Map(POSES.map(p => [p[0], p[2]]));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// what Gorilla.update needs for a pose. p: the spot on the floor, yaw: where it looks, flip: 1, or -1 for the mirrored friend, wide: how far out the hands may go
export function posed(id, p, yaw, flip = 1, wide = 9) { const q = POSE.get(id) || POSE.get('wave'), y0 = p.y + (q.up || 0), t = yaw + (q.turn || 0) * flip, f = V(-Math.sin(t), 0, -Math.cos(t)), rt = V(Math.cos(t), 0, -Math.sin(t));
  const hand = i => { const side = i ? 1 : -1, [x, y, z, n] = q.h[flip > 0 ? i : 1 - i], at = V(p.x, y0 + y, p.z).addScaledVector(rt, Math.max(-wide, Math.min(wide, x)) * flip).addScaledVector(f, z); return { p: at, y: n === 'f' ? f.clone() : n === 'b' ? f.clone().negate() : n === 'u' ? V(0, 1, 0) : rt.clone().multiplyScalar(side) }; };
  return { v: V(), hn: V(), hp: V(), dn: V(), held: null, stride: 0, dist: () => 9, grounded: true, wave: 0, p: V(p.x, y0 + .25, p.z), faceYaw: t, tilt: (q.roll || 0) * flip, hands: [hand(0), hand(1)], nod: q.nod || 0 }; }

// ---------- backdrops, painted in code ----------
const rnd = s => () => ((s = (s * 16807) % 2147483647) / 2147483647), star = (x, a, b, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const t = i / 10 * 6.283 - 1.571, q = i % 2 ? r * .45 : r; x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q); } x.fill(); }, heart = (x, a, b, r) => { x.beginPath(); x.moveTo(a, b + r); x.bezierCurveTo(a - r * 1.6, b, a - r * .8, b - r * 1.1, a, b - r * .3); x.bezierCurveTo(a + r * .8, b - r * 1.1, a + r * 1.6, b, a, b + r); x.fill(); };
const sky = (x, a, b) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 512, 512); };
export const BACKS = [
  ['pink', 'Hearts', '#ff5fae', x => { sky(x, '#ffc2dd', '#ff8fc0'); const r = rnd(9); for (let i = 0; i < 46; i++) { x.fillStyle = ['#ffffff', '#ff5fae', '#ffe3ef'][i % 3]; heart(x, (i % 8) * 68 + (i >> 3) % 2 * 34, (i >> 3) * 92 + 40, 9 + r() * 12); } }],
  ['forest', 'Forest', '#2f7a4b', x => { sky(x, '#a9dcf5', '#e5f7d5'); const r = rnd(5); for (let l = 0; l < 3; l++) for (let i = 0; i < 9; i++) { const a = i * 64 + r() * 40 - 10, h = 250 - l * 40 + r() * 60; x.fillStyle = '#8a5a35'; x.fillRect(a - 8, 512 - h, 16, h); x.fillStyle = ['#8fc97a', '#5fae5a', '#3f8a4b'][l]; for (const [q, w, s] of [[0, 0, 56], [-34, 24, 40], [34, 24, 40]]) { x.beginPath(); x.arc(a + q, 512 - h + w, s, 0, 7); x.fill(); } } }],
  ['beach', 'Beach', '#1f9fc9', x => { sky(x, '#7fd3f5', '#fff0c0'); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(405, 95, 48, 0, 7); x.fill(); x.fillStyle = '#23a9cf'; x.fillRect(0, 285, 512, 110); x.fillStyle = '#e9fbff'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(i * 40, 392, 23, 3.14, 0); x.fill(); } x.fillStyle = '#f5d592'; x.fillRect(0, 390, 512, 122); x.fillStyle = '#8a5a35'; x.beginPath(); x.moveTo(40, 420); x.quadraticCurveTo(50, 230, 104, 130); x.lineTo(118, 136); x.quadraticCurveTo(70, 240, 66, 420); x.fill(); x.fillStyle = '#3f9a3c'; for (let i = 0; i < 6; i++) { const a = -2.9 + i * .55; x.beginPath(); x.ellipse(110 + Math.cos(a) * 52, 132 + Math.sin(a) * 34, 58, 14, a, 0, 7); x.fill(); } }],
  ['space', 'Space', '#4a2fa8', x => { sky(x, '#140f3a', '#4a2a8c'); const r = rnd(21); for (let i = 0; i < 90; i++) { x.fillStyle = ['#ffffff', '#ffe48a', '#9fe3ff'][i % 3]; if (i % 9) x.fillRect(r() * 512, r() * 512, 3, 3); else star(x, r() * 512, r() * 512, 8 + r() * 8); } x.fillStyle = '#ff8a5c'; x.beginPath(); x.arc(100, 110, 50, 0, 7); x.fill(); x.strokeStyle = '#ffd98a'; x.lineWidth = 11; x.beginPath(); x.ellipse(100, 110, 84, 20, -.35, 0, 7); x.stroke(); x.fillStyle = '#7df0d6'; x.beginPath(); x.arc(430, 210, 27, 0, 7); x.fill(); }],
  ['party', 'Party', '#ff8a1f', x => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#ffd23f' : '#ffb84d'; x.beginPath(); x.moveTo(256, 290); x.arc(256, 290, 520, i / 16 * 6.283, (i + 1) / 16 * 6.283); x.fill(); } const r = rnd(3); for (let i = 0; i < 90; i++) { x.fillStyle = ['#ff4a4a', '#45cf5f', '#3f9bff', '#a45cff', '#ffffff'][i % 5]; x.save(); x.translate(r() * 512, r() * 512); x.rotate(r() * 6); x.fillRect(-5, -9, 10, 18); x.restore(); } }],
  ['rainbow', 'Rainbow', '#3f9bff', x => { sky(x, '#8fd6ff', '#e9f8ff'); ['#ff4a4a', '#ff9a2e', '#ffe03a', '#45cf5f', '#3f9bff', '#a45cff'].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 27; x.beginPath(); x.arc(256, 430, 330 - i * 26, 3.14, 0); x.stroke(); }); x.fillStyle = '#ffffff'; for (const [a, b] of [[20, 430], [490, 430], [120, 60], [420, 90]]) for (const [q, w, s] of [[0, 0, 42], [-42, 12, 30], [42, 12, 30]]) { x.beginPath(); x.arc(a + q, b + w, s, 0, 7); x.fill(); } }],
  ['stage', 'Red carpet', '#c4214a', x => { for (let i = 0; i < 16; i++) { const g = x.createLinearGradient(i * 32, 0, i * 32 + 32, 0); g.addColorStop(0, '#8c1230'); g.addColorStop(.5, '#d8294f'); g.addColorStop(1, '#8c1230'); x.fillStyle = g; x.fillRect(i * 32, 0, 33, 512); } x.fillStyle = '#ffc93c'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(i * 85, 0, 47, 0, 3.15); x.fill(); star(x, i * 85 + 42, 84, 13); } }],
  ['candy', 'Candy', '#8d4bb8', x => { x.fillStyle = '#e8d6ff'; x.fillRect(0, 0, 512, 512); x.lineWidth = 30; for (let i = -8; i < 18; i++) { x.strokeStyle = ['#cdb4ff', '#ffffff', '#ffc2dd'][((i % 3) + 3) % 3]; x.beginPath(); x.moveTo(i * 60, 512); x.lineTo(i * 60 + 512, 0); x.stroke(); } }],
];
const BACK = new Map(BACKS.map(b => [b[0], b]));
export function backTexture(id) { const c = document.createElement('canvas'); c.width = c.height = 512; (BACK.get(id) || BACKS[0])[3](c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ---------- one photo: four poses, one or two gorillas ----------
export function cleanPhoto(o) { if (!o || typeof o !== 'object') return null; const poses = (Array.isArray(o.poses) ? o.poses : []).filter(p => POSE.has(p)).slice(0, 4); if (poses.length < 4) return null; return { me: cleanLook(o.me), pal: o.pal && typeof o.pal === 'object' ? cleanLook(o.pal) : null, poses, back: BACK.has(o.back) ? o.back : 'pink' }; }
export const names = p => [p.me.name, p.pal?.name].filter(Boolean).join(' and ') || 'Gorilla star';

export class Shooter { // a small camera of its own, so that the game on screen is left alone
  constructor(size = 480) { this.size = size; this.r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); this.r.setSize(size, size, false); const s = this.s = new THREE.Scene(), d = new THREE.DirectionalLight('#fff0dc', 2.2); s.add(new THREE.HemisphereLight('#ffffff', '#a08a90', 2.4)); d.position.set(1.5, 3, 5); s.add(d); this.c = new THREE.PerspectiveCamera(24, 1, .1, 30); this.table = new THREE.Mesh(new THREE.BoxGeometry(6, 1, .3), new THREE.MeshLambertMaterial()); this.table.position.set(0, -.44, .62); s.add(this.table); this.g = [null, null]; this.back = null; this.key = ''; }
  shot(photo, i) { const key = JSON.stringify([photo.me, photo.pal, photo.back]); if (key !== this.key) { this.key = key; [photo.me, photo.pal].forEach((l, k) => { if (!l) return this.g[k]?.show(false); if (this.g[k]) { this.g[k].setLook(l); this.g[k].show(true); } else this.g[k] = new Gorilla(this.s, l); }); if (this.back !== photo.back) { this.back = photo.back; this.s.background?.dispose?.(); this.s.background = backTexture(photo.back); this.table.material.color.set(BACK.get(photo.back)[2]); } }
    const two = !!photo.pal; this.g.forEach((g, k) => { if (g && (k === 0 || two)) stand(g, photo.poses[i], V(two ? (k ? .6 : -.6) : 0, 0, 0), Math.PI + (two ? (k ? -.14 : .14) : 0), k ? -1 : 1, 0, two ? .58 : 9); }); // the friend does the same pose in the mirror
    const y = two ? .98 : .94, d = (two ? 2.75 : 2.15) / (2 * Math.tan(12 * Math.PI / 180)); this.c.position.set(0, y + .12, d); this.c.lookAt(0, y, 0); this.r.render(this.s, this.c); return this.r.domElement; }
  dispose() { for (const g of this.g) g?.dispose(); this.s.background?.dispose?.(); this.table.geometry.dispose(); this.table.material.dispose(); this.r.dispose(); this.r.forceContextLoss(); } }
export function stand(g, pose, p, yaw, flip, dt, wide) { const s = posed(pose, p, yaw, flip, wide); if (!dt) { g.first = true; g.t = 0; } g.update(s, dt || .001); g.headBone.rotation.x += s.nod; }

const round = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); }, fit = (x, text, w, px) => { do x.font = `800 ${px}px Grandstander, system-ui, sans-serif`; while (x.measureText(text).width > w && (px -= 2) > 12); };
export function paper(kind, photo) { // the empty strip or card that the four pictures are stuck on
  const strip = kind === 'strip', c = document.createElement('canvas'), x = c.getContext('2d'); c.width = strip ? 520 : 512; c.height = strip ? 2110 : 580; x.fillStyle = BACK.get(photo.back)[2]; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fffaf2'; round(x, 8, 8, c.width - 16, c.height - 16, 22); x.fill(); x.fillStyle = BACK.get(photo.back)[2]; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (strip) { fit(x, names(photo), 440, 46); x.fillText(names(photo), 260, 2033); x.font = '800 24px Grandstander, system-ui, sans-serif'; x.fillText('Jenna’s photo booth', 260, 2074); } else { fit(x, names(photo), 440, 40); x.fillText(names(photo), 256, 540); } return c; }
export function stick(c, kind, i, pic) { const x = c.getContext('2d'), [a, b, w] = kind === 'strip' ? [20, 20 + i * 495, 480] : [18 + (i % 2) * 242, 18 + (i >> 1) * 242, 234]; x.save(); round(x, a, b, w, w, 14); x.clip(); x.drawImage(pic, a, b, w, w); x.restore(); }

// ---------- the gallery: kept with the game like the gorillas people make, so it shows on every device signed in to it ----------
const KEY = 'canopy.photos', newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8), MOST = 60;
export class Album {
  constructor() { this.remote = new Map(); this.local = new Map(); this.col = null; this.shared = false; this.watch = new Set(); try { for (const [id, p, at] of JSON.parse(localStorage.getItem(KEY)) || []) { const q = cleanPhoto(p); if (q) this.local.set(id, { id, at: +at || 0, photo: q }); } } catch {} this.connect(); }
  get list() { return [...new Map([...this.remote, ...this.local]).values()].sort((a, b) => b.at - a.at).slice(0, MOST); } // newest first
  changed() { for (const f of this.watch) f(); }
  keep() { try { localStorage.setItem(KEY, JSON.stringify([...this.local.values()].map(p => [p.id, p.photo, p.at]))); } catch {} }
  async connect() { let db = null; try { db = await window.claude?.use?.('db'); } catch {} if (!db) return; this.col = db.collection('photos');
    this.col.orderBy('at', 'desc').limit(MOST).onSnapshot(s => { const m = new Map(); for (const d of s.docs) { const v = d.data() || {}; let p = null; try { p = cleanPhoto(JSON.parse(v.photo)); } catch {} if (p) m.set(d.id, { id: d.id, at: +v.at || 0, photo: p }); } this.remote = m; if (!s.metadata.fromCache && !this.shared) { this.shared = true; for (const p of this.local.values()) this.push(p); } this.changed(); }, () => { this.shared = false; this.col = null; this.changed(); }); }
  async push(p) { try { await this.col.doc(p.id).set({ photo: JSON.stringify(p.photo), at: p.at }); if (this.local.get(p.id) === p) { this.remote.set(p.id, p); this.local.delete(p.id); this.keep(); } } catch {} } // if it can't be sent, it stays on this device and goes next time
  add(photo) { const p = { id: newId(), at: Date.now(), photo: cleanPhoto(photo) }; this.local.set(p.id, p); this.keep(); if (this.shared) this.push(p); this.changed(); return p; }
  async remove(id) { const was = this.remote.get(id); this.local.delete(id); this.remote.delete(id); this.keep(); this.changed(); if (!was || !this.col) return true; try { await this.col.doc(id).delete(); return true; } catch { this.remote.set(id, was); this.changed(); return false; } }
}

// ---------- picture frames: they show the newest photos and develop them one shot at a time ----------
function invite() { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 580; x.fillStyle = '#ffd9ea'; x.fillRect(0, 0, 512, 580); x.fillStyle = '#ff5fae'; for (const [a, b, r] of [[90, 90, 26], [420, 120, 20], [100, 480, 20], [410, 470, 28]]) heart(x, a, b, r); x.fillStyle = '#8d4bb8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 62px Grandstander, system-ui, sans-serif'; ['Your photo', 'could hang', 'here!'].forEach((t, i) => x.fillText(t, 256, 220 + i * 72)); return c; }
export class Wall { // frames: a list of { x, y, z, yaw, w, post }
  constructor(scene, album, frames) { this.scene = scene; this.album = album; this.todo = []; this.shooter = null; this.dirty = true; this.made = []; const wood = this.wood = new THREE.MeshLambertMaterial({ color: '#ffc93c' }), geo = this.geo = new THREE.BoxGeometry(1, 1, 1), flat = this.flat = new THREE.PlaneGeometry(1, 1); this.on = () => { this.dirty = true; }; album.watch.add(this.on);
    this.list = frames.map(f => { const g = new THREE.Group(), h = f.w * 580 / 512, rim = new THREE.Mesh(geo, wood), t = new THREE.CanvasTexture(invite()); t.colorSpace = THREE.SRGBColorSpace; const pic = new THREE.Mesh(flat, new THREE.MeshBasicMaterial({ map: t })); rim.scale.set(f.w + .14, h + .14, .08); pic.scale.set(f.w, h, 1); pic.position.z = .045; g.add(rim, pic); if (f.post) { const p = new THREE.Mesh(geo, wood); p.scale.set(.1, f.post, .1); p.position.set(0, -h / 2 - f.post / 2, 0); g.add(p); } g.position.set(f.x, f.y, f.z); g.rotation.y = f.yaw; scene.add(g); return { g, pic, id: null }; }); }
  step() { // one small piece of work per call
    if (this.dirty) { this.dirty = false; const l = this.album.list; this.list.forEach((f, i) => { const id = l[i]?.id || null; if (f.id !== id) { f.id = id; this.todo = this.todo.filter(j => j.f !== f); this.todo.push({ f, p: l[i]?.photo, i: 0, c: null }); } }); }
    const j = this.todo[0]; if (!j) { if (this.shooter) { this.shooter.dispose(); this.shooter = null; } return; }
    if (j.p) try { this.shooter ||= new Shooter(256); j.c ||= paper('card', j.p); stick(j.c, 'card', j.i, this.shooter.shot(j.p, j.i)); if (++j.i < 4) return; } catch { j.c = null; }
    this.todo.shift(); const m = j.f.pic.material; m.map.dispose(); m.map = new THREE.CanvasTexture(j.c || invite()); m.map.colorSpace = THREE.SRGBColorSpace; m.map.anisotropy = 4; }
  dispose() { this.album.watch.delete(this.on); this.shooter?.dispose(); for (const f of this.list) { this.scene.remove(f.g); f.pic.material.map.dispose(); f.pic.material.dispose(); } this.wood.dispose(); this.geo.dispose(); this.flat.dispose(); } }
export function treeWall(scene, world, album) { // four frames on the deck of Jenna's treehouse. Call step(where the player is) once per frame
  const d = world.doors.find(q => q.game.id === 'jennastudio'); if (!d) return { step() {} }; const x = d.at.x - 1.15, z = d.at.z + 2.4, w = new Wall(scene, album, [.86, 2.28, .12, 3.02].map(a => ({ x: x + Math.cos(a) * 5.5, y: d.at.y + 1.75, z: z + Math.sin(a) * 5.5, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), w: 1.35, post: .95 })));
  let off = false; return { wall: w, step(p) { if (off) return; try { if (Math.hypot(p.x - x, p.z - z) < 30) w.step(); else if (w.shooter) { w.shooter.dispose(); w.shooter = null; } } catch (e) { off = true; console.warn('photos', e); } } }; }
