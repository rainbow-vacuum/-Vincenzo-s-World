// Vincenzo's World: camera, hands, controls, sound and menus. Map: world.js. Movement: player.js.
import * as THREE from './lib/three.module.min.js';
import { CAVE, buildWorld, ZONES, groundY } from './world.js';
import { Player, TUNE } from './player.js';
import { Arms, Gorilla, FURS, SKINS, ITEMS, cleanLook } from './character.js';
import { Others, tag } from './others.js';
import { NAMES, FAMILY, mix, pickOne } from './cast.js';
import { GAMES } from './games.js';
import { Pals } from './pals.js';
import { Purse, Hunt } from './pebbles.js';
import { Home, loadHouse } from './home.js';
import { Ways } from './travel.js';
import { headset } from './vr.js';
import { GLAM } from './glam.js';
import { Album, treeWall } from './jenna-photos.js';
import { Landing, ride } from './river.js';
import { Playground } from './play.js';
import { Radio, hasSong, save as saveSong } from './jam-music.js';

const $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const touch = matchMedia('(pointer:coarse)').matches;
await Promise.race([document.fonts.load('900 64px Grandstander').catch(() => {}), new Promise(r => setTimeout(r, 1500))]);

// ---------- scene ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
let ratio = Math.min(devicePixelRatio, 1.5);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(74, 1, .08, 700);
scene.fog = new THREE.Fog('#cbe0e8', 55, 270);
scene.add(new THREE.HemisphereLight('#e0edf4', '#86845a', 2.3));
const sun = new THREE.DirectionalLight('#ffedc6', 2.9); sun.position.set(60, 95, 45); sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 10, far: 240 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .25; scene.add(sun);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; // the forest is still, so shadows are drawn once
{ const g = new THREE.SphereGeometry(380, 24, 16), p = g.attributes.position, c = [], lo = new THREE.Color('#d6e8ef'), hi = new THREE.Color('#5ea6d8'), k = new THREE.Color();
  for (let i = 0; i < p.count; i++) { k.copy(lo).lerp(hi, Math.max(0, Math.min(1, p.getY(i) / 260))); c.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }))); }
const world = buildWorld(scene, GAMES), me = new Player(world.solids), home = new Home(scene, world); // home: the treehouse the player designed

const album = new Album(); let gallery = { step() {} }; try { gallery = treeWall(scene, world, album); } catch (err) { console.warn('photos', err); } // photos from Jenna's booth, in frames on her deck
const landing = new Landing(scene); let boat = null; // the paddle boat ride, river.js

// ---------- hands ----------
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const CREW = 5, crew = { list: [], on: 0 }; { const c = read('canopy.crew'); crew.list = (Array.isArray(c?.list) && c.list.length ? c.list : [read('canopy.look')]).slice(0, CREW).map(cleanLook); crew.on = crew.list[c?.on] ? c.on : 0; }
let look = crew.list[crew.on]; // the gorilla being played; up to five are kept on this device
let arms = new Arms(scene, look, true); // the player's own arms, seen from the inside
const hands = [-1, 1].map(side => ({ side, curl: .3, q: new THREE.Quaternion(), at: V(), goal: V(), grip: null }));
const others = new Others(scene, world.solids), pals = new Pals(() => { others.setPals(pals.list); if (mode === 'style' && view === 'world') drawPanel(); }); others.setPals(pals.list);
function placeArm(i, shoulder) { const h = hands[i], a = arms.list[i], pole = V(h.side * .8, -.7, .2).applyQuaternion(camera.quaternion); a.hand.position.copy(h.at); a.hand.quaternion.copy(h.q); a.pose(h.curl); arms.reach(a, shoulder, V(0, .01, .15).applyQuaternion(h.q).add(h.at), pole); }
const tilt = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), .3), M = new THREE.Matrix4(), UP = V(0, 1, 0);
function moveHands(dt, t) {
  const eye = camera.position, q = camera.quaternion, rt = V(1, 0, 0).applyQuaternion(q);
  hands.forEach((h, i) => {
    let speed = 16;
    if (me.held) { // plant each hand on the surface, then move them in turn
      const tan = rt.clone().addScaledVector(me.hn, -rt.dot(me.hn)); if (tan.lengthSq() > .01) tan.normalize();
      const lead = me.v.clone().addScaledVector(me.hn, -me.v.dot(me.hn)).multiplyScalar(.12), want = me.hp.clone().addScaledVector(tan, h.side * .3).add(lead); if (Math.abs(me.hn.y) < .6) want.y += me.held.vine ? .3 + h.side * .17 : .68;
      const o = hands[1 - i]; if (!h.grip || (h.grip.distanceTo(want) > .6 && !(o.moving > 0)) || h.grip.distanceTo(want) > 1.5) { const c = want.clone(); const d = me.dist(me.held, c); if (d < 1) c.addScaledVector(me._o.n, -d + .07); h.grip = c; h.moving = .13; slap(.5); }
      if (me.held.mv) h.grip.add(me.held.mv.d); if (me.held.zip) h.grip.addScaledVector(me.v, dt);
      h.moving -= dt; h.goal.copy(h.grip); speed = 24;
    } else { h.grip = null; h.moving = 0;
      const s = me.grounded ? Math.min(1, Math.hypot(me.v.x, me.v.z) / 4) : 0, ph = me.stride * 1.35 + i * Math.PI, air = !me.grounded && me.air > .15;
      h.goal.set(h.side * (air ? .52 : .44), (air ? -.16 : -.5) + (s && Math.max(0, Math.cos(ph)) * .16 * s), -.95 - Math.sin(ph) * .26 * s).applyQuaternion(q).add(eye); h.at.addScaledVector(me.v, dt); speed = 22; }
    h.at.lerp(h.goal, 1 - Math.exp(-speed * dt)); if (h.at.distanceTo(eye) > 2.6) h.at.copy(h.goal);
    const sh = V(h.side * .4, -.52, .16).applyQuaternion(q).add(eye); let curl; const goal = new THREE.Quaternion();
    if (h.grip) { // palm on the surface, fingers pointing up the trunk or forward along the branch
      const up = Math.abs(me.hn.y) < .75 ? UP.clone() : V(0, 0, -1).applyQuaternion(q), f = up.addScaledVector(me.hn, -up.dot(me.hn)).addScaledVector(rt, -h.side * .22).normalize(), z = f.negate(), x = V().crossVectors(me.hn, z).normalize(); goal.setFromRotationMatrix(M.makeBasis(x, V().crossVectors(z, x), z)); curl = h.moving > 0 ? .08 : .3;
    } else { goal.setFromRotationMatrix(M.lookAt(sh, h.at, UP)).multiply(tilt); curl = me.grounded ? .3 : .08; }
    h.curl += (curl - h.curl) * (1 - Math.exp(-14 * dt)); h.q.slerp(goal, 1 - Math.exp(-18 * dt)); placeArm(i, sh);
  });
}

// ---------- shiny pebbles: play money, won in the mini games and hidden in the forest ----------
const purse = new Purse(n => { $('purse').lastChild.data = $('pebbles').textContent = n; }), hunt = new Hunt(scene, world, me, purse); let ways = null; try { ways = new Ways(scene, world, calm); } catch (e) { console.warn('travel', e); } let play_ = null; try { play_ = new Playground(scene, world, calm); } catch (e) { console.warn('play', e); } let gift = 0; if (purse.first) gift = purse.add(100 + 50 * GAMES.filter(g => read('canopy.' + g.id)?.done).length); $('purse').lastChild.data = purse.n;
function shine(k) { [1175, 1568, 2093].forEach((f, i) => setTimeout(() => tone(f, f, .22, .07), i * 60)); const p = $('purse'); p.classList.remove('up'); void p.offsetWidth; p.dataset.up = '+' + k; p.classList.add('up'); }

