// Vincenzo's World: the nine courts of the Glow Disc Duel. This file only draws them. What a court does to the disc is in disc-tour.js and disc-rules.js.
// Everything is built in court metres: x runs along the court (you are at minus, the rival at plus), z across it. The far side (minus z) and the rival's end hold the tall scenery,
// so that nothing stands between the camera and the game.
import * as THREE from './lib/three.module.min.js';
import { Kit, at, box, loft } from './character.js';
import { COURT } from './disc-rules.js';

const { L, W, mid } = COURT, TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a);
const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n);
// sky: top, middle, horizon. fog: colour, near, far. hemi: sky light, ground light, strength. sun: colour, strength, where from. floor: two stripes. bits: what floats in the air
export const LOOKS = {
  canopy: { sky: ['#0b0f33', '#43307a', '#ff9d6e'], fog: ['#3b2f6b', 26, 70], hemi: ['#dfe6ff', '#5a5a86', 2.4], sun: ['#ffd2a0', 2.3, [-3, 9, 5]], floor: ['#2b7d86', '#27727c'], line: '#e9fff2', wall: '#b7834f', five: '#ff4f5e', three: '#ffc531', bits: ['float', '#ffe98a'], stars: true },
  beach: { sky: ['#1689e0', '#6fd0ff', '#fff3c4'], fog: ['#bfeaff', 40, 110], hemi: ['#ffffff', '#e8c98a', 2.7], sun: ['#fff2c8', 2.8, [4, 10, 6]], floor: ['#f3c56b', '#ecb95c'], line: '#ffffff', wall: '#3fb8c9', five: '#ff4f5e', three: '#ff9a2e', bits: ['float', '#ffffff'] },
  ice: { sky: ['#071a3d', '#1f5c8c', '#9be8e0'], fog: ['#7fc4dc', 28, 80], hemi: ['#e6f6ff', '#8fb6d9', 2.7], sun: ['#dff4ff', 2.2, [-4, 9, 4]], floor: ['#bfe9f7', '#a9def2'], line: '#2f6fb3', wall: '#f4fbff', five: '#ff4f7a', three: '#ffd24a', bits: ['fall', '#ffffff'], stars: true },
  arcade: { sky: ['#07020f', '#1a0b33', '#3a1466'], fog: ['#1a0b33', 26, 70], hemi: ['#c9b8ff', '#40207a', 2.3], sun: ['#ff9be8', 1.9, [0, 10, 4]], floor: ['#221447', '#1b103b'], line: '#33f0ff', wall: '#ff3fb4', five: '#ff3f6e', three: '#ffe14a', bits: ['float', '#33f0ff'] },
  cliff: { sky: ['#2b4fa8', '#f08a5d', '#ffe3a3'], fog: ['#f3c6a0', 34, 100], hemi: ['#fff0dc', '#7a8f6a', 2.6], sun: ['#ffcf99', 2.6, [-6, 7, 5]], floor: ['#6fb463', '#66aa5b'], line: '#fffbe6', wall: '#c9c2b4', five: '#ff4f5e', three: '#ffc531', bits: ['blow', '#ffb347'] },
  volcano: { sky: ['#0d0508', '#3d0f10', '#ff5a1f'], fog: ['#4a1410', 22, 66], hemi: ['#ffb38a', '#5a1a10', 2.2], sun: ['#ff9a5a', 2.2, [2, 8, 5]], floor: ['#3b3038', '#342a32'], line: '#ffb347', wall: '#241c22', five: '#ff3f2e', three: '#ffb52e', bits: ['rise', '#ff9130'] },
  moon: { sky: ['#000005', '#05061a', '#141a3a'], fog: ['#0a0c20', 40, 120], hemi: ['#e8ecff', '#4a4f6e', 2.5], sun: ['#ffffff', 2.6, [-6, 8, 3]], floor: ['#9a9fb3', '#8e93a8'], line: '#5ce1ff', wall: '#e9edf7', five: '#ff4f7a', three: '#ffd24a', bits: ['float', '#ffffff'], stars: true },
  neon: { sky: ['#03040f', '#0c1140', '#2a1a6e'], fog: ['#0c1140', 30, 90], hemi: ['#cfd6ff', '#3a2a7a', 2.5], sun: ['#ffffff', 2.4, [0, 10, 5]], floor: ['#16205c', '#121a4e'], line: '#ffe14a', wall: '#19c3e6', five: '#ff3f6e', three: '#ffe14a', bits: ['confetti', '#ffffff'] },
  mirror: { sky: ['#020006', '#1a0633', '#5a1f8a'], fog: ['#1a0633', 24, 70], hemi: ['#d8c8ff', '#2a1050', 2.3], sun: ['#c9a8ff', 2.1, [-3, 9, 4]], floor: ['#1c1230', '#160e28'], line: '#c9a8ff', wall: '#5a2f9a', five: '#ff3fb4', three: '#8f7bff', bits: ['rise', '#c9a8ff'], stars: true } };

// spots for tall scenery, on an oval around the court: the far side and the rival's end
const spots = (n, out, fn, all = false) => { for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU, c = Math.cos(a), s = Math.sin(a); if (!all && s > -.18 && c < .8) continue; fn(c * (L + out), s * (W + out), a, i); } };

