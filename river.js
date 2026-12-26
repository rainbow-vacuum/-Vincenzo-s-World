// The paddle boat ride. A red and white paddle boat waits at a little jetty on Waterfall Pond. It is part of the world, not a mini game:
// walk up, hop in with Vincenzo, Clara and Liam, and paddle down the river to the beach and back. The current is strong, so tap fast
// to get back on the track. Drift too far and Uncle Thomas and Aunt Kelly come on their jet ski and tow you back.
// Everything is in this file, buttons and all, so it can be changed or taken out by itself.
import * as THREE from './lib/three.module.min.js';
import { Kit, at, box, loft, Gorilla, cleanLook, VINCENZO, CLARA, LIAM } from './character.js';
import { tag } from './others.js';
import { GAMES } from './games.js';
import { POND } from './world.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = k => k * k * (3 - 2 * k), cyl = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n);
const DECK = '#f4604a', DECK2 = '#d94433', WHITE = '#f6f2ea', TRIM = '#26262e', GREY = '#5f646c', SILVER = '#d7dde3', WOOD = '#a87b4f';

// ---------- the river: how long, how wide, and where the current pushes ----------
export const LENGTH = 150, HALF = 11, TRACK = 3.2, LOST = 7, TAP = .55; // the boat is lost when its middle is this far from the middle of the river; each tap brings it this much closer
export const CURRENTS = [[16, 38, 2.6], [50, 74, -2.8], [84, 100, 3], [100, 114, -2.9], [123, 140, 2.7]]; // from, to, how hard it pushes (metres a second, + is east)
export const current = s => { for (const [a, b, k] of CURRENTS) if (s > a && s < b) return k * Math.min(1, (s - a) / 3, (b - s) / 3); return 0; };
const bend = s => 5 * Math.sin(s / 24) + 2 * Math.sin(s / 11), slope = s => (bend(s + .5) - bend(s - .5));

// ---------- models ----------
function tube(k, pts, r, col) { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = b.clone().sub(a); k.add(cyl(r, r, d.length() + r, 5), col, new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), V(1, 1, 1))); } }
function boatModel() { // faces -z, water line at y = 0
  const k = new Kit(), ring = (y, w, d) => [y, w, d, 0];
  k.add(loft([ring(-.22, 1.05, 2.05), ring(.02, 1.36, 2.45), ring(.3, 1.45, 2.55)], 12), WHITE);
  k.add(loft([ring(.3, 1.49, 2.59), ring(.37, 1.49, 2.59)], 12), TRIM);
  k.add(loft([ring(.37, 1.46, 2.56), ring(.52, 1.4, 2.5), ring(.58, 1.26, 2.34)], 12), DECK);
  for (const z of [-.75, 1.15]) for (const x of [-.62, .62]) { k.add(box(.92, .04, .86), DECK2, at(x, .595, z - .05)); k.add(box(.84, .36, .12), DECK, at(x, .74, z + .44, .24)); for (const s of [-1, 1]) k.add(box(.09, .17, .8), DECK, at(x + s * .48, .66, z)); } // four moulded seats
  k.add(box(.2, .12, 3.4), DECK, at(0, .63, .2)); k.add(box(.66, .09, 1.05), WHITE, at(0, .66, -1.72)); // the middle ridge and the white hatch in front
  k.add(box(.5, .05, .12), TRIM, at(0, .72, -1.55, 0, .5)); k.add(box(.5, .05, .12), TRIM, at(0, .72, -1.9, 0, -.4)); // a coil of black rope
  for (const s of [-1, 1]) { tube(k, [V(s * 1.33, .5, -1.5), V(s * 1.27, 1.7, -1.55), V(s * 1.12, 2.3, -1.15)], .035, SILVER); tube(k, [V(s * 1.33, .5, 1.75), V(s * 1.27, 1.7, 1.8), V(s * 1.12, 2.32, 1.45)], .035, SILVER); tube(k, [V(s * 1.36, .55, .25), V(s * 1.12, 2.3, -1.15)], .03, TRIM); tube(k, [V(s * 1.36, .55, .25), V(s * 1.12, 2.32, 1.45)], .03, TRIM); tube(k, [V(s * 1.12, 2.3, -1.15), V(s * 1.12, 2.32, 1.45)], .035, SILVER); }
  for (const [z, y] of [[-1.15, 2.3], [1.45, 2.32]]) tube(k, [V(-1.12, y, z), V(-.6, y + .13, z), V(.6, y + .13, z), V(1.12, y, z)], .035, SILVER);
  const xs = [-1.2, -.62, 0, .62, 1.2], hs = [2.31, 2.45, 2.49, 2.45, 2.31]; for (let i = 0; i < 4; i++) { const dx = xs[i + 1] - xs[i], dy = hs[i + 1] - hs[i]; k.add(box(Math.hypot(dx, dy) + .02, .05, 2.75), i % 2 ? GREY : '#656a72', at((xs[i] + xs[i + 1]) / 2, (hs[i] + hs[i + 1]) / 2, .15, 0, 0, Math.atan2(dy, dx))); } // the grey canopy
  k.add(box(.42, .02, .14), WHITE, at(.72, 2.47, 1.2, 0, 0, -.1));
  return k.mesh(); }