// ---------- drifting leaves ----------
const drift = (() => { const s = new THREE.Shape(); s.moveTo(0, -.5); s.quadraticCurveTo(.42, -.1, 0, .5); s.quadraticCurveTo(-.42, -.1, 0, -.5); const g = new THREE.ShapeGeometry(s, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * .7);
  g.computeVertexNormals(); const n = 36, k = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), n), C = ['#8fd14a', '#c5e05a', '#ffd23f', '#ff9f40', '#5fae3a'], d = [...Array(n)].map((_, i) => { k.setColorAt(i, new THREE.Color(C[i % 5])); return [Math.random(), Math.random(), Math.random(), .5 + Math.random(), Math.random() * 6]; }), o = new THREE.Object3D(); k.frustumCulled = false; scene.add(k);
  return t => { const c = camera.position, B = 26, w = (v, m) => m - B / 2 + (((v - m + B / 2) % B) + B) % B; d.forEach(([x, y, z, s, a], i) => { o.position.set(w(x * B + Math.sin(t * .7 * s + a) * 1.4 + t * .5, c.x), w(y * B - t * .9 * s, c.y), w(z * B + Math.cos(t * .6 * s + a) * 1.2, c.z)); o.rotation.set(t * s + a, t * .8 * s + a * 2, a); o.scale.setScalar(.13 + s * .09); o.updateMatrix(); k.setMatrixAt(i, o.matrix); }); k.instanceMatrix.needsUpdate = true; }; })();

// ---------- title flight: swing through the forest behind the title ----------
const flight = new THREE.CatmullRomCurve3([[13, 7, 27], [-9, 6.5, 24], [-22, 9, 4], [-19, 13, -20], [-14, 15, -34], [-5, 18, -33], [6, 17, -20], [17, 14, -16], [25, 11, 0], [23, 8, 18]].map(p => V(...p)), true, 'centripetal');
function titleShot(t) { const a = calm ? 0 : t, u = (a / 42) % 1, beat = a * 2.3, p = flight.getPointAt(u), ahead = flight.getPointAt((u + .07) % 1), aim = ahead.lerp(V(0, 9, 0), .42); p.y -= Math.abs(Math.sin(beat)) * .8;
  camera.position.copy(p); camera.lookAt(aim); if (!calm) camera.rotateZ(Math.cos(beat) * .045);
  hands.forEach((h, i) => { const k = .5 + .5 * Math.sin(beat + (h.side > 0 ? 0 : Math.PI)), wide = Math.min(1, camera.aspect / 1.5), q = camera.quaternion; // one arm reaches while the other pulls
    h.at.set(h.side * (.5 + .22 * (1 - k)) * (.45 + .55 * wide), -.52 + .33 * k, -.72 - .42 * k).applyQuaternion(q).add(camera.position); const sh = V(h.side * .55 * (.5 + .5 * wide), -.7, .1).applyQuaternion(q).add(camera.position);
    h.q.setFromRotationMatrix(M.lookAt(sh, h.at, UP)).multiply(tilt); h.curl = .7 - .6 * k; placeArm(i, sh); }); }

// ---------- sound: made in code, no recordings ----------
let ac = null, sound = true, lastSlap = 0;
function wake() { if (!sound) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch {} }
for (const e of ['pointerup', 'touchend', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
function tone(f0, f1, dur, vol, type = 'sine') { if (!ac || !sound || ac.state !== 'running') return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur); }
function slap(k = 1) { const n = performance.now(); if (n - lastSlap < 90) return; lastSlap = n; tone(190 + Math.random() * 60, 80, .09, .16 * k, 'triangle'); }
// ---------- the player's own song from Jammin' with Erin, playing while they explore ----------
const radio = new Radio(() => sound && ac?.state === 'running' ? ac : null), OWN = new Set(['jetski', 'deli', 'hockey', 'surf', 'dig', 'clubhouse', 'jam', 'mikesarcade', 'football', 'nonna']); // games with their own music
let radioFor = null;
setInterval(() => { const now = mode === 'game' ? door?.game.id : mode; if (now !== radioFor) { radioFor = now; radio.reload(); songButton(); } radio.tick(!document.hidden && !(mode === 'game' && (game?.hush ?? OWN.has(door?.game.id)))); }, 60);
function songButton() { const b = $('song'), s = radio.song; b.hidden = !hasSong(s); b.textContent = s.bg ? '♪ On' : '♪ Off'; b.setAttribute('aria-label', s.bg ? 'My song is on. Turn it off' : 'My song is off. Turn it on'); b.setAttribute('aria-pressed', s.bg); }
$('song').onclick = () => { radio.reload(); radio.song.bg = !radio.song.bg; saveSong(radio.song); songButton(); document.activeElement.blur(); wake(); };
const chime = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, f, .5, .12), i * 110));
const jingle = () => [[392, 0, .08], [523, 60, .08], [659, 120, .16]].forEach(([f, ms, d]) => setTimeout(() => tone(f, f, d, .12, 'triangle'), ms)); // a short, cheerful three notes up as a minigame starts

// ---------- controls ----------
const keys = {}, touches = new Map(), undecided = new Set(); let mode = 'start', tap = false, hop1 = null, stick = null, grabTouch = false, grabAt = 0, goTouch = false, goAt = 0, walking = false, latch = false, latched = 0, looked = 9, grabMouse = false, dragging = false, lx = 0, ly = 0;
const LOOK = .0052;
const aim = (dx, dy, k = LOOK) => { me.yaw -= dx * k; me.pitch = Math.max(-1.45, Math.min(1.45, me.pitch - dy * k)); };
const cv = $('view'), grab = $('grab'), push = $('push');
const locked = () => document.pointerLockElement === cv;
cv.addEventListener('pointerdown', e => { if (mode !== 'play' && mode !== 'game') return; if (mode === 'game' && game.point) return $('gcard').hidden && game.point(e.clientX / innerWidth, e.clientY / innerHeight); if (mode === 'game' && (e.pointerType === 'mouse' || e.clientX >= innerWidth * .5 || stick)) { hop1 = e.pointerId; tap = true; return; }
  if (e.pointerType === 'mouse') { if (locked()) { grabMouse = true; return; } dragging = true; lx = e.clientX; ly = e.clientY; try { cv.setPointerCapture(e.pointerId); const p = cv.requestPointerLock?.(); p?.catch?.(() => {}); } catch {} return; }
  if (mode === 'play') $('pad').hidden = false; $('keys').hidden = true; try { cv.setPointerCapture(e.pointerId); } catch {}
  if (mode === 'play') { // the Move stick never leaves its corner. A thumb on it steers at once; anywhere else, sliding up or down walks and sliding sideways looks
    const r = $('stick').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (!stick && r.width && Math.hypot(e.clientX - x, e.clientY - y) < r.width * .65) { stick = { id: e.pointerId, x, y, dx: 0, dy: 0, fixed: true }; drag(e); }
    else { touches.set(e.pointerId, [e.clientX, e.clientY]); if (!stick) undecided.add(e.pointerId); }
    return; }
  if (e.clientX < innerWidth * .5 && !stick) { stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; $('stick').hidden = false; $('stick').className = ''; seat(); }
  else touches.set(e.pointerId, [e.clientX, e.clientY]); });
