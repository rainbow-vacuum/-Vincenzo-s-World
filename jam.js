// Jammin' with Erin: a little plank stage with a gorilla band. Tap a gorilla and they play; tap the button under them to change what they play.
// The song can be saved as the background music of the whole forest. The sounds and parts: jam-music.js.
import * as THREE from './lib/three.module.min.js';
import { Kit, at, box, loft, Gorilla, ERIN } from './character.js';
import { BAND, VIBES, BY, Synth, Loop, load, save, hasSong } from './jam-music.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const PINK = '#ff5fae', BLUSH = '#ffc2dd', GREEN = '#3fc46a', MINT = '#b9f5c4', CREAM = '#fff6e2', DARK = '#26262e', WOOD = '#c98a52', GOLD = '#ffd23f';
const TINT = { erin: PINK, drums: GREEN, bass: PINK, guitar: GREEN, keys: PINK, xylo: GREEN, flute: PINK, bongos: GREEN };
// where each player stands [x, height of their riser, z]: two rows on a wide screen, three rows on a tall one
const WIDE = { drums: [-1.25, 1.15, -2.5], keys: [1.25, 1.15, -2.5], xylo: [-3.75, 1.15, -2.5], bongos: [3.75, 1.15, -2.5], flute: [-3.75, 0, 0], erin: [-1.25, 0, .25], guitar: [1.25, 0, 0], bass: [3.75, 0, 0] };
const TALL = { xylo: [-2.15, 2.9, -4.6], drums: [0, 2.9, -4.6], keys: [2.15, 2.9, -4.6], flute: [-1.15, 1.4, -2.3], bongos: [1.15, 1.4, -2.3], guitar: [-2.15, 0, 0], erin: [0, 0, .2], bass: [2.15, 0, 0] };

// a phone held sideways is too short for two rows, so everybody stands in one
const LINE = Object.fromEntries(['flute', 'xylo', 'drums', 'guitar', 'erin', 'bass', 'keys', 'bongos'].map((id, i) => [id, [(i - 3.5) * 2.2, 0, 0]]));

// ---------- instruments, built around a player who stands at 0 and faces +z ----------
function instrument(id) { const k = new Kit(), leg = (x, z, h) => k.add(cyl(.035, .035, h, 6), '#8f99a6', at(x, h / 2, z));
  if (id === 'drums') { k.add(cyl(.38, .38, .34, 14), PINK, at(0, .4, .92, 1.571)); k.add(cyl(.3, .3, .36, 14), CREAM, at(0, .4, .92, 1.571)); for (const s of [-1, 1]) { k.add(cyl(.25, .25, .2, 12), GREEN, at(s * .42, .58, .68, .2)); k.add(cyl(.255, .255, .03, 12), CREAM, at(s * .42, .695, .7, .2)); leg(s * .42, .68, .5); leg(s * .78, .6, 1); k.add(cyl(.27, .27, .025, 14), GOLD, at(s * .78, 1.03, .6, .18, 0, s * -.18)); } }
  if (id === 'keys') { k.add(box(1.25, .12, .42), DARK, at(0, .56, .68)); k.add(box(1.14, .03, .26), CREAM, at(0, .63, .63)); for (let i = 0; i < 9; i++) if (i % 3 !== 2) k.add(box(.06, .03, .15), DARK, at(-.48 + i * .12, .655, .69)); k.add(box(1.25, .05, .08), PINK, at(0, .64, .85)); for (const s of [-1, 1]) k.add(box(.07, .56, .07), '#8f99a6', at(s * .42, .27, .68, 0, 0, s * .22)); }
  if (id === 'xylo') { ['#ff5a4a', '#ff9a3d', '#ffd23f', '#8fd14a', '#2fb5a8', '#3f9bff', '#9a6bff', PINK].forEach((c, i) => k.add(box(.13, .05, .58 - i * .034), c, at(-.54 + i * .155, .6, .75))); for (const z of [.6, .9]) k.add(box(1.3, .07, .06), WOOD, at(0, .545, z)); for (const s of [-1, 1]) leg(s * .55, .75, .54); }
  if (id === 'bongos') for (const [s, r] of [[-1, .25], [1, .2]]) { k.add(loft([[.12, r * .65, r * .65], [.5, r, r], [.68, r * .92, r * .92]], 12), s < 0 ? PINK : '#ff8fc8', at(s * .25, 0, .68)); k.add(cyl(r * .95, r * .95, .04, 12), CREAM, at(s * .25, .7, .68)); leg(s * .25, .68, .14); }
  if (id === 'erin') { k.add(cyl(.22, .26, .06, 12), DARK, at(0, .03, .78)); k.add(cyl(.025, .025, 1.02, 6), '#c9d2dc', at(0, .53, .74, -.08)); k.add(ball(.1, 1), DARK, at(0, 1.08, .68)); k.add(cyl(.06, .06, .06, 10), PINK, at(0, .99, .7)); }
  return k.p.length ? k.mesh() : null; }