export function buildCourt(id, { court, keep, basic, calm }) {
  const T = LOOKS[id] || LOOKS.canopy, k = new Kit(), g = new Kit(), group = new THREE.Group(), live = [], O = new THREE.Object3D(); court.add(group); // k: solid things. g: things that glow
  const add = (geo, color, ...m) => k.add(geo, color, at(...m)), glow = (geo, color, ...m) => g.add(geo, color, at(...m));
  const lamp = (o, mesh) => { const m = new THREE.Mesh(keep(mesh), basic(o)); group.add(m); return m; };

  // ---------- the sky ----------
  { const geo = keep(new THREE.SphereGeometry(95, 24, 14)), p = geo.attributes.position, col = [], c = new THREE.Color(), a = T.sky.map(s => new THREE.Color(s));
    for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 95; if (h > .12) c.copy(a[1]).lerp(a[0], Math.min(1, (h - .12) / .6)); else c.copy(a[2]).lerp(a[1], Math.max(0, (h + .08) / .2)); col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(geo, basic({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; group.add(m);
    if (T.stars) { const pts = []; for (let i = 0; i < 260; i++) { const a = rand(0, TAU), h = rand(.08, 1), r = Math.sqrt(1 - h * h) * 90; pts.push(Math.cos(a) * r, h * 90, Math.sin(a) * r); } const sg = keep(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); const s = new THREE.Points(sg, keep(new THREE.PointsMaterial({ color: '#ffffff', size: id === 'moon' ? 2.2 : 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: .9, depthWrite: false }))); s.renderOrder = -9; group.add(s); } }

  // ---------- the court itself ----------
  for (let i = 0; i < 12; i++) add(box(1.5, .2, W * 2), T.floor[i % 2], (i - 5.5) * 1.5, -.1, 0);
  const line = (w, d, x, z, c = T.line) => glow(box(w, .012, d), c, x, .008, z); for (const s of [-1, 1]) { line(L * 2, .1, 0, s * (W - .05)); line(.1, W * 2, s * (L - .05), 0); line(.08, W * 2, s * 4.4, 0); } line(.06, W * 2, 0, 0);
  for (const s of [-1, 1]) { add(box(L * 2 + .6, .46, .36), T.wall, 0, .2, s * (W + .2)); glow(box(L * 2 + .6, .05, .1), T.line, 0, .455, s * (W + .1)); for (let i = 0; i < 7; i++) add(box(.22, .56, .44), T.floor[1], (i - 3) * 2.9, .22, s * (W + .2)); }
  for (const s of [-1, 1]) { const x = s * (L + .32); add(box(.56, .5, W * 2 + .5), T.three, x, .25, 0); for (const q of [-1, 1]) { add(cyl(.17, .2, 1.3, 8), T.wall, x, .65, q * (W + .3)); glow(ico(.28, 1), T.three, x, 1.45, q * (W + .3)); } }
  for (const s of [-1, 1]) { add(cyl(.13, .16, 1.15, 8), T.wall, 0, .57, s * (W + .1)); glow(ico(.2, 1), T.line, 0, 1.22, s * (W + .1)); } glow(box(.07, .07, W * 2), T.line, 0, .8, 0); glow(box(.05, .05, W * 2), T.line, 0, .28, 0);
  const netting = lamp({ color: T.line, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false }, new THREE.PlaneGeometry(W * 2, .55)); netting.position.set(0, .54, 0); netting.rotation.y = Math.PI / 2;
  // the red five-point goals are on their own, because on some courts they slide
  const redGeo = keep(box(.66, .62, mid * 2)), redMat = keep(new THREE.MeshLambertMaterial({ color: T.five, emissive: T.five, emissiveIntensity: .45 })), reds = [-1, 1].map(s => { const m = new THREE.Mesh(redGeo, redMat); m.position.set(s * (L + .32), .31, 0); group.add(m); return m; });
  const digit = (n, c) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.font = '900 118px Grandstander, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(n, 64, 72); const t = keep(new THREE.CanvasTexture(cv)); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const plate = keep(new THREE.PlaneGeometry(1.4, 1.4)); plate.rotateX(-Math.PI / 2); const m5 = basic({ map: digit('5', T.five), transparent: true, depthWrite: false }), m3 = basic({ map: digit('3', T.three), transparent: true, depthWrite: false }), words = [], fives = [];
  for (const s of [-1, 1]) for (const q of [-1, 0, 1]) { const m = new THREE.Mesh(plate, q ? m3 : m5); m.position.set(s * (L - 1), .03, q * 3.1); group.add(m); words.push(m); if (!q) fives.push(m); else m.userData.q = q; }

  // ---------- what stands around each court ----------
  const tree = (x, z, s, leaf, trunk = '#6b4a36') => { add(cyl(.22 * s, .34 * s, 3 * s, 7), trunk, x, 1.5 * s - 1, z); add(ico(1.5 * s), leaf, x, 3.2 * s - 1, z, x, z, 0, [1.1, .9, 1.1]); add(ico(1.05 * s), leaf, x + .7 * s, 4 * s - 1, z + .3 * s, z, x, 0); };
  const pine = (x, z, s, snow) => { add(cyl(.16 * s, .22 * s, 1.2 * s, 6), '#5a4030', x, .6 * s - .6, z); for (let i = 0; i < 3; i++) { add(cone((1.25 - i * .3) * s, 1.5 * s, 7), snow && i ? '#e8f6ff' : '#2f6e5c', x, (1.5 + i * .95) * s - .6, z); if (snow) add(cone((1.0 - i * .3) * s, .5 * s, 7), '#ffffff', x, (2.05 + i * .95) * s - .6, z); } };
  const rock = (x, y, z, s, c) => add(ico(s), c, x, y, z, x * 3, z * 2, 0, [1.3, .8, 1.1]);
  const stand = (z0, rows, c1, c2, dots) => { for (let r = 0; r < rows; r++) { add(box(L * 2 + 12, 1, 1.8), r % 2 ? c1 : c2, 0, r * .9 - .2, z0 - r * 1.7); if (dots) for (let i = 0; i < 26; i++) glow(box(.34, .34, .1), dots[(i * 7 + r * 3) % dots.length], (i - 12.5) * 1.15 + (r % 2) * .5, r * .9 + .55, z0 - r * 1.7 + .9); } };

  if (id === 'canopy') { const leaf = ['#24605a', '#2c7461', '#1f5058', '#378468'];
    add(cyl(15.5, 13.5, 1.2, 28), '#7a5238', 0, -.85, 0); add(cyl(15, 15, .1, 28), '#a8784c', 0, -.21, 0); add(loft([[-40, 6.5, 6.5], [-1.4, 9.5, 9.5]], 12), '#5d3f36', 0, 0, 0);
    spots(26, 6.5, (x, z, a, i) => add(ico(1.6 + i % 3 * .5), leaf[i % 4], x, .2 + i % 2 * .7, z, i, i, 0, [1.1, .85, 1.1]), true); spots(22, 20, (x, z, a, i) => { add(loft([[-40, 1.4, 1.4], [6 + i % 3 * 3, .8, .8]], 6), '#3b3352', x, 0, z); add(ico(4.5 + i % 3), leaf[(i + 1) % 4], x, 7 + i % 3 * 3, z, i, 0, 0, [1.2, .7, 1.2]); });
    spots(9, 2.6, (x, z) => { add(cyl(.08, .1, 2.6, 6), '#8a5c3a', x, 1.1, z); glow(ico(.3, 1), '#ffd98a', x, 2.5, z); add(cone(.36, .25, 6), '#c0392b', x, 2.85, z); });
    glow(ico(5, 2), '#fff3d6', -34, 30, -60); for (let i = 0; i < 9; i++) glow(box(1.1, .5, .05), ['#ff4fa3', '#ffd21f', '#5df05a', '#19c3e6'][i % 4], (i - 4) * 1.9, 3.3 - Math.abs(i - 4) * .12, -(W + 2.5), 0, 0, .78);
  }
  if (id === 'beach') {
    add(cyl(24, 26, 1, 30), '#f6dc9a', 0, -.72, 0); const sea = lamp({ color: '#27a9e0' }, new THREE.CircleGeometry(92, 40)); sea.rotation.x = -Math.PI / 2; sea.position.y = -1.1;
    const palm = (x, z, s, lean) => { for (let i = 0; i < 5; i++) add(cyl(.2 * s, .24 * s, 1.1 * s, 7), i % 2 ? '#a9794a' : '#96693e', x + lean * i * i * .09, i * 1.05 * s - .3, z, 0, 0, -lean * i * .07); const tx = x + lean * 1.5, ty = 5 * s - .3; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; add(box(2.6 * s, .08, .7 * s), i % 2 ? '#2fa35a' : '#3fbf6a', tx + Math.cos(a) * 1.1 * s, ty - .25, z + Math.sin(a) * 1.1 * s, 0, -a, -.45); } for (const q of [-1, 1]) add(ico(.22 * s), '#6b4a2f', tx + q * .2, ty - .3, z + .15); };
    spots(11, 5, (x, z, a, i) => palm(x, z, 1 + i % 3 * .18, i % 2 ? .6 : -.6)); spots(7, 3, (x, z, a, i) => { add(cyl(.05, .05, 2.2, 6), '#ffffff', x, 1, z); add(cone(1.3, .6, 8), ['#ff4f5e', '#ffd21f', '#19c3e6'][i % 3], x, 2.2, z); add(box(1.6, .08, .7), ['#19c3e6', '#ff4fa3', '#5df05a'][i % 3], x + 1.2, .05, z + .4, 0, .4, 0); });
    for (let i = 0; i < 5; i++) add(loft([[0, .5, .1], [1.6, .42, .1], [2.9, .12, .1]], 8), ['#ff4fa3', '#ffd21f', '#5df05a', '#ff8a1f', '#9a4dff'][i], -12 + i * 1.3, -.2, -(W + 5.5), -.15, 0, 0);
    glow(ico(7, 2), '#fffbe0', 40, 46, -70); for (let i = 0; i < 6; i++) glow(ico(3 + i % 3, 1), '#ffffff', -70 + i * 26, 24 + i % 2 * 6, -80 + (i % 3) * 8, 0, 0, 0, [2.2, .6, 1]);
    for (let i = 0; i < 14; i++) { const m = lamp({ color: '#bfefff', transparent: true, opacity: .7 }, new THREE.PlaneGeometry(rand(5, 11), .35)); m.rotation.x = -Math.PI / 2; m.position.set(rand(-60, 60), -1.05, rand(-70, -30)); live.push(t => { m.position.x += Math.sin(t * .4 + i) * .01; m.material.opacity = .4 + .3 * Math.sin(t * .9 + i * 2); }); }
    rock(-16, -.4, -9, 1.6, '#c9b08a'); rock(17, -.4, -8, 1.2, '#c9b08a');
  }
  if (id === 'ice') {
    add(cyl(30, 30, .6, 30), '#d9f3fb', 0, -.52, 0); for (let i = 0; i < 16; i++) glow(box(rand(1.5, 4), .011, .06), '#ffffff', rand(-8, 8), .012, rand(-4, 4), 0, rand(-.5, .5), 0);
    spots(16, 4.5, (x, z, a, i) => rock(x, -.1, z, 1.5 + i % 3 * .4, '#ffffff'), true); spots(15, 8, (x, z, a, i) => pine(x, z, 1.2 + i % 3 * .35, true)); spots(9, 16, (x, z, a, i) => add(cone(7 + i % 3 * 2, 13 + i % 2 * 5, 6), (n, c) => c.y > 6 ? '#ffffff' : '#6f9fc2', x * 1.6, 5, z * 1.9 - 8));
    add(new THREE.SphereGeometry(2.2, 10, 6, 0, TAU, 0, Math.PI / 2), '#f2fbff', 13, -.25, -9); add(box(1, 1.1, 1.4), '#2a3b55', 13, .2, -7.2); // an igloo
    add(ico(.9, 1), '#ffffff', -13, .5, -8); add(ico(.62, 1), '#ffffff', -13, 1.7, -8); add(cone(.1, .5, 6), '#ff8a1f', -13, 1.7, -7.3, Math.PI / 2, 0, 0); add(cyl(.4, .4, .5, 8), '#2a3b55', -13, 2.4, -8);
    for (let i = 0; i < 4; i++) { const m = lamp({ color: ['#5dffb0', '#5ce1ff', '#b98bff', '#5dffb0'][i], transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false, fog: false }, new THREE.PlaneGeometry(70, 16, 16, 1)); m.position.set(-20 + i * 14, 28 + i * 3, -62 - i * 5); m.rotation.x = .3; const p = m.geometry.attributes.position, base = Float32Array.from(p.array);
      live.push(t => { for (let j = 0; j < p.count; j++) p.setZ(j, base[j * 3 + 2] + Math.sin(t * .5 + base[j * 3] * .12 + i) * 3); p.needsUpdate = true; m.material.opacity = .14 + .08 * Math.sin(t * .6 + i * 2); }); }
  }
  if (id === 'arcade') {
    add(box(60, .4, 44), '#120a26', 0, -.42, -6); for (let i = -14; i <= 14; i++) { glow(box(.05, .012, 40), i % 2 ? '#7a2fff' : '#33f0ff', i * 2, -.2, -8); glow(box(60, .012, .05), '#7a2fff', 0, -.2, -8 + i * 1.5); }
    const cab = (x, z, c, ry) => { add(box(1.5, 3.2, 1.3), c, x, 1.3, z, 0, ry, 0); add(box(1.56, .5, 1.36), '#15101f', x, 3.1, z, 0, ry, 0); glow(box(1.1, .85, .08), ['#33f0ff', '#ff3fb4', '#ffe14a', '#5df05a'][Math.abs(Math.round(x)) % 4], x + Math.sin(ry) * .68, 2.1, z + Math.cos(ry) * .68, -.15, ry, 0); };
    for (let i = 0; i < 12; i++) cab((i - 5.5) * 2.4, -(W + 4.6), ['#3a1f7a', '#7a1f5a', '#1f4a7a', '#5a1f7a'][i % 4], 0); for (let i = 0; i < 4; i++) cab(L + 5, (i - 1.5) * 2.6, ['#3a1f7a', '#7a1f5a'][i % 2], -Math.PI / 2);
    for (let i = 0; i < 5; i++) { const c = ['#ff3fb4', '#33f0ff', '#ffe14a', '#5df05a', '#b98bff'][i]; glow(new THREE.TorusGeometry(1.5, .12, 6, 20), c, (i - 2) * 6.5, 7.5 + i % 2 * 1.4, -(W + 7)); glow(new THREE.OctahedronGeometry(.7), c, (i - 2) * 6.5, 7.5 + i % 2 * 1.4, -(W + 7)); }
    for (let i = 0; i < 3; i++) glow(box(9, .22, .1), ['#33f0ff', '#ff3fb4', '#ffe14a'][i], 0, 11 + i * .7, -(W + 7.2));
    const beams = [0, 1, 2, 3].map(i => { const m = lamp({ color: ['#ff3fb4', '#33f0ff', '#ffe14a', '#5df05a'][i], transparent: true, opacity: .11, depthWrite: false, side: THREE.DoubleSide }, new THREE.ConeGeometry(2.4, 14, 12, 1, true)); m.geometry.translate(0, -7, 0); m.position.set((i - 1.5) * 7, 13, -(W + 5)); return m; }); live.push(t => beams.forEach((m, i) => { m.rotation.z = Math.sin(t * .8 + i * 1.7) * .5; m.rotation.x = .5 + Math.sin(t * .6 + i) * .2; }));
  }
  if (id === 'cliff') {
    add(loft([[-60, 9, 7], [-8, 15, 9.5], [-.2, 16.5, 10.5]], 9), (n, c) => c.y > -1.2 ? '#7fc06f' : c.y > -9 ? '#b7a99a' : '#8f8477', 0, 0, 0); spots(14, 4.6, (x, z, a, i) => rock(x, .1, z, .8 + i % 3 * .4, '#c9c2b4'), true);
    spots(8, 6, (x, z, a, i) => { add(cyl(.07, .09, 4.4, 6), '#8a5c3a', x, 2, z); }); spots(10, 30, (x, z, a, i) => add(cone(12 + i % 3 * 5, 22 + i % 4 * 6, 5), (n, c) => c.y > 4 + i % 3 * 3 ? '#fff6ea' : '#8b7fa8', x * 1.7, -6, z * 2.4 - 14));
    for (let i = 0; i < 22; i++) { const s = 4 + i % 4 * 2; glow(ico(s, 1), i % 3 ? '#fff1dc' : '#ffd9b8', rand(-80, 80), -12 - i % 3 * 3, -24 - rand(0, 55), 0, 0, 0, [2.2, .5, 1.3]); } glow(ico(8, 2), '#fff0c0', -48, 12, -80);
    spots(5, 7.5, (x, z, a, i) => pine(x, z, 1.5, false)); add(box(2.6, 1.6, .2), '#8a5c3a', 12, 1.2, -(W + 4)); glow(box(2.2, 1.2, .06), '#fffbe6', 12, 1.2, -(W + 3.88));
    // flags and windsocks that show the wind
    const flags = []; spots(8, 6, (x, z, a, i) => { const m = lamp({ color: ['#ff4f5e', '#ffd21f', '#19c3e6', '#5df05a'][i % 4], side: THREE.DoubleSide }, new THREE.PlaneGeometry(1.7, .8, 6, 1)); m.geometry.translate(.85, 0, 0); m.position.set(x, 3.7, z); m.userData.base = Float32Array.from(m.geometry.attributes.position.array); flags.push(m); });
    live.push((t, dt, duel) => { const w = duel ? duel.wind / 9 : 0; for (const m of flags) { const p = m.geometry.attributes.position, b = m.userData.base; m.rotation.y = Math.abs(w) > .08 ? (w > 0 ? -Math.PI / 2 : Math.PI / 2) : Math.sin(t * .7 + m.position.x) * .3; for (let j = 0; j < p.count; j++) { const x = b[j * 3]; p.setZ(j, Math.sin(t * (6 + Math.abs(w) * 8) - x * 3) * .12 * x * (.4 + Math.abs(w))); p.setY(j, b[j * 3 + 1] - x * .35 * (1 - Math.min(1, Math.abs(w) * 1.6))); } p.needsUpdate = true; } });
  }
  if (id === 'volcano') {
    add(loft([[-30, 15, 11], [-.2, 13.2, 9.2]], 11), (n, c) => c.y > -1 ? '#2e262c' : '#1d171b', 0, 0, 0); const lava = lamp({ color: '#ff5a1f' }, new THREE.CircleGeometry(92, 36)); lava.rotation.x = -Math.PI / 2; lava.position.y = -3.2; live.push(t => lava.material.color.setHSL(.045 + Math.sin(t * .9) * .012, 1, .5 + Math.sin(t * 1.7) * .05));
    for (let i = 0; i < 16; i++) { const m = lamp({ color: '#ffd24a', transparent: true, opacity: .8 }, new THREE.CircleGeometry(rand(1.5, 4.5), 8)); m.rotation.x = -Math.PI / 2; m.position.set(rand(-60, 60), -3.15, rand(-65, -16)); live.push(t => { m.scale.setScalar(.6 + .5 * Math.sin(t * .8 + i * 1.3) ** 2); m.material.opacity = .35 + .4 * Math.sin(t * .8 + i * 1.3) ** 2; }); }
    add(loft([[-4, 30, 22], [16, 15, 11], [27, 6.5, 5.5]], 9), (n, c) => c.y > 22 ? '#5a2018' : '#1b1418', 10, 0, -70); glow(cyl(6, 6.3, .6, 9), '#ff7a2e', 10, 27, -70); for (let i = 0; i < 3; i++) glow(box(1.4, 16, .5), '#ff5a1f', 6 + i * 4, 17 - i * 2, -62 + i, 0, 0, .25 - i * .25);
    spots(18, 3.2, (x, z, a, i) => { rock(x, .2, z, .9 + i % 3 * .5, '#2a2228'); if (i % 3 === 0) add(cone(.7, 3.4 + i % 2, 5), '#1d171b', x * 1.12, 1.2, z * 1.12, .1, i, .1); }, true); spots(10, 8, (x, z, a, i) => add(cone(1.6, 7 + i % 3 * 2, 5), '#241c22', x, 1.5, z, .08, i, -.08));
    for (let i = 0; i < 7; i++) glow(box(.09, .013, rand(1.4, 3)), '#ff7a2e', rand(-8, 8), .012, rand(-3.6, 3.6), 0, rand(0, 3), 0);
    const smoke = [0, 1, 2, 3, 4].map(i => { const m = lamp({ color: '#5a3a3a', transparent: true, opacity: .5, depthWrite: false }, new THREE.IcosahedronGeometry(4, 1)); return m; }); live.push(t => smoke.forEach((m, i) => { const k = (t * .08 + i / 5) % 1; m.position.set(10 + Math.sin(k * 5 + i) * 4 + k * 14, 29 + k * 30, -70); m.scale.setScalar(1 + k * 2.5); m.material.opacity = .5 * (1 - k); }));
  }
  if (id === 'moon') {
    add(cyl(34, 34, .8, 32), '#b3b7c7', 0, -.62, 0); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 14 + i % 5 * 3.6, s = 1.2 + i % 3 * .8, x = Math.cos(a) * r, z = Math.sin(a) * r * .8 - 4; add(new THREE.TorusGeometry(s, s * .22, 5, 12), '#c9cdda', x, -.2, z, Math.PI / 2, 0, 0); add(cyl(s * .92, s * .92, .05, 12), '#7d8296', x, -.2, z); }
    const dome = (x, z, s) => { add(new THREE.SphereGeometry(s, 12, 7, 0, TAU, 0, Math.PI / 2), '#e9edf7', x, -.2, z); glow(box(s * .9, s * .32, .1), '#5ce1ff', x, s * .42, z + s * .92); add(cyl(s * 1.05, s * 1.1, .3, 12), '#8e93a8', x, -.1, z); };
    dome(-9, -(W + 7), 3); dome(1, -(W + 8.5), 4.2); dome(10.5, -(W + 6.5), 2.6); add(cyl(.3, .3, 9, 8), '#c9cdda', -3.6, -.2, -(W + 7.4), 0, 0, Math.PI / 2); add(cyl(.3, .3, 7, 8), '#c9cdda', 6.4, -.2, -(W + 7.4), 0, 0, Math.PI / 2);
    add(cyl(.07, .07, 6, 6), '#c9cdda', 14.5, 3, -(W + 4)); add(new THREE.SphereGeometry(1.3, 10, 5, 0, TAU, 0, 1.1), '#e9edf7', 14.5, 5.6, -(W + 4), -.9, 0, 0); glow(ico(.18), '#ff4f5e', 14.5, 6.6, -(W + 4.6));
    add(cyl(.05, .05, 3.2, 6), '#e9edf7', -14, 1.4, -(W + 3)); glow(box(1.5, .9, .04), '#25c26a', -13.2, 2.5, -(W + 3)); // a flag: gorilla green
    add(loft([[0, 1.1, 1.1], [3.4, 1.1, 1.1], [5.4, .1, .1]], 10), '#f4f6fb', L + 6, 1.4, -4); for (const q of [0, 1, 2]) add(box(.12, 1.8, 1.2), '#ff4f5e', L + 6 + Math.cos(q * 2.1) * 1.1, 1.6, -4 + Math.sin(q * 2.1) * 1.1, 0, -q * 2.1, 0); glow(cone(.8, 1.4, 8), '#ffb347', L + 6, .9, -4, Math.PI, 0, 0);
    spots(12, 20, (x, z, a, i) => add(cone(9 + i % 3 * 4, 6 + i % 4 * 3, 6), '#8e93a8', x * 1.5, -1, z * 2 - 10));
    const earth = new THREE.Mesh(keep(new THREE.SphereGeometry(9, 24, 16)), keep(new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, emissive: '#16305a', emissiveIntensity: .5 }))); { const p = earth.geometry.attributes.position, col = [], c = new THREE.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * .7 + 1) * Math.cos(y * .6) + Math.sin(z * .8 + x * .3) * .7 + Math.sin(y * 1.7 + z) * .3; c.set(Math.abs(y) > 7.8 ? '#ffffff' : n > .55 ? '#3fae5a' : n > .45 ? '#d9c27a' : '#2569d6'); col.push(c.r, c.g, c.b); } earth.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); } earth.position.set(28, 34, -72); group.add(earth); live.push((t, dt) => { earth.rotation.y += dt * .04; });
  }
  if (id === 'neon') {
    add(box(70, .5, 50), '#0b1030', 0, -.46, -6); stand(-(W + 3.2), 9, '#1a2466', '#141c52', ['#ffe14a', '#ff3fb4', '#33f0ff', '#ffffff', '#5df05a', '#3a4488', '#3a4488']);
    for (let r = 0; r < 6; r++) { add(box(1.8, 1, W * 2 + 14), r % 2 ? '#1a2466' : '#141c52', L + 4.6 + r * 1.7, r * .9 - .2, 0); for (let i = 0; i < 16; i++) glow(box(.1, .34, .34), ['#ffe14a', '#ff3fb4', '#33f0ff', '#ffffff', '#3a4488'][(i * 3 + r) % 5], L + 3.7 + r * 1.7, r * .9 + .55, (i - 7.5) * 1.3); }
    add(box(13, 5.2, .6), '#0b1030', 0, 13.5, -(W + 19)); glow(box(12.2, 4.4, .1), '#16205c', 0, 13.5, -(W + 18.65)); for (let i = 0; i < 5; i++) glow(new THREE.OctahedronGeometry(.9), '#ffe14a', (i - 2) * 2.3, 13.5, -(W + 18.5), 0, 0, 0, [1, 1, .2]);
    for (const s of [-1, 1]) { add(cyl(.3, .4, 16, 8), '#3a4488', s * 17, 7.5, -(W + 17)); for (let i = 0; i < 6; i++) glow(box(1.1, 1.1, .2), '#ffffff', s * 17 + (i % 3 - 1) * 1.3, 15 + (i > 2 ? 1.3 : 0), -(W + 16.8)); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) glow(box(1.2, .012, .09), '#19c3e6', (i - 4) * 2, .012, s * 2.3);
    const beams = [0, 1, 2, 3, 4, 5].map(i => { const m = lamp({ color: ['#ffe14a', '#19c3e6', '#ff3fb4'][i % 3], transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide }, new THREE.ConeGeometry(2.8, 26, 12, 1, true)); m.geometry.translate(0, -13, 0); m.position.set((i - 2.5) * 6.5, 22, -(W + 14)); return m; }); live.push(t => beams.forEach((m, i) => { m.rotation.z = Math.sin(t * .7 + i * 1.3) * .55; m.rotation.x = .75 + Math.sin(t * .5 + i * 2) * .25; }));
  }
  if (id === 'mirror') {
    add(cyl(14.5, 2, 16, 8), (n, c) => c.y > -.3 ? '#241640' : '#120a22', 0, -8.2, 0); for (let i = 0; i < 12; i++) glow(box(rand(1, 3), .011, .05), '#8f7bff', rand(-8, 8), .012, rand(-4, 4), 0, rand(0, 3), 0);
    const shards = []; spots(20, 7, (x, z, a, i) => { const m = new THREE.Mesh(keep(new THREE.OctahedronGeometry(.8 + i % 4 * .5)), keep(new THREE.MeshLambertMaterial({ color: ['#5a2f9a', '#8f7bff', '#ff3fb4', '#2a1050'][i % 4], emissive: '#3a1f7a', emissiveIntensity: .6, flatShading: true }))); m.position.set(x * (1 + i % 3 * .25), 1 + i % 5 * 1.6, z * (1 + i % 3 * .25)); m.scale.y = 2.2; m.userData.y = m.position.y; group.add(m); shards.push(m); });
    live.push((t, dt) => shards.forEach((m, i) => { m.rotation.y += dt * (.3 + i % 3 * .2); m.position.y = m.userData.y + Math.sin(t * .7 + i) * .5; }));
    spots(9, 18, (x, z, a, i) => add(cyl(1.2, 1.6, 30, 6), '#1a0f33', x * 1.3, 4, z * 1.6 - 6)); glow(ico(9, 2), '#e8d8ff', 0, 30, -78); add(ico(3.4, 2), '#12061f', 1.5, 30.5, -70, 0, 0, 0, [1, 1, .3]); // a moon like an eye
    const rings = [0, 1, 2].map(i => { const m = lamp({ color: ['#8f7bff', '#ff3fb4', '#c9a8ff'][i], transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false }, new THREE.RingGeometry(15 + i * 3, 15.3 + i * 3, 48)); m.rotation.x = -Math.PI / 2; m.position.y = -.6 - i * .6; return m; }); live.push((t, dt) => rings.forEach((m, i) => { m.rotation.z += dt * (.1 + i * .05) * (i % 2 ? -1 : 1); }));
  }
  const solid = k.mesh(), bright = g.mesh(); bright.material = basic({ vertexColors: true }); keep(solid.geometry); keep(bright.geometry); group.add(solid, bright);

  // ---------- things that take part in the game ----------
  // coconuts, bumpers and orbs
  const pegLook = { coconut: () => { const q = new THREE.Group(), m = new THREE.Mesh(keep(ico(1, 1)), keep(new THREE.MeshLambertMaterial({ color: '#7a4f2e', flatShading: true }))); q.add(m); for (const [x, y] of [[.3, .35], [-.3, .35], [0, -.1]]) { const e = new THREE.Mesh(keep(ico(.16)), basic({ color: '#2a1a10' })); e.position.set(x, y, .9); m.add(e); } q.userData.roll = m; return q; },
    bumper: () => { const q = new THREE.Group(), base = new THREE.Mesh(keep(cyl(1, 1.1, .9, 16)), keep(new THREE.MeshLambertMaterial({ color: '#2a1a5a' }))), cap = new THREE.Mesh(keep(cyl(1.12, 1.12, .28, 16)), basic({ color: '#ff3fb4' })), top = new THREE.Mesh(keep(cyl(.6, .6, .34, 6)), basic({ color: '#ffe14a' })); base.position.y = .45; cap.position.y = .95; top.position.y = 1; q.add(base, cap, top); q.userData.cap = cap; return q; },
    orb: () => { const q = new THREE.Group(), m = new THREE.Mesh(keep(ico(1, 2)), basic({ color: '#e8d8ff' })), halo = new THREE.Mesh(keep(new THREE.TorusGeometry(1.35, .07, 6, 24)), basic({ color: '#ff3fb4' })); m.position.y = halo.position.y = 1; q.add(m, halo); q.userData.halo = halo; return q; } };
  let pegs = [], vents = [], gates = [], streaks = null;
  const flat = keep(new THREE.CircleGeometry(1, 28)); flat.rotateX(-Math.PI / 2); const hoop = keep(new THREE.RingGeometry(.8, 1, 32)); hoop.rotateX(-Math.PI / 2);
  function setup(duel) { for (const p of [...pegs, ...vents.flatMap(v => [v.pit, v.ring, v.fire]), ...gates]) group.remove(p); pegs = duel.pegs.map(p => { const m = (pegLook[p.look] || pegLook.bumper)(); m.scale.setScalar(p.r); group.add(m); return m; });
    vents = duel.vents.map(v => { const pit = new THREE.Mesh(flat, basic({ color: '#150c0c' })), ring = new THREE.Mesh(hoop, basic({ color: '#ff5a1f', transparent: true, opacity: .5, depthWrite: false })), fire = new THREE.Mesh(keep(new THREE.ConeGeometry(.85, 4.2, 9, 1, true)), basic({ color: '#ffb52e', transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide })); pit.position.set(v.u, .014, v.v); pit.scale.setScalar(v.r * .8); ring.position.set(v.u, .02, v.v); ring.scale.setScalar(v.r); fire.position.set(v.u, 2.1, v.v); fire.visible = false; group.add(pit, ring, fire); return { pit, ring, fire }; });
    gates = (duel.court.gates || []).map((q, i) => { const m = new THREE.Group(), a = new THREE.Mesh(keep(new THREE.IcosahedronGeometry(.5, 2)), basic({ color: i ? '#ffb347' : '#8fe9ff', transparent: true, opacity: .85 })), b = new THREE.Mesh(keep(new THREE.TorusGeometry(.8, .09, 8, 28)), basic({ color: i ? '#ff9130' : '#5ce1ff' })), c2 = new THREE.Mesh(keep(new THREE.TorusGeometry(.62, .05, 6, 24)), basic({ color: '#ffffff' })), base = new THREE.Mesh(hoop, basic({ color: i ? '#ff9130' : '#5ce1ff', transparent: true, opacity: .7, depthWrite: false })); b.rotation.x = Math.PI / 2; base.position.y = -1.1; base.scale.setScalar(.9); m.add(a, b, c2, base); m.position.set(q.u, 1.15, q.v); m.userData.c = c2; m.userData.b = b; group.add(m); return m; }); }

  // what floats in the air: fireflies, snow, sparks, leaves or confetti
  const N = calm ? 30 : 70, [how, tintOf] = T.bits, bits = new THREE.InstancedMesh(keep(how === 'blow' || how === 'confetti' ? new THREE.BoxGeometry(.22, .02, .13) : new THREE.IcosahedronGeometry(.07, 0)), basic({ color: how === 'confetti' ? '#ffffff' : tintOf }), N), bit = [...Array(N)].map((_, i) => ({ x: rand(-15, 15), y: rand(.5, 9), z: rand(-13, how === 'float' ? -5.4 : 6), n: i * 1.3, s: rand(.6, 1.3) })); bits.frustumCulled = false; group.add(bits);
  if (how === 'confetti') { const c = new THREE.Color(); bit.forEach((b, i) => bits.setColorAt(i, c.set(['#ffe14a', '#ff3fb4', '#33f0ff', '#5df05a', '#ffffff'][i % 5]))); }
  let party = 0;

  function update(t, dt, duel, tall) {
    for (const f of live) f(t, dt, duel);
    const mids = duel ? duel.goalMid : [0, 0]; reds.forEach((m, i) => { m.position.z = mids[i]; }); fives.forEach((m, i) => { m.position.z = mids[i]; }); redMat.emissiveIntensity = .4 + (calm ? 0 : .2 * Math.sin(t * 4));
    for (const m of words) { m.rotation.y = tall ? -Math.PI / 2 : 0; if (m.userData.q && duel?.court.slide) m.visible = false; }
    if (duel) { duel.pegs.forEach((p, i) => { const m = pegs[i]; if (!m) return; m.position.set(p.u, 0, p.v); const s = p.r * (1 + p.hit * .35); m.scale.setScalar(s); if (m.userData.roll) { m.userData.roll.position.y = 1; m.userData.roll.rotation.x = p.v / p.r; } if (m.userData.cap) m.userData.cap.material.color.set(p.hit > .1 ? '#ffffff' : '#ff3fb4'); if (m.userData.halo) { m.userData.halo.rotation.x = t * 2; m.userData.halo.rotation.y = t * 1.3; } });
      duel.vents.forEach((v, i) => { const o = vents[i]; if (!o) return; const warn = v.state === 'warn', on = v.state === 'on'; o.ring.material.opacity = on ? 1 : warn ? .55 + .45 * Math.sin(t * 22) : .28; o.ring.material.color.set(on ? '#fff3a0' : warn ? '#ffd24a' : '#ff5a1f'); o.pit.material.color.set(on ? '#ffb52e' : warn ? '#8a2a10' : '#150c0c'); o.fire.visible = on; if (on) { o.fire.scale.set(1 + Math.sin(t * 40) * .15, .7 + Math.random() * .5, 1 + Math.cos(t * 37) * .15); o.fire.rotation.y = t * 9; } });
      gates.forEach((m, i) => { m.userData.c.rotation.x = t * (i ? -3 : 3); m.userData.c.rotation.y = t * 2; m.userData.b.rotation.z = t * 2; m.scale.setScalar(1 + (calm ? 0 : Math.sin(t * 3 + i * 2) * .06)); }); }
    party = Math.max(0, party - dt); const wind = duel ? duel.wind : 0;
    bit.forEach((b, i) => { let x = b.x, y = b.y, z = b.z; const k = calm ? .3 : 1;
      if (how === 'float') { x += Math.sin(t * .5 + b.n) * k; y += Math.sin(t * .8 + b.n * 2) * .4 * k; z += Math.cos(t * .4 + b.n) * k; }
      else if (how === 'fall') { b.y -= dt * b.s * .9 * k; b.x += dt * .3 * Math.sin(t + b.n); if (b.y < 0) b.y = 9; y = b.y; }
      else if (how === 'rise') { b.y += dt * b.s * 1.1 * k; if (b.y > 9) b.y = 0; y = b.y; x += Math.sin(t * 1.3 + b.n) * .5; }
      else if (how === 'blow') { b.x += dt * b.s * .6; b.z += wind * dt * b.s * .8 + dt * .3 * Math.sin(t + b.n); if (b.z > 7) b.z = -13; if (b.z < -13) b.z = 7; if (b.x > 15) b.x = -15; y = b.y * .5 + Math.sin(t * 2 + b.n) * .3; z = b.z; x = b.x; }
      else if (how === 'confetti') { if (party > 0) { b.y -= dt * b.s * 2.4; if (b.y < 0) b.y = 9; } else b.y = Math.min(30, b.y + dt * 20); y = b.y; x += Math.sin(t * 2 + b.n) * .4; }
      O.position.set(x, y, z); O.rotation.set(how === 'blow' || how === 'confetti' ? t * 3 + b.n : 0, t * 2 + b.n, 0); O.scale.setScalar(how === 'float' ? .7 + .5 * Math.sin(t * 2 + b.n) : b.s); O.updateMatrix(); bits.setMatrixAt(i, O.matrix); }); bits.instanceMatrix.needsUpdate = true; }

  return { look: T, setup, update, cheer(secs = 3) { party = secs; }, dispose() { court.remove(group); bits.dispose(); } };
}