const seat = () => { const s = $('stick').style; if (mode === 'game') { s.left = stick.x + 'px'; s.top = stick.y + 'px'; } $('stick').firstChild.style.transform = `translate(${stick.dx * 30}px,${stick.dy * 30}px)`; };
const thumb = () => game?.stick ?? door?.game.stick; // a game can change what the stick is for while it runs
function park() { // when no thumb is on it, the stick waits in its corner so everybody can see where to put a thumb
  const on = touch && !stick && (mode === 'play' || mode === 'game' && !!thumb() && $('gcard').hidden), el = $('stick'), idle = mode === 'play' ? 'idle walk' : 'idle'; if (!stick && el.hidden === on) { el.hidden = !on; } const name = mode === 'play' ? 'Move' : thumb(); if (on && el.lastChild.textContent !== name) el.lastChild.textContent = name; if (on && el.className !== idle) { el.className = idle; el.style.left = el.style.top = el.firstChild.style.transform = ''; } }
function drag(e) { if (e.pointerType === 'mouse') { if (locked()) aim(e.movementX, e.movementY, .0024); else if (dragging) { aim(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY; } return; }
  if (undecided.has(e.pointerId)) { const [x, y] = touches.get(e.pointerId), dx = e.clientX - x, dy = e.clientY - y; if (Math.hypot(dx, dy) < 14) return; undecided.delete(e.pointerId); // which way did the thumb set off?
    if (!stick && Math.abs(dy) > Math.abs(dx)) { touches.delete(e.pointerId); stick = { id: e.pointerId, x, y, dx: 0, dy: 0 }; } }
  if (stick?.id === e.pointerId) { const R = mode === 'game' ? 42 : 38, x = (e.clientX - stick.x) / R, y = (e.clientY - stick.y) / R, l = Math.max(1, Math.hypot(x, y)); stick.dx = x / l; stick.dy = y / l; if (l > 1.25 && !stick.fixed) { const k = (l - 1.25) * R; stick.x += stick.dx * k; stick.y += stick.dy * k; } seat(); return; } // the stick follows a thumb that slides away
  const p = touches.get(e.pointerId); if (p) { looked = 0; aim(e.clientX - p[0], e.clientY - p[1]); p[0] = e.clientX; p[1] = e.clientY; } }
function lift(e) { if (hop1 === e.pointerId) hop1 = null; if (e.pointerType === 'mouse') { grabMouse = dragging = false; } if (stick?.id === e.pointerId) { stick = null; if (mode === 'play') $('stick').firstChild.style.transform = ''; park(); } touches.delete(e.pointerId); undecided.delete(e.pointerId); if (goTouch === e.pointerId) { goTouch = false; walking = !!goAt && performance.now() - goAt < 350; } if (grabTouch === e.pointerId) { if (grabAt && performance.now() - grabAt < 300) { latch = true; latched = 0; } grabTouch = false; grab.classList.remove('on'); } push.classList.remove('on'); }
addEventListener('pointermove', drag); addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
for (const b of [grab, push]) b.addEventListener('pointerdown', e => { e.preventDefault(); touches.set(e.pointerId, [e.clientX, e.clientY]); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('on'); if (b === grab) { grabTouch = e.pointerId; grabAt = latch ? 0 : performance.now(); latch = false; } else { me.in.push = true; latch = false; } }); // a thumb on a button can still steer the view
$('ahead').addEventListener('pointerdown', e => { e.preventDefault(); touches.set(e.pointerId, [e.clientX, e.clientY]); try { $('ahead').setPointerCapture(e.pointerId); } catch {} goTouch = e.pointerId; goAt = walking ? 0 : performance.now(); walking = false; me.went = true; }); // Go: hold it to walk ahead, or tap it once to keep walking and once more to stop. Sliding on it turns the view
const typing = e => e.target?.closest?.('input');
addEventListener('keydown', e => { if (e.code === 'Escape' && mode === 'style') return closeStyle(); if (typing(e) || mode === 'boat') return; if (e.repeat || e.metaKey || e.ctrlKey) return; keys[e.code] = true;
  if (mode === 'game') { if ($('gcard').hidden && game?.key?.(e)) return e.preventDefault(); if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) { tap = true; e.preventDefault(); } if (e.code.startsWith('Arrow')) e.preventDefault(); if (e.code === 'Escape') leave(); if (e.code === 'Enter' && !$('gcard').hidden) { e.preventDefault(); $('gplay').click(); } return; } if (mode === 'play' && !$('enter').hidden && (e.code === 'Enter' || e.code === 'KeyF')) { e.preventDefault(); return openDoor(); }
  if (e.code === 'KeyM' && (mode === 'play' || mode === 'map')) mode === 'play' ? openMap() : closeMap(); if (e.code === 'Escape' && mode === 'map') closeMap(); if (e.code === 'Escape' && mode === 'menu' && !entering) closeGames(); if (e.code === 'KeyG' && (mode === 'play' || mode === 'menu') && !entering) mode === 'play' ? openGames() : closeGames();
  if (mode === 'play') { if (e.code === 'KeyQ') sprint(); if (e.code === 'Space') { me.in.push = true; e.preventDefault(); } if (e.code === 'KeyR') goHome(); if (e.code.startsWith('Arrow')) e.preventDefault(); } });
addEventListener('keyup', e => keys[e.code] = false);
function letGo() { for (const k in keys) keys[k] = false; stick = hop1 = null; tap = latch = walking = goTouch = false; $('stick').hidden = true; $('stick').firstChild.style.transform = ''; touches.clear(); undecided.clear(); grabTouch = grabMouse = dragging = false; grab.classList.remove('on'); }
addEventListener('blur', letGo); document.addEventListener('visibilitychange', () => document.hidden && letGo());
for (const t of ['gesturestart', 'dblclick', 'contextmenu', 'selectstart']) document.addEventListener(t, e => typing(e) || e.preventDefault(), { passive: false }); // no zoom or long-press menus on iPads
const slides = e => { for (let q = e; q && q !== document.body; q = q.parentElement) if (q.scrollHeight > q.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(q).overflowY) || q.scrollWidth > q.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(q).overflowX)) return true; return false; }; let sliding = false; // is this inside a list that is longer than its box?
document.addEventListener('touchstart', e => { sliding = e.target instanceof Element && slides(e.target); }, { passive: true });
document.addEventListener('touchmove', e => { if (!sliding && !e.target.closest?.('.sheet,.tray,#menu,input') && e.cancelable) e.preventDefault(); }, { passive: false }); // a finger may move any such list, but never the page itself
function readInput(dt) { if (vr.on) return vr.input(dt); const k = (...c) => c.some(x => keys[x]) ? 1 : 0, I = me.in;
  I.x = k('KeyD') - k('KeyA'); I.y = k('KeyW') - k('KeyS'); I.auto = true; looked += dt;
  if (stick) { const n = Math.hypot(stick.dx, stick.dy), k = n < .14 ? 0 : 1; I.x = stick.dx * k; I.y = -stick.dy * k; if (I.y > .3 && Math.abs(I.x) < I.y * .55) I.x = 0; if (n > .45) { const q = Math.hypot(I.x, I.y) || 1; I.x /= q; I.y /= q; } // mostly up means straight ahead, and half a push is already full speed
    if (k && !touches.size && !me.held) { me.yaw -= I.x * Math.abs(I.x) * 2.1 * dt; I.x *= .55; } // one thumb is enough: pushing sideways also turns the view
    if (k && !touches.size && looked > 1.2) me.pitch += ((me.held && !me.held.zip ? Math.sign(I.y) * .4 : 0) - me.pitch) * (1 - Math.exp(-1.6 * dt)); } // look ahead while walking, and up while climbing
  if (stick?.dy > .5) walking = false; const go = walking || goTouch !== false; if (go && !(stick && Math.abs(stick.dy) > .3)) I.y = 1; $('ahead').classList.toggle('on', go); if ($('ahead').firstChild.data !== (walking ? 'Stop' : 'Go!')) $('ahead').firstChild.data = walking ? 'Stop' : 'Go!';
  if (latch) { latched = me.held ? -9 : latched + dt; if (latched > 1.2 || latched > -9 && latched < 0) latch = false; }
  me.boost = Math.max(0, me.boost - dt * .55); if (me.boost > .05 && !I.x && !I.y) I.y = 1; $('run').style.setProperty('--b', me.boost); I.grab = !!(k('ShiftLeft', 'ShiftRight', 'KeyE') || grabTouch !== false || latch || grabMouse); me.yaw += (k('ArrowLeft') - k('ArrowRight')) * 2.2 * dt; me.pitch = Math.max(-1.45, Math.min(1.45, me.pitch + (k('ArrowUp') - k('ArrowDown')) * 1.6 * dt)); }