function paddleModel() { const k = new Kit(); k.add(cyl(.035, .035, 1.95, 6), SILVER, at(0, -.775, 0)); k.add(cyl(.05, .05, .24, 6), DECK2, at(0, -1.2, 0)); k.add(box(.14, .08, .08), TRIM, at(0, .22, 0)); k.add(loft([[-2.38, .08, .025, 0], [-2.25, .19, .03, 0], [-1.95, .16, .03, 0], [-1.68, .045, .035, 0]], 8), '#e2362b'); return k.mesh(); } // held near the top, blade far below
function skiModel() { const k = new Kit(), R = '#ff4b3a', W = '#fff6e2';
  k.add(loft([[-1.55, .5, .22, .12], [-.5, .66, .34, 0], [.7, .6, .34, 0], [1.4, .34, .24, -.1], [1.85, .06, .07, -.2]], 8), W, at(0, .2, 0, -1.57)); k.add(loft([[-1.5, .36, .2, 0], [.1, .4, .26, 0], [.9, .34, .2, 0]], 8), R, at(0, .45, .1, -1.57));
  k.add(loft([[-.1, .36, .34, 0], [.55, .24, .18, -.05]], 6), R, at(0, .62, -.95, -.2)); k.add(box(1.05, .07, .07), TRIM, at(0, 1.2, -.9)); for (const s of [-1, 1]) { k.add(box(.2, .1, .1), TRIM, at(s * .5, 1.2, -.9)); k.add(box(.05, .12, 1.7), '#1f66e8', at(s * .62, .32, .1)); }
  return k.mesh(); }
function label(text, y) { const s = tag(text); s.position.y = y; return s; }

// ---------- in the world: the jetty on Waterfall Pond with the boat tied up ----------
export const DOCK = V(-36.4, .5, 36.4), MOOR = V(-39.9, POND.y, 38.6);
export class Landing {
  constructor(scene) {
    const g = new THREE.Group(), d = MOOR.clone().sub(DOCK).setY(0).normalize(), side = V(-d.z, 0, d.x), yaw = Math.atan2(d.x, d.z), k = new Kit();
    for (let i = -5; i < 6; i++) k.add(box(1.8, .1, .38), i % 2 ? WOOD : '#b98a5c', at(DOCK.x + d.x * i * .4, .46, DOCK.z + d.z * i * .4, 0, yaw)); // the boards
    for (const i of [-4, 0, 4]) for (const s of [-1, 1]) k.add(cyl(.11, .13, 2.2, 6), '#7a5636', at(DOCK.x + d.x * i * .45 + side.x * s * .95, -.4, DOCK.z + d.z * i * .45 + side.z * s * .95));
    for (const s of [-1, 1]) k.add(cyl(.07, .09, 2, 6), '#7a5636', at(DOCK.x - d.x * 1.9 + side.x * s * 1.05, 1.4, DOCK.z - d.z * 1.9 + side.z * s * 1.05)); // two tall posts to walk between
    g.add(k.mesh());
    const moor = side.clone().multiplyScalar(1.3).add(MOOR); this.boat = boatModel(); this.boat.position.copy(moor); this.boat.rotation.y = Math.atan2(side.x, side.z) + Math.PI / 2; g.add(this.boat); // moored sideways, just past the end
    this.sign = label('Paddle boat ride', 0); this.sign.scale.multiplyScalar(.55); this.sign.position.set(DOCK.x - d.x * 1.9, 3, DOCK.z - d.z * 1.9); g.add(this.sign); scene.add(g); this.moor = moor; this.t = 0;
    this.foot = [DOCK.x - d.x * 4.2, .6, DOCK.z - d.z * 4.2, Math.atan2(-d.x, -d.z)]; } // where the map takes you: facing the boat
  bob(dt, calm) { this.t += dt; if (!calm) { this.boat.position.y = this.moor.y + Math.sin(this.t * 1.6) * .03; this.boat.rotation.z = Math.sin(this.t * 1.1) * .012; } }
  near(p) { return p.y < 3.5 && (Math.hypot(p.x - DOCK.x, p.z - DOCK.z) < 2.8 || Math.hypot(p.x - this.moor.x, p.z - this.moor.z) < 3.4); }
}

