// Vincenzo's World: the map. Every shape you can see here also adds the matching collision shape,
// so nothing solid is invisible. Units are metres, y is up, north is -z.
import * as THREE from './lib/three.module.min.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export const COL = { bark: '#9c6b45', bark2: '#a9764a', red: '#96573f', gold: '#b98a4e', wood: '#d3a96c', wood2: '#c4975a',
  peg: '#d8a63e', rope: '#e9d9b0', leaf: ['#4f9d4c', '#66b354', '#82c561', '#3f8a4b'] };

export const ZONES = [
  { id: 'gathering', name: 'Gathering Tree', x: 0, z: 0, r: 14, y: 0, label: 23, spawn: [0, 1.6, 8, 0], tint: '#ffb84d', how: 'The starting deck. Three ramps lead out.' },
  { id: 'quiet', name: 'Quiet Branches', x: -44, z: -4, r: 17, y: 4, label: 25, spawn: [-27, 0, 15, .7], tint: '#7fd1c7', how: 'Easy. Walk up the ramp to the first deck.' },
  { id: 'high', name: 'High Canopy', x: 0, z: -52, r: 19, y: 13, label: 45, spawn: [-8, 0, -37, 0], tint: '#ff8f70', how: 'Hard. Climb the gold pegs, then leap.' },
  { id: 'grove', name: 'Hanging Grove', x: 46, z: -24, r: 16, y: 5, label: 25, spawn: [38, 0, -1, -.5], tint: '#c79bf2', how: 'Medium. Cross the swaying decks.' },
  { id: 'lookout', name: 'Lookout', x: 40, z: 36, r: 9, y: 22, label: 39, spawn: [40, 0, 50, 0], tint: '#6db7ff', how: 'Follow the spiral all the way up.' },
  { id: 'clearing', name: 'Open Clearing', x: 0, z: 46, r: 17, y: -9, label: 13, spawn: [0, 0, 34, Math.PI], tint: '#ffe066', how: 'Ground level. Practise on the bars.' },
  { id: 'falls', name: 'Waterfall Pond', x: -48, z: 43, r: 18, y: -9, label: 24, spawn: [-30, 0, 33, 2.1], tint: '#8fd0e0', how: 'Bounce on the mushrooms. What is behind the water?' },
];