// ---------- first steps: one short tip at a time, until each thing has been done once ----------
const TIPS = [['Tap Go to walk. Tap it again to stop', () => !!me.went], ['Slide sideways to look around', () => looked < .1], ['Walk into a tree to climb it', () => me.auto && !me.held?.zip], ['Tap Jump to hop off', () => !!me.jumped]]; let tipN = +(read('canopy.tips') || 0), shown = -1;
function coach() { if (tipN >= TIPS.length) return; if (shown !== tipN) { shown = tipN; $('keys').textContent = TIPS[tipN][0]; $('keys').className = 'pill tip'; $('keys').hidden = false; me.stride = 0; me.jumped = false; } if (!TIPS[tipN][1]()) return; tipN++; tone(660, 990, .16, .1, 'triangle'); try { localStorage.setItem('canopy.tips', tipN); } catch {} if (tipN >= TIPS.length) $('keys').hidden = true; }

// ---------- zones, map, saved finds ----------
let found = new Set(); try { found = new Set(JSON.parse(localStorage.getItem('canopy.found') || '[]')); } catch {}
let toastT = 0, near = '';
function toast(big, small) { vr.say(big, small); const t = $('toast'), b = document.createElement('b'); b.textContent = big; t.replaceChildren(b, small); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }
let cave = false;
function checkZones() { const p = me.p; if (!cave && Math.hypot(p.x - CAVE.x, p.z - CAVE.z) < 4 && p.y < 5) { cave = true; chime(); return toast('Crystal cave', 'You found the secret behind the waterfall!'); } let best = null; for (const z of ZONES) if (Math.hypot(p.x - z.x, p.z - z.z) < z.r) { best = z; if (p.y > z.y && !found.has(z.id)) { found.add(z.id); try { localStorage.setItem('canopy.found', JSON.stringify([...found])); } catch {} chime(); toast(z.name, found.size === ZONES.length ? 'You found every zone!' : `${found.size} of ${ZONES.length} zones found`); } }
  const n = `${look.name ? look.name + ', ' : ''}${best ? best.name : 'Forest path'}  ${found.size}/${ZONES.length}`; if (n !== near) $('where').textContent = near = n; }
function travel(z) { const [x, y, d, yaw] = z.spawn; home.ride = null; me.place(x, Math.max(y, groundY(x, d)), d, yaw); closeMap(); }
const goHome = () => travel(home.at ? { spawn: home.spawn() } : ZONES[0]);
const xy = z => [z.x * .98, z.z * .98];
// the family's games lead the game lists: Jenna, Nico, Vincenzo, Nonna, Pops, then everyone else in the order of games.js
const LEAD = ['jennastudio', 'nicosports', 'hockey', 'dig', 'nonna', 'football'], rank = d => LEAD.indexOf(d.game.id) + 1 || LEAD.length + 1, ordered = () => [...world.doors].sort((a, b) => rank(a) - rank(b));
function openMap() { showMenu(false); mode = 'map'; letGo(); document.exitPointerLock?.(); const f = [-Math.sin(me.yaw), -Math.cos(me.yaw)];
  const tri = ([x, z, r]) => { const s = r * .95; return `<path d="M${x - s} ${z + s * .6}L${x} ${z - s}L${x + s} ${z + s * .6}Z"/>`; }, [za, zb] = world.zip;
  $('plan').innerHTML = `<g fill="#6d8455" stroke="#51663f" stroke-width=".7">${world.trees.filter((t, i) => Math.hypot(t[0], t[1]) > 82 || i % 2 === 0).map(tri).join('')}</g><g stroke="#c9ad7c" stroke-width="4" stroke-linecap="round" fill="none"><path d="M0 14V46M-14 0L-27 15L0 46L40 50L38 -1L14 0L-8 -37L-27 15M-13 31L-35 37M0 46L-24 72"/></g><g stroke="#7a5636" stroke-width="2" stroke-dasharray="3 2" fill="none"><path d="M-44 -4L-30 -30L0 -50L46 -30V-15L52 9L40 36"/></g><path d="M-57 40C-57 32 -44 30 -38 36S-36 52 -46 53S-57 48 -57 40Z" fill="#7fb0bd" stroke="#e6dcc0" stroke-width="1.6"/><path d="M-62 46L-55 53L-51 58" stroke="#77756d" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M-58 50L-52 46" stroke="#fff" stroke-width="3"/><path d="M${za.x} ${za.z}L${zb.x} ${zb.z}" stroke="#2f2a22" stroke-width="1" stroke-dasharray="5 1.5"/>${ways ? ways.chart() : ''}${play_ ? play_.chart() : ''}${world.mushrooms.map(([x, z]) => `<path d="M${x - 2.6} ${z}a2.6 2.6 0 0 1 5.2 0Z" fill="#b5503f"/><path d="M${x} ${z}v2" stroke="#efe6d2" stroke-width="1.4"/>`).join('')}` + ZONES.map(z => { const [x, y] = xy(z); return `<circle cx="${x}" cy="${y}" r="9" fill="${z.tint}" stroke="#173b2c" stroke-width="${found.has(z.id) ? 3 : 1}"/><text x="${Math.max(-46, Math.min(46, x))}" y="${y + 16}">${z.name}</text>`; }).join('') + world.doors.map(d => `<path d="M-7 1L0 -7L7 1V8H-7Z" fill="${d.game.wall}" stroke="${d.game.roof}" stroke-width="2.4" transform="translate(${d.at.x} ${d.at.z})"/>`).join('') + (home.at ? `<path d="M-9 1L0 -9L9 1V10H-9Z" fill="${home.s.wall}" stroke="${home.s.roofC}" stroke-width="2.6" transform="translate(${home.at.x} ${home.at.z})"/><path d="M0 6C-6 1 -3 -3 0 0C3 -3 6 1 0 6Z" fill="#e8455f" transform="translate(${home.at.x} ${home.at.z})"/>` : '') + `<path d="M0 -7L5 5L0 2L-5 5Z" fill="#ff5a36" stroke="#fff" stroke-width="1.2" transform="translate(${me.p.x} ${me.p.z}) rotate(${Math.atan2(f[0], -f[1]) * 57.3})"/>`;
  const mine = []; { const b = button('', 'got', () => travel({ spawn: landing.foot })); b.style.setProperty('--c', '#f4604a'); for (const [t, v] of [['i', ''], ['b', 'Paddle boat ride'], ['span', 'Go'], ['small', 'Down the river to the beach and back, at Waterfall Pond.']]) { const e = document.createElement(t); e.textContent = v; b.append(e); } mine.push(b); } if (home.at) { const b = button('', 'got', goHome); b.style.setProperty('--c', home.s.wall); for (const [t, v] of [['i', ''], ['b', 'My treehouse'], ['span', 'Go'], ['small', `Your home base at ${home.at.name}.`]]) { const e = document.createElement(t); e.textContent = v; b.append(e); } mine.push(b); }
  $('list').replaceChildren(...mine, ...ordered().map(d => { const b = document.createElement('button'), i = document.createElement('i'), n = document.createElement('b'), g = document.createElement('span'), s = document.createElement('small'); b.className = 'got'; b.style.setProperty('--c', d.game.wall); n.textContent = d.game.name; g.textContent = 'Go'; s.textContent = 'Minigame. ' + d.game.how; b.append(i, n, g, s); b.onclick = () => travel({ spawn: d.foot }); return b; }), ...ZONES.map(z => { const b = document.createElement('button'); b.className = found.has(z.id) ? 'got' : ''; b.style.setProperty('--c', z.tint); b.innerHTML = `<i></i><b>${z.name}</b><span>Go</span><small>${z.how}</small>`; b.onclick = () => travel(z); return b; }));
  $('map').hidden = false; $('close').focus(); }