// ---------- the ride ----------
const CSS = `#river{position:fixed;inset:0;touch-action:none;user-select:none;-webkit-user-select:none}#river>*{position:absolute}
#river .top{left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));display:flex;gap:12px;align-items:center}
#river .way{flex:1;max-width:520px;margin:0 auto;display:flex;align-items:center;gap:8px;background:rgba(23,59,44,.8);color:#fff8e4;border-radius:16px;padding:9px 14px 6px;font-weight:800;font-size:15px}
#river .way div{flex:1;height:12px;border-radius:6px;background:rgba(255,255,255,.28);position:relative}#river .way i{position:absolute;top:-5px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:#f4604a;border:3px solid #fff}
#river .say{left:50%;transform:translateX(-50%);top:calc(74px + env(safe-area-inset-top));width:max-content;max-width:92vw;text-align:center;background:#fff8e4;border-radius:20px;padding:11px 22px 8px;font-weight:800;font-size:20px;box-shadow:0 5px 0 rgba(23,59,44,.3);pointer-events:none}
#river .push{left:50%;top:38%;transform:translate(-50%,-50%);pointer-events:none;font-weight:900;font-size:min(44px,10vw);white-space:nowrap;color:#fff;text-shadow:0 3px 0 #173b2c,0 0 14px #173b2c}
#river .paddle{right:calc(20px + env(safe-area-inset-right));bottom:calc(22px + env(safe-area-inset-bottom));width:138px;height:138px;border-radius:50%;background:rgba(255,201,60,.9);border:5px solid #143a28;box-shadow:0 8px 0 #143a28;font-weight:900;font-size:28px;line-height:1.05;touch-action:none}
#river .paddle small{display:block;font-size:15px}#river .paddle.on{transform:translateY(6px);box-shadow:0 2px 0 #143a28}#river .paddle.fast{animation:beat .5s ease-in-out infinite}
#river .card{left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(520px,calc(100vw - 24px));background:#fff8e4;border-radius:28px;padding:20px;text-align:center}#river .card h2{margin:0 0 6px;font-size:28px}#river .card p{margin:0 0 14px}
#river .card button{font-weight:800;font-size:24px;min-height:58px;padding:8px 26px 3px;border-radius:18px;background:#ffc93c;box-shadow:0 5px 0 #b98a1c}#river [hidden]{display:none}`;

