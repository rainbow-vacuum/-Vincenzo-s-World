// Vincenzo's World: Gorilla Ping Pong, seen through your own gorilla's eyes. Beat two players, then the host, first to five points each.
// The paddle follows your finger or the mouse. Every shot is worked out in advance so that it clears the net and lands on the table,
// so the only way to lose a point is to miss the ball. A row of hits fills the bar, and a full bar makes the next hit a gorilla smash.
import * as THREE from './lib/three.module.min.js';
import { Kit, Arms, Gorilla, cleanLook, at, box, loft } from './character.js';
import { GAMES } from './games.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a), ease = (k, dt) => 1 - Math.exp(-k * dt);
const H = .72, LONG = 2.3, WIDE = 1.2, NET = .17, R = .055, G = 6, BOUNCE = .87; // table height, half length, half width, net height, ball size, a floaty gravity, how much a bounce keeps
const MINE = LONG + .15, YOURS = -LONG - .2; // the two planes where paddles meet the ball
const WIN = 5, FILL = 6; // points to win a match, hits to fill the smash bar
const LEVELS = [ // time: how long a shot takes to land, skill: how often it comes back, wide: how far to the sides it goes, reach: how far the paddle helps you
  { time: 1.12, skill: .8, wide: .5, reach: .52 }, { time: .98, skill: .85, wide: .75, reach: .45 }, { time: .86, skill: .89, wide: .95, reach: .39 }];
const GRIP = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(-1, 0, 0), V(0, 0, 1))), UNGRIP = GRIP.clone().invert(); // from a hand to the paddle it holds, and back
const HANDLE = V(0, -.27, 0), PALM = V(0, -.055, -.1);

export function plan(p, side, tx, want, time) { // the best shot from p to the other half. side: 1 lands on the player's half, -1 on the far half
  let best = null; const plane = side > 0 ? MINE : -YOURS, pz = p.z * side;
  for (let tz = .6; tz <= 2.05; tz += .12) for (let T = time; T < time + 1; T += .05) {
    const vz = (tz - pz) / T, vy = (H + R - p.y + .5 * G * T * T) / T, tn = -pz / vz, yn = p.y + vy * tn - .5 * G * tn * tn; if (yn < H + NET + R + .05) continue;
    const up = BOUNCE * (G * T - vy), t2 = (plane - tz) / vz, y = H + R + up * t2 - .5 * G * t2 * t2; if (y < H + .14 || y > 1.62) continue;
    const cost = Math.abs(y - 1.12) * .8 + (T - time) * 2 + Math.abs(tz - want) * .3; if (!best || cost < best.cost) best = { cost, T, v: V((tx - p.x) / T, vy, vz * side), at: V(tx + (tx - p.x) / T * t2, y, plane * side), t: T + t2 }; }
  return best || { T: 1.3, v: V((tx - p.x) / 1.3, (H + R - p.y + .5 * G * 1.69) / 1.3, (1.5 - pz) / 1.3 * side), at: V(tx, 1, plane * side), t: 1.9 }; }

function paddle(front, back) { const k = new Kit(), disc = r => new THREE.CylinderGeometry(r, r, 1, 18);
  k.add(disc(.19), '#d9a35c', at(0, 0, 0, Math.PI / 2, 0, 0, [1, .03, 1.06])); k.add(disc(.178), front, at(0, .004, -.017, Math.PI / 2, 0, 0, [1, .012, 1.06])); k.add(disc(.178), back, at(0, .004, .017, Math.PI / 2, 0, 0, [1, .012, 1.06]));
  k.add(box(.075, .26, .05), '#b9783a', at(0, -.29, 0)); k.add(box(.1, .06, .045), '#d9a35c', at(0, -.18, 0)); for (const y of [-.24, -.31, -.38]) k.add(box(.08, .022, .055), '#fff3cf', at(0, y, 0)); return k.mesh(); }