function closeMap() { if (mode === 'map') mode = 'play'; $('map').hidden = true; document.activeElement?.blur(); }
// the menu button on top: everything that isn't a thumb control lives behind it
function showMenu(on) { $('menu').hidden = !on; $('menuBtn').setAttribute('aria-expanded', on); if (on) { $('howTouch').hidden = !touch; $('howKeys').hidden = touch; } }
$('menuBtn').onclick = () => { showMenu($('menu').hidden); $('menuBtn').blur(); };
$('menu').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.id !== 'snd' && b.id !== 'song') showMenu(false); });
addEventListener('pointerdown', e => { if (!$('menu').hidden && !e.target.closest?.('#menu,#menuBtn')) showMenu(false); }, true);
addEventListener('keydown', e => { if (e.code === 'Escape') showMenu(false); });
$('mapBtn').onclick = openMap; $('close').onclick = closeMap; $('map').onclick = e => { if (e.target.id === 'map') closeMap(); }; $('home').onclick = goHome;
$('snd').onclick = () => { sound = !sound; $('snd').textContent = sound ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', sound); document.activeElement.blur(); wake(); };
// ---------- gorillas: the five you play as, and the ones you make to live in the world ----------
let model = null, back = 'start', turn = 0, hop = 0, spinning = null, view = 'me', pal = null, sure = null; const STAND = V(0, 1.6, 7.2);
const now = () => view === 'pal' ? pal.look : look; // whoever is on the stand
const prizeOf = id => GAMES.find(g => g.prize?.id === id), unwon = id => { const g = prizeOf(id); return !!g && !read('canopy.' + g.id)?.done; }; // some wearables are prizes: win that game first
const saveCrew = () => { crew.list[crew.on] = look; try { localStorage.setItem('canopy.crew', JSON.stringify(crew)); } catch {} };
function put(l) { if (view === 'pal') pal.look = l; else { look = l; saveCrew(); } }
function dress(jump = true) { model.setLook(now()); if (jump) { hop = 1; tone(420, 640, .1, .08); } }
function wear(change) { put(cleanLook({ ...now(), ...change })); dress(); drawPanel(); }
function button(label, cls, fn, on, color) { const b = document.createElement('button'); b.className = cls; if (on !== undefined) b.setAttribute('aria-pressed', on); b.onclick = fn; if (color) { b.style.setProperty('--c', color); b.setAttribute('aria-label', label); } else b.textContent = label; return b; }
const TABS = [['fur', 'Color'], ['hair', 'Hair'], ['hat', 'Hats'], ['face', 'Faces'], ['mouth', 'Teeth'], ['body', 'Outfits'], ['wrist', 'Wrists'], ['glam', 'Makeup']]; let tab = 'fur';
function show(v, p) { view = v; pal = p || null; sure = null; model.setLook(now()); turn = 0; $('choices').scrollTop = 0; drawPanel(); }
function drawPanel() { const l = now(), edit = view !== 'world'; $('segMe').setAttribute('aria-pressed', view === 'me'); $('segWorld').setAttribute('aria-pressed', view !== 'me'); $('slots').hidden = view !== 'me'; $('nameRow').hidden = $('tabs').hidden = !edit;
  if (document.activeElement !== $('who')) $('who').value = l.name;
  if (view === 'me') $('slots').replaceChildren(...Array.from({ length: CREW }, (_, i) => { const c = crew.list[i], b = button(c ? `Play as ${c.name || 'gorilla ' + (i + 1)}` : 'New gorilla', c ? 'slot' : 'slot new', () => { saveCrew(); if (!c) crew.list.push(fancy({})); crew.on = c ? i : crew.list.length - 1; look = crew.list[crew.on]; saveCrew(); $('who').blur(); show('me'); dress(); }, i === crew.on, c ? c.fur : '#fff'); b.append(c ? (c.name || String(i + 1)).slice(0, 1).toUpperCase() : '+'); b.hidden = i > crew.list.length; return b; }));
  $('gone').hidden = !(view === 'pal' ? pal.id : view === 'me' && crew.list.length > 1); $('gone').textContent = sure ? 'Tap again to remove' : 'Remove'; $('done').textContent = view === 'pal' ? pal.id ? 'Save' : 'Add to world' : view === 'me' ? back === 'start' ? 'Done' : 'Play' : 'Done';
  if (!edit) { const all = pals.list, note = document.createElement('p'); note.textContent = all.length ? `${all.length} ${all.length === 1 ? 'gorilla lives' : 'gorillas live'} in your world.${all.length > others.max ? ' They take turns coming out.' : ''} ${pals.shared ? 'They show up on every device you use.' : 'Saved on this device for now.'}` : 'Make a gorilla and it will run, climb and swing around the world with you. Make as many as you like.';
    $('choices').className = 'people'; $('choices').replaceChildren(button('New world gorilla', 'make', () => { show('pal', { id: null, look: fancy({ name: pickOne(NAMES) }) }); dress(); }), note, ...all.map(p => { const b = button(p.look.name || 'Gorilla', 'pal', () => { show('pal', { id: p.id, look: { ...p.look } }); dress(); }); b.style.setProperty('--c', p.look.fur); return b; })); return; }
  $('tabs').replaceChildren(...TABS.map(([k, n]) => button(n, 'tab', () => { tab = k; $('choices').scrollTop = 0; drawPanel(); }, tab === k)));
  if (tab === 'glam') { $('choices').className = 'items'; const w = world.doors.find(d => d.game.id === 'jennastudio'), go = button('Visit Jenna’s Style Studio', 'item', () => { closeStyle(); from = mode; startGame(w); }), off = Object.keys(GLAM).filter(k => (l[k] || 'none') !== 'none'), wipe = button(off.length ? 'Take off makeup, jewelry and hair color' : 'No makeup on yet', 'item', () => wear(Object.fromEntries(off.map(k => [k, 'none'])))); go.hidden = view !== 'me' || !w; wipe.disabled = !off.length; $('choices').replaceChildren(go, wipe); return; } // makeup lives in Jenna's studio (jenna-studio.js); here it can only come off
  if (tab !== 'fur') { $('choices').className = 'items'; $('choices').replaceChildren(...ITEMS[tab].map(([id, n]) => { const shut = unwon(id), b = button(shut ? `${n}: finish ${prizeOf(id).name} to win it` : n, shut ? 'item shut' : 'item', () => wear({ [tab]: id }), l[tab] === id); b.disabled = shut; return b; })); return; }
  $('choices').className = 'colors'; const names = ['Blue', 'Aqua', 'Green', 'Lime', 'Yellow', 'Orange', 'Red', 'Pink', 'Purple', 'White', 'Brown', 'Charcoal'], own = document.createElement('label'); own.className = 'own'; own.textContent = 'Any color'; const pick = document.createElement('input'); pick.type = 'color'; pick.id = 'anyColor'; pick.value = l.fur; pick.onchange = () => wear({ fur: pick.value }); own.append(pick);
  const h = t => { const p = document.createElement('p'); p.textContent = t; return p; }; $('choices').replaceChildren(h('Fur'), ...FURS.map((c, i) => button(names[i], 'dot', () => wear({ fur: c }), l.fur === c, c)), own, h('Face and chest'), ...SKINS.map((c, i) => button(['Sand', 'Tan', 'Stone', 'Cocoa'][i], 'dot', () => wear({ skin: c }), l.skin === c, c))); }
function openStyle() { back = mode === 'start' ? 'start' : 'play'; letGo(); document.exitPointerLock?.(); mode = 'style'; model ||= new Gorilla(scene, look); model.first = true; model.show(true); arms.show(false); for (const id of ['start', 'top', 'pad', 'keys', 'map']) $(id).hidden = true; $('toast').classList.remove('on'); $('style').hidden = false; show('me'); }
function closeStyle() { $('who').blur(); saveCrew(); $('style').hidden = true; model.show(false); arms.dispose(); arms = new Arms(scene, look, true); camera.clearViewOffset(); near = ''; if (back === 'start') { mode = 'start'; $('start').hidden = false; } else play(); }
$('mine').onclick = $('mine2').onclick = openStyle; $('segMe').onclick = () => { $('who').blur(); show('me'); }; $('segWorld').onclick = () => { $('who').blur(); show('world'); };
$('done').onclick = () => { $('who').blur(); if (view !== 'pal') return closeStyle(); const fresh = !pal.id, name = pal.look.name ||= pickOne(NAMES), id = pals.save(pal.id, pal.look); if (!fresh) return show('world'); others.greet(id, back === 'play' ? me.p : V(0, 0, 18)); chime(); show('world'); if (back === 'play') { closeStyle(); toast(name, 'just moved into your world'); } };
$('gone').onclick = async () => { if (!sure) { sure = setTimeout(() => { sure = null; if (mode === 'style') drawPanel(); }, 3000); return drawPanel(); } clearTimeout(sure); sure = null; if (view === 'pal') { const id = pal.id; show('world'); if (!await pals.remove(id)) toast('Not removed', 'Try again in a moment'); } else { crew.list.splice(crew.on, 1); crew.on = Math.max(0, crew.on - 1); look = crew.list[crew.on]; saveCrew(); show('me'); } };
$('who').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); }; $('who').oninput = () => put({ ...now(), name: $('who').value.trim().slice(0, 14) }); $('who').onchange = drawPanel;
function fancy(o) { o = { fur: pickOne(FURS), skin: pickOne(SKINS), ...o }; for (const k in ITEMS) o[k] = Math.random() < .3 ? 'none' : pickOne(ITEMS[k])[0]; for (const k in ITEMS) if (unwon(o[k])) o[k] = 'none'; return cleanLook(o); }
$('dice').onclick = () => wear(fancy({ name: now().name }));
$('turntable').onpointerdown = e => { spinning = e.clientX; $('turntable').setPointerCapture(e.pointerId); }; $('turntable').onpointermove = e => { if (spinning !== null) { turn += (e.clientX - spinning) * .012; spinning = e.clientX; } }; $('turntable').onpointerup = $('turntable').onpointercancel = () => spinning = null;
const still = { v: V(), hn: V(), hp: V(), dn: V(), held: null, stride: 0, dist: () => 9 };
function styleShot(dt) { const wide = innerWidth > innerHeight, W = innerWidth, H = innerHeight, panel = $('tray').getBoundingClientRect(); camera.setViewOffset(W, H, wide ? panel.width / 2 : 0, wide ? 0 : panel.height / 2, W, H);
  hop = Math.max(0, hop - dt * 1.6); if (spinning === null && !calm) turn += dt * .25 * (hop ? 0 : 1); const y = Math.sin(hop * Math.PI) * .35, d = wide ? 2.7 : 3.3; camera.position.set(STAND.x, STAND.y + 1.15, STAND.z + d); camera.lookAt(STAND.x, STAND.y + .82, STAND.z);
  model.update({ ...still, p: V(STAND.x, STAND.y + .45 + y, STAND.z), grounded: y < .02, wave: hop > 0 ? 1 : 0, faceYaw: Math.PI + turn }, dt); }

