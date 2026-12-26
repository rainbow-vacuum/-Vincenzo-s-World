// Vincenzo's World: Mike's Treehouse Arcade. A round room with twelve cabinets, and each one opens a game of its own.
// The room is a mini game like the others, and it hands every game the same kit that main.js hands the room. The cabinets are listed in mikes-arcade-games.js.
import * as THREE from './lib/three.module.min.js';
import { Kit, Gorilla, cleanLook, at, box } from './character.js';
import { CABINETS, picked } from './mikes-arcade-games.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const R = 4.6, WALL = 5.3, STEP = 26 * Math.PI / 180, MID = CABINETS.length / 2, SLOTS = CABINETS.length + 1; // slot MID is Mike, with six cabinets on each side of him; the door is behind you
const angle = s => (s - MID) * STEP, slotOf = i => i < MID ? i : i + 1, cabinetAt = s => s === MID ? null : CABINETS[s < MID ? s : s - 1];
const MIKE = { name: 'Mike', fur: '#274b9f', hat: 'cap', face: 'shades' };
const LINES = ['Pick any machine, they are all free!', 'I never lost a game in here. Well, maybe once.', 'Win a game and its cabinet gets a gold star!', 'Can you get all twelve gold stars?'];
const KEY = 'mikesarcade.room', read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
function words(x, text, cx, cy, w, h, ink) { // one or two lines, as big as they fit
  const all = text.split(' '), cuts = [[text], ...all.slice(1).map((_, i) => [all.slice(0, i + 1).join(' '), all.slice(i + 1).join(' ')])]; let best = null; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const c of cuts) { x.font = '900 100px Grandstander, system-ui, sans-serif'; const s = Math.min(h / c.length / 1.05, 100 * w / Math.max(...c.map(l => x.measureText(l).width))); if (!best || s > best.s) best = { s, c }; }
  x.font = `900 ${best.s}px Grandstander, system-ui, sans-serif`; x.fillStyle = ink; best.c.forEach((l, i) => x.fillText(l, cx, cy + (i - (best.c.length - 1) / 2) * best.s * 1.05 + best.s * .06)); }

const SIDE = [[-.4, 0], [.36, 0], [.36, .86], [.52, .96], [.47, 1.06], [.2, 1.1], [.07, 1.78], [.36, 1.86], [.36, 2.24], [-.4, 2.24]];
function cabinet(c) { const k = new Kit(), s = new THREE.Shape(SIDE.map(p => new THREE.Vector2(...p))), side = new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: false }), dark = '#1c1830', body = c.load ? c.color : '#6d6880';
  for (const x of [-.53, .6]) k.add(side.clone(), body, at(x, 0, 0, 0, -Math.PI / 2)); side.dispose();
  k.add(box(1.08, .8, .7), dark, at(0, .45, -.02)); k.add(box(1.08, .12, .7), body, at(0, .06, 0)); k.add(box(1.08, 1.3, .3), dark, at(0, 1.55, -.24)); k.add(box(1.08, .4, .72), dark, at(0, 2.04, -.03)); // body and marquee box
  k.add(box(1.08, .06, .36), '#2d2748', at(0, .985, .34, .32)); k.add(new THREE.CylinderGeometry(.018, .018, .16, 6), '#cfd3dc', at(-.28, 1.08, .36)); k.add(new THREE.IcosahedronGeometry(.055, 1), '#ff3b3b', at(-.28, 1.18, .37)); // joystick and buttons
  [['#ffd23f', .08, .3], ['#39e08a', .22, .27], ['#4fb5ff', .36, .3], ['#ff6fae', .22, .42]].forEach(([q, x, z]) => k.add(new THREE.CylinderGeometry(.045, .05, .05, 10), q, at(x, 1.03 - (z - .34) * .3, z, .32)));
  k.add(box(.34, .42, .03), '#3a3354', at(0, .5, .345)); for (const x of [-.08, .08]) { k.add(box(.07, .1, .03), '#ffb52e', at(x, .58, .36)); k.add(box(.012, .06, .035), '#1c1830', at(x, .58, .362)); } return k.mesh(); } // coin door