function held(id) { const k = new Kit(); // the ones they carry
  if (id === 'guitar' || id === 'bass') { const c = id === 'bass' ? PINK : GREEN, e = id === 'bass' ? GREEN : PINK, long = id === 'bass' ? 1.05 : .82; k.add(cyl(.27, .27, .14, 14), c, at(0, 0, 0, 1.571)); k.add(cyl(.2, .2, .14, 14), c, at(.25, .1, 0, 1.571)); k.add(cyl(.09, .09, .16, 10), id === 'bass' ? CREAM : DARK, at(.1, .04, 0, 1.571)); k.add(box(long, .085, .06), '#7a4a26', at(.3 + long / 2, .12 + long * .19, .02, 0, 0, .37)); k.add(box(.2, .17, .08), e, at(.34 + long * .96, .14 + long * .375, .02, 0, 0, .37)); k.add(box(.06, .16, .16), e, at(-.12, -.04, 0, 0, 0, .37)); }
  if (id === 'flute') { k.add(cyl(.045, .045, .86, 8), '#dfe6ee', at(0, 0, 0, 0, 0, 1.571)); for (let i = 0; i < 5; i++) k.add(ball(.032), GOLD, at(-.22 + i * .12, .046, .015)); k.add(cyl(.055, .055, .06, 8), PINK, at(.4, 0, 0, 0, 0, 1.571)); }
  return k.p.length ? k.mesh() : null; }
const stick = color => { const k = new Kit(); k.add(cyl(.02, .02, .42, 5), '#e8c38a', at(0, -.1, .14, 1.0)); k.add(ball(.06, 1), color, at(0, -.21, .31)); return k.mesh(); };
// where their two hands go. a: the hand on the player's left of the picture, b: the other one. hit: 1 just after a note, fading to 0
const HANDS = {
  drums: (s, hit, side) => [s * .44, .8 + (side ? -.2 : .14) * hit, .55], keys: (s, hit, side, t) => [s * .28 + Math.sin(t * 3 + s) * .08 * side, .72 - .07 * hit * side, .55], xylo: (s, hit, side, t) => [s * .32 + Math.sin(t * 5 + s * 2) * .14 * hit, .9 - .16 * hit * side, .55],
  bongos: (s, hit, side) => [s * .25, .86 - .14 * hit * side, .62], erin: (s, hit, side, t, on) => s < 0 ? [-.1, .92, .6] : [.62, on ? 1.15 + Math.sin(t * 5) * .16 : .5, .25],
  guitar: (s, hit) => s < 0 ? [-.18, .62 + Math.sin(hit * 9) * .09 * hit, .5] : [.55, .86, .4], bass: (s, hit) => s < 0 ? [-.18, .62 - .08 * hit, .5] : [.62, .9, .4], flute: (s, hit) => [s * .22, 1.02 + .02 * hit, .55],
};