function play() { mode = 'play'; $('start').hidden = true; $('top').hidden = false; $('pad').hidden = !touch; $('keys').hidden = true; showMenu(false); document.activeElement?.blur(); }
let leaving = false;
$('go').onclick = () => { if (leaving) return; leaving = true; wake(); [0, 160, 320, 420, 520].forEach((ms, i) => setTimeout(() => tone(i === 4 ? 150 : 110, 45, .28, .3, 'triangle'), ms)); setTimeout(chime, 560);
  const enter = () => { me.place(...(home.spawn() || ZONES[0].spawn)); play(); if (gift) { const k = gift; gift = 0; setTimeout(() => { shine(k); toast(`${k} shiny pebbles!`, 'A welcome gift from Aunt Kelly. Find more in the forest and the mini games'); }, 1500); } }; if (calm) return enter(); $('start').classList.add('out'); $('iris').classList.add('go'); setTimeout(enter, 620); setTimeout(() => $('iris').classList.remove('go'), 1500); };

// ---------- minigames: a door in every colored treehouse ----------
const hosts = world.doors.map(d => { const g = new Gorilla(scene, cleanLook(d.game.host)), t = tag(d.game.host.name); t.position.copy(d.host).add(V(0, 2.15, 0)); scene.add(t); return { g, t, d, met: false }; }), stand = { v: V(), hn: V(), hp: V(), dn: V(), held: null, stride: 0, dist: () => 9, grounded: true };
let game = null, door = null, entering = false, from = 'play', spot = null; // from: the screen under the mini games menu; spot: where to put the player after a game started from that menu
function doorways(dt) { let at = null; const near = {}; for (const h of hosts) { const n = h.d.game.host.name; if (!near[n] || camera.position.distanceTo(h.d.host) < camera.position.distanceTo(near[n].d.host)) near[n] = h; } /* a host with two games moves to whichever of those treehouses is closest */ for (const h of hosts) { const { d } = h, far = camera.position.distanceTo(d.host), id = (FAMILY.some(f => f.name === d.game.host.name) ? 'home:kin:' : 'home:host:') + d.game.host.name, mine = near[d.game.host.name] === h, out = far > 30 && others.list.some(o => o.id === id), away = !mine || out; if (h.away !== away) { h.away = away; h.g.show(!away); } if (mine) { if (out) others.gone.delete(id); else others.gone.add(id); } /* a host is never in two places: out in the forest, or at the door when you come close */ h.t.visible = far < 45 && far > 3.5 && !away; if (far < 90 && !away) h.g.update({ ...stand, p: V(d.host.x, d.host.y + .45, d.host.z), wave: far < 14 ? 1 : 0, faceYaw: far < 14 ? Math.atan2(d.host.x - me.p.x, d.host.z - me.p.z) : Math.PI }, dt);
    d.label.visible = mode === 'play' && !home.inside(me.p) && Math.hypot(me.p.x - d.at.x, me.p.z - d.at.z) > 9; const close = mode === 'play' && Math.abs(me.p.y - .45 - d.at.y) < 1.2 && Math.hypot(me.p.x - d.at.x, me.p.z - d.at.z) < 2.6; if (close) at = d; if (far < 5 && !h.met && mode === 'play') { h.met = true; toast(d.game.host.name, d.game.hello); }
    const open = door === d ? -1.9 : 0; d.hinge.rotation.y += (open - d.hinge.rotation.y) * (1 - Math.exp(-7 * dt)); }
  const use = !at && mode === 'play' ? home.offer(me) || (landing.near(me.p) ? 'boat' : null) : null, word = use ? { boat: 'Get on the paddle boat', swing: 'Get on the swing', fix: 'Change my house', decorate: 'Decorate this floor' }[use] : 'Open the door'; if ($('enter').textContent !== word) $('enter').textContent = word; $('enter').hidden = !at && !use || entering; doorways.at = at; doorways.use = use; }