const sign = (text, w, h, bg, ink) => { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = ink; x.lineWidth = 14; x.strokeRect(16, 16, c.width - 32, c.height - 32); let px = c.height * .55; do x.font = `900 ${px}px Grandstander, system-ui, sans-serif`; while (x.measureText(text).width > 900 && (px -= 4)); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 512, c.height * .54); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export function create(kit) {
  const { el, calm } = kit, game = GAMES.find(g => g.id === 'pingpong'), boss = cleanLook(game?.host), own = []; // own: what this game made and has to clean up
  const keep = o => { own.push(o); return o; }, basic = o => keep(new THREE.MeshBasicMaterial(o));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(74, 1, .05, 200); scene.background = new THREE.Color('#9fd8ee'); scene.fog = new THREE.Fog('#bfe3ea', 16, 60);
  scene.add(new THREE.HemisphereLight('#eef6ff', '#8a8a5c', 2.4)); const sun = new THREE.DirectionalLight('#ffedc6', 2.4); sun.position.set(5, 9, 6); scene.add(sun);
  const people = (() => { try { const a = kit.mix(6, [boss.name]); return (Array.isArray(a) ? a : []).map(o => cleanLook(o?.look || o)); } catch { return []; } })();
  while (people.length < 6) people.push(cleanLook({ name: ['Coco', 'Mango', 'Kiwi', 'Bongo', 'Peaches', 'Moss'][people.length], fur: ['#ff8a1f', '#ffd21f', '#9be22d', '#9a4dff', '#ff4fa3', '#19c3e6'][people.length] }));
  const rivals = [people[0], people[1], boss], crowdLooks = people.slice(2);

  // ---------- the place: a plank deck high in the trees ----------
  { const k = new Kit(); for (let i = 0; i < 18; i++) k.add(box(.66, .12, 13), i % 2 ? '#c4975a' : '#d3a96c', at((i - 8.5) * .68, -.06, 0));
    for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) k.add(new THREE.CylinderGeometry(.09, .11, 1.05, 6), '#8a6a48', at(s * 6, .5, -6 + i * 1.7)); k.add(box(.14, .12, 12.6), '#d8a63e', at(s * 6, 1.05, 0)); k.add(box(.1, .1, 12.6), '#a9764a', at(s * 6, .58, 0)); }
    for (let i = 0; i < 8; i++) k.add(new THREE.CylinderGeometry(.09, .11, 1.05, 6), '#8a6a48', at(-6 + i * 1.71, .5, -6.2)); k.add(box(12.2, .12, .14), '#d8a63e', at(0, 1.05, -6.2)); k.add(box(12.2, .1, .1), '#a9764a', at(0, .58, -6.2));
    // the table
    k.add(box(WIDE * 2, .07, LONG * 2), '#12715f', at(0, H - .035, 0)); k.add(box(WIDE * 2 + .05, .05, LONG * 2 + .05), '#0b4b40', at(0, H - .06, 0)); const line = (w, d, x, z) => k.add(box(w, .006, d), '#fff8e4', at(x, H + .002, z)); for (const s of [-1, 1]) { line(.05, LONG * 2, s * (WIDE - .025), 0); line(WIDE * 2, .05, 0, s * (LONG - .025)); for (const z of [-1.7, 1.7]) k.add(loft([[0, .1, .1], [H - .08, .14, .14]], 7), '#9c6b45', at(s * .85, 0, z)); } line(.025, LONG * 2, 0, 0);
    for (const s of [-1, 1]) k.add(box(.05, NET + .08, .05), '#d8a63e', at(s * (WIDE + .06), H + NET / 2, 0)); k.add(box(WIDE * 2 + .12, .03, .02), '#fff8e4', at(0, H + NET, 0));
    // tall trees and leafy crowns all round
    const G1 = ['#4f9d4c', '#66b354', '#82c561', '#3f8a4b']; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + (i % 3) * .06, r = 10.5 + (i * 7 % 5) * 2.3, x = Math.cos(a) * r, z = Math.sin(a) * r - 1, h = 3.5 + (i * 5 % 7) * .8; k.add(loft([[-9, .75, .75], [h, .42, .42]], 7), i % 2 ? '#96573f' : '#a9764a', at(x, 0, z)); for (let j = 0; j < 4; j++) k.add(new THREE.IcosahedronGeometry(1.5 + (j + i) % 3 * .45, 0), G1[(i + j) % 4], at(x + Math.cos(j * 2.1 + i) * 1.4, h + .4 + (j % 2) * 1.1, z + Math.sin(j * 2.1 + i) * 1.4, i, j, 0, [1, .75, 1])); }
    for (let i = 0; i < 20; i++) k.add(new THREE.IcosahedronGeometry(3 + i % 3, 0), G1[i % 4], at(Math.cos(i * .314) * 15, -4.5, Math.sin(i * .314) * 15, i, 0, 0, [1, .6, 1]));
    // a pile of bananas on a crate at each side of the far end
    for (const s of [-1, 1]) { k.add(box(.9, .6, .7), '#b9783a', at(s * 3.4, .3, -4.4, 0, s * .3)); for (let i = 0; i < 9; i++) k.add(new THREE.TorusGeometry(.17, .05, 5, 6, 2.2), i % 2 ? '#ffd21f' : '#ffe15a', at(s * 3.4 + (i % 3 - 1) * .24, .66 + (i / 3 | 0) * .09, -4.4 + (i % 2) * .16, 1.2, i, 0)); }
    for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(.08, .1, 4.2, 6), '#8a6a48', at(s * 3.1, 2.1, -6.1)); scene.add(k.mesh());
    const net = new THREE.Mesh(keep(new THREE.PlaneGeometry(WIDE * 2 + .1, NET)), basic({ color: '#ffffff', transparent: true, opacity: .38, side: THREE.DoubleSide, depthWrite: false })); net.position.set(0, H + NET / 2, 0); scene.add(net);
    const banner = new THREE.Mesh(keep(new THREE.PlaneGeometry(6.1, 1.05)), basic({ map: keep(sign('Gorilla Ping Pong', 6.1, 1.05, '#ff5a36', '#fff3cf')) })); banner.position.set(0, 3.55, -6.05); scene.add(banner);
    const wire = new Kit(), C = ['#ffd21f', '#ff4fa3', '#5df05a', '#19c3e6']; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const t = i / 8, y = 3.4 - Math.sin(t * 3.14) * .7; wire.add(new THREE.OctahedronGeometry(.1), C[i % 4], at(s * (3.1 + t * 2.9), y, -6 + t * 9)); } scene.add(wire.mesh()); }

  // ---------- players ----------
  const still = () => ({ v: V(), hn: V(), hp: V(), dn: V(), held: null, stride: 0, dist: () => 9, grounded: true });
  const crowd = crowdLooks.map((l, i) => { const g = new Gorilla(scene, l), s = i % 2 ? 1 : -1; return { g, p: V(s * (3.9 + (i > 1 ? .5 : 0)), .45, i > 1 ? -.9 : -2.7), up: 0, n: i * 1.7 }; });
  const rival = { g: null, x: .45, blade: V(0, 1.05, YOURS), goal: V(0, 1.05, YOURS), swing: 0, happy: 0, bat: paddle('#1f66b8', '#26262e') }; scene.add(rival.bat);
  const look = kit.look, arms = new Arms(scene, look, true), bat = paddle('#e8362c', '#e8362c'); scene.add(bat);
  const me = { goal: V(.3, 1.05, MINE), p: V(.3, 1.05, MINE), v: V(), old: V(.3, 1.05, MINE), swing: 0, q: new THREE.Quaternion(), left: V(-.4, .6, 2.8) };

  // ---------- ball, its shadow, the ring that shows where it is going, sparks ----------
  const ballMat = basic({ color: '#ff8a1f' }), ball = new THREE.Mesh(keep(new THREE.IcosahedronGeometry(R, 2)), ballMat); scene.add(ball);
  const rim = new THREE.Mesh(ball.geometry, basic({ color: '#7a3300', side: THREE.BackSide })); rim.scale.setScalar(1.16); ball.add(rim);
  const flat = keep(new THREE.CircleGeometry(1, 20)); flat.rotateX(-Math.PI / 2); const shade = new THREE.Mesh(flat, basic({ color: '#06251f', transparent: true, opacity: .45, depthWrite: false })); scene.add(shade);
  const ring = new THREE.Mesh(keep(new THREE.RingGeometry(.8, 1, 28)), basic({ color: '#fff36b', transparent: true, opacity: 0, depthWrite: false, depthTest: false })); scene.add(ring);
  const tail = [...Array(9)].map((_, i) => { const m = new THREE.Mesh(ball.geometry, basic({ color: '#ffd21f', transparent: true, opacity: .5 - i * .05, depthWrite: false })); m.visible = false; scene.add(m); return m; });
  const bits = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(.07, .07, .015)), keep(new THREE.MeshBasicMaterial()), 70), bit = [...Array(70)].map((_, i) => { bits.setColorAt(i, new THREE.Color(['#ffd21f', '#ff4fa3', '#5df05a', '#19c3e6', '#ffffff'][i % 5])); return { p: V(0, -99, 0), v: V(), life: 0 }; }), O = new THREE.Object3D(); bits.frustumCulled = false; scene.add(bits); let nextBit = 0;
  const burst = (p, n, k = 1) => { for (let i = 0; i < (calm ? n >> 1 : n); i++) { const b = bit[nextBit++ % bit.length]; b.p.copy(p); b.v.set(rand(-1, 1), rand(.4, 2), rand(-1, 1)).multiplyScalar(1.6 * k); b.life = rand(.6, 1.3) * k; } };

  // ---------- sound, all made in code ----------
  const tone = (f0, f1, dur, vol, type = 'triangle', wait = 0) => { const ac = kit.sound(); if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + wait; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur); };
  const tock = () => tone(900, 620, .06, .2), pock = k => { tone(520 + k * 140, 260, .09, .28); tone(1500, 900, .03, .08, 'square'); }, hoot = () => [0, .16, .32].forEach((w, i) => tone(260 + i * 40, 420 + i * 60, .13, .13, 'sine', w)), cheer = () => [523, 659, 784].forEach((f, i) => tone(f, f, .2, .12, 'triangle', i * .08)), aww = () => tone(330, 200, .4, .1, 'sine'), boom = () => { tone(180, 45, .35, .35); tone(700, 1900, .25, .08, 'sawtooth'); };

  // ---------- rules ----------
  let round = 0, mine = 0, theirs = 0, stars = 0, losses = 0, phase = 'card', next = 'match', wait = 0, serves = 0, hits = 0, best = 0, power = 0, hot = false, t = 0, clock = 0, kick = 0, sayT = 0, shot = null, last = 0, gone = false; // phase: card, hold (your serve), ready (their serve), rally, over
  const vel = V(), pos = ball.position, L = () => { const l = LEVELS[round], soft = clamp(theirs - mine, 0, 3) * .06 + Math.min(losses, 3) * .04; return { ...l, skill: l.skill - soft, reach: l.reach + soft * .5, time: l.time + soft * .4 }; }, // a little easier when you are behind
     who = () => rivals[round].name || 'Gorilla';
  const say = (s, secs = 1.5) => { el.say.textContent = s; el.say.classList.add('on'); sayT = secs; };
  const score = () => { el.stars.textContent = `You ${mine} : ${theirs} ${who()}`; el.tries.textContent = `Match ${round + 1} of 3`; el.bar.style.width = `${Math.min(1, power / FILL) * 100}%`; };
  function meet() { rival.g?.dispose(); rival.g = new Gorilla(scene, rivals[round]); rival.happy = 0; score(); }
  function match() { mine = theirs = serves = 0; power = 0; hot = false; me.goal.set(.3, 1.05, MINE); meet(); point(); }
  function point() { hits = 0; shot = null; vel.set(0, 0, 0); ring.material.opacity = 0; const my = serves++ % 2 === 0; phase = my ? 'hold' : 'ready'; wait = my ? 0 : 1.5; if (my) say(serves === 1 ? 'Tap to serve!' : 'Your serve! Tap', 60); else say(`${who()} serves. Get ready!`); }
  function strike(side, p, tx, want, time) { shot = plan(p, side, tx, want, time); shot.side = side; shot.landed = false; shot.age = 0; pos.copy(p); vel.copy(shot.v); phase = 'rally'; }
  function serve() { if (phase !== 'hold') return; sayT = 0; el.say.classList.remove('on'); me.swing = 1; pock(0); strike(-1, pos.clone(), clamp(me.p.x * .6 + rand(-.2, .2), -.9, .9), 1.5, 1.05); answer(0); }
  function answer(edge) { // will the other player reach this shot?
    const far = Math.abs(shot.at.x - rival.blade.x), chance = L().skill - edge - Math.max(0, far - .7) * .16 - Math.min(.2, hits * .012) + (hits < 2 ? .15 : 0); shot.miss = Math.random() > chance; rival.goal.set(clamp(shot.at.x + (shot.miss ? (shot.at.x > rival.blade.x ? -.55 : .55) : 0), -1.7, 1.7), clamp(shot.at.y, .8, 1.6), YOURS); }
  function hit() { // your paddle meets the ball
    const big = hot, fast = !big && me.v.length() > 3.4; hits++; best = Math.max(best, hits); me.swing = 1; const tx = clamp(me.p.x * .35 + clamp(me.v.x * .2, -.8, .8) + (me.p.x - pos.x) * -1.2 + rand(-.25, .25), -1.02, 1.02);
    if (big) { hot = false; power = 0; boom(); hoot(); kick = calm ? 0 : 1; say('GORILLA SMASH!', 1.2); burst(pos, 26, 1.2); } else { power = Math.min(FILL, power + 1); pock(Math.min(6, hits)); burst(pos, fast ? 9 : 4, .6); if (fast) say('Power hit!', .8); else if (hits % 5 === 0) say(`${hits} in a row!`, 1); if (power >= FILL) { hot = true; say('Smash ready! Hit it!', 1.4); tone(420, 1260, .3, .12); } }
    strike(-1, pos.clone(), tx, 1.75, big ? .5 : fast ? .7 : .95); shot.big = big; answer(big ? .9 : fast ? .2 : 0); score(); }
  function reply() { rival.swing = 1; tock(); pock(1); strike(1, pos.clone(), rand(-1, 1) * L().wide, 1.45, Math.max(.7, L().time - Math.min(.12, hits * .01))); }
  function award(my) { phase = 'over'; wait = 1.7; ring.material.opacity = 0; if (my) { mine++; cheer(); burst(V(0, 1.5, .4), 30); say(['Your point!', 'Bananas!', 'Nice one!', 'What a shot!'][mine % 4]); for (const c of crowd) c.up = 1.6; } else { theirs++; aww(); rival.happy = 1.5; say(theirs === WIN ? 'So close!' : ['Good try!', 'Almost!', 'You will get the next one!'][theirs % 3]); } score(); }
  function settle() { // after a point: play on, or finish the match
    if (mine < WIN && theirs < WIN) return point(); phase = 'card'; el.say.classList.remove('on');
    if (theirs >= WIN) { losses++; next = 'match'; return el.card(`${who()} won this one`, `It was ${mine} to ${theirs}. Watch the yellow ring: put your paddle there!`, 'Rematch'); }
    stars += theirs <= 1 ? 3 : theirs <= 3 ? 2 : 1; hoot(); burst(V(0, 1.6, .6), 40, 1.3); for (const c of crowd) c.up = 5;
    if (round < 2) { const old = who(); round++; next = 'match'; return el.card(`You beat ${old}!`, round === 2 ? `Now the final, against ${who()}. The ball is faster!` : `Next up is ${who()}.`, 'Next match'); }
    next = 'again'; say('Ping pong champion!', 3); kit.done({ stars, of: 9, tries: losses + 1, text: `You beat all three players, with ${stars} of 9 stars. Longest rally: ${best} hits.` }); }

  // ---------- controls: the paddle stays right by the finger or the mouse ----------
  let keyed = false, span = 1, follow = .3; const ray = V();
  function aim(e) { if (e.target?.id !== 'view' || gone || phase === 'card') return; keyed = false; const x = clamp(e.clientX / innerWidth * 2 - 1, -1, 1), y = 1 - (e.clientY - (e.pointerType === 'touch' ? Math.min(90, innerHeight * .13) : 0)) / innerHeight * 2; me.goal.x = clamp(x * span / (1 - follow), -1.6, 1.6);
    ray.set(0, y, .5).unproject(camera).sub(camera.position); me.goal.y = clamp(camera.position.y + ray.y / ray.z * (MINE - camera.position.z), .78, 1.75); }
  addEventListener('pointerdown', aim, true); addEventListener('pointermove', aim, true);
  function resize(a) { camera.aspect = a; const tall = a < 1; camera.fov = tall ? 80 : 72; camera.userData.home = tall ? V(0, 1.95, 4.05) : V(0, 1.62, 3.4); camera.position.copy(camera.userData.home); camera.lookAt(0, tall ? .82 : .74, tall ? -.6 : -.9); camera.userData.q = camera.quaternion.clone(); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    ray.set(1, 0, .5).unproject(camera).sub(camera.position); span = Math.abs(ray.x / ray.z * (MINE - camera.position.z)); follow = clamp(1 - span * .95 / 1.45, .25, .8); }
  resize(1.6);

  const hold = (blade, q, out) => out.copy(HANDLE).applyQuaternion(q).add(blade).sub(ray.copy(PALM).applyQuaternion(q.clone().multiply(UNGRIP))); // where a hand goes to hold a paddle
  function drawMe(dt) { me.swing = Math.max(0, me.swing - dt * 4.2); const s = Math.sin(me.swing * Math.PI), eye = camera.position, blade = me.p.clone(); blade.z -= s * .28; blade.y += s * .05;
    me.q.setFromEuler(new THREE.Euler(-.12 - s * .5, clamp(-me.v.x * .06, -.4, .4), clamp(-(me.p.x - eye.x) * .5 - .12, -.7, .5), 'YXZ')); bat.position.copy(blade); bat.quaternion.copy(me.q); bat.scale.setScalar(hot && !calm ? 1.1 + Math.sin(t * 12) * .05 : hot ? 1.12 : 1);
    const [l, r] = arms.list, hand = hold(blade, me.q, V()), sh = side => V(eye.x + side * .44, eye.y - (camera.aspect < 1 ? 1 : .56), Math.min(eye.z + .1, MINE + 1.05)); r.hand.position.copy(hand); r.hand.quaternion.copy(me.q).multiply(UNGRIP); r.pose(.95); arms.reach(r, sh(1), V(0, .01, .15).applyQuaternion(r.hand.quaternion).add(hand), V(.8, -.7, .2));
    const near = phase === 'hold', goal = V(eye.x - Math.min(.42, span * .55), near ? .93 : .74, near ? MINE - .05 : MINE + .25); me.left.lerp(goal, ease(10, dt)); l.hand.position.copy(me.left); l.hand.quaternion.setFromEuler(new THREE.Euler(near ? .15 : -.2, -.25, near ? Math.PI : .2)); l.pose(near ? .25 : .4); arms.reach(l, sh(-1), V(0, .01, .15).applyQuaternion(l.hand.quaternion).add(me.left), V(-.8, -.7, .2)); }
  function drawRival(dt) { const r = rival, g = r.g; if (!g) return; r.swing = Math.max(0, r.swing - dt * 4); r.happy = Math.max(0, r.happy - dt); if (phase !== 'rally' || shot?.side > 0) r.goal.set(0, 1.05, YOURS); // back to the middle after each shot
    const step = (phase === 'rally' && shot?.side < 0 ? 3.6 : 1.6) * dt, d = r.goal.clone().sub(r.blade); r.blade.add(d.clampLength(0, step)); r.x += (r.blade.x + .42 - r.x) * ease(9, dt); const s = Math.sin(r.swing * Math.PI), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.1 - s * .5, Math.PI, -.1, 'YXZ')), b = r.blade.clone(); b.z += s * .28;
    const joy = r.happy > 0; g.update({ ...still(), p: V(r.x, .72 + (joy && !calm ? Math.abs(Math.sin(t * 9)) * .16 : 0), YOURS - .55), faceYaw: Math.PI, wave: joy ? 1 : 0, hands: joy ? null : [{ p: V(r.x + .5, H + .06, -LONG + .02), y: V(0, 1, 0) }, { p: hold(b, q, V()), y: V(-1, 0, 0) }] }, dt);
    const h = g.h[1]; r.bat.quaternion.copy(h.q).multiply(GRIP); r.bat.position.copy(PALM).applyQuaternion(h.q).add(h.at).sub(ray.copy(HANDLE).applyQuaternion(r.bat.quaternion)); }

  function step(dt) { // the ball, in small steps
    if (phase !== 'rally' && !(phase === 'over' && pos.y > -3)) return; const z = pos.z; vel.y -= G * dt; pos.addScaledVector(vel, dt);
    if (vel.y < 0 && pos.y < H + R && pos.y > H - .12 && Math.abs(pos.x) < WIDE + R && Math.abs(pos.z) < LONG + R) { pos.y = H + R; vel.y *= -BOUNCE; tock(); if (shot) shot.landed = true; } else if (vel.y < 0 && pos.y < R && Math.abs(pos.x) < 6 && pos.z < 6) { pos.y = R; vel.y *= -.7; vel.x *= .8; vel.z *= .8; if (vel.y > .5) tock(); }
    if (phase !== 'rally') return; shot.age += dt;
    if (shot.side > 0) { if (pos.z >= MINE - .02 && pos.z < MINE + .32 && Math.hypot(me.p.x - pos.x, (me.p.y - pos.y) * .85) < L().reach) return hit(); if (pos.z > MINE + .5) award(false); }
    else { if (z > YOURS && pos.z <= YOURS) { if (!shot.miss) return reply(); rival.swing = 1; } if (pos.z < YOURS - .5) award(true); } }

  function frame(dt, inp) { t += dt; dt = Math.min(dt, .05); if (sayT > 0 && (sayT -= dt) <= 0) el.say.classList.remove('on');
    if (inp.steer || inp.lift) keyed = true; if (keyed) { me.goal.x = clamp(me.goal.x + inp.steer * 3 * dt, -1.6, 1.6); me.goal.y = clamp(me.goal.y + inp.lift * 2 * dt, .78, 1.75); }
    const want = me.goal.clone(); if (phase === 'rally' && shot.side > 0 && shot.at.z - pos.z < 1.1) { const d = Math.hypot(want.x - shot.at.x, want.y - shot.at.y); if (d < L().reach) want.lerp(shot.at, .75); } // close enough: the paddle helps you the last bit
    me.old.copy(me.p); me.p.lerp(want, ease(26, dt)); if (dt > 0) me.v.lerp(want.copy(me.p).sub(me.old).divideScalar(dt), ease(18, dt));
    kick = Math.max(0, kick - dt * 3); camera.position.copy(camera.userData.home); camera.position.x = me.p.x * follow; if (!calm) { camera.position.y += Math.sin(t * 1.6) * .008; if (kick) camera.position.add(V(rand(-1, 1), rand(-1, 1), 0).multiplyScalar(kick * .03)); } camera.quaternion.copy(camera.userData.q); camera.updateMatrixWorld(true);
    if (phase === 'ready' && (wait -= dt) <= 0) { rival.swing = 1; pock(0); strike(1, V(rival.blade.x, 1.05, YOURS + .1), rand(-.8, .8) * L().wide, 1.4, L().time + .12); }
    if (phase === 'over' && (wait -= dt) <= 0) settle();
    clock += dt; while (clock >= 1 / 240) { step(1 / 240); clock -= 1 / 240; }
    drawMe(dt); drawRival(dt); if (phase === 'hold') pos.copy(me.left).add(V(0, .1 + (calm ? 0 : Math.abs(Math.sin(t * 3)) * .1), -.04)); if (phase === 'ready') pos.copy(rival.blade).add(V(.3, .02, .16)); if (phase === 'card') pos.y = -9;
    for (const c of crowd) { c.up = Math.max(0, c.up - dt); const y = c.up && !calm ? Math.abs(Math.sin(t * 8 + c.n)) * .22 : 0; c.g.update({ ...still(), p: c.p.clone().setY(c.p.y + y), wave: c.up > 0 ? 1 : 0, faceYaw: Math.atan2(c.p.x, c.p.z - clamp(pos.z, -2, 2)) }, dt); }
    ballMat.color.set(shot?.big && phase === 'rally' ? '#fff36b' : '#ff8a1f'); const over = Math.abs(pos.x) < WIDE && Math.abs(pos.z) < LONG && pos.y > H; shade.position.set(pos.x, over ? H + .008 : .01, pos.z); shade.scale.setScalar(R * (1 + clamp(pos.y - shade.position.y, 0, 2) * .5)); shade.visible = pos.y > 0 && Math.abs(pos.z) < 6;
    const coming = phase === 'rally' && shot.side > 0, left = coming ? clamp(shot.t - shot.age, 0, 2) : 0; ring.material.opacity += ((coming ? [.95, .7, .5][round] : 0) - ring.material.opacity) * ease(14, dt); if (coming) { ring.position.copy(shot.at); ring.scale.setScalar(.13 + left * .16); }
    const trail = phase === 'rally' && shot.big; for (let i = tail.length - 1; i > 0; i--) tail[i].position.copy(tail[i - 1].position); tail[0].position.copy(pos); tail.forEach((m, i) => { m.visible = !!trail && shot.age > .02 * (i + 1); m.scale.setScalar(1.5 - i * .12); });
    bit.forEach((b, i) => { if (b.life > 0) { b.life -= dt; b.v.y -= 3.2 * dt; b.p.addScaledVector(b.v, dt); } O.position.copy(b.p); O.rotation.set(t * 5 + i, t * 4 + i * 2, 0); O.scale.setScalar(b.life > 0 ? Math.min(1, b.life * 3) : 0); O.updateMatrix(); bits.setMatrixAt(i, O.matrix); }); bits.instanceMatrix.needsUpdate = true; }

  meet(); pos.y = -9;
  return { scene, camera, frame, resize, stick: '', intro: ['Gorilla Ping Pong', `You are holding the paddle! Beat ${rivals[0].name || 'a gorilla'} and ${rivals[1].name || 'another gorilla'}, then ${boss.name || 'the champion'} in the final. First to ${WIN} points wins.`],
    go() { if (next === 'again') { round = stars = losses = best = 0; } next = 'match'; match(); },
    point() { serve(); }, key(e) { if (e.code !== 'Space') return false; serve(); return true; },
    get state() { return { phase, round, mine, theirs, hits, hot, shot, pos, me, rival, stars }; },
    dispose() { gone = true; removeEventListener('pointerdown', aim, true); removeEventListener('pointermove', aim, true); el.say.classList.remove('on'); el.bar.style.width = '0'; el.stars.textContent = el.tries.textContent = ''; rival.g?.dispose(); for (const c of crowd) c.g.dispose(); arms.dispose(); bits.dispose(); scene.traverse(o => o.geometry?.dispose()); for (const o of own) o.dispose?.(); } };
}