export function create(kit) {
  const { el, calm } = kit, own = [], keep = o => { own.push(o); return o; }, basic = o => keep(new THREE.MeshBasicMaterial(o)), scores = read(KEY) || {};
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(52, 1, .05, 40); scene.background = new THREE.Color('#171029');
  scene.add(new THREE.HemisphereLight('#c9c2ff', '#6b4a30', 1.9)); const top = new THREE.DirectionalLight('#ffe2b8', 1.3); top.position.set(1, 5, 4); scene.add(top);
  for (const [a, c] of [[-1.6, '#ff3f9e'], [1.6, '#2fc9ff'], [Math.PI, '#ffb040']]) { const l = new THREE.PointLight(c, 14, 8, 1.6); l.position.set(Math.sin(a) * 3, 2.7, -Math.cos(a) * 3); scene.add(l); }

  // ---------- the room: planks, beams, round windows, a rug and lights ----------
  { const k = new Kit(), wood = ['#8a5a34', '#7d5130', '#94623a', '#835530'], n = 52; k.add(new THREE.CylinderGeometry(WALL + .2, WALL + .2, .2, 26), '#5d3c24', at(0, -.12, 0));
    for (let i = -9; i <= 9; i++) { const x = i * .58, l = Math.sqrt(Math.max(.1, WALL * WALL - x * x)) * 2; k.add(box(.55, .04, l), wood[(i + 20) % 4], at(x, 0, 0)); }
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; k.add(box(WALL * Math.PI * 2 / n - .02, 3.7, .1), i % 2 ? '#5b3a5e' : '#523457', at(Math.sin(a) * WALL, 1.8, -Math.cos(a) * WALL, 0, -a)); }
    for (let i = 0; i < 13; i++) { const a = (i + .5) / 13 * Math.PI * 2; k.add(box(.2, 3.7, .2), '#4a2f1d', at(Math.sin(a) * (WALL - .08), 1.8, -Math.cos(a) * (WALL - .08), 0, -a)); k.add(box(.16, .18, WALL + .4), '#4a2f1d', at(Math.sin(a) * WALL / 2, 4.25, -Math.cos(a) * WALL / 2, .28, -a, 0)); }
    k.add(new THREE.ConeGeometry(WALL + .3, 1.7, 26, 1, true), '#33203a', at(0, 4.45, 0)); scene.add(k.mesh()); }
  const rug = new THREE.Mesh(new THREE.CircleGeometry(3.1, 48), basic({ map: keep(paint(512, 512, (x, w) => { x.fillStyle = '#241a4a'; x.fillRect(0, 0, w, w); for (const [r, c] of [[250, '#ff3f9e'], [236, '#241a4a'], [214, '#2fc9ff'], [204, '#241a4a'], [120, '#ffd23f'], [110, '#322463']]) { x.fillStyle = c; x.beginPath(); x.arc(w / 2, w / 2, r, 0, 7); x.fill(); }
    let s = 9; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const a = rnd() * 6.3, r = 132 + rnd() * 62; x.save(); x.translate(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r); x.rotate(rnd() * 6); x.fillStyle = x.strokeStyle = ['#ff3f9e', '#2fc9ff', '#ffd23f', '#39e08a'][i % 4]; x.lineWidth = 4; i % 3 ? x.fillRect(-7, -2, 14, 4) : (x.beginPath(), x.arc(0, 0, 6, 0, 5), x.stroke()); x.restore(); } })) })); rug.rotation.x = -Math.PI / 2; rug.position.y = .035; scene.add(rug);
  const sky = keep(paint(128, 128, (x, w) => { const g = x.createLinearGradient(0, 0, 0, w); g.addColorStop(0, '#5ea6d8'); g.addColorStop(1, '#d6f0dc'); x.fillStyle = g; x.fillRect(0, 0, w, w); for (let i = 0; i < 26; i++) { x.fillStyle = ['#4f9a3c', '#6fb84a', '#3c7f35'][i % 3]; x.beginPath(); x.ellipse((i * 53) % 128, 88 + (i * 31) % 44, 17, 11, i, 0, 7); x.fill(); } })), pane = keep(new THREE.CircleGeometry(.36, 20)), paneMat = basic({ map: sky }), ring = keep(new THREE.TorusGeometry(.38, .05, 6, 20)), ringMat = basic({ color: '#ffd98a' });
  for (let i = 0; i < SLOTS - 1; i++) { if (i === MID || i === MID - 1) continue; const a = angle(i + .5), g = new THREE.Group(); g.add(new THREE.Mesh(pane, paneMat), new THREE.Mesh(ring, ringMat)); g.position.set(Math.sin(a) * (WALL - .22), 2.75, -Math.cos(a) * (WALL - .22)); g.rotation.y = -a; scene.add(g); }
  const bulbs = new THREE.InstancedMesh(keep(new THREE.IcosahedronGeometry(.05, 0)), basic({ color: '#ffffff' }), 78), O = new THREE.Object3D(), GLOW = ['#ff3f9e', '#ffd23f', '#2fc9ff'].map(c => new THREE.Color(c)), DIM = GLOW.map(c => c.clone().multiplyScalar(.3)); bulbs.frustumCulled = false; scene.add(bulbs);
  for (let i = 0; i < 78; i++) { const a = i / 78 * Math.PI * 2; O.position.set(Math.sin(a) * (WALL - .2), 3.42 - Math.abs(Math.sin(i / 6 * Math.PI)) * .16, -Math.cos(a) * (WALL - .2)); O.updateMatrix(); bulbs.setMatrixAt(i, O.matrix); bulbs.setColorAt(i, GLOW[i % 3]); }

  // ---------- the cabinets ----------
  const flat = keep(new THREE.PlaneGeometry(1, 1)), hit = keep(new THREE.BoxGeometry(1.35, 2.35, 1)), ghost = basic({ visible: false }), glowMat = {}, loader = new THREE.TextureLoader(); let shut = false;
  const starGeo = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .1 : .23, a = i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } return keep(new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: false })); })(), gold = keep(new THREE.MeshLambertMaterial({ color: '#ffc93c', emissive: '#8a5a00' }));
  const screenOf = (c, word) => paint(480, 320, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 300); g.addColorStop(0, word ? '#2c2744' : c.color); g.addColorStop(1, '#0d0a1a'); x.fillStyle = g; x.fillRect(0, 0, w, h); words(x, c.name, w / 2, word ? h * .4 : h / 2, w * .84, h * .42, word ? '#a9a3c9' : '#ffffff'); if (word) words(x, word, w / 2, h * .78, w * .7, h * .16, '#ffd23f'); x.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < h; y += 5) x.fillRect(0, y, w, 2); });
  const cabs = CABINETS.map((c, i) => { const g = new THREE.Group(), a = angle(slotOf(i)); g.position.set(Math.sin(a) * R, .02, -Math.cos(a) * R); g.rotation.y = -a; scene.add(g); g.add(cabinet(c));
    const m = basic({ map: keep(screenOf(c, c.load ? '' : 'Coming soon')) }), scr = new THREE.Mesh(flat, m); scr.scale.set(1.0, .667, 1); scr.position.set(0, 1.44, .16); scr.rotation.x = -.188; g.add(scr);
    if (c.load) loader.load(c.pic || `./pics/${c.id}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (shut) return t.dispose(); keep(t); m.map = t; m.needsUpdate = true; }, undefined, () => {});
    const sign = new THREE.Mesh(flat, basic({ map: keep(paint(512, 160, (x, w, h) => { x.fillStyle = c.load ? '#fff6e2' : '#4a4560'; x.fillRect(0, 0, w, h); x.fillStyle = c.load ? c.color : '#6d6880'; x.fillRect(0, 0, w, 12); x.fillRect(0, h - 12, w, 12); words(x, c.name, w / 2, h / 2, w * .92, h * .74, c.load ? '#241a4a' : '#c9c4dd'); })) })); sign.scale.set(1.08, .338, 1); sign.position.set(0, 2.05, .365); g.add(sign);
    const strip = glowMat[c.id] = basic({ color: c.load ? c.color : '#57526b' }); for (const x of [-.565, .565]) { const e = new THREE.Mesh(flat, strip); e.scale.set(.07, .84, 1); e.position.set(x, .43, .365); g.add(e); }
    const star = new THREE.Mesh(starGeo, gold); star.position.set(0, 2.52, 0); star.visible = !!scores[c.id]?.done; g.add(star); const zone = new THREE.Mesh(hit, ghost); zone.position.y = 1.15; zone.slot = slotOf(i); g.add(zone); return { c, g, star, zone }; });

  // ---------- Mike, on his little stage ----------
  { const k = new Kit(); k.add(new THREE.CylinderGeometry(.95, 1.02, .3, 14), '#ff5a36', at(0, .15, -R - .05)); k.add(new THREE.CylinderGeometry(.8, .8, .02, 14), '#ffd23f', at(0, .31, -R - .05)); scene.add(k.mesh()); }
  const mike = new Gorilla(scene, cleanLook(MIKE)), stand = { v: V(), hn: V(), hp: V(), dn: V(), held: null, stride: 0, dist: () => 9, grounded: true }, mikeZone = new THREE.Mesh(hit, ghost); mikeZone.position.set(0, 1.2, -R); mikeZone.slot = MID; scene.add(mikeZone); let wave = 2, line = 0;
  const neon = new THREE.Mesh(flat, basic({ transparent: true, map: keep(paint(1024, 256, (x, w, h) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const row = (t, y, s, c) => { x.font = `900 ${s}px Grandstander, system-ui, sans-serif`; x.shadowColor = c; x.shadowBlur = 34; x.strokeStyle = c; x.lineWidth = 12; for (let i = 0; i < 2; i++) x.strokeText(t, w / 2, y); x.shadowBlur = 0; x.fillStyle = '#fff'; x.fillText(t, w / 2, y); }; row('MIKE’S', 74, 100, '#ff3f9e'); row('TREEHOUSE ARCADE', 180, 92, '#2fc9ff'); })) })); neon.scale.set(3, .75, 1); neon.position.set(0, 2.72, -R + .2); scene.add(neon);

  // ---------- the bar at the bottom: arrows and a play button ----------
  const bar = document.createElement('div'); bar.style.cssText = 'position:absolute;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,calc(100% - 24px));display:flex;gap:10px;align-items:stretch;pointer-events:none'; bar.hidden = true;
  const btn = (label, css, fn) => { const b = document.createElement('button'); b.type = 'button'; b.style.cssText = 'pointer-events:auto;touch-action:manipulation;border:4px solid #fff;border-radius:22px;min-height:68px;font:inherit;font-weight:800;cursor:pointer;color:#241a4a;margin:0;' + css; if (label) b.setAttribute('aria-label', label); b.onclick = () => { b.blur(); fn(); }; bar.append(b); return b; };
  const back = btn('Previous machine', 'flex:0 0 68px;background:#ffd23f;font-size:34px', () => turnTo(slot - 1)), main = btn('', 'flex:1;min-width:0;padding:8px 14px;font-size:20px;line-height:1.15', () => open(slot)), fwd = btn('Next machine', 'flex:0 0 68px;background:#ffd23f;font-size:34px', () => turnTo(slot + 1)); back.textContent = '‹'; fwd.textContent = '›';
  el.game.append(bar); let barFor = '';
  function label() { const c = cabinetAt(slot), s = c && scores[c.id], big = !c ? 'Say hi to Mike' : c.load ? 'Play ' + c.name : c.name, small = !c ? `${CABINETS.filter(q => scores[q.id]?.done).length} of ${CABINETS.length} gold stars` : !c.load ? 'Coming soon' : s?.done ? `Finished! Best: ★ ${s.stars}` : c.about || '', key = big + small; if (key === barFor) return; barFor = key; main.replaceChildren(big, Object.assign(document.createElement('small'), { textContent: small })); Object.assign(main.lastChild.style, { display: 'block', fontSize: '14px', fontWeight: 600, marginTop: '2px' }); main.style.background = !c ? '#9fc0ff' : c.load ? '#fff6e2' : '#b7b2cc'; }

  // ---------- looking around the room ----------
  let slot = MID, yaw = 0, zoom = 0, opening = null, sub = null, held = null, time = 0, sayT = 0; const FAR = angle(SLOTS - 1) + .1;
  const say = t => { el.say.textContent = t; el.say.classList.add('on'); sayT = 3; };
  const turnTo = s => { const n = (s + SLOTS) % SLOTS; if (n !== slot) blip(520); slot = n; label(); };
  function tone(f, len = .1, vol = .06, type = 'square', when = 0) { const ac = kit.sound(); if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); }
  const blip = f => tone(f, .07, .05);
  const TUNE = [262, 330, 392, 523, 392, 330, 294, 349, 440, 587, 440, 349, 247, 294, 392, 494, 392, 294, 262, 330, 392, 659, 523, 392]; let note = 0, noteT = 0; // a quiet tune in the room
  const cardUp = () => !$('gcard').hidden, view = $('view'), ray = new THREE.Raycaster();
  function down(e) { if (sub || opening || cardUp() || e.target !== view) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, far: 0, yaw }; }
  function move(e) { if (held?.id !== e.pointerId) return; held.far = Math.max(held.far, Math.hypot(e.clientX - held.x0, e.clientY - held.y)); if (held.far > 10) { yaw = clamp(held.yaw - (e.clientX - held.x0) / innerWidth * (camera.aspect < 1 ? 1.1 : 1.9), -FAR, FAR); const s = clamp(Math.round(yaw / STEP) + MID, 0, SLOTS - 1); if (s !== slot) { slot = s; blip(440); label(); } } }
  function up(e) { if (held?.id !== e.pointerId) return; const h = held; held = null; if (e.type !== 'pointerup' || h.far > 10 || sub || opening || cardUp()) return; ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera); const q = ray.intersectObjects([mikeZone, ...cabs.map(c => c.zone)], false)[0]; if (q) { slot = q.object.slot; label(); open(slot); } }

  // ---------- opening a machine, and coming back ----------
  const helpWas = [...$('ghelp').childNodes], hostWas = $('ghost').textContent;
  function helpFor(c) { $('ghost').textContent = 'Mike'; $('ghelp').replaceChildren(...(c.help || []).map(([a, b, ink]) => { const li = document.createElement('li'), h = document.createElement('b'); h.textContent = a; if (ink) h.style.color = ink; li.append(h, ' ' + b); return li; })); }
  const quiet = () => { el.say.classList.remove('on'); el.say.textContent = el.stars.textContent = el.tries.textContent = ''; el.bar.style.width = '0'; };
  const hud = room => { el.stars.textContent = room ? `★ ${CABINETS.filter(q => scores[q.id]?.done).length} of ${CABINETS.length}` : ''; el.tries.style.visibility = el.bar.parentElement.style.visibility = room ? 'hidden' : ''; }; // the room only counts gold stars
  function open(s, straight) { if (sub || opening) return; const c = cabinetAt(s); if (!c) { wave = 2; tone(392, .12); tone(523, .16, .06, 'square', .1); return say(LINES[line++ % LINES.length]); } if (!c.load) { tone(180, .2, .06, 'triangle'); return say(`${c.name} is coming soon!`); }
    [392, 523, 659, 784].forEach((f, i) => tone(f, .1, .06, 'square', i * .07)); const job = opening = { c, straight, t: 0, mod: null, slot: s }; c.load().then(m => { job.mod = m; }, () => { if (opening === job) stuck(c); }); }
  function stuck(c) { opening = null; if (sub) shutGame(); say(`${c.name} is being fixed. Try another one!`); }
  function start(job) { const { c, mod, straight } = job; opening = null; quiet(); hud(false); let won = false;
    const mine = { ...kit, el: { ...el }, done: r => { if (won || !sub || sub.c !== c) return; won = true; finish(c, r || {}, mine); } };
    try { const g = mod.create(mine); sub = { c, g, again: () => { won = false; g.go(); } }; g.resize(aspect); helpFor(c); bar.hidden = true; const [t, w] = g.intro || [c.name, c.about || '']; if (straight) sub.again(); else el.card(t, w, 'Start'); } catch (e) { console.warn('arcade', c.id, e); stuck(c); } }
  function finish(c, { stars = 1, of = stars, tries = 1, text }, mine) { const old = scores[c.id], first = !old?.done; scores[c.id] = { done: true, stars: Math.max(stars, old?.stars || 0), of, tries: Math.min(tries, old?.tries || 1e9) }; write(KEY, scores); cabs.find(q => q.c === c).star.visible = true;
    const all = CABINETS.map(q => scores[q.id]).filter(q => q?.done); write('canopy.mikesarcade', { done: true, stars: all.reduce((n, q) => n + q.stars, 0), tries: 1 }); const here = sub;
    setTimeout(() => { if (sub !== here || shut) return; const paid = 20 + Math.round(30 * Math.min(1, stars / (of || 1))) + (first ? 50 : 0); kit.pay(paid); el.card('You did it!', `${text || `${stars} of ${of} stars.`} ${first ? all.length === CABINETS.length ? 'That is every gold star in the arcade. You are the champion!' : 'This machine has your gold star now!' : `Best: ${scores[c.id].stars} stars.`} You earned ${paid} shiny pebbles!`, c.again || 'Play again'); }, 2200); }
  function shutGame() { const g = sub?.g; sub = null; try { g?.dispose(); } catch (e) { console.warn('arcade', e); } $('gcard').hidden = true; quiet(); hud(true); zoom = 1; barFor = ''; label(); held = null; resize(aspect); }
  const leaveGame = e => { if (!sub && !opening) return; if (e.type === 'keydown' ? e.code !== 'Escape' : !e.target.closest?.('#gleave,#gexit')) return; e.stopImmediatePropagation(); e.preventDefault(); if (opening) { opening = null; return; } blip(300); shutGame(); }; // Leave and Escape go back to the room first
  addEventListener('keydown', leaveGame, true); el.game.addEventListener('click', leaveGame, true); addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);

  const sheet = $('gcard'), sheetWas = sheet.style.cssText; sheet.style.cssText += ';max-height:calc(100dvh - 24px);overflow:auto;touch-action:pan-y'; // some start cards are long: on a phone held sideways they can be slid
  let aspect = 1; function resize(a) { aspect = a; camera.aspect = a; camera.fov = a < 1 ? 60 : 50; camera.updateProjectionMatrix(); sub?.g.resize(a); }
  const want = picked(); let fresh = !!want, told = false; if (want) { slot = slotOf(CABINETS.indexOf(want)); yaw = angle(slot); } hud(true); label();
  const roomKey = e => { if (opening) return true; if (['ArrowLeft', 'KeyA'].includes(e.code)) return turnTo(slot - 1), true; if (['ArrowRight', 'KeyD'].includes(e.code)) return turnTo(slot + 1), true; if (['Space', 'Enter'].includes(e.code)) return open(slot), true; return false; };
  function room(dt) { time += dt; if (sayT > 0 && (sayT -= dt) <= 0) el.say.classList.remove('on'); bar.hidden = cardUp() || !!opening;
    if (!held || held.far <= 10) { const to = angle(slot); let d = to - yaw; if (Math.abs(d) > Math.PI) d -= Math.sign(d) * 2 * Math.PI; yaw += d * (1 - Math.exp(-(calm ? 30 : 7) * dt)); if (Math.abs(yaw) > Math.PI) yaw -= Math.sign(yaw) * 2 * Math.PI; }
    if (opening) opening.t += dt; zoom += ((opening ? 1 : 0) - zoom) * (1 - Math.exp(-(calm ? 60 : 6) * dt)); const back = (camera.aspect < 1 ? 1.5 : 1.9) * (1 - zoom) - (R - 1.25) * zoom, y = 1.62 - .16 * zoom; camera.position.set(-Math.sin(yaw) * back, y + (calm ? 0 : Math.sin(time * .8) * .012), Math.cos(yaw) * back); camera.rotation.set(camera.aspect < 1 ? -.13 * (1 - zoom) : -.05 * (1 - zoom), -yaw, 0, 'YXZ');
    wave = Math.max(0, wave - dt); mike.update({ ...stand, p: V(0, .32 + .45, -R - .05), wave: wave > 0 ? 1 : 0, faceYaw: Math.PI - yaw * .3 }, dt);
    const beat = calm ? 0 : Math.floor(time * 3); if (beat !== room.beat) { room.beat = beat; for (let i = 0; i < 78; i++) bulbs.setColorAt(i, (calm || (i + beat) % 3 ? GLOW : DIM)[i % 3]); bulbs.instanceColor.needsUpdate = true; }
    for (const q of cabs) { const on = q.zone.slot === slot; if (q.c.load) glowMat[q.c.id].color.set(q.c.color).multiplyScalar(on ? 1.15 + Math.sin(time * 6) * .25 : .75); if (q.star.visible && !calm) q.star.rotation.y = time * 1.4; }
    if (!opening && !cardUp() && (noteT -= dt) <= 0) { noteT = .24; const f = TUNE[note++ % TUNE.length]; tone(f, .2, .014, 'triangle'); if (note % 6 === 1) tone(f / 2, .5, .018, 'triangle'); }
    if (opening?.mod && (calm || opening.t > .55)) start(opening); }
  const intro = want ? [want.name, want.about || ''] : ['Mike’s Treehouse Arcade', 'Twelve machines, all free to play. Tap one to start, and slide sideways to look around the room.'];
  return { intro, resize, get scene() { return sub ? sub.g.scene : scene; }, get camera() { return sub ? sub.g.camera : camera; }, get stick() { return sub?.g.stick; }, get point() { return sub ? sub.g.point && ((x, y) => sub?.g.point(x, y)) : () => {}; }, get inside() { return sub?.c.id || null; }, // a game without point gets the stick, so this has to say so
    key: e => sub ? sub.g.key?.(e) : roomKey(e), open: id => open(slotOf(CABINETS.findIndex(c => c.id === id))),
    go() { if (sub) return sub.again(); if (want && fresh) { fresh = false; open(slot, true); } },
    frame(dt, input) { if (!sub) { if (fresh && cardUp() && !told) { told = true; helpFor(want); } room(dt); return; } try { sub.g.frame(dt, input); } catch (e) { console.warn('arcade', sub.c.id, e); stuck(sub.c); room(0); } },
    dispose() { shut = true; removeEventListener('keydown', leaveGame, true); el.game.removeEventListener('click', leaveGame, true); removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (sub) shutGame(); quiet(); $('ghelp').replaceChildren(...helpWas); $('ghost').textContent = hostWas; sheet.style.cssText = sheetWas; hud(false); bar.remove(); mike.dispose(); scene.traverse(o => { o.geometry?.dispose(); o.isInstancedMesh && o.dispose(); }); own.forEach(o => o.dispose()); } };
}