function board() { if (entering || boat) return; entering = true; $('enter').hidden = true; letGo(); document.exitPointerLock?.(); wake(); jingle(); shut(() => { boat = ride({ look, calm, sound: () => sound && ac?.state === 'running' ? ac : null, leave: hopOut }); boat.resize(camera.aspect); mode = 'boat'; entering = false; for (const id of ['top', 'pad', 'keys', 'toast']) $(id).hidden = true; }); }
function hopOut() { if (mode !== 'boat' || entering) return; entering = true; shut(() => { boat.dispose(); boat = null; entering = false; $('toast').hidden = false; letGo(); me.place(...landing.foot); near = ''; play(); }); }
const shut = go => { if (calm) return go(); $('iris').classList.remove('go'); void $('iris').offsetWidth; $('iris').classList.add('go'); setTimeout(go, 620); setTimeout(() => $('iris').classList.remove('go'), 1500); };
let fixing = -1; // the floor of the player's house to decorate
async function openDoor(d = doorways.at) { if (!d && doorways.use === 'boat') return board(); if (!d && doorways.use === 'swing') { home.hop(me); return slap(1); } if (!d && (doorways.use === 'fix' || doorways.use === 'decorate')) { fixing = home.floorOf(me.p); return startGame(world.doors.find(q => q.game.id === 'dream')); } if (!d || entering) return; entering = true; door = d; $('enter').hidden = true; letGo(); document.exitPointerLock?.(); jingle(); const wait = new Promise(r => setTimeout(r, 450));
  try { const mod = await d.game.load(); await wait; shut(() => { game = mod.create({ look, calm, sound: () => sound && ac?.state === 'running' ? ac : null, el: { say: $('gsay'), stars: $('gstars'), tries: $('gtries'), bar: $('gbar'), power: $('gpower'), extra: $('gextra'), game: $('game'), card }, mix: (n, skip = []) => mix(n, made(), [look.name, d.game.host.name, ...skip]), done: finish, world, purse, goHome: () => leave(true), floor: fixing, dress: l => { look = cleanLook(l); saveCrew(); arms.dispose(); arms = new Arms(scene, look, true); }, shut: id => unwon(id) ? prizeOf(id).name : '', album, friends: () => [...GAMES.map(g => g.host), ...made()], pay: k => { purse.add(k); shine(k); return k; } }); fixing = -1; $('game').dataset.game = d.game.id; game.id = d.game.id; mode = 'game'; entering = false; game.resize(camera.aspect); for (const id of ['start', 'games', 'top', 'pad', 'keys', 'toast']) $(id).hidden = true; $('game').hidden = false; $('ghost').textContent = d.game.host.name; $('ghelp').replaceChildren(...d.game.help.map(([a, b, c]) => { const li = document.createElement('li'), h = document.createElement('b'); h.textContent = a; if (c) h.style.color = c; li.append(h, ' ' + b); return li; })); card(game.intro[0], game.intro[1], 'Start'); }); }
  catch { entering = false; fixing = -1; door = spot = null; if (mode === 'menu') closeGames(); toast('The door is stuck', 'Try it again in a moment'); } }
function card(title, text, play) { $('gtitle').textContent = title; $('gtext').textContent = text; $('gplay').textContent = play; $('gcard').hidden = false; $('gjump').hidden = $('ghelp').hidden = play !== 'Start'; $('gjump').hidden = true; }
$('gplay').onclick = () => { $('gcard').hidden = true; $('gjump').hidden = !touch || !door?.game.jump; letGo(); game.go(); };
const made = () => [...FAMILY, ...pals.list.map(p => p.look), ...crew.list.filter(l => l !== look).map(cleanLook)]; // the family and the gorillas people made: they turn up in the background of the mini games, next to hosts and new ones
function finish({ stars, of, tries, text }) { const g = door.game, key = 'canopy.' + g.id, old = read(key), first = !old?.done, pay = g.id === 'dream' ? 0 : purse.add(20 + Math.round(30 * Math.min(1, stars / (of || 1))) + (first ? 50 : 0)); try { localStorage.setItem(key, JSON.stringify({ done: true, stars: Math.max(stars, old?.stars || 0), tries: Math.min(tries, old?.tries || 1e9) })); } catch {}
  setTimeout(() => { if (mode !== 'game' || door?.game !== g) return; letGo(); card('You did it!', `${text || `${stars} of ${of} stars, in ${tries} ${tries === 1 ? 'try' : 'tries'}.`} ${first ? g.prize.said : `Best: ${Math.max(stars, old.stars)} stars.`}${pay ? ` You earned ${pay} shiny pebbles!` : ''}`, g.again); if (pay) shine(pay); }, 2200); }
function leave(toHome) { if (mode !== 'game' || entering) return; entering = true; shut(() => { game.dispose(); game = null; home.ride = null; if (home.refresh()) renderer.shadowMap.needsUpdate = true; nameHome(); entering = false; $('game').hidden = true; $('toast').hidden = false; const d = door; door = null; letGo(); if (toHome === true && home.at) me.place(...home.spawn()); else if (spot) me.place(...spot); else if (d) me.place(...d.back.slice(0, 3), Math.PI); spot = null; near = ''; play(); }); }
const nameHome = () => { $('home').textContent = home.at ? 'My house' : 'Start deck'; $('home').classList.toggle('mine', !!home.at); }; nameHome();
// ---------- the mini games menu: every game in one list, ready to play ----------
function openGames() { if (entering || leaving && mode === 'start') return; showMenu(false); from = mode; mode = 'menu'; letGo(); document.exitPointerLock?.(); $('enter').hidden = true;
  $('glist').replaceChildren(...ordered().map(d => { const g = d.game, best = read('canopy.' + g.id), el = document.createElement('article'), pic = document.createElement('img'), text = document.createElement('div'), name = document.createElement('h3'), about = document.createElement('p'), score = document.createElement('small'), row = document.createElement('div'); el.style.setProperty('--c', g.wall); pic.src = g.pic; pic.alt = ''; name.textContent = g.name; about.textContent = g.about; score.textContent = best?.done ? `Finished! Best: ★ ${best.stars}` : 'Not finished yet'; row.className = 'row';
    row.append(button('Play', 'gplay', () => startGame(d)), button('Go to its treehouse', 'gwalk', () => { closeGames(); if (mode === 'start') { $('start').hidden = true; play(); } const [x, y, z, yaw] = d.foot; me.place(x, Math.max(y, groundY(x, z)), z, yaw); })); text.append(name, about, score, row); if (g.inside?.length) { const count = document.createElement('strong'); count.textContent = `${g.inside.length} arcade games`; count.style.cssText = 'display:block;margin-bottom:4px'; about.after(count); } el.append(pic, text); return el; }));
  $('games').hidden = false; $('gclose').focus(); }
