// Vincenzo's World: the start screen of Pops' Packers football. Pops as a real gorilla on a little field in the forest, like the hosts of the other games.
// Once you press Start, football.js takes over with its 8-bit pictures.
import * as THREE from './lib/three.module.min.js';
import { Kit, Gorilla, cleanLook, at, box, loft, FURS } from './character.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), GREEN = '#24502f', GOLD = '#ffb612', WHITE = '#ffffff';

export function intro({ calm, look, pops, folk }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, .1, 120), own = [];
  scene.background = new THREE.Color('#9fd8ff'); scene.fog = new THREE.Fog('#bfe6ff', 24, 60);
  scene.add(new THREE.HemisphereLight('#f4fbff', '#5f8a55', 2.4)); const sun = new THREE.DirectionalLight('#ffe6bd', 2.2); sun.position.set(3, 8, 6); scene.add(sun);
  const k = new Kit();
  // the field: mown stripes, white lines, a green end zone and the gold goal posts
  for (let i = -9; i < 10; i++) k.add(box(1.5, .2, 30), i & 1 ? '#3f9b36' : '#48a83d', at(i * 1.5, -.1, 2));
  for (const z of [3.2, .8, -1.6]) k.add(box(28, .012, .09), WHITE, at(0, .006, z));
  for (let i = -18; i <= 18; i++) for (const z of [2, -.4]) k.add(box(.06, .012, .3), WHITE, at(i * .75, .007, z));
  k.add(box(28, .016, 2.2), GREEN, at(0, .004, -2.8)); for (const z of [-1.7, -3.9]) k.add(box(28, .02, .1), GOLD, at(0, .008, z));
  const post = (w, h, d, x, y, z) => k.add(box(w, h, d), GOLD, at(x, y, z));
  post(.16, 1.7, .16, 0, .85, -4.3); post(2.6, .13, .13, 0, 1.7, -4.3); for (const s of [-1, 1]) post(.11, 2, .11, s * 1.25, 2.7, -4.3);
  // the stand behind, hung with green and gold
  for (let r = 0; r < 3; r++) { k.add(box(13, .5 + r * .55, .9), '#a8784c', at(0, (.5 + r * .55) / 2, -5.4 - r * .9)); for (let i = -10; i <= 10; i++) k.add(box(.62, .22, .04), i + r & 1 ? GOLD : GREEN, at(i * .62, .36 + r * .55, -4.93 - r * .9)); }
  // pennants on poles, and the forest all around
  for (const s of [-1, 1]) for (const x of [3.4, 6.4]) { k.add(box(.08, 3.6, .08), '#8a5c3a', at(s * x, 1.8, -4.4)); k.add(new THREE.ConeGeometry(.3, 1, 3), x > 4 ? GREEN : GOLD, at(s * x + .5, 3.35, -4.4, 0, 0, -Math.PI / 2, [1, 1, .12])); }
  const leaf = ['#2f7d45', '#3f9a3c', '#276b3c', '#57ab45'];
  for (let i = 0; i < 26; i++) { const x = (i - 12.5) * 1.5 + Math.sin(i * 7) * .5, z = -10 - (i * 7 % 5) * 1.3; k.add(loft([[0, .32, .32], [4, .2, .2]], 6), '#6b4a34', at(x, 0, z)); k.add(new THREE.IcosahedronGeometry(1.5 + i % 3 * .35, 0), leaf[i % 4], at(x, 3.8 + i % 4 * .5, z, i, i * 2, 0)); }
  // a football: brown, with white laces
  const ball = new Kit().add(new THREE.IcosahedronGeometry(.19, 1), '#9a5422', at(0, 0, 0, 0, 0, 0, [1.5, 1, 1])).add(box(.2, .02, .04), WHITE, at(0, .19, 0)); for (const x of [-.06, 0, .06]) ball.add(box(.02, .025, .11), WHITE, at(x, .19, 0));
  const ground = k.mesh(), pigskin = ball.mesh(); own.push(ground, pigskin); scene.add(ground, pigskin);

  // ---------- the gorillas: Pops in front, you and a team mate at his sides, fans in the stand ----------
  const still = () => ({ v: V(), hn: V(), hp: V(), dn: V(), held: null, stride: 0, dist: () => 9, grounded: true });
  const shirt = l => cleanLook({ ...l, body: 'packers' });
  const cast = [
    { g: new Gorilla(scene, pops), p: V(0, .45, .5), yaw: Math.PI },
    { g: new Gorilla(scene, shirt(look)), p: V(-1.55, .45, -.5), yaw: Math.PI - .35 },
    { g: new Gorilla(scene, shirt(folk[0])), p: V(1.55, .45, -.5), yaw: Math.PI + .35 },
    ...folk.slice(1, 10).map((l, i) => ({ g: new Gorilla(scene, cleanLook({ ...l, fur: l.fur || FURS[i % FURS.length], hat: i % 3 ? 'cheese' : l.hat })), p: V((i - 4) * 1.25, .95 + (i & 1) * .55, -5.4 - (i & 1) * .9), yaw: Math.PI, n: i * 1.7 })),
  ];

  let t = 0;
  // fit Pops and friends into the part of the screen above the start card
  function fit(free, from) { const w = innerWidth || 800, h = innerHeight || 600, tan = Math.tan(camera.fov * Math.PI / 360), side = free < 150 && w > h; // a phone on its side: the card fills the middle, so Pops stands beside it
    const ppm = side ? Math.min(h / 4, Math.max(60, (w - 600) / 2) / 1.5) : Math.max(36, Math.min(free / 3.1, w / (w < h ? 4.3 : 6.4))), d = h / (2 * tan * ppm), x = side ? Math.max(62, (w - 600) / 4) : w / 2, y = side ? h * .6 : from + free * .6;
    camera.aspect = w / h; camera.position.set(0, .85 + d * .2, .5 + d); camera.lookAt(0, .85, .5); camera.setViewOffset(w, h, w / 2 - x, h / 2 - y, w, h); }
  function frame(dt, cardTop) { t += dt; const from = 66; fit(Math.max(0, cardTop - from - 6), from);
    const hop = calm ? 0 : 1;
    cast.forEach((c, i) => { const y = i > 2 ? Math.max(0, Math.sin(t * 5 + c.n)) * .18 * hop : 0, hands = i ? null : [-1, 1].map(s => ({ p: V(s < 0 ? -.42 : .62 + Math.sin(t * 7) * .12 * hop, s < 0 ? .52 : 1.5, s < 0 ? .98 : .7), y: V(0, 1, 0) }));
      c.g.update({ ...still(), p: V(c.p.x, c.p.y + y, c.p.z), faceYaw: c.yaw, hands, wave: i > 0 && (i < 3 || Math.sin(t * .9 + c.n) > .3) ? 1 : 0 }, dt); });
    pigskin.position.set(-.45, .66, 1.02); pigskin.rotation.set(0, .3, .25); }
  return { scene, camera, frame, dispose() { for (const c of cast) c.g.dispose(); for (const m of own) m.geometry.dispose(); } };
}