function words(text, w, h, size, color, edge) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.font = `900 ${size}px Grandstander, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .24; x.strokeStyle = edge; x.strokeText(text, w / 2, h / 2, w - 40); x.fillStyle = color; x.fillText(text, w / 2, h / 2, w - 40); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export function create({ sound, el, done, mix, calm }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, .1, 200); scene.background = new THREE.Color('#2c1f4a'); scene.fog = new THREE.Fog('#2c1f4a', 40, 90);
  scene.add(new THREE.HemisphereLight('#fff0f8', '#4a6a4a', 2.1)); const sun = new THREE.DirectionalLight('#fff4e0', 1.7); sun.position.set(-4, 9, 8); scene.add(sun);
  const flat = () => new THREE.MeshBasicMaterial({ vertexColors: true });
  // ---------- the clearing: grass, trees, a moon, strings of pink and green lights ----------
  { const k = new Kit(); k.add(cyl(40, 40, .4, 32), '#2f6b45', at(0, -1, 0));
    for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + Math.sin(i * 7) * .08, r = 15 + (i * 7 % 9), x = Math.cos(a) * r, z = Math.sin(a) * r - 3; if (z > 6) continue; const h = 6 + (i * 5 % 7); k.add(cyl(.3, .45, h, 6), '#6b4a30', at(x, h / 2 - 1, z)); for (let j = 0; j < 3; j++) k.add(new THREE.ConeGeometry(2.3 - j * .5, 3, 7), ['#2b8a58', '#34a064', '#48b874'][(i + j) % 3], at(x, h - 1.5 + j * 1.5, z)); }
    scene.add(k.mesh()); const m = new THREE.Mesh(new THREE.CircleGeometry(2.6, 24), new THREE.MeshBasicMaterial({ color: '#fff0d6', fog: false })); m.position.set(14, 17, -34); scene.add(m); }
  const bulbs = []; { const g = ball(.14, 1), wire = new Kit(), mats = [PINK, '#7dff9e', '#ffe0f0'].map(c => new THREE.MeshBasicMaterial({ color: c })); for (const [y, z, w] of [[6.9, -5.6, 7.6], [5.6, -3.4, 6.6]]) { let last = null; for (let i = 0; i <= 18; i++) { const u = i / 18 * 2 - 1, p = V(u * w, y - (1 - u * u) * .9, z); if (last) { const d = p.clone().sub(last); wire.add(box(d.length(), .025, .025), '#1c1430', at((p.x + last.x) / 2, (p.y + last.y) / 2, z, 0, 0, Math.atan2(d.y, d.x))); } last = p; const b = new THREE.Mesh(g, mats[i % 3]); b.position.copy(p).y -= .13; scene.add(b); bulbs.push(b); } for (const s of [-1, 1]) wire.add(cyl(.1, .14, y + 1, 7), '#8a5a35', at(s * w, (y + 1) / 2 - .9, z)); } scene.add(wire.mesh()); }
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: words('Jammin’ with Erin', 1024, 160, 96, BLUSH, '#1e7a44'), transparent: true, depthWrite: false, fog: false })); scene.add(sign);

  // ---------- the stage: planks, a riser under every player ----------
  const stage = new THREE.Group(); scene.add(stage); let shape = null, tall = false;
  function build(places, isTall) { stage.traverse(m => m.geometry?.dispose()); stage.clear(); const k = new Kit(), w = isTall === 'tall' ? 7 : isTall === 'line' ? 18 : 10.4, z0 = isTall === 'tall' ? -5.9 : isTall === 'line' ? -1.4 : -3.8, z1 = 1.5;
    for (let z = z0, i = 0; z < z1; z += .48, i++) k.add(box(w, .22, .45), ['#c98a52', '#bd7f47', '#d49a62'][i % 3], at(0, -.11, z + .24));
    for (let x = -w / 2 + .5; x <= w / 2; x += 1.55) k.add(box(.22, .8, .22), '#7a4a26', at(x, -.62, z1 - .12)); k.add(box(w, .1, .06), PINK, at(0, -.06, z1 + .02));
    for (const [id, [x, y, z]] of Object.entries(places)) { if (y > 0) { const bw = isTall === 'tall' ? 2.05 : 2.3; k.add(box(bw, y, 1.9), '#a86c3c', at(x, y / 2, z + .25)); for (let i = 0; i < 4; i++) k.add(box(bw + .06, .08, .46), i % 2 ? '#d49a62' : '#c98a52', at(x, y + .001, z - .46 + i * .475)); k.add(box(bw, .09, .05), TINT[id], at(x, y - .1, z + 1.23)); } }
    stage.add(k.mesh()); }

  // ---------- the band: Erin, and seven gorillas who are different every time ----------
  const who = mix(7, ['Erin']); let n = 0;
  const band = BAND.map(b => { const look = b.id === 'erin' ? ERIN : who[n++]; const g = new Gorilla(scene, look), prop = new THREE.Group(), stand = instrument(b.id), carry = held(b.id); if (stand) prop.add(stand); if (carry) { if (b.id === 'flute') carry.position.set(0, 1.04, .62); else { carry.position.set(-.06, .62, .5); carry.rotation.z = .02; } prop.add(carry); }
    const sticks = b.id === 'drums' || b.id === 'xylo' ? [stick(CREAM), stick(b.id === 'xylo' ? PINK : CREAM)] : null; if (sticks) scene.add(...sticks); scene.add(prop);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.62, .8, 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: TINT[b.id] === PINK ? '#ff86c3' : '#7dff9e', transparent: true, opacity: .9 })); ring.visible = false; scene.add(ring);
    const hit = new THREE.Mesh(box(2, 2.1, 1.4), new THREE.MeshBasicMaterial()); hit.visible = false; hit.userData.id = b.id; scene.add(hit);
    return { id: b.id, look, g, prop, sticks, ring, hit, p: V(), beat: 0, hop: 0, side: 0, h: [{ p: V(), y: V(0, 1, 0) }, { p: V(), y: V(0, 1, 0) }], chip: null }; });
  const byId = Object.fromEntries(band.map(b => [b.id, b]));

  // ---------- floating notes ----------
  const noteMap = words('♪', 128, 128, 104, '#ffffff', 'rgba(0,0,0,0)'), puffs = Array.from({ length: 40 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteMap, transparent: true, depthWrite: false })); s.visible = false; s.life = 0; scene.add(s); return s; }); let puff = 0;
  function toss(b) { const s = puffs[puff++ % puffs.length]; s.position.set(b.p.x + (Math.random() - .5) * .9, b.p.y + 1.7, b.p.z + .4); s.material.color.set(TINT[b.id] === PINK ? '#ff9ccd' : '#9dffb6'); s.life = 1; s.visible = true; }

  // ---------- what is playing, the buttons, saving ----------
  let st = load(), state = 'intro', t = 0, synth = null, loop = null; const waiting = []; // waiting: notes that are scheduled and not yet heard, so the gorillas move in time
  const audio = () => { const ac = sound(); if (!ac) return null; if (!synth) { synth = new Synth(ac, .66); loop = new Loop(synth, () => st, (id, when) => id && waiting.push([when, id])); } return ac; };
  const keep = () => { save(st); dress(); };
  const say = (text, long = 2600) => { el.say.textContent = text; el.say.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => el.say.classList.remove('on'), long); };
  const make = (cls, text, fn) => { const b = document.createElement('button'); b.className = cls; b.textContent = text; b.onclick = e => { e.stopPropagation(); fn(); b.blur(); }; return b; };
  const toggle = id => { if (id in st.on) delete st.on[id]; else { st.on[id] = st.last?.[id] ?? 0; byId[id].hop = 1; } keep(); if (!sound()) say('Turn the sound on to hear the band'); };
  const change = id => { if (!(id in st.on)) return toggle(id); st.on[id] = (st.on[id] + 1) % BY[id].parts.length; (st.last ||= {})[id] = st.on[id]; keep(); say(`${BY[id].name}: ${BY[id].parts[st.on[id]][0]}`, 1400); };
  el.extra.hidden = false; el.extra.className = 'on';
  const chips = document.createElement('div'); chips.className = 'jchips'; for (const b of band) { b.chip = make('jchip', '', () => change(b.id)); b.chip.style.setProperty('--c', TINT[b.id] === PINK ? '#ff5fae' : '#2fae58'); chips.append(b.chip); }
  const vibe = make('jbtn', '', () => { st.vibe = (st.vibe + 1) % VIBES.length; keep(); say(`${VIBES[st.vibe].name} song`, 1400); });
  const all = make('jbtn', 'Everybody!', () => { for (const b of band) if (!(b.id in st.on)) { st.on[b.id] = st.last?.[b.id] ?? 0; b.hop = 1; } keep(); });
  const none = make('jbtn', 'Quiet', () => { st.on = {}; keep(); });
  const mine = make('jbtn jsave', '', () => { const names = Object.keys(st.on); if (same() && st.bg) { st.bg = false; keep(); return say('Background music off'); } if (!names.length) return say('Tap a gorilla first, then save your song');
    st.song = { on: { ...st.on }, vibe: st.vibe }; st.bg = true; const first = !st.done; st.done = true; keep();
    if (first) { state = 'won'; done({ stars: Math.min(3, Math.ceil(names.length / 3)), of: 3, tries: 1, text: 'Your song is now your background music in the forest' }); } say('Saved! Your song plays while you explore', 3200); });
  const bar = document.createElement('div'); bar.className = 'jbar'; bar.append(vibe, all, none, mine); el.extra.replaceChildren(chips, bar);
  const same = () => hasSong(st) && st.song.vibe === st.vibe && Object.keys(st.song.on).length === Object.keys(st.on).length && Object.entries(st.on).every(([k, v]) => st.song.on[k] === v);
  function dress() { vibe.textContent = `${VIBES[st.vibe].name} ▸`; mine.textContent = st.bg && same() ? '✓ My music (tap to stop)' : st.bg && hasSong(st) ? '♪ Save this one instead' : '♪ Use as my music';
    for (const b of band) { const on = b.id in st.on, c = b.chip; c.classList.toggle('on', on); c.replaceChildren(); const name = document.createElement('b'), what = document.createElement('small'); name.textContent = on ? BY[b.id].parts[st.on[b.id]][0] + ' ▸' : BY[b.id].name; what.textContent = on ? BY[b.id].parts.map((_, i) => i === st.on[b.id] ? '●' : '○').join(' ') : 'tap to play'; c.append(name, what); c.setAttribute('aria-label', on ? `${BY[b.id].name} plays ${BY[b.id].parts[st.on[b.id]][0]}. Change` : `${BY[b.id].name}: play`); b.ring.visible = on; } }
  dress();

  // ---------- camera and layout ----------
  let wide = 1; const look = V(), v = V();
  function resize(aspect) { wide = aspect; camera.aspect = aspect; const isTall = aspect < .9 ? 'tall' : aspect > 1.6 && innerHeight < 560 ? 'line' : 'wide'; const places = { tall: TALL, line: LINE, wide: WIDE }[isTall];
    if (isTall !== shape) { shape = isTall; tall = shape === 'tall'; build(places, shape); for (const b of band) { b.p.set(...places[b.id]); b.prop.position.copy(b.p); b.ring.position.copy(b.p).y += .02; b.hit.position.copy(b.p).add(V(0, .9, .2)); b.g.first = true; } }
    // pull back until the whole stage fits, leaving room for the buttons above and below
    const line = shape === 'line', H = innerHeight || 700, top = H < 560 ? 56 : 84, low = H < 560 ? 96 : tall ? 200 : 120, half = tall ? 3.35 : line ? 9.5 : 5.15, tan = Math.tan(camera.fov * Math.PI / 360), dir = V(0, tall ? .5 : line ? .34 : .42, 1).normalize(), mid = V(0, tall ? 2.4 : line ? 1 : 1.3, tall ? -1.6 : line ? 0 : -.8), tallness = tall ? 7.2 : line ? 3.4 : 4.6;
    const dist = Math.max(half / (tan * aspect), tallness / 2 / tan / Math.max(.4, 1 - (top + low) / H)) + (tall ? 1.6 : line ? .4 : 1.2); look.copy(mid); look.y += (top - low) / H * dist * tan; camera.position.copy(look).addScaledVector(dir, dist); camera.lookAt(look); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
    sign.position.set(0, tall ? 6.5 : line ? 3.9 : 4.1, tall ? -4.6 : line ? -1.5 : -3); const s = tall ? 6.2 : line ? 8 : 6.4; sign.scale.set(s, s * 160 / 1024, 1); place(); }
  function place() { const W = innerWidth, H = innerHeight; for (const b of band) { v.copy(b.p); v.z += tall ? 1.05 : shape === 'line' ? 1.45 : 1.2; v.y -= .02; v.project(camera); b.chip.style.left = (v.x + 1) / 2 * W + 'px'; b.chip.style.top = (1 - v.y) / 2 * H + 'px'; } }

  const ray = new THREE.Raycaster();
  function point(x, y) { if (state === 'intro') return; ray.setFromCamera({ x: x * 2 - 1, y: 1 - y * 2 }, camera); const h = ray.intersectObjects(band.map(b => b.hit))[0]; if (h) toggle(h.object.userData.id); }
  const rest = { v: V(), hn: V(), hp: V(), dn: V(), held: null, stride: 0, dist: () => 9, grounded: true };
  function frame(dt) { t += dt; const ac = state === 'intro' ? null : audio(); if (ac) { loop.tick(.2); const now = ac.currentTime; for (let i = 0; i < waiting.length; i++) if (waiting[i][0] <= now) { const b = byId[waiting[i][1]]; waiting.splice(i--, 1); if (b.id in st.on) { b.beat = 1; b.side ^= 1; if (Math.random() < (b.id === 'drums' || b.id === 'bongos' ? .3 : .7)) toss(b); } } }
    const pace = VIBES[st.vibe].bpm / 60 * Math.PI;
    for (const b of band) { const on = b.id in st.on; b.beat *= Math.exp(-9 * dt); b.hop = Math.max(0, b.hop - dt * 2.4); const bob = on && !calm ? Math.abs(Math.sin(t * pace)) * .09 : 0, up = Math.sin(b.hop * Math.PI) * .5 + bob;
      for (const i of [0, 1]) { const s = i ? 1 : -1; let [x, y, z] = HANDS[b.id](s, on ? b.beat : 0, (i === b.side) ? 1 : 0, t, on); if (!on && b.id !== 'guitar' && b.id !== 'bass' && b.id !== 'flute' && b.id !== 'erin') { y = .42; z = .42; x = s * .55; } if (!on && b.id === 'flute') y = .75; b.h[i].p.set(b.p.x + x, b.p.y + y + (on ? up * .5 : 0), b.p.z + z); }
      if (b.id === 'flute') { const f = b.prop.children[0]; f.position.y += ((on ? 1.04 + up * .5 : .77) - f.position.y) * (1 - Math.exp(-12 * dt)); }
      if (b.sticks) b.sticks.forEach((m, i) => { m.position.copy(b.h[i].p); m.rotation.x = on && i === b.side ? b.beat * .5 : 0; m.visible = on; });
      b.g.update({ ...rest, p: V(b.p.x, b.p.y + .45 + up, b.p.z), faceYaw: Math.PI, hands: b.h, tilt: on && !calm ? Math.sin(t * pace / 2 + b.p.x) * .09 : 0 }, dt); b.ring.scale.setScalar(1 + b.beat * .18); }
    for (const s of puffs) if (s.life > 0) { s.life -= dt * .9; s.position.y += dt * 1.4; s.position.x += calm ? 0 : Math.sin(t * 5 + s.id) * dt * .5; s.material.opacity = clamp(s.life * 1.6, 0, 1); s.scale.setScalar(.62); s.visible = s.life > 0; }
    bulbs.forEach((b, i) => b.scale.setScalar(Object.keys(st.on).length && !calm ? 1 + .35 * Math.max(0, Math.sin(t * pace + i * 2.1)) : 1)); place(); }
  function go() { state = 'play'; if (!Object.keys(st.on).length) say('Tap a gorilla to start the band', 3600); }
  function dispose() { if (synth) { synth.out.gain.setTargetAtTime(0, synth.ac.currentTime, .03); const o = synth.out; setTimeout(() => o.disconnect(), 500); } for (const b of band) { b.g.dispose(); } scene.traverse(m => { m.geometry?.dispose(); }); noteMap.dispose(); clearTimeout(say.t); el.say.classList.remove('on'); el.extra.replaceChildren(); el.extra.className = ''; el.extra.hidden = true; }
  return { scene, camera, frame, resize, dispose, go, point, intro: ['Jammin’ with Erin', 'Hi, I’m Erin! Tap a gorilla to add them to the band, and tap the button under them to change their tune. It all sounds good together!'], get state() { return state; }, get song() { return st; }, toggle, band };
}