export function ride({ look, calm, sound, leave }) { // returns { scene, camera, resize, frame, dispose }
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, .1, 500); scene.background = new THREE.Color('#bfe0ee'); scene.fog = new THREE.Fog('#cbe4ee', 55, 170);
  scene.add(new THREE.HemisphereLight('#eef7fb', '#8a9a6a', 2.3)); const sun = new THREE.DirectionalLight('#fff0cf', 2.2); sun.position.set(30, 50, 20); scene.add(sun);
  const clock = { value: 0 }, flow = { value: 0 }, texture = (name, rx, ry) => { const t = new THREE.TextureLoader().load(`./tex/${name}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(rx, ry); return t; };

  // water: one long flat sheet, with foam lines that slide the way the current goes
  const wg = new THREE.PlaneGeometry(120, LENGTH + 180, 60, 240); wg.rotateX(-Math.PI / 2); wg.translate(0, 0, -LENGTH / 2);
  const water = new THREE.Mesh(wg, new THREE.ShaderMaterial({ fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), t: clock, f: flow, len: { value: LENGTH } },
    vertexShader: 'uniform float t; varying vec3 w;\n#include <fog_pars_vertex>\nvoid main(){ vec3 p = position; p.y += sin(p.x * 1.3 + t * 1.8) * .035 + sin(p.z * .9 - t * 2.2) * .045; w = p; vec4 mvPosition = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `uniform float t, f, len; varying vec3 w;\n#include <fog_pars_fragment>\nvoid main(){ float c = 5. * sin(-w.z / 24.) + 2. * sin(-w.z / 11.), u = w.x - c, a = sin(w.x * 1.7 + t * 1.1 + sin(w.z * .8 - t)) * sin(w.z * 1.4 + t * .7);
      vec3 col = mix(vec3(.10, .36, .46), vec3(.22, .55, .63), .5 + .5 * a); col = mix(col, vec3(.45, .75, .70), smoothstep(7.5, 11., abs(u)));
      float line = smoothstep(.93, 1., sin(w.z * 2.3 + sin(u * .5 + w.z * .2) * 2.)) * smoothstep(.25, .9, sin((w.x - f) * .9 + floor(w.z * 2.3 / 6.283) * 2.4)); col += line * .34;
      col += smoothstep(.86, 1., a) * .12; float sea = smoothstep(len + 8., len + 30., -w.z); col = mix(col, vec3(.12, .48, .66) + line * .2, sea);
      gl_FragColor = vec4(col, 1.);\n#include <colorspace_fragment>\n#include <fog_fragment>\n}` }));
  water.frustumCulled = false; scene.add(water);

  // banks: grass with a sandy edge, following the bends
  const strip = (side, from, to, y0, y1, mat, z0 = -40, z1 = LENGTH + 2, tile = 6) => { const n = 120, p = [], uv = [], ix = []; for (let i = 0; i <= n; i++) { const s = lerp(z0, z1, i / n); for (const [off, y] of [[from, y0], [to, y1]]) { const x = bend(s) + side * off; p.push(x, y, -s); uv.push(x / tile, -s / tile); } if (i) { const a = i * 2 - 2; side > 0 ? ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) : ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); scene.add(m); return m; };
  const grass = new THREE.MeshLambertMaterial({ map: texture('grass', 1, 1), color: '#dff0c8', side: THREE.DoubleSide }), sand = new THREE.MeshLambertMaterial({ color: '#e8d3a0', side: THREE.DoubleSide });
  for (const s of [-1, 1]) { strip(s, HALF, HALF + 1.6, -.2, .5, sand); strip(s, HALF + 1.6, HALF + 46, .5, 3.5, grass); }

  // trees with the same leafy photo cards as the forest, and palms by the beach
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  { const P = [], U = [], trunks = new Kit(), card = (x, y, z, w, h, ry, rz) => { const u = rnd() < .5 ? .07 : .57, m = at(x, y, z, 0, ry, rz), q = [[-w / 2, 0, u, 0], [w / 2, 0, u + .36, 0], [w / 2, h, u + .36, 1], [-w / 2, h, u, 1]].map(([a, b, c, d]) => [V(a, b - h / 2, 0).applyMatrix4(m), c, d]); for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...q[i][0].toArray()); U.push(q[i][1], q[i][2]); } };
    for (let s = -30; s < LENGTH - 12; s += 4.5) for (const side of [-1, 1]) for (let row = 0; row < 2; row++) { if (row && rnd() < .35) continue; const x = bend(s) + side * (HALF + 3.5 + row * 9 + rnd() * 5), z = -s + rnd() * 3, h = 4 + rnd() * 4 + row * 2;
      trunks.add(cyl(.22, .4, h, 6), '#7d5a3c', at(x, h / 2, z)); for (let i = 0; i < 16; i++) card(x + (rnd() - .5) * 3.4, h + (rnd() - .3) * 2.6, z + (rnd() - .5) * 3.4, 1.6 + rnd(), 2.6 + rnd() * 1.4, rnd() * 6.3, (rnd() - .5) * 2.4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
    const leaves = new THREE.MeshLambertMaterial({ map: texture('leaves', 1, 1), alphaTest: .42, side: THREE.DoubleSide, emissive: '#1c3012' }); scene.add(new THREE.Mesh(g, leaves), trunks.mesh()); }

  // the beach at the far end, and the home jetty at the near end
  const bz = -(LENGTH + 4), bx = bend(LENGTH + 2);
  { const k = new Kit(); for (const s of [-1, 1]) { strip(s, 7.4, HALF + 46, -.15, 1.1, sand, LENGTH - 10, LENGTH + 30); }
    k.add(loft([[-.6, 11, 9, 0], [.1, 9.5, 7.5, 0], [.42, 7, 5.5, 0]], 14), '#efdcab', at(bx, 0, bz - 6.5));
    for (const [x, z, h] of [[-8, -6, 5], [-11.5, 0, 6], [8.5, -5, 5.6], [12, 1, 4.6], [6, -11, 6.4]]) { for (let i = 0; i < 5; i++) k.add(cyl(.2 - i * .015, .26 - i * .015, h / 5 + .1, 6), i % 2 ? '#a9764a' : '#8f6038', at(bx + x + i * i * .05, (i + .5) * h / 5, bz + z)); for (let i = 0; i < 7; i++) k.add(loft([[0, .1, .05, 0], [1, .42, .06, .1], [2.6, .04, .03, .5]], 5), i % 2 ? '#4fae4a' : '#6cc644', new THREE.Matrix4().makeTranslation(bx + x + .8, h, bz + z).multiply(new THREE.Matrix4().makeRotationY(i / 7 * 6.283)).multiply(new THREE.Matrix4().makeRotationX(1.35))); }
    k.add(cyl(.05, .05, 2.6, 6), SILVER, at(bx - 4, 1.6, bz - 6)); for (let i = 0; i < 8; i++) k.add(new THREE.ConeGeometry(1.7, .7, 3, 1, true, i / 8 * 6.283, 6.283 / 8), i % 2 ? '#ff5a46' : WHITE, at(bx - 4, 2.9, bz - 6));
    k.add(box(1.6, .06, 2.6), '#2f9bff', at(bx + 3.6, .45, bz - 6, 0, .3)); k.add(box(1.6, .065, .5), '#ffd23f', at(bx + 3.6, .46, bz - 6.4, 0, .3)); k.add(new THREE.IcosahedronGeometry(.45, 1), '#ff4fa3', at(bx + 2, .85, bz - 4.6));
    for (const [x, z, r, h] of [[0, 0, .8, .6], [-.6, -.4, .3, 1.2], [.6, .4, .3, 1.1]]) { k.add(cyl(r * .8, r, h, 8), '#e2c47e', at(bx - 1 + x, .4 + h / 2, bz - 8 + z)); if (r < .5) k.add(new THREE.ConeGeometry(r, .5, 8), '#d9b96e', at(bx - 1 + x, .65 + h, bz - 8 + z)); }
    k.add(box(.05, 1, .05), TRIM, at(bx - 1, 1.5, bz - 8)); k.add(box(.55, .34, .04), '#f4604a', at(bx - .72, 1.82, bz - 8));
    for (let i = 0; i < 12; i++) k.add(box(3, .14, .5), i % 2 ? WOOD : '#b98a5c', at(bend(0) - 6.6, .4, 1 - i * .52 + 2)); for (const z of [3, -3]) for (const x of [-8, -5.2]) k.add(cyl(.14, .16, 2.4, 6), '#7a5636', at(bend(0) + x, -.3, z));
    scene.add(k.mesh()); }
  for (const [text, x, y, z] of [['Beach', bx, 6, bz - 8], ['Home shore', bend(0) - 7, 3.4, 0]]) { const s = label(text, y); s.position.set(x, y, z); scene.add(s); }

  // yellow floats mark the track to stay on
  { const geo = new THREE.IcosahedronGeometry(.3, 0), mat = new THREE.MeshLambertMaterial({ color: '#ffd23f', emissive: '#6a4d00', flatShading: true }), n = Math.floor((LENGTH - 8) / 4), im = new THREE.InstancedMesh(geo, mat, n * 2), m = new THREE.Matrix4(); for (let i = 0; i < n; i++) for (const [j, side] of [[0, -1], [1, 1]]) { const s = 4 + i * 4; im.setMatrixAt(i * 2 + j, m.makeTranslation(bend(s) + side * TRACK, .12, -s)); } im.frustumCulled = false; scene.add(im); }

  // the boat and everybody in it: you and Vincenzo in front, Clara and Liam behind
  const boat = new THREE.Group(); boat.add(boatModel()); scene.add(boat);
  const SEATS = [[-.62, -.75], [.62, -.75], [-.62, 1.15], [.62, 1.15]];
  const crew = [cleanLook(look), VINCENZO, CLARA, LIAM].map((l, i) => { const g = new Gorilla(scene, l), [x, z] = SEATS[i], side = Math.sign(x), paddle = paddleModel(); boat.add(paddle); if (i) { const t = label(l.name, 0); t.position.set(x * 1.6, z < 0 ? 2.8 : 3.15, z); boat.add(t); } return { g, x, z, side, paddle, i }; });
  // the rescue: Uncle Thomas driving, Aunt Kelly behind
  const ski = new THREE.Group(); ski.add(skiModel()); scene.add(ski); ski.visible = false;
  const rescuers = ['jetski', 'dream'].map((id, i) => { const l = GAMES.find(q => q.id === id).host, g = new Gorilla(scene, cleanLook(l)); g.show(false); const t = label(l.name, 2.2 + i * .75); t.position.z = -.35 + i * .95; ski.add(t); return { g, z: -.35 + i * .95 }; });
  const rope = new THREE.Mesh(cyl(.035, .035, 1, 5), new THREE.MeshBasicMaterial({ color: '#fff1c4' })); scene.add(rope); rope.visible = false;
  // splashes
  const drops = [...Array(60)].map(() => ({ at: V(0, -9, 0), v: V(), life: 0 })), spray = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.07, 0), new THREE.MeshBasicMaterial({ color: '#e9fbff' }), drops.length), dummy = new THREE.Object3D(); spray.frustumCulled = false; scene.add(spray); let next = 0;
  const splash = (p, n, up = 2.5) => { if (calm) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const d = drops[next++ % drops.length]; d.at.copy(p); d.v.set((Math.random() - .5) * 2.4, up * (.4 + Math.random()), (Math.random() - .5) * 2.4); d.life = .7; } };

  // ---------- what is on the screen ----------
  const style = document.createElement('style'); style.textContent = CSS; const ui = document.createElement('div'); ui.id = 'river';
  ui.innerHTML = '<div class="top"><button class="pill off">Get off</button><div class="way"><span>Shore</span><div><i></i></div><span>Beach</span></div></div><div class="say" role="status" hidden></div><div class="push" hidden></div><button class="paddle">Paddle!<small>tap fast</small></button><div class="card" hidden><h2></h2><p></p><button></button></div>';
  document.head.append(style); document.body.append(ui);
  const q = c => ui.querySelector(c), sayEl = q('.say'), pushEl = q('.push'), pad = q('.paddle'), card = q('.card'), dot = q('.way i');
  let sayT = 0; const say = (text, t = 2.6) => { sayEl.textContent = text; sayEl.hidden = false; sayT = t; };

  const st = { s: 0, u: 0, dir: 1, v: 0, taps: 0, phase: 0, boost: 0, mode: 'go', t: 0, grace: 0, rescues: 0, was: 0, yaw: 0 };
  function tone(f0, f1, dur, vol, type = 'sine') { const ac = sound(); if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur); }
  const tune = notes => notes.forEach((f, i) => setTimeout(() => tone(f, f, .3, .1, 'triangle'), i * 120));
  const world = (x, y, z) => V(x, y, z).applyMatrix4(boat.matrixWorld);
  function tap() { if (st.mode !== 'go') return; st.taps++; st.boost = Math.min(1, st.boost + .22); st.u -= Math.sign(st.u) * Math.min(Math.abs(st.u), TAP); tone(260 + Math.random() * 80, 90, .09, .12, 'triangle'); const c = crew[st.taps % 4]; splash(world(c.side * 2.35, .05, c.z), 5); }
  ui.addEventListener('pointerdown', e => { if (e.target.closest('.off,.card')) return; e.preventDefault(); tap(); pad.classList.add('on'); });
  const up = () => pad.classList.remove('on'), key = e => { if (e.repeat) return; if (e.code === 'Escape') return leave(); if (['Space', 'ArrowUp', 'KeyW', 'KeyQ'].includes(e.code)) { e.preventDefault(); if (card.hidden) tap(); else q('.card button').click(); } };
  addEventListener('pointerup', up); addEventListener('keydown', key);
  q('.off').onclick = () => leave();
  function ask(title, text, word, go) { card.hidden = false; pad.hidden = true; q('.card h2').textContent = title; q('.card p').textContent = text; const b = q('.card button'); b.textContent = word; b.onclick = () => { card.hidden = true; go(); }; }
  say('Current’s strong today! Tap fast to stay between the yellow floats.', 5);

  function place(dt) { // the boat sits on the water, pointing the way it is going
    const x = bend(st.s) + st.u, want = Math.atan2(-st.dir * slope(st.s), st.dir), d = Math.atan2(Math.sin(want - st.yaw), Math.cos(want - st.yaw)); st.yaw += st.mode === 'turn' ? d * (1 - Math.exp(-3 * dt)) : d * (1 - Math.exp(-6 * dt));
    boat.position.set(x, calm ? 0 : Math.sin(clock.value * 2.1) * .045, -st.s); boat.rotation.set(calm ? 0 : Math.sin(clock.value * 1.7) * .012, st.yaw, calm ? 0 : Math.sin(clock.value * 1.3) * .02 - current(st.s) * .012, 'YXZ'); boat.updateMatrixWorld(true); }
  const sit = { v: V(), hn: V(), hp: V(), dn: V(), held: null, stride: 0, dist: () => 9, grounded: true };
  function crewFrame() { for (const c of crew) { const resting = st.mode === 'beach' || st.mode === 'home'; c.paddle.visible = true;
      const ph = st.phase * 1.6 + c.i * .5, dip = resting ? 0 : Math.sin(ph), swing = resting ? 0 : Math.cos(ph);
      const top = V(c.x + c.side * .42, 1.66 + dip * .1, c.z - .42 + swing * .12), blade = V(c.x + c.side * 1.75, -.12 + Math.max(0, -dip) * .45, c.z - .35 - swing * .65), dir = blade.sub(top).normalize(); c.paddle.position.copy(top); c.paddle.quaternion.setFromUnitVectors(V(0, -1, 0), dir);
      const grip = k => top.clone().addScaledVector(dir, k).applyMatrix4(boat.matrixWorld), hands = [{ p: grip(c.side < 0 ? .72 : .05), y: V(0, 1, 0) }, { p: grip(c.side < 0 ? .05 : .72), y: V(0, 1, 0) }];
      c.g.first = true; c.g.update({ ...sit, p: world(c.x, .9, c.z), faceYaw: st.yaw, hands: resting ? null : hands, wave: resting ? 1 : 0 }, .016); } }
  // the jet ski: where it is, relative to the boat
  function skiFrame(dt) { if (st.mode !== 'rescue') return; const t = st.t, front = V(bend(st.s + 4.4 * st.dir) - Math.sign(st.was) * 2.4, .02, -(st.s + 4.4 * st.dir)); let pos, k;
    if (t < 1.5) { k = smooth(t / 1.5); const from = V(bend(st.s - 16 * st.dir) - Math.sign(st.was) * 4, .02, -(st.s - 16 * st.dir)), mid = V(boat.position.x - Math.sign(st.was) * 4.5, .02, -st.s), to = front.clone().setX(front.x + st.u); pos = from.lerp(mid, k).lerp(mid.lerp(to, k), k); }
    else if (t < 4) { pos = front.setX(front.x + st.u * .8); }
    else { k = (t - 4) / 1.6; pos = front.setX(front.x + Math.sign(st.was) * k * 9).add(V(0, 0, -st.dir * k * k * 14)); }
    const d = pos.clone().sub(ski.position); if (t > .1 && d.lengthSq() > 1e-4) ski.rotation.y = Math.atan2(-d.x, -d.z); if (t >= 1.5 && t < 4) ski.rotation.y = st.yaw; ski.position.copy(pos); ski.updateMatrixWorld(true); if (d.length() > dt * 2) splash(V(0, .1, 1.7).applyMatrix4(ski.matrixWorld), 2, 2);
    for (const r of rescuers) { r.g.first = true; r.g.update({ ...sit, p: V(0, .72, r.z).applyMatrix4(ski.matrixWorld), faceYaw: ski.rotation.y, wave: t > 4 && r.z > 0 ? 1 : 0 }, .016); }
    rope.visible = t >= 1.5 && t < 4; if (rope.visible) { const a = world(0, .7, -2.5), b = V(0, .5, 1.5).applyMatrix4(ski.matrixWorld), v = b.clone().sub(a); rope.position.copy(a).add(b).multiplyScalar(.5); rope.scale.y = v.length(); rope.quaternion.setFromUnitVectors(UP, v.normalize()); } }
  const showSki = on => { ski.visible = on; for (const r of rescuers) r.g.show(on); if (!on) rope.visible = false; };

  function step(dt) {
    clock.value += dt; st.t += dt; st.grace -= dt; st.boost = Math.max(0, st.boost - dt * .8); if (sayT > 0 && (sayT -= dt) <= 0) sayEl.hidden = true;
    const c = st.mode === 'go' && st.grace <= 0 ? current(st.s) : 0; flow.value += (current(st.s) * 2.2 + .3) * dt;
    let speed = 0;
    if (st.mode === 'go') {
      const left = st.dir > 0 ? LENGTH - st.s : st.s; speed = (3.1 + st.boost * 2) * clamp(left / 6 + .25, 0, 1); st.u += c * dt; if (!c) st.u *= Math.exp(-.35 * dt); if (left < 9) st.u *= Math.exp(-1.8 * dt); st.s += st.dir * speed * dt; st.phase += dt * (1.1 + st.boost * 5);
      if (Math.abs(st.u) > LOST) { st.mode = 'rescue'; st.t = 0; st.was = st.u; st.rescues++; showSki(true); ski.position.set(bend(st.s), 0, -(st.s - 16 * st.dir)); say('Too far! Here come Uncle Thomas and Aunt Kelly!', 3); tune([392, 392, 523]); }
      if (left < .25) { st.boost = 0; st.u = 0; sayEl.hidden = true; tune([523, 659, 784, 1047]);
        if (st.dir > 0) { st.s = LENGTH; st.mode = 'beach'; ask('You made it to the beach!', 'Sand between everybody’s paddles. Ready to head home?', 'Paddle back to shore', () => { st.mode = 'turn'; st.t = 0; st.dir = -1; say('Turn her around!', 2); }); }
        else { st.s = 0; st.mode = 'home'; ask('Back to shore!', st.rescues ? `You made it, with ${st.rescues === 1 ? 'one tow' : st.rescues + ' tows'} from Uncle Thomas and Aunt Kelly.` : 'There and back without a single tow. Super paddling!', 'Hop out', leave); } }
    } else if (st.mode === 'rescue') {
      if (st.t > 1.5 && st.t < 4) { if (st.t - dt <= 1.5) say('Aunt Kelly: Hold on, we’ll pull you back!', 2.4); st.u *= Math.exp(-2 * dt); st.s = clamp(st.s + st.dir * 2.2 * dt, 0, LENGTH - .5 * st.dir); speed = 2.2; }
      if (st.t >= 4 && st.t - dt < 4) say('Uncle Thomas: There you go. Keep paddling!', 2.4);
      if (st.t > 4) { if (st.t > 5.6) { showSki(false); st.mode = 'go'; st.grace = .8; st.u = 0; } else { st.s = clamp(st.s + st.dir * 1.2 * dt, .3, LENGTH - .3); st.u *= Math.exp(-3 * dt); speed = 1.2; } }
    } else if (st.mode === 'turn') { st.phase += dt * 4; if (st.t > 1.6) { st.mode = 'go'; st.grace = .8; pad.hidden = false; } }
    st.v = speed;
    // the warning: which way the water is shoving, as seen from the boat
    const now = st.mode === 'go' ? current(st.s) : 0, soon = st.mode === 'go' ? current(st.s + st.dir * 9) : 0, right = (now || soon) * st.dir > 0, off = Math.abs(st.u) > TRACK;
    pushEl.hidden = !(now || soon || off) || st.mode !== 'go'; if (!pushEl.hidden) { const way = right ? '➡' : '⬅'; pushEl.textContent = off ? 'TAP FAST! Back on track!' : now ? `${way} Current! Tap fast!` : `${way} Current coming…`; } pad.classList.toggle('fast', st.mode === 'go' && (off || !!now));
    dot.style.left = st.s / LENGTH * 100 + '%';
    for (const d of drops) if (d.life > 0) { d.life -= dt; d.v.y -= 9 * dt; d.at.addScaledVector(d.v, dt); }
    if (speed > 1 && Math.random() < dt * 14) splash(world((Math.random() - .5) * 2, 0, 2.6), 1, 1);
  }
  const eye = V(), aim = V(); let first = true;
  function view(dt) { // from behind and a little to one side, low enough to see under the canopy
    const tall = camera.aspect < 1, rest = st.mode === 'beach' || st.mode === 'home', towing = st.mode === 'rescue' && st.t < 4.4, back = (tall ? 8.6 : 7.4) + (towing ? 3.4 : 0), side = rest ? .9 : .5, ang = st.yaw + side, ahead = st.mode === 'go' || towing ? 3 : 0;
    const want = V(boat.position.x + Math.sin(ang) * back, (tall ? 3.6 : 3.1) + (towing ? 1.4 : 0), boat.position.z + Math.cos(ang) * back), look = V(boat.position.x - Math.sin(st.yaw) * ahead, rest ? .5 : tall ? .7 : .8, boat.position.z - Math.cos(st.yaw) * ahead);
    const k = first ? 1 : 1 - Math.exp(-4 * dt); first = false; eye.lerp(want, k); aim.lerp(look, k); camera.position.copy(eye); camera.lookAt(aim); }
  function frame(dt) { step(dt); place(dt); crewFrame(); skiFrame(dt); view(dt);
    drops.forEach((d, i) => { dummy.position.copy(d.at); dummy.scale.setScalar(d.life > 0 ? 1 : 0); dummy.updateMatrix(); spray.setMatrixAt(i, dummy.matrix); }); spray.instanceMatrix.needsUpdate = true; }
  function dispose() { ui.remove(); style.remove(); removeEventListener('pointerup', up); removeEventListener('keydown', key); for (const c of crew) c.g.dispose(); for (const r of rescuers) r.g.dispose(); scene.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
  return { scene, camera, frame, dispose, tap, st, resize(a) { camera.aspect = a; camera.fov = a < 1 ? 74 : 60; camera.updateProjectionMatrix(); } };
}