// ---------- ground ----------
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const EDGE = 92, POND = { x: -46, z: 42, r: 10.6, y: .12 }, CAVE = { x: -60.3, z: 55 };
export function groundY(x, z) {
  const r = Math.hypot(x, z);
  let y = (Math.sin(x * .055 + 1) * Math.cos(z * .06) * 1.1) * smooth(17, 34, r);
  y += 5 * smooth(76, 100, r);
  const d = Math.hypot(x - POND.x, z - POND.z); if (d < 24) { y += (.5 - y) * smooth(24, 17, d); y -= 1.7 * smooth(13.4, 6.5, d); }
  return y;
}
const PATHS = [[0, 14, 0, 46], [-14, 0, -27, 15], [0, 46, 40, 50], [14, 0, 38, -1], [-27, 15, 0, 46], [38, -1, 40, 50], [14, 0, -8, -37], [-27, 15, -8, -37], [-13, 31, -35, 37], [0, 46, -24, 72]];
function pathDist(x, z) {
  let m = 99;
  for (const [ax, az, bx, bz] of PATHS) {
    const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return m;
}

// ---------- collision shapes: near(p, out) returns the signed distance and fills out.n (normal) ----------
const _a = V(), _b = V();
class Cone { // rounded, tapered log from a to b
  constructor(a, b, ra, rb) { this.a = a.clone(); this.ab = b.clone().sub(a); this.l2 = this.ab.lengthSq(); this.ra = ra; this.rb = rb;
    this.c = a.clone().add(b).multiplyScalar(.5); this.br = Math.sqrt(this.l2) / 2 + Math.max(ra, rb); }
  near(p, o) { _a.copy(p).sub(this.a); const t = Math.min(1, Math.max(0, _a.dot(this.ab) / this.l2));
    o.n.copy(_a).addScaledVector(this.ab, -t); const d = o.n.length() || 1e-6; o.n.divideScalar(d); return d - this.ra - (this.rb - this.ra) * t; }
}
class Box {
  constructor(c, half, q) { this.c = c.clone(); this.h = half; this.q = q; this.qi = q.clone().invert(); this.br = half.length(); }
  near(p, o) { const l = _a.copy(p).sub(this.c).applyQuaternion(this.qi), h = this.h;
    _b.set(Math.min(h.x, Math.max(-h.x, l.x)), Math.min(h.y, Math.max(-h.y, l.y)), Math.min(h.z, Math.max(-h.z, l.z)));
    o.n.copy(l).sub(_b); let d = o.n.length();
    if (d > 1e-6) o.n.divideScalar(d);
    else { const dx = h.x - Math.abs(l.x), dy = h.y - Math.abs(l.y), dz = h.z - Math.abs(l.z);
      if (dy <= dx && dy <= dz) { o.n.set(0, Math.sign(l.y) || 1, 0); d = -dy; }
      else if (dx < dz) { o.n.set(Math.sign(l.x) || 1, 0, 0); d = -dx; } else { o.n.set(0, 0, Math.sign(l.z) || 1); d = -dz; } }
    o.n.applyQuaternion(this.q); return d; }
}
class Ring { // round deck, c = centre of the top face; optional hole and missing slice (gap from a1 to a0)
  constructor(c, ro, ri, th, a0, a1) { Object.assign(this, { ro, ri, th, a0, sw: a1 - a0 }); this.c = c.clone(); this.br = ro + th; }
  near(p, o) { const x = p.x - this.c.x, y = p.y - this.c.y, z = p.z - this.c.z, r = Math.hypot(x, z) || 1e-6, full = this.sw >= TAU - 1e-4;
    let u = ((Math.atan2(z, x) - this.a0) % TAU + TAU) % TAU, cx, cz, side = 9, sn = null;
    if (full || u <= this.sw) { const k = Math.min(this.ro, Math.max(this.ri, r)) / r; cx = x * k; cz = z * k;
      if (!full) { const e0 = u, e1 = this.sw - u, e = Math.min(e0, e1); if (e < 1.5) { side = r * Math.sin(e); const an = e0 < e1 ? this.a0 : this.a0 + this.sw, s = e0 < e1 ? 1 : -1; sn = [Math.sin(an) * s, -Math.cos(an) * s]; } }
    } else { const an = u - this.sw < TAU - u ? this.a0 + this.sw : this.a0, c = Math.cos(an), s = Math.sin(an), k = Math.min(this.ro, Math.max(this.ri, x * c + z * s)); cx = c * k; cz = s * k; }
    const cy = Math.min(0, Math.max(-this.th, y));
    o.n.set(x - cx, y - cy, z - cz); let d = o.n.length();
    if (d > 1e-6) { o.n.divideScalar(d); return d; }
    const t = -y, b = this.th + y, e = this.ro - r, i = this.ri > 0 ? r - this.ri : 99, m = Math.min(t, b, e, i, side);
    if (m === t) o.n.set(0, 1, 0); else if (m === b) o.n.set(0, -1, 0); else if (m === e) o.n.set(x / r, 0, z / r);
    else if (m === i) o.n.set(-x / r, 0, -z / r); else o.n.set(sn[0], 0, sn[1]);
    return -m; }
}

// ---------- mesh builder: many simple shapes merged into one draw call ----------
class Builder {
  constructor() { this.p = []; this.c = []; }
  geo(g, m, color, vary = .05) { if (g.index) g = g.toNonIndexed(); const a = g.attributes.position, v = V(), c = new THREE.Color();
    for (let i = 0; i < a.count; i++) { if (i % 6 === 0) c.set(color).offsetHSL(0, 0, (rnd() - .5) * vary); v.fromBufferAttribute(a, i); if (m) v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); this.c.push(c.r, c.g, c.b); } }
  mesh(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
}
// ---------- textured parts: bark tubes and leaf cards, also merged ----------
class Tex {
  facets(mat, vary = .07) { // the same shape with one flat colour per face
    const p = [], c = []; for (let k = 0; k < this.i.length; k += 3) { const t = this.i.slice(k, k + 3), s = 1 + (rnd() - .5) * vary * 2, m = [0, 1, 2].map(j => (this.c[t[0] * 3 + j] + this.c[t[1] * 3 + j] + this.c[t[2] * 3 + j]) / 3 * s); for (const v of t) { p.push(this.p[v * 3], this.p[v * 3 + 1], this.p[v * 3 + 2]); c.push(...m); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  vert(p, n, u, v, c) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(u, v); this.c.push(c[0], c[1], c[2]); return this.p.length / 3 - 1; }
  quad(q, uv, t) { const n = _a.copy(q[2]).sub(q[0]).cross(_b.copy(q[3]).sub(q[1])).normalize().clone(), i = q.map((p, k) => this.vert(p, n, uv[k][0], uv[k][1], [t, t, t]))[0]; this.i.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  mesh(mat) { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(this.i); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; } }
const lin = h => new THREE.Color(h).toArray(), TINT = { [COL.bark]: lin('#eadfce'), [COL.bark2]: lin('#d8e4e2'), [COL.red]: lin('#e0b7a0'), [COL.gold]: lin('#f0e0c0') }; // light tints over the bark photos
function tube(T, pts, rad, sides, tint, rough = .08, roots = false) { // one smooth, slightly uneven tube through the points
  const P = [], R = [], D = [];
  for (let i = 0; i < pts.length - 1; i++) { const L = pts[i].distanceTo(pts[i + 1]), n = Math.max(1, Math.round(L / 3.2)); for (let k = i ? 1 : 0; k <= n; k++) { P.push(pts[i].clone().lerp(pts[i + 1], k / n)); R.push(rad[i] + (rad[i + 1] - rad[i]) * k / n); } }
  for (let i = 0; i < P.length; i++) D.push(P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize());
  const cap = (at, dir, r, ks) => ks.map(k => [at.clone().addScaledVector(dir, Math.sin(k) * r), Math.cos(k) * r + .001, dir, Math.sin(k)]);
  const rows = [...cap(P[0], D[0].clone().negate(), R[0], [1.57, .7]).map(q => [q[0], q[1], D[0], -q[3]]), ...P.map((p, i) => [p, R[i], D[i], 0]), ...cap(P.at(-1), D.at(-1), R.at(-1), [.7, 1.57])];
  const wrap = Math.max(1, Math.round(Math.max(...rad) * TAU / 2.6)), ph = rnd() * 6, x = V(), y = V(), n = V(), p = V(); let len = 0, prev = null, base = 0; x.crossVectors(D[0], Math.abs(D[0].y) > .9 ? V(1, 0, 0) : UP).normalize();
  rows.forEach(([c, r, d, bulge], j) => { x.addScaledVector(d, -x.dot(d)).normalize(); y.crossVectors(d, x); if (prev) len += c.distanceTo(prev); prev = c; const first = T.p.length / 3;
    const flare = roots ? Math.max(0, 1 - Math.max(0, c.y - P[0].y - .5) / 2.6) ** 2 : 0;
    for (let i = 0; i <= sides; i++) { const a = i % sides / sides * TAU, k = 1 + rough * Math.sin(a * 3 + ph + len * .35) + rough * .6 * Math.sin(a * 5 - ph + len * .8) + flare * .16 * Math.max(0, Math.sin(a * 5 + ph));
      n.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(y, Math.sin(a)); p.copy(c).addScaledVector(n, r * k); n.multiplyScalar(Math.sqrt(1 - bulge * bulge + 1e-6)).addScaledVector(d, bulge); const s = flare ? 1 - flare * .25 : 1; T.vert(p, n, i / sides * wrap, len / 2.6, [tint[0] * s, tint[1] * s, tint[2] * s]); }
    if (j) for (let i = 0; i < sides; i++) T.i.push(base + i, base + i + 1, first + i, base + i + 1, first + i + 1, first + i); base = first; });
}
const UP = V(0, 1, 0), ONE = V(1, 1, 1);
const between = (a, b) => { const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()); return new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), q, ONE); };

const photo = (name, wait) => { const t = new THREE.TextureLoader().load(`./tex/${name}.webp`, wait(), undefined, wait()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

const lively = (mat, sat, tint = '1., 1., 1.') => { // brings the colors of a photo texture up a little; gorillas and signs keep theirs
  const old = mat.onBeforeCompile; mat.onBeforeCompile = (s, r) => { old.call(mat, s, r); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n diffuseColor.rgb = max(vec3(0.), mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, ${sat.toFixed(2)})) * vec3(${tint});`); }; mat.customProgramCacheKey = () => mat.uuid; return mat; };
export function buildWorld(scene, games = []) {
  const solids = [], movers = [], RK = new Tex(), X = new Builder(), mushrooms = []; let S = new Builder(), B1 = new Tex(), B2 = new Tex(), F = new Tex(), W = new Tex(), blobs = [], made = null; // the lets are swapped while raise() builds something new, see the end
  let left = 0, allIn; const ready = new Promise(ok => allIn = ok), wait = () => { left += .5; return () => { if (--left <= 0) allIn(); }; };
  const wood = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const add = (s, mv) => { s.off = mv ? mv.off : null; (made || solids).push(s); return s; };
  const g = (x, z) => groundY(x, z);

  // --- pieces ---
  const rod = (B, a, b, r, col) => B.geo(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 5), between(a, b), col);
  function limb(pts, r, col = COL.bark, sides = 8, roots = false) { // trunk or branch through the points, r = radius at each point
    for (let i = 0; i < pts.length - 1; i++) add(new Cone(pts[i], pts[i + 1], r[i], r[i + 1])).big = col !== COL.peg;
    if (col === COL.peg) { for (let i = 0; i < pts.length - 1; i++) S.geo(new THREE.CylinderGeometry(r[i + 1], r[i], pts[i].distanceTo(pts[i + 1]), 8), between(pts[i], pts[i + 1]), col, .03); return; }
    tube(col === COL.red || col === COL.bark ? B1 : B2, pts, r, roots ? 10 : 8, TINT[col], roots ? .08 : .05, roots);
    if (!roots && r[0] < 1 && pts.length > 2) for (let i = 0; i < 5; i++) { const s = rnd() * (pts.length - 1), k = Math.min(pts.length - 2, s | 0), at = pts[k].clone().lerp(pts[k + 1], s - k), a = rnd() * TAU; at.y -= r[k] * .6; card(at, V(Math.cos(a), -.35, Math.sin(a)).normalize(), 1.5 + rnd() * .8, V(0, .6, 0).add(V(Math.cos(a), 0, Math.sin(a))).normalize(), .95); } // a few sprigs under each limb
  }
  const GREEN = COL.leaf.map(lin);
  function card(at, dir, size, n, shade) { // a photo of a leafy branch on a card folded down the middle
    const s = V(rnd() - .5, rnd() - .5, rnd() - .5).cross(dir).normalize(), up = V().crossVectors(s, dir), w = size * .36, u = (rnd() < .5 ? 0 : .5) + .07, c = [shade * (.92 + rnd() * .16), shade, shade * (.85 + rnd() * .2)], i = F.p.length / 3;
    for (const v of [0, 1]) for (const k of [-1, 0, 1]) F.vert(at.clone().addScaledVector(dir, v * size).addScaledVector(s, k * w).addScaledVector(up, (k ? 0 : .16) * size - v * v * size * .1), n, u + (k + 1) * .18, v, c);
    F.i.push(i, i + 1, i + 4, i, i + 4, i + 3, i + 1, i + 2, i + 5, i + 1, i + 5, i + 4); }
  function rock(x, y, z, r, h = 0, solid = true) { // a boulder, stretched upwards by h; the collision shape is the matching capsule
    if (solid) add(new Cone(V(x, y - h / 2, z), V(x, y + h / 2 + .01, z), r * .95, r * .95)); const g = new THREE.IcosahedronGeometry(1, r > 2 ? 2 : 1), p = g.attributes.position, seen = new Map(), q = [V(), V(), V()], n = V(), e = V();
    for (let i = 0; i < p.count; i += 3) { q.forEach((v, j) => { v.fromBufferAttribute(p, i + j); const k = v.toArray().map(t => t.toFixed(2)).join(); if (!seen.has(k)) seen.set(k, .9 + rnd() * .17); const s = r * seen.get(k), top = v.y >= 0 ? h / 2 : -h / 2; v.multiplyScalar(s); v.y += top; v.add(V(x, y, z)); }); n.copy(q[1]).sub(q[0]).cross(e.copy(q[2]).sub(q[0])).normalize(); const ax = Math.abs(n.y) > .6 ? ['x', 'z'] : Math.abs(n.x) > .6 ? ['z', 'y'] : ['x', 'y'], s = .85 + rnd() * .25;
      for (const v of q) RK.i.push(RK.vert(v, n, v[ax[0]] / 4.5, v[ax[1]] / 4.5, [s, s, s])); } }
  function trunk(x, z, h, r, col, lean = [0, 0]) { // widens at the base, tapers and bends a little
    const y = g(x, z), P = [], R = [], n = 5;
    for (let i = 0; i <= n; i++) { const t = i / n; P.push(V(x + lean[0] * t * t + Math.sin(t * 5 + x) * .25 * t, y - .6 + (h + .6) * t, z + lean[1] * t * t + Math.cos(t * 4 + z) * .25 * t)); R.push(r * (i ? 1 - .5 * t : 1.45)); }
    limb(P, R, col, 10, true); return y;
  }
  function deck(x, y, z, ro, ri = 0, gapAt = null, gap = 0, mv = null) { // gapAt = angle of the opening, 0 = east, quarter turn = south
    const a0 = gapAt === null ? 0 : gapAt + gap / 2, a1 = a0 + TAU - (gapAt === null ? 0 : gap), th = .4;
    add(new Ring(V(x, y, z), ro, ri, th, a0, a1), mv);
    const n = Math.max(12, Math.round(ro * 5 * (a1 - a0) / TAU)), T = mv ? mv.W : W, spin = rnd() * 3, cs = Math.cos(spin), sn = Math.sin(spin), M = 2.4; // boards run straight across the deck
    const flat = p => [((p.x - x) * cs + (p.z - z) * sn) / M, ((p.z - z) * cs - (p.x - x) * sn) / M];
    for (let i = 0; i < n; i++) {
      const u = a0 + (a1 - a0) * i / n, w = a0 + (a1 - a0) * (i + 1) / n, c = (a, r, yy) => V(x + Math.cos(a) * r, yy, z + Math.sin(a) * r), t = y, b = y - th;
      const A = c(u, ri, t), D = c(w, ri, t), E = c(w, ro, t), H = c(u, ro, t), a = c(u, ri, b), d = c(w, ri, b), e = c(w, ro, b), h = c(u, ro, b);
      const face = (q, k) => T.quad(q, q.map(flat), k), edge = (q, l0, l1) => T.quad(q, [[l0, .12], [l1, .12], [l1, .005], [l0, .005]], .82);
      face([A, D, E, H], 1.08); face([a, h, e, d], .72); edge([H, E, e, h], u * ro / M, w * ro / M); if (ri) edge([D, A, a, d], w * ri / M, u * ri / M);
      if (gapAt !== null && !i) edge([A, H, h, a], 0, (ro - ri) / M); if (gapAt !== null && i === n - 1) edge([E, D, d, e], 0, (ro - ri) / M);
    }
  }
  function plank(a, b, w, th = .3, mv = null, col = COL.wood) { // flat walkway, a and b are on the top surface
    const d = b.clone().sub(a), L = d.length(), z = d.normalize(), x = V().crossVectors(UP, z).normalize(), y = V().crossVectors(z, x);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), c = a.clone().add(b).multiplyScalar(.5).addScaledVector(y, -th / 2);
    add(new Box(c, V(w / 2, th / 2, L / 2), q), mv);
    const T = mv ? mv.W : W, k = (rnd() * 8 | 0) / 8, bv = Math.max(1, Math.round(L / .3)) / 8, u0 = rnd(), P = (i, j, l) => V(i * w / 2, j * th / 2, l * L / 2).applyQuaternion(q).add(c), wu = w / 2.4, lu = L / 2.4; // boards lie across the walkway
    T.quad([P(-1, 1, -1), P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1)], [[u0, k], [u0, k + bv], [u0 + wu, k + bv], [u0 + wu, k]], 1.08); T.quad([P(-1, -1, 1), P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1)], [[0, k], [0, k + bv], [wu, k + bv], [wu, k]], .7);
    for (const s of [-1, 1]) { T.quad([P(s, 1, s), P(s, -1, s), P(s, -1, -s), P(s, 1, -s)], [[0, .12], [0, .01], [lu, .01], [lu, .12]], .82); T.quad([P(-s, 1, s), P(-s, -1, s), P(s, -1, s), P(s, 1, s)], [[0, .12], [0, .01], [wu, .01], [wu, .12]], .82); }
  }
  function mover(sx, sy, sz, sp, ph) { const m = { off: V(), prev: V(), d: V(), B: new Builder(), W: new Tex(), s: [sx, sy, sz], sp, ph }; movers.push(m); return m; }
  function bridge(a, b, w = 1.8, sag = 1) { // rope bridge: short planks on a gentle sag, rope rails
    const L = a.distanceTo(b), n = Math.round(L / 1.9), mv = mover(.10, .05, .07, .9, L), P = [], x = V().crossVectors(UP, b.clone().sub(a).normalize()).normalize();
    for (let i = 0; i <= n; i++) { const t = i / n; P.push(a.clone().lerp(b, t).add(V(0, -sag * 4 * t * (1 - t), 0))); }
    for (let i = 0; i < n; i++) plank(P[i], P[i + 1], w, .22, mv, i % 2 ? COL.wood : COL.wood2);
    for (const s of [-1, 1]) for (let i = 0; i <= n; i++) { const p = P[i].clone().addScaledVector(x, s * (w / 2)), u = p.clone().add(V(0, 1, 0)); rod(mv.B, p, u, .035, COL.rope);
      if (i < n) rod(mv.B, u, P[i + 1].clone().addScaledVector(x, s * (w / 2)).add(V(0, 1, 0)), .045, COL.rope); }
  }
  function pegs(x, z, r, y0, y1, ang, taper = 0) { // gold rungs mark a climbing route
    for (let y = y0; y < y1; y += .8) { const R = r - taper * (y - y0), c = V(x + Math.cos(ang) * R, y, z + Math.sin(ang) * R), t = V(-Math.sin(ang), 0, Math.cos(ang)); rod(S, c.clone().addScaledVector(t, -.5), c.clone().addScaledVector(t, .5), .09, COL.peg); }
  }
  function leaves(x, y, z, r, flat = .75, far = false) { blobs.push({ c: V(x, y, z), r, flat, far: far === 'far' }); }
  function growCrowns() { // for each part of a crown: a stem from the tree, forking branches, then leaf cards on them
    const wood = (made || solids).filter(s => s.big && s.ra > .35);
    for (const b of blobs) {
      const low = b.c.clone(); low.y -= b.r * b.flat * .7; let best = 1e9, A = null, ar = 0;
      for (const s of wood) { const d = V().copy(low).sub(s.a), t = Math.min(1, Math.max(0, d.dot(s.ab) / s.l2)), q = s.a.clone().addScaledVector(s.ab, t), e = q.distanceTo(low); if (e < best) { best = e; A = q; ar = s.ra + (s.rb - s.ra) * t; } }
      const end = b.c.clone(); end.y -= b.r * b.flat * .1; const L = A.distanceTo(end), sr = Math.min(ar * .75, .14 + b.r * .06), T = rnd() < .5 ? B1 : B2, tint = T === B1 ? TINT[COL.bark] : TINT[COL.bark2], mid = A.clone().lerp(end, .5); mid.y -= L * .06;
      tube(T, [A, mid, end], [sr, sr * .8, sr * .5], b.far ? 5 : 6, tint, .04); if (!b.far) { add(new Cone(A, mid, sr, sr * .8)); add(new Cone(mid, end, sr * .8, sr * .5)); }
      const n = b.far ? 3 : 6, twist = rnd() * 6, tips = [];
      for (let i = 0; i < n; i++) { const a = twist + i * 2.4, up = -.25 + 1.15 * ((i + .5) / n), k = Math.sqrt(1 - Math.min(.98, up * up)), o = V(Math.cos(a) * k, up * b.flat, Math.sin(a) * k), from = A.clone().lerp(end, .45 + .55 * rnd()), to = b.c.clone().addScaledVector(o, b.r * .62), m = from.clone().lerp(to, .5); m.y += b.r * .09;
        tube(T, [from, m, to], [sr * .5, sr * .33, .035], 4, tint, 0); tips.push([from, m, to]);
      }
      for (let i = 0; i < (b.far ? 34 : 104); i++) { // photo cards of leafy branches: a dark inner layer, and a lit outer one turned every way so that no side is bare
        const inner = i % 4 === 0, h = 1 - 2 * ((i + rnd()) / (b.far ? 34 : 104)), a = i * 2.4 + rnd() * .7, k = Math.sqrt(1 - h * h * .98), o = V(Math.cos(a) * k, h, Math.sin(a) * k), size = b.r * (b.far ? .95 : inner ? .8 : .62) * (.8 + rnd() * .45), mid = b.c.clone().add(V(o.x, o.y * b.flat * .85, o.z).multiplyScalar(b.r * (inner ? .22 : .5 + rnd() * .24)));
        const d = V(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(inner ? 3 : 1.9).add(o).normalize(), at = mid.clone().addScaledVector(d, -size * .45), n = o.clone().multiplyScalar(.8).add(V(0, .4, 0)).normalize(); card(at, d, size, n, (inner ? .34 : .6 + .5 * smooth(-1, .9, h)) * (.9 + rnd() * .2)); } }
  }
  const lantern = (p, tint) => S.geo(new THREE.OctahedronGeometry(.38), new THREE.Matrix4().setPosition(p), tint, 0);

  // --- 1. Gathering Tree: wide deck around a split trunk ---
  limb([V(0, -.6, 0), V(.2, 3, 0), V(0, 6, .2)], [2.9, 2.1, 1.8], COL.gold, 12);
  limb([V(0, 6, .2), V(-3.2, 10, -.6), V(-5.4, 16, -1.4)], [1.6, 1.15, .7], COL.gold);
  limb([V(0, 6, .2), V(3, 10.5, .8), V(4.6, 18, .4)], [1.6, 1.2, .7], COL.gold);
  deck(0, 1.6, 0, 10, 1.6);
  for (const a of [Math.PI / 2, Math.PI, 0]) plank(V(Math.cos(a) * 9.8, 1.6, Math.sin(a) * 9.8), V(Math.cos(a) * 15.5, .02, Math.sin(a) * 15.5), 3.4);
  limb([V(1, 4.4, .6), V(4.6, 4.5, 3.6), V(8.6, 4.3, 6.6)], [.75, .5, .38], COL.gold);
  limb([V(-1, 4.5, .4), V(-5, 4.6, 3), V(-9, 4.3, 5)], [.75, .5, .38], COL.gold);
  limb([V(0, 4.8, -1), V(1, 5.2, -5.4), V(3.4, 5, -10)], [.75, .55, .4], COL.gold);
  for (const [x, y, z] of [[7.4, 3.5, 5.6], [4.4, 3.6, 3.5], [-7.6, 3.5, 4.3], [-4.6, 3.7, 2.8], [2.4, 4.2, -7.8]]) lantern(V(x, y, z), '#ffb84d');
  for (const [x, y, z, r] of [[-6, 17.5, -1.6, 4.4], [-9, 15.4, 1, 2.8], [5, 19.5, .6, 4.8], [8.6, 17, -1.4, 3], [0, 17.4, -3.6, 3]]) leaves(x, y, z, r);

  // --- 2. Quiet Branches: two broad, low trees ---
  const q1 = [-38, 2], q2 = [-51, -10];
  trunk(...q1, 15, 2.4, COL.bark2); trunk(...q2, 17, 2.4, COL.bark2);
  deck(q1[0], 5, q1[1], 5.2, 2); deck(q2[0], 7, q2[1], 4.8, 2);
  plank(V(-28.5, g(-28.5, 13) + .03, 13), V(-34.7, 5, 5.4), 3);
  limb([V(-42, 4.35, -1.6), V(-44.6, 5.2, -4), V(-48, 6.2, -7.3)], [.95, .95, .95], COL.bark2, 12);
  limb([V(-40, 4.25, 3.4), V(-46, 5.6, 8), V(-52, 6.4, 11)], [1.1, .95, .8], COL.bark2, 12); deck(-52, 7.15, 11, 2.6);
  limb([V(-53, 6.3, -8.4), V(-58, 7.8, -3), V(-59, 8.1, 3)], [1, .9, .8], COL.bark2, 12); deck(-59, 8.9, 3, 2.4);
  lantern(V(-52, 9.6, 13.2), '#7fd1c7'); lantern(V(-59, 11.6, 5), '#7fd1c7');
  for (const [x, y, z, r] of [[-38, 16.5, 2, 6], [-32.6, 15, 0, 3.6], [-43, 15.4, 5, 3.6], [-51, 18.6, -10, 6.4], [-56.6, 17, -13, 4], [-46, 17, -13.6, 4]]) leaves(x, y, z, r, .55);

  // --- branch walk from Quiet Branches to the High Canopy ---
  trunk(-30, -30, 17, 1.7, COL.red); deck(-30, 8.6, -30, 3.8, 1.4);
  limb([V(-47.6, 6.15, -13), V(-40, 6.7, -21), V(-33, 7.85, -27.6)], [.85, .85, .85], COL.bark2, 12);
  bridge(V(-27.2, 8.6, -32.5), V(-10.9, 10, -44.2), 1.8, .9);
  for (const [x, y, z, r] of [[-30, 18, -30, 4.4], [-33, 16.6, -27, 2.8]]) leaves(x, y, z, r);

  // --- 3. High Canopy: three very tall trees, narrow decks, long branches ---
  trunk(-8, -46, 35, 2, COL.red); trunk(9, -50, 39, 2.2, COL.red); trunk(-1, -62, 31, 1.9, COL.red);
  deck(-8, 10, -46, 3.7, 1.5, 1.57, 1.1); deck(9, 16, -50, 3.8, 1.5, 2.6, 1.1); deck(-1, 21, -62, 3.5, 1.3, -1.57, 1.1); deck(-8, 27, -46, 3.2, 1, 1.57, 1.2);
  pegs(-8, -46, 2.1, g(-8, -46) + 1, 14, 1.57, .035); pegs(9, -50, 2.2, 8, 20, 2.6, .035); pegs(-8, -46, 1.55, 20, 30, 1.57, .03);
  limb([V(-7, 12.6, -46.6), V(-2.6, 13.2, -47.8), V(1.6, 13.4, -48.6)], [.7, .5, .4], COL.red);     // leap from here to the pegs
  limb([V(8, 18.4, -51), V(5.4, 19.2, -55), V(3.4, 19.6, -58)], [.7, .5, .42], COL.red);
  limb([V(-1.6, 23.4, -61), V(-4, 24.4, -56.4), V(-6, 25, -52.2)], [.65, .5, .4], COL.red);
  limb([V(9.6, 25, -50), V(4, 26, -49), V(-1, 26.2, -47.6)], [.7, .5, .4], COL.red);
  lantern(V(-8, 29.4, -43.4), '#ff8f70'); lantern(V(-1, 23.4, -65), '#ff8f70');
  for (const [x, y, z, r] of [[-8, 37, -46, 5], [-12, 33.6, -47, 3], [9, 41, -50, 5.6], [13.4, 36.6, -52, 3.4], [-1, 33.6, -62, 4.8], [-5, 30.6, -65, 3]]) leaves(x, y, z, r, 1.15);

  // --- 4. Hanging Grove: suspended decks between four support trees ---
  const hang = [[37.5, 7, -24], [46, 6, -15], [55, 8, -24], [46, 9, -33.5]];
  for (const [x, z, lx, lz] of [[34.5, -14, 5, -4], [57.5, -13, -5, -5], [58, -35, -6, 4], [34.5, -35, 5, 5]]) { const y = trunk(x, z, 18, 1.5, COL.bark);
    limb([V(x, y + 14.4, z), V(x + lx * .7, y + 15.6, z + lz * .5), V(x + lx * 1.7, y + 15.4, z + lz * 1.5)], [.8, .6, .4], COL.bark); leaves(x, y + 19.4, z, 4.2, .8, 1); leaves(x + lx * .6, y + 18, z + lz * .6, 2.6, .8, 1); }
  hang.forEach(([x, y, z], i) => { const mv = mover(.22, .12, .18, .8, i * 1.7); deck(x, y, z, 3, 0, null, 0, mv);
    for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + .78; rod(mv.B, V(x + Math.cos(a) * 2.75, y, z + Math.sin(a) * 2.75), V(x + Math.cos(a) * .3, 15.4, z + Math.sin(a) * .3), .05, COL.rope); } });
  limb([V(33, 15.4, -23), V(46, 16, -24), V(59, 15.4, -23)], [.5, .55, .5]); limb([V(46, 15.4, -12), V(46, 16, -24), V(46, 15.4, -37)], [.5, .55, .5]);
  plank(V(38.5, g(38.5, -3) + .03, -3), V(44.3, 6, -12.9), 2.6);
  bridge(V(44, 6, -17.2), V(39.4, 7, -21.8), 1.7, .3); bridge(V(48.1, 6, -17), V(53, 8, -21.9), 1.7, .3); bridge(V(39.4, 7, -26.3), V(44.1, 9, -31.3), 1.7, .3); bridge(V(53, 8, -26.2), V(48, 9, -31.3), 1.7, .3);
  bridge(V(12.7, 16, -49.2), V(43.4, 9, -34.7), 1.8, 1.5); // from the High Canopy
  lantern(V(46, 13.4, -24), '#c79bf2');

  // --- walkway from the Hanging Grove to the Lookout ---
  trunk(52, 9, 15, 1.6, COL.bark); deck(52, 8, 9, 3.8, 1.3); leaves(52, 16.4, 9, 4.2); leaves(55, 14.6, 11, 2.6);
  bridge(V(47, 6, -12.2), V(51, 8, 5.4), 1.8, .7);

  // --- 5. Lookout: one tall tree with a spiral walkway and a wide flat crown ---
  const lx = 40, lz = 36, ly = trunk(lx, lz, 33, 2.1, COL.gold), top = 24, start = Math.PI * .5, turn = 12, N = 24, R = 4.3;
  const sp = a => V(lx + Math.cos(start + a) * R, ly + .03 + (top - ly) * a / (2 * TAU), lz + Math.sin(start + a) * R);
  for (let i = 0; i < N * 2; i++) { const a = sp(i / N * TAU), b = sp((i + 1) / N * TAU), e = b.clone().sub(a).multiplyScalar(.18); plank(a.sub(e), b.add(e), 2.4, .3, null, i % 2 ? COL.wood : COL.wood2);
    if (i % 4 === 0) { const c = sp((i + .5) / N * TAU); c.y -= .3; rod(S, V(lx, c.y - 1.2, lz), c, .16, COL.gold); } }
  deck(lx, top, lz, 7, 1, start - .62, 1.24);
  for (let i = 0; i < 12; i++) { const a = start + .3 + i * (TAU - 1.6) / 11, p = V(lx + Math.cos(a) * 6.8, top, lz + Math.sin(a) * 6.8); rod(S, p, p.clone().add(V(0, .8, 0)), .08, COL.peg); }
  bridge(V(50, 8, 12.2), sp(TAU * (10 - ly) / (top - ly) * 2).add(V(Math.cos(start + 2 * TAU * (10 - ly) / (top - ly)) * 1, 0, Math.sin(start + 2 * TAU * (10 - ly) / (top - ly)) * 1)), 1.8, .5);
  for (let i = 0; i < 7; i++) leaves(lx + Math.cos(i * .9) * 6.4, 33.4, lz + Math.sin(i * .9) * 6.4, 4.4, .32); leaves(lx, 34.6, lz, 6, .4, 2);
  lantern(V(lx + 3, 27, lz + 3), '#6db7ff');

  // --- 6. Open Clearing: small trees and a movement yard ---
  for (const [x, z] of [[-13, 40], [-15, 54], [14, 58], [13, 36], [-4, 62]]) { const y = trunk(x, z, 5.4, .6, COL.bark2); leaves(x, y + 6.6, z, 2.7, .9, 1); leaves(x + 1.6, y + 5.6, z + 1, 1.6, .9, 1); }
  const cy = g(-4, 46) + 3.5; // hand-over-hand bars
  for (const z of [44.6, 47.4]) { limb([V(-10, cy, z), V(2, cy, z)], [.17, .17], COL.peg, 6); for (const x of [-10, 2]) limb([V(x, g(x, z) - .3, z), V(x, cy, z)], [.24, .2], COL.bark2, 6); }
  for (let x = -8; x <= 0; x += 2) limb([V(x, cy, 44.6), V(x, cy, 47.4)], [.15, .15], COL.peg, 6);
  [[7, 44, .8], [9.6, 46, 1.6], [9, 49.2, 2.4], [5.8, 50.6, 3.2]].forEach(([x, z, h]) => { const y = g(x, z); limb([V(x, y - 1.4, z), V(x, y + h - 1.15, z)], [1.1, 1.05], COL.gold, 9); deck(x, y + h, z, 1.3); }); // stepping stumps
  limb([V(-12, g(-12, 49) + .5, 49.5), V(-3, g(-3, 53) + .6, 54)], [.75, .6], COL.red); // fallen log
  lantern(V(-4, cy + .6, 46), '#ffe066');

  // --- 7. Waterfall Pond: a rocky cliff, a pond and a cave behind the falling water ---
  { const { x, z } = POND, base = 2.405, P = (t, d) => [x + Math.cos(base + t) * d, z + Math.sin(base + t) * d], stone = (t, d, y, r, h) => { const [a, b] = P(t, d); rock(a, y, b, r, h); };
    for (const s of [-1, 1]) { stone(s * .46, 14.4, 3.4, 4, 6); stone(s * .34, 21, 4, 4.2, 6); stone(s * .86, 14.6, 1.8, 3.4, 3); stone(s * 1.2, 13.6, 1, 2.2, 1); stone(s * 1.5, 12.6, .7, 1.3, 0); } stone(0, 23.5, 4, 4, 6); stone(0, 16.4, 10, 3.7, 0); stone(.3, 19, 11.4, 3, 0); stone(-.24, 20, 11, 3.2, 0);
    for (const [t, d, r] of [[2.6, 12.4, 1.1], [3.5, 12.8, .8], [-2.3, 7.4, 1.2], [2.9, 5.5, 1.1], [1.9, 7.6, 1.3]]) stone(t, d, d < 10 ? -.3 : .5, r, 0);
    for (const [t, d, y, c] of [[.07, 18.6, 1.3, '#8fe3ff'], [-.09, 18.8, 1, '#c79bf2'], [0, 19.2, 1.9, '#ffb3d9']]) { const [a, b] = P(t, d); X.geo(new THREE.OctahedronGeometry(.45), new THREE.Matrix4().compose(V(a, y, b), new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), t * 5), V(.7, 2.1, .7)), c, .1); }
    for (const [t, d, h] of [[1.95, 17, 9], [-1.9, 18, 10]]) { const [a, b] = P(t, d), y = trunk(a, b, h, .9, COL.bark); leaves(a, y + h + 1.6, b, 3.8, .8); } }
  // --- bouncy mushrooms ---
  for (const [x, z, h, q] of [[-20, 29.5, .9, 1.5], [-24.5, 32.5, 1.6, 1.7], [-29, 29.5, 1.1, 1.4], [-17.5, -35, 1, 1.6], [-15, -40.5, 2.4, 1.9], [24, 28, 1, 1.6], [28, 32, 2, 1.8]]) { const y = g(x, z), top = y + h + .55, cap = new THREE.SphereGeometry(q, 11, 5, 0, TAU, 0, Math.PI / 2); cap.scale(1, .62 / q * 1.05, 1); mushrooms.push([x, z]);
    S.geo(new THREE.CylinderGeometry(q * .26, q * .36, h + .5, 8), new THREE.Matrix4().setPosition(x, y + h / 2 - .1, z), '#d8ccb4'); S.geo(cap, new THREE.Matrix4().setPosition(x, top - .6, z), '#cf4a38', .08); S.geo(new THREE.CylinderGeometry(q, q * .5, .22, 11), new THREE.Matrix4().setPosition(x, top - .7, z), '#cdb99a');
    for (let i = 0; i < 7; i++) { const a = i * 2.4, e = i ? q * (.35 + .12 * (i % 3)) : 0; S.geo(new THREE.CylinderGeometry(.16, .18, .07, 6), new THREE.Matrix4().setPosition(x + Math.cos(a) * e, top - .6 + .62 * Math.sqrt(1 - e * e / q / q) + .02, z + Math.sin(a) * e), '#efe6d2', 0); }
    add(new Cone(V(x, y - .3, z), V(x, y + h, z), q * .34, q * .26)); add(new Ring(V(x, top, z), q * .93, 0, .6, 0, TAU)).bounce = 13.6; }
  // --- zipline from the Lookout to the mushrooms ---
  const zipA = V(33.4, 26.9, 37), zipB = V(-19, g(-19, 35) + 3.1, 35), cable = add(new Cone(zipA, zipB, .06, .06)); cable.zip = zipB.clone().sub(zipA).normalize();
  rod(S, zipA, zipB, .045, '#4a4438'); for (const s of [-1, 1]) { rod(S, V(33.6, 24, 37 + s * .9), V(33.4, 27.3, 37), .1, '#8a6a48'); rod(S, V(-19.6, g(-19.6, 35 + s) - .3, 35 + s * 1.2), V(-19.2, zipB.y + .3, 35), .12, '#8a6a48'); }

  // --- minigame treehouses: one tall tree each, gold pegs up the south side, and a colored house at the top ---
  const doors = games.map(q => { const { x, z } = q, y = trunk(x, z, 18, 1.7, COL.bark2), top = 10, wall = (w, h, d, px, py, pz, col, solid = true) => { S.geo(new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().setPosition(px, py, pz), col, .03); if (solid) add(new Box(V(px, py, pz), V(w / 2, h / 2, d / 2), new THREE.Quaternion())); };
    deck(x, top, z, 6.3, 1.4, 1.57, 1); pegs(x, z, 1.75, y + 1, 14, 1.57, .055); const F = z - 2.4, B = z - 5.8, W = 3.4, H = 3.7, D = 1.15; // front, back, half width, height; the door is to the right
    wall(W * 2, H, .2, x, top + H / 2, B, q.wall); for (const s of [-1, 1]) wall(.2, H, F - B, x + s * W, top + H / 2, (F + B) / 2, q.wall); wall(W + D - .7, H, .2, x - W + (W + D - .7) / 2, top + H / 2, F, q.wall); wall(W - D - .7, H, .2, x + W - (W - D - .7) / 2, top + H / 2, F, q.wall); wall(1.4, H - 2.2, .2, x + D, top + 2.2 + (H - 2.2) / 2, F, q.wall); add(new Box(V(x + D, top + 1.1, F), V(.7, 1.1, .1), new THREE.Quaternion()));
    for (const s of [-1, 1]) wall(.16, 2.3, .3, x + D + s * .78, top + 1.15, F, q.trim, false); wall(1.72, .16, .3, x + D, top + 2.28, F, q.trim, false); wall(1.5, 1.2, .26, x - 1.9, top + 1.6, F, q.trim, false); wall(1.2, .9, .3, x - 1.9, top + 1.6, F, '#bdeeff', false); wall(.1, .9, .34, x - 1.9, top + 1.6, F, q.trim, false); // frames and window
    const zc = (F + B) / 2, slope = .62, half = (F - B) / 2 + .7, len = half / Math.cos(slope); for (const s of [-1, 1]) { const c = V(x, top + H + Math.tan(slope) * half / 2 - .12, zc + s * half / 2), r = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), s * slope); S.geo(new THREE.BoxGeometry(W * 2 + 1.2, .22, len), new THREE.Matrix4().compose(c, r, ONE), q.roof, .03); add(new Box(c, V(W + .6, .11, len / 2), r)); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = (i + .5) / 4, d = (F - B) / 2 * (1 - h); S.geo(new THREE.BoxGeometry(.18, .62, d * 2), new THREE.Matrix4().setPosition(x + s * W, top + H + h * 1.25 - .05, zc), q.wall, .03); } // gable ends
    for (const a of [.35, 2.8, 3.6, 5.8]) limb([V(x + Math.cos(a) * 1, top - 3.4, z + Math.sin(a) * 1), V(x + Math.cos(a) * 5.4, top - .35, z + Math.sin(a) * 5.4)], [.32, .24], COL.bark2, 6); lantern(V(x - 4.6, top + 1.4, z + 2.6), q.roof); lantern(V(x + 4.6, top + 1.4, z + 2.6), q.roof);
    for (const [a, b, c, d] of [[0, 20.6, 1.4, 3.6], [-3.4, 19.4, 2.4, 2.4], [3.4, 19.6, 2.2, 2.6]]) leaves(x + a, b + y, z + c, d, .8);
    for (let i = 0; i < 22; i++) { const a0 = 1.57 + .62 + i * (TAU - 1.24) / 22, a1 = a0 + (TAU - 1.24) / 22, P = V(x + Math.cos(a0) * 6.15, top, z + Math.sin(a0) * 6.15), Q = V(x + Math.cos(a1) * 6.15, top, z + Math.sin(a1) * 6.15), m = P.clone().add(Q).multiplyScalar(.5), r = new THREE.Quaternion().setFromAxisAngle(UP, -(a0 + a1) / 2 + 1.571), l = P.distanceTo(Q) + .05; m.y += .2;
      S.geo(new THREE.BoxGeometry(l, 1.25, .16), new THREE.Matrix4().compose(m, r, ONE), i % 2 ? q.wall : q.roof, .03); add(new Box(m, V(l / 2, .62, .08), r)); } // a striped rail around the deck, bright enough to spot from the ground
    { const p = V(x, top + H + Math.tan(slope) * half - .1, zc); S.geo(new THREE.CylinderGeometry(.07, .07, 3.4, 5), new THREE.Matrix4().setPosition(p.x - 2.6, p.y + 1.7, p.z), q.trim, 0); S.geo(new THREE.ConeGeometry(.75, 1.9, 3), new THREE.Matrix4().compose(V(p.x - 1.65, p.y + 2.7, p.z), new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -1.571), V(1, 1, .15)), q.door, 0); }
    const hinge = new THREE.Group(), DB = new Builder(); DB.geo(new THREE.BoxGeometry(1.36, 2.16, .12), new THREE.Matrix4().setPosition(.68, 1.08, 0), q.door, .03); for (const h of [.6, 1.55]) DB.geo(new THREE.BoxGeometry(1, .7, .16), new THREE.Matrix4().setPosition(.68, h, 0), q.roof, .03); DB.geo(new THREE.OctahedronGeometry(.11), new THREE.Matrix4().setPosition(1.18, 1.05, .14), '#ffffff', 0); const dm = DB.mesh(wood); dm.castShadow = false; hinge.add(dm); hinge.position.set(x + D - .68, top, F + .06); scene.add(hinge);
    return { game: q, hinge, at: V(x + D, top, F), host: V(x - 2.3, top, F + 1.1), foot: [x, y, z + 6.5, 0], back: [x + D, top, F + 1.7, 0], sign: V(x, y + 25.5, z) }; });

  // --- ring of background trees so the edge reads as forest ---
  for (let i = 0; i < 44; i++) { const a = i / 44 * TAU + rnd() * .06, r = 84 + rnd() * 12, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 9 + rnd() * 9, y = trunk(x, z, h, 1.1, COL.bark); leaves(x, y + h + 1, z, 4.4 + rnd() * 2, .9 + rnd() * .4, 'far'); }
  for (let i = 0; i < 56; i++) { const a = i / 56 * TAU + rnd() * .09, r = 104 + rnd() * 20, x = Math.cos(a) * r, z = Math.sin(a) * r, y = g(x, z), h = 8 + rnd() * 9; tube(B1, [V(x, y - 1, z), V(x, y + h, z)], [1, .6], 5, TINT[COL.bark], .04); leaves(x, y + h + 1.5, z, 5.5 + rnd() * 2.5, 1 + rnd() * .4, 'far'); } // the forest beyond, out of reach

  // --- ground mesh with painted paths ---
  const G = new THREE.PlaneGeometry(250, 250, 120, 120); G.rotateX(-Math.PI / 2);
  const gp = G.attributes.position, gc = [], gw = [], gu = [];
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i), d = Math.min(Math.hypot(x - POND.x, z - POND.z), 8 + Math.hypot(x - CAVE.x, z - CAVE.z)), m = .5 + .5 * Math.sin(x * .13 + Math.sin(z * .11) * 2), s = .86 + .2 * m; gp.setY(i, groundY(x, z)); gu.push(x / 3.4, z / 3.4); gw.push(Math.max(1 - smooth(1.5, 3.4, pathDist(x, z)), 1 - smooth(10.5, 13, d))); gc.push(s * (.98 + .06 * m), s, s * .95); }
  G.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(gu, 2)); G.setAttribute('trail', new THREE.Float32BufferAttribute(gw, 1)); G.computeVertexNormals();
  const dirt = { value: photo('path', wait) }, earth = new THREE.MeshLambertMaterial({ vertexColors: true, map: photo('grass', wait) });
  earth.onBeforeCompile = s => { s.uniforms.uDirt = dirt; s.vertexShader = 'attribute float trail; varying float vTrail;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTrail = trail;');
    s.fragmentShader = 'uniform sampler2D uDirt; varying float vTrail;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec3 g1 = texture2D(map, vMapUv).rgb, g2 = texture2D(map, vMapUv.yx * .21).rgb, d1 = texture2D(uDirt, vMapUv * .7).rgb; vec3 gr = g1 * (.55 + 2.6 * g2.g); diffuseColor.rgb *= mix(gr, d1, smoothstep(.34, .66, vTrail + (g2.g - .17) * 1.6));'); };
  lively(earth, 1.35, '1.0, 1.12, .95'); const ground = new THREE.Mesh(G, earth); ground.receiveShadow = true; scene.add(ground);

  growCrowns();
  const boards = new THREE.MeshLambertMaterial({ vertexColors: true, map: photo('planks', wait), color: '#dbe6d6' }); lively(boards, 1.35, '1.1, 1.06, 1.0'); scene.add(W.mesh(boards));
  // grass tufts and wild flowers: plain triangles, in clumps, never on a path
  const Q = new Tex(), petals = [[.95, .95, .9], [.95, .74, .18], [.9, .45, .56], [.58, .5, .9]], up = V(0, 1, 0);
  const tri = (a, b, c, k, l) => { const i = Q.vert(a, up, 0, 0, k); Q.vert(b, up, 0, 0, k); Q.vert(c, up, 0, 1, l); Q.i.push(i, i + 1, i + 2); };
  for (let i = 0; i < 520; i++) { const a = rnd() * TAU, R = 11 + Math.sqrt(rnd()) * 66, cx = Math.cos(a) * R, cz = Math.sin(a) * R, flower = i % 4 === 0 ? petals[i / 4 % 4] : null;
    for (let j = 0; j < 7; j++) { const x = cx + (rnd() - .5) * 2.6, z = cz + (rnd() - .5) * 2.6; if (pathDist(x, z) < 2.7 || Math.hypot(x, z) < 10.6 || Math.hypot(x - POND.x, z - POND.z) < 12) continue; const y = g(x, z) - .03, s = .7 + rnd() * .5;
      for (let b = 0; b < 3; b++) { const d = rnd() * TAU, h = (.2 + rnd() * .3) * s, wx = Math.cos(d) * .07, wz = Math.sin(d) * .07, lx = (rnd() - .5) * .3, lz = (rnd() - .5) * .3, t = .8 + rnd() * .4; tri(V(x + lx * .4 - wx, y, z + lz * .4 - wz), V(x + lx * .4 + wx, y, z + lz * .4 + wz), V(x + lx, y + h, z + lz), [.08 * t, .19 * t, .04 * t], [.24 * t, .42 * t, .11 * t]); }
      if (flower && j < 5) { const h = y + .34 * s + .1, m = V(x, h, z); for (let p = 0; p < 5; p++) { const e = p / 5 * TAU, f = e + 1.1; tri(m, V(x + Math.cos(e) * .11, h + .035, z + Math.sin(e) * .11), V(x + Math.cos(f) * .11, h + .035, z + Math.sin(f) * .11), flower, flower); } tri(V(x - .012, y, z), V(x + .012, y, z), m, [.2, .4, .1], [.3, .5, .15]); } } }
  const time = { value: 0 };
  const leafy = new THREE.MeshLambertMaterial({ vertexColors: true, map: photo('leaves', wait), alphaTest: .42, side: THREE.DoubleSide }), sway = (mat, by) => { mat.onBeforeCompile = s => { s.uniforms.uTime = time; s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed.xz += uv.y * ${by} * vec2(sin(uTime * 1.7 + position.x * .5), cos(uTime * 1.4 + position.z * .5));`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); }; }; // both sides of a card are lit softly, as one crown
  sway(leafy, .09); lively(leafy, 1.3, '1.08, 1.2, .95');
  const blade = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  sway(blade, .05);
  const meadow = Q.mesh(blade); meadow.castShadow = false; scene.add(meadow);
  scene.add(S.mesh(wood)); const glow = X.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: '#6d7c99' })); scene.add(glow); const bark = n => lively(new THREE.MeshLambertMaterial({ vertexColors: true, map: photo(n, wait) }), 1.25, '1.1, 1.07, 1.02'); const bark1 = bark('bark1'), bark2 = bark('bark2'); scene.add(B1.mesh(bark1), B2.mesh(bark2), F.mesh(leafy), RK.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, map: photo('rock', wait) })));
  // water: the pond and the falls
  const pond = new THREE.Mesh(new THREE.CircleGeometry(12.2, 40), new THREE.ShaderMaterial({ transparent: true, uniforms: { t: time }, vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: `uniform float t; varying vec3 w; void main(){ vec2 c = w.xz - vec2(${POND.x}., ${POND.z}.); vec2 f = vec2(-8.75, 7.93); float d = length(c - f), a = sin(w.x * 1.9 + t * .9 + sin(w.z * 1.3 - t * .6)) * sin(w.z * 2.1 - t * .8), ring = sin(d * 4.5 - t * 5.) * exp(-d * .32); vec3 v = normalize(cameraPosition - w); float fr = pow(1. - max(v.y, 0.), 3.); vec3 col = mix(vec3(.05, .27, .29), vec3(.52, .74, .84), fr * .8 + .07 + a * .05); col += smoothstep(.45, .8, ring) * .28 + smoothstep(2.4, .4, d) * .45; gl_FragColor = vec4(col, .82 + fr * .15); #include <colorspace_fragment>\n}`.replace(' #include', '\n#include') })); pond.rotation.x = -Math.PI / 2; pond.position.set(POND.x, POND.y, POND.z); scene.add(pond);
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 11, 6, 12), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { t: time }, vertexShader: 'varying vec2 u; void main(){ u = uv; vec3 p = position; p.z += (1. - pow(uv.y, 5.)) * 1.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: 'uniform float t; varying vec2 u; float h(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); } void main(){ float s = n(vec2(u.x * 16., u.y * 5. + t * 3.2)) * .6 + n(vec2(u.x * 38., u.y * 9. + t * 5.)) * .4, e = smoothstep(0., .12, u.x) * smoothstep(1., .88, u.x); gl_FragColor = vec4(mix(vec3(.45, .62, .68), vec3(.95, .98, 1.), smoothstep(.3, .75, s)), e * (.55 + .4 * s)); \n#include <colorspace_fragment>\n}' }));
  fall.position.set(POND.x + Math.cos(2.405) * 12.4, 5.3, POND.z + Math.sin(2.405) * 12.3); fall.rotation.y = Math.atan2(-Math.cos(2.405), -Math.sin(2.405)); scene.add(fall);
  for (const m of movers) { m.mesh = m.W.mesh(boards); m.mesh.castShadow = false; const ropes = m.B.mesh(wood); ropes.castShadow = false; m.mesh.add(ropes); m.B = m.W = null; scene.add(m.mesh); }

  // --- zone name signs ---
  const signFor = z => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 128; const x = cv.getContext('2d'); let px = 64; do x.font = `800 ${px}px Grandstander, system-ui, sans-serif`; while (x.measureText(z.name).width > 560 && (px -= 2)); const w = x.measureText(z.name).width + 70;
    x.fillStyle = '#173b2c'; x.beginPath(); x.roundRect((640 - w) / 2, 8, w, 104, 52); x.fill(); x.fillStyle = z.tint; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(z.name, 320, 64);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false, depthTest: false, sizeAttenuation: false, transparent: true })); s.scale.set(.3, .06, 1); s.position.set(z.x, z.label, z.z); scene.add(s); return s; };
  const signs = ZONES.map(signFor); for (const d of doors) d.label = signFor({ name: d.game.name, tint: new THREE.Color(d.game.roof).getHSL({}).l < .45 ? d.game.trim : d.game.roof, x: d.sign.x, label: d.sign.y, z: d.sign.z });


  function animate(t, amount = 1) { time.value = t * amount; for (const m of movers) { m.prev.copy(m.off); m.off.set(Math.sin(t * m.sp + m.ph) * m.s[0], Math.sin(t * m.sp * 1.3 + m.ph) * m.s[1], Math.cos(t * m.sp * .8 + m.ph) * m.s[2]).multiplyScalar(amount); m.d.copy(m.off).sub(m.prev); m.mesh.position.copy(m.off); } }
  animate(0); for (const m of movers) m.d.set(0, 0, 0);
  for (const s of solids) if (s.off) s.mv = movers.find(m => m.off === s.off);
  // Things built after the world is ready, such as the player's own house: same pieces, same photos. Returns its meshes and its solid shapes, which the caller adds and removes.
  const trees = blobs.map(b => [b.c.x, b.c.z, b.r]);
  function raise(build, shadows = true) { const old = [S, B1, B2, F, W, blobs, seed]; S = new Builder(); B1 = new Tex(); B2 = new Tex(); F = new Tex(); W = new Tex(); blobs = []; made = []; seed = 1234; const group = new THREE.Group();
    try { const block = (w, h, d, x, y, z, col, solid = true, ry = 0, rx = 0, rz = 0) => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), c = V(x, y, z); S.geo(new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().compose(c, q, ONE), col, .03); return solid ? add(new Box(c, V(w / 2, h / 2, d / 2), q)) : null; }, shape = (geo, col, m, vary = .03) => S.geo(geo, m, col, vary);
      build({ block, shape, solid: (w, h, d, x, y, z, ry = 0) => add(new Box(V(x, y, z), V(w / 2, h / 2, d / 2), new THREE.Quaternion().setFromAxisAngle(UP, ry))), post: (a, b, r0, r1 = r0) => add(new Cone(a, b, r0, r1)), rod: (a, b, r, col) => rod(S, a, b, r, col), limb, trunk, plank, leaves, lantern, COL }); growCrowns();
      for (const [B, m] of [[S, wood], [B1, bark1], [B2, bark2], [F, leafy], [W, boards]]) if (B.p.length) { const q = B.mesh(m); q.castShadow = q.receiveShadow = shadows; group.add(q); } return { group, solids: made }; } finally { [S, B1, B2, F, W, blobs, seed] = old; made = null; } }
  S = B1 = B2 = F = W = null; // the finished map is on the graphics chip now
  return { raise, solids, movers, animate, signs, doors, ready, mushrooms, trees, zip: [zipA, zipB] };
}