function closeGames() { if (mode === 'menu') mode = from; $('games').hidden = true; document.activeElement?.blur(); }
function startGame(d) { if (entering) return; wake(); spot = from === 'play' ? [me.p.x, me.p.y - .45, me.p.z, me.yaw] : null; openDoor(d); }
$('gamesBtn').onclick = $('games1').onclick = openGames; $('gclose').onclick = () => { if (!entering) closeGames(); }; $('games').onclick = e => { if (e.target.id === 'games' && !entering) closeGames(); };
const sprint = () => { if (mode === 'play') { me.boost = Math.min(1, me.boost + .2); tone(130 + me.boost * 90, 70, .06, .07, 'triangle'); } }; $('run').onpointerdown = e => { e.preventDefault(); $('run').classList.add('on'); sprint(); }; addEventListener('pointerup', () => $('run').classList.remove('on')); // tap fast to run: every tap adds speed, and it fades by itself
$('gleave').onclick = $('gexit').onclick = () => leave(); $('enter').onclick = () => openDoor(); $('gjump').onpointerdown = e => { e.preventDefault(); hop1 = e.pointerId; tap = true; };

// ---------- playing in a headset: see vr.js ----------
const vr = headset({ renderer, scene, camera, me, hands, placeArm, others, frame: dt => frame(dt), resize: () => resize(), start: () => { if (mode === 'start') $('go').onclick(); }, playing: () => mode === 'play', door: () => doorways.at || (doorways.use === 'boat' ? landing : null) });

// ---------- loop ----------
const STEP = 1 / 120; let acc = 0, half = false, idle = 0, time = 0, last = 0, slow = 0, eyeY = 0;
function resize() { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 86 : 74; camera.updateProjectionMatrix(); game?.resize(camera.aspect); boat?.resize(camera.aspect); for (const s of [...world.signs, ...world.doors.map(d => d.label)]) { const k = camera.aspect < 1 ? .36 : .27; s.scale.set(k, k / 5, 1); } }
addEventListener('resize', resize); resize();
function simulate(dt) { time += dt; world.animate(time, calm ? 0 : 1); me.carry = true; if (!home.step(dt, me, calm) && (play_?.ride || !ways?.step(dt, me)) && !play_?.step(dt, me)) { me.step(dt); play_?.bounce(me); } if (play_?.landed) { play_.landed = false; walking = false; } if (play_?.tip) { toast(...play_.tip); play_.tip = null; } if (ways?.tip) { toast(...ways.tip); ways.tip = null; } { const k = hunt.step(dt, me); if (k) { shine(k); if (k > 5) toast('Golden pebble!', 'Worth 25 shiny pebbles'); } } half = !half; if (half) others.step(dt * 2, me.p); for (const e of me.events) { if (e === 'push') me.jumped = true; if (e === 'push') tone(170, 420, .16, .14, 'triangle'); if (e === 'land') slap(1); if (e === 'whee') tone(420, 980, .5, .12, 'triangle'); if (e === 'boing') tone(160, 620, .3, .2, 'sine'); } me.events.length = 0; }
function frame(dt) { park();
  if (mode === 'boat') { boat.frame(dt); return renderer.render(boat.scene, boat.camera); }
  landing.bob(dt, calm);
  if (mode === 'game') { const k = (...c) => c.some(x => keys[x]) ? 1 : 0; game.frame(dt, { steer: Math.max(-1, Math.min(1, k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + (stick ? stick.dx * 1.25 : 0))), press: tap, lift: Math.max(-1, Math.min(1, k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') - (stick ? stick.dy * 1.25 : 0))), hold: hop1 !== null || !!k('Space', 'ArrowUp', 'KeyW') }); tap = false; return renderer.render(game.scene, game.camera); }
  if (mode === 'play') { readInput(dt); acc = Math.min(acc + dt, .1); while (acc >= STEP) { simulate(STEP); acc -= STEP; } checkZones(); grab.classList.toggle('near', !!me.held && !me.auto || !me.auto && !me.grounded && !!me.findHold(TUNE.reach)); grab.classList.toggle('on', latch || grabTouch !== false); if (touch && !vr.on) coach(); }
  else if (mode !== 'map' && mode !== 'menu') { idle = Math.min(idle + dt, .1); while (idle >= STEP * 2) { time += STEP * 2; world.animate(time, calm ? 0 : 1); others.step(STEP * 2, null); idle -= STEP * 2; } }
  const show = mode === 'play' || mode === 'map' || (mode === 'menu' && from === 'play'); 
  const indoors = home.inside(me.p); for (const [i, s] of world.signs.entries()) s.visible = show && !indoors && Math.hypot(me.p.x - ZONES[i].x, me.p.z - ZONES[i].z) > ZONES[i].r + 4;
  if (show) { const y = me.p.y + .95; eyeY = Math.abs(y - eyeY) > .6 ? y : eyeY + (y - eyeY) * (1 - Math.exp(-30 * dt)); if (vr.on) { vr.view(eyeY); vr.arms(dt); } else { camera.position.set(me.p.x, eyeY, me.p.z); camera.rotation.set(me.pitch, me.yaw, 0, 'YXZ'); const wide = (camera.aspect < 1 ? 86 : 74) + (calm ? 0 : Math.min(12, Math.max(0, Math.hypot(me.v.x, me.v.z) - 7.5) * 1.5)); if (Math.abs(wide - camera.fov) > .05) { camera.fov += (wide - camera.fov) * (1 - Math.exp(-5 * dt)); camera.updateProjectionMatrix(); } moveHands(dt, time); } }
  else if (mode === 'style') styleShot(dt); else titleShot(time);
  if (mode === 'play') { others.turns(dt, camera); gallery.step(me.p); }
  if (mode !== 'map' && mode !== 'menu') others.draw(dt, camera.position, mode === 'style' ? STAND : null);
  if (mode !== 'map' && mode !== 'menu') { doorways(dt); hunt.draw(dt, camera, calm); } drift(calm ? 0 : time);
  if (vr.on) vr.draw(dt); else renderer.render(scene, camera);
}
let loop = function (ms) { requestAnimationFrame(t => loop(t)); if (vr.on) return void (last = ms); const dt = Math.min(.1, (ms - last) / 1000); last = ms; frame(dt);
  if (mode === 'play' || mode === 'game' || mode === 'boat') { slow = dt > .024 ? slow + 1 : Math.max(0, slow - 1); if (slow > 60 && ratio > .8) { ratio = Math.max(.8, ratio * .8); slow = 0; resize(); if (ratio < 1.2) { others.max = 10; others.fill(); } } } } // lower the resolution on slower devices
window.canopy = { landing, board, hopOut, get boat() { return boat; }, fun: play_, ways, home, purse, hunt, openDoor, openGames, leave, get game() { return game; }, get mode() { return mode; }, others, pals, crew, show, openStyle, wear, closeStyle, get look() { return look; }, flight, setTime: t => time = t, me, world, frame, simulate, renderer, camera, ZONES, play, stop: () => { loop = () => {}; } };
await Promise.race([world.ready, new Promise(r => setTimeout(r, 9000))]); renderer.shadowMap.needsUpdate = true; world.ready.then(() => renderer.shadowMap.needsUpdate = true);
$('go').disabled = false; $('go').textContent = 'Play';
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ on: mode === 'play' || mode === 'map' || mode === 'game' || mode === 'boat' || (mode === 'style' && back === 'play'), p: me.p.toArray(), yaw: me.yaw }));
const begin = d => { if (d?.on) { me.place(d.p[0], d.p[1] - .5, d.p[2], d.yaw); play(); } requestAnimationFrame(t => { last = t; loop(t); }); };
hot?.ready ? hot.ready(begin) : begin(hot?.data);
