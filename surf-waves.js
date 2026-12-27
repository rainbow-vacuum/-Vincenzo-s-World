// Clara's Surf Shack: the waves and their rules. No drawing in here, so a test can play it by itself.
// You ride to the right. x: how far along the wave, y: height above the water, c: how far up the wave face you carved (0 bottom, 1 the lip).
// Jump button: tap to jump, tap again high in the air for a spin, hold and let go inside a barrel. Stick: carve up and down, and pick a trick in the air. Trick and Grab buttons: tricks.
export const BEAT = .5, SPEED = 10, STEP = SPEED * BEAT, PART = 18, ROOF = 5, LIP = 3.6, KAHUNA = 5; // a wave has parts of 18 beats, with a flag after each
const G = 38, JUMP = 13.7, BALL = 19.6, RAMP = 20.5, SPOUT = 27, RIDER = 1.75, DUCK = 1.25, H = 1 / 120;
export const face = c => LIP * c ** 1.5; // how high the water is where you ride
// Tricks. Trick button: a spin or a flip, by where the stick points. Grab button: hold on for as long as you dare. Land before a trick is over and you fluff it
export const TRICKS = { spin: { name: 'Spin', t: .42, pts: 100, turn: 1 }, nips: { name: 'Reverse Spin', t: .42, pts: 120, turn: 1 }, roll: { name: 'Barrel Roll', t: .5, pts: 180 }, back: { name: 'Backflip', t: .55, pts: 220 }, front: { name: 'Front Flip', t: .55, pts: 240 },
  banana: { name: 'Banana Grab', pts: 90, grab: 1 }, nose: { name: 'Nose Grab', pts: 100, grab: 1 }, tail: { name: 'Tail Grab', pts: 100, grab: 1 }, method: { name: 'Monkey Method', pts: 120, grab: 1 }, super: { name: 'Superman', pts: 140, grab: 1 } };
const TDIR = { n: 'spin', l: 'nips', r: 'roll', u: 'back', d: 'front' }, GDIR = { n: 'banana', u: 'nose', d: 'tail', l: 'method', r: 'super' };
export const aim = (steer, lift) => Math.abs(steer) > .5 || Math.abs(lift) > .5 ? Math.abs(lift) >= Math.abs(steer) ? lift > 0 ? 'u' : 'd' : steer < 0 ? 'l' : 'r' : 'n', trickAt = (steer, lift) => TDIR[aim(steer, lift)], grabAt = (steer, lift) => GDIR[aim(steer, lift)];
// One word for each beat. b buoy, c crab on a rock, s shark (all: jump, or carve up behind them), g seagull (stay down), f beach ball (bounces you), t sandcastle tower (needs a ball), R raft to land on (number: beats long), r crab on a raft,
// B barrel (number: beats long); inside it u coral from below, d seaweed from above, w a gap between both. Shells: o low, O at jump height, p up high, e way up in the sky; in a barrel 1, 2, 3 from low to high.
// New: W whirlpool (jump or carve round), A floating ramp, J glow jellyfish (bouncy), H whale (spouts you sky high), D dolphin (be in the air next to it), v a ship's wake (jump it, it rolls up the whole wave),
// P pelican dropping coconuts on the low water (carve up), K the lip crashing down (stay low). Captain Squid: m arm arching over (stay low), n arm lying across (jump), z arm in the low water (carve up), y arm on the high water (stay low), h his bouncy head
const SIZE = { b: { hw: .4, h: 1.1 }, c: { hw: .6, h: 1.05 }, s: { hw: .95, h: 1.05 }, g: { hw: .6, h: 9, low: 2.35 }, f: { hw: .9 }, t: { hw: .6, h: 3.1 }, r: { hw: .45, h: 1.95, base: 1.1 }, u: { hw: .5, h: 1.6 }, d: { hw: .5, h: 9, low: 2.9 }, w: { hw: .4, h: .95, low: 4.3 },
  W: { hw: 1.3, h: .45 }, A: { hw: .8 }, J: { hw: 1 }, H: { hw: 1.6 }, D: { hw: 1.7 }, v: { hw: .4, h: .8, rel: 1 }, P: { hw: .55, col: .42 }, K: { hw: 1.1, up: .5 }, m: { hw: .6, h: 9, low: 2.35 }, n: { hw: .45, h: .85, rel: 1 }, z: { hw: .55, col: .42 }, y: { hw: .9, up: .5 }, h: { hw: 1.7 } };
const SHELL = { o: .9, O: 3.1, p: 5.5, e: 8, 1: .8, 2: 2.3, 3: 3.7 };
const LAYOUT = [
  { name: 'Sunny Shallows', swell: .35, pace: 1, medals: [1800, 4000, 8000, 16000], parts: [
    '. . . o . . b+O . . o . . c+O . . o . b+O',
    '. . o . s+O . . o . g+o . . b+O . . R2 O .',
    '. . . B9 2 2 u . 3 2 d . . . . o . .',
    '. . O O O . . b+D . . . A p . . W+O . .',
    '. . b+O . . f t+p . . o . g+o . . s+O . . o'] },
  { name: 'Sunset Swell', swell: .7, pace: 1.2, medals: [1800, 4000, 8000, 16000], parts: [
    '. . . c+O . . s+O . g+o . b+O . . f t+p . . .',
    '. o . R3 . r+O . . . b+O . . c+O . g+o . . .',
    '. . B12 2 u . 3 d . 1 u 3 . d 1 . . .',
    '. . v . v . v . . s+D . . A p . . W+O .',
    '. . f t+p . . s+O . . R2 O . . g+o . b+O . .'] },
  { name: 'Glow Tide', swell: .95, pace: 1.4, medals: [2000, 4500, 9000, 18000], parts: [
    '. . . b+O . c+O . g+o . s+O . . f t+p . . b+O .',
    '. . R4 . r+O . . . . s+O . g+o . b+O . c+O . .',
    '. B14 2 u . d 1 . w+2 . 3 u . d . 1 . .',
    '. . J p J p J p . . W+O . . H e e . .',
    '. . f t+p . . c+O . g+o . R3 . r+O . . . s+O .'] },
  { name: 'Storm Break', swell: 1.15, pace: 1.3, medals: [2000, 4500, 9000, 18000], parts: [
    '. . . P . . s+O . K . . v . v . . b+O .',
    '. W+O . P . g+o . . A p . K . R3 . r+O . .',
    '. . B13 2 u . d 3 . w+2 . 1 d . u 3 . .',
    '. . P . K . P . . s+D . . J p J . W+O .',
    '. v . v . g+o . P . . f t+p . . K . s+O .'] },
  { name: 'Kraken Cove', swell: .8, pace: 1.35, medals: [2200, 5000, 10000, 20000], parts: [
    '. . . s+O . J p J p . . g+o . W+O . P . .',
    '. . R4 . r+O . . . K . v . v . . c+D . .',
    '. B14 1 u . d 3 d . u 1 . w+2 . d 1 . .',
    '. . A p . P . K . P . . H e e . g+o .',
    '. . . n . m . n . . z . . y . m . .',
    '. z . . y . n . m . n . z . . h e e'] }];
// Big Kahuna: a wave that goes on and on. It is put together from short bits, always in the same order, so that you can learn it
const BITS = [['. b+O . . o .', '. . s+O . . .', '. g+o . . O .', '. c+O . b+O . .', '. O O O . .', '. W+O . . o .', '. A p . . .', '. f t+p . . .', '. v . v . .', '. s+D . . o .'],
  ['. P . . K .', '. K . P . .', '. J p J . .', '. g+o . s+O . .', '. R2 O . . .', '. W . W+O . .', '. P . g+o . .', '. s+O . g+o . .', '. A p . g+o .', '. v . v . .', '. c+D . . O .'],
  ['. P . K . .', '. K . v . .', '. v . P . .', '. H e e . .', '. b . b+O . .', '. g+o . P . .', '. W+O . K . .', '. f t+p . K .', '. J p J . .', '. s+D . P . .']];
const TUBES = ['. . . B9 2 2 u . 3 2 d . . . . o . .', '. . B12 2 u . 3 d . 1 u 3 . d 1 . . .', '. B14 2 u . d 1 . w+2 . 3 u . d . 1 . .', '. . B13 2 u . d 3 . w+2 . 1 d . u 3 . .', '. B14 1 u . d 3 d . u 1 . w+2 . d 1 . .'];
function kahuna(n = 30) { let seed = 20261227; const rnd = k => (seed = (seed * 1103515245 + 12345) % 2147483648, Math.floor(seed / 2147483648 * k)), parts = [];
  for (let i = 0; i < n; i++) { if (i % 5 === 3) { parts.push(TUBES[Math.floor(i / 5) % TUBES.length]); continue; } const tier = Math.min(2, Math.floor(i / 4)), bits = []; for (let j = 0; j < 3; j++) { const pool = BITS[Math.max(0, tier - (rnd(3) ? 0 : 1))]; bits.push(!i && !j ? '. . . o . .' : pool[rnd(pool.length)]); } parts.push(bits.join(' ')); }
  return { name: 'Big Kahuna', swell: .85, pace: 1.1, medals: [3000, 8000, 16000, 30000], endless: true, parts }; }
function build(w) { const things = [], shells = [], barrels = []; let n = 0; w.parts.forEach((p, i) => { if (p.split(' ').length !== PART) throw new Error(`${w.name}, part ${i + 1}: ${p.split(' ').length} beats`); });
  w.parts.join(' ').split(' ').forEach((word, i) => { const x = i * STEP; for (const q of word.split('+')) { const k = q[0], a = +q.slice(1); if (k === '.') continue;
    if (SHELL[k]) shells.push({ x, y: SHELL[k], n: n++ }); else if (k === 'B') barrels.push({ a: x, b: x + a * STEP }); else if (k === 'R') things.push({ k, x: x + a * STEP / 2, hw: a * STEP / 2, top: 1.1 }); else if (SIZE[k]) things.push({ k, x, ...SIZE[k] }); else throw new Error(`${w.name}: what is ${q}?`); } });
  things.sort((p, q) => p.x - p.hw - q.x + q.hw); things.forEach((o, i) => o.i = i); return { name: w.name, swell: w.swell, base: w.pace, medals: w.medals, endless: !!w.endless, things, shells, barrels, length: w.parts.length * PART * STEP, parts: w.parts.length }; }
export const WAVES = [...LAYOUT, kahuna()].map(build);
export const flag = i => i * PART * STEP, inside = (w, x) => w.barrels.some(b => x > b.a && x < b.b);
export const pace = (level, x) => { const w = WAVES[level], f = Math.max(0, Math.floor(x / flag(1))); return w.endless ? Math.min(1.9, w.base + .035 * f) : w.base + .05 * Math.min(3, f); }; // every flag is a bit faster, and it keeps building from wave to wave
export const height = (w, x) => w.swell * Math.max(0, Math.min(1, (w.length - 4 - x) / 30)) * (Math.sin(x * .16) + .55 * Math.sin(x * .27 + 1.7)); // the swell: only for the eyes, everything rides on top of it. It calms down at the beach
export const fresh = (x = 0) => ({ x, y: 0, vy: 0, c: 0, vc: 0, ground: true, want: 0, spin: 0, turns: 0, bubble: 0, safe: 0, crash: null, tube: false, held: false, lip: false, flow: 0, trick: null, grab: null, gused: false, air: [], score: 0, mult: 1, multT: 0, used: {}, tricks: 0, best: 0, met: new Set(), ev: [] });
export const touching = (s, o) => Math.abs(o.x - s.x) < 1.25 && Math.abs(s.y + (s.tube ? .6 : .9) - o.y) < 1.5;
const add = (s, n) => { n = Math.round(n / 10) * 10; s.score += n; return n; };
// landing your tricks: the same trick again is worth less, and only a trick you have not done yet in this run of tricks raises the multiplier
function bank(s) { if (!s.air.length) return; let sum = 0, isNew = false; for (const a of s.air) { if (!s.used[a.id]) isNew = true; sum += a.pts * Math.max(.1, .6 ** (s.used[a.id] || 0)); s.used[a.id] = (s.used[a.id] || 0) + 1; } const n = s.air.length, pts = add(s, sum * (1 + .5 * (n - 1)) * s.mult * (1 + .5 * s.flow)); s.ev.push({ k: 'bank', pts, n, mult: s.mult, isNew, ids: s.air.map(a => a.id) }); s.tricks += n; s.best = Math.max(s.best, pts); if (isNew) s.mult = Math.min(9, s.mult + 1); s.multT = 4.5; s.flow = Math.min(1, s.flow + .12); s.air = []; }
function fluff(s) { s.ev.push({ k: 'wobble', lost: s.air.length }); s.trick = s.grab = null; s.spin = 0; s.air = []; s.mult = 1; s.multT = 0; s.used = {}; s.flow = Math.max(0, s.flow - .35); }
// i: { press, hold, lift, steer, trick, grab }. press and trick are true for one step only
export function step(s, w, i, dt) { // moves the surfer; changes s. What happened is listed in s.ev
  s.ev.length = 0; const px = s.x, lift = i.lift || 0, ev = (k, o) => s.ev.push({ k, ...o }); s.x += SPEED * dt; s.safe = Math.max(0, s.safe - dt); s.want = i.press ? .16 : s.want - dt; s.flow = Math.max(0, s.flow - .03 * dt);
  const tube = inside(w, s.x); if (tube !== s.tube) { s.tube = tube; if (tube) { bank(s); s.trick = s.grab = null; s.spin = 0; s.ground = false; s.c = s.vc = 0; s.lip = false; ev('in'); } else { const b = w.barrels.find(b => px <= b.b && s.x >= b.b); ev('out', { pts: add(s, b ? (b.b - b.a) / STEP * 25 : 0) }); s.flow = Math.min(1, s.flow + .2); } }
  if (tube) { const to = Math.abs(lift) > .2 ? lift * 4.6 : i.hold ? 4.6 : -4.3; s.vy += (to - s.vy) * (1 - Math.exp(-8 * dt)); s.y += s.vy * dt; if (s.y < 0) { s.y = 0; s.vy = Math.max(0, s.vy); } if (s.y > ROOF - DUCK) { s.y = ROOF - DUCK; s.vy = Math.min(0, s.vy); } }
  else if (s.ground) { // carving: the stick takes you up and down the face. Dropping down it pumps up your speed
    const to = Math.abs(lift) > .15 ? lift * 2.1 : s.c > 0 ? -.5 : 0; s.vc += (to - s.vc) * (1 - Math.exp(-9 * dt)); s.c += s.vc * dt; if (s.vc < -.4 && s.c > .12) s.flow = Math.min(1, s.flow - s.vc * dt * .4); if (s.c <= 0) { s.c = 0; s.vc = Math.max(0, s.vc); }
    if (s.c >= 1) { s.c = 1; if (s.vc > .7 && lift > .3) { s.vy = 13.5 + 3 * Math.min(1, s.vc / 2) + 3 * s.flow; s.ground = false; s.lip = true; s.want = 0; ev('launch'); } else s.vc = Math.min(0, s.vc); }
    if (s.ground && (s.want > 0 || i.hold && !s.held)) { s.vy = JUMP; s.ground = false; s.want = 0; ev('jump'); } }
  else { if (s.lip) s.c = Math.max(.55, s.c - .5 * dt); // tricks, up in the air
    if (!s.trick && !s.grab) { const high = s.y - face(s.c) > 1.25 && s.vy > -7; if (i.trick || i.press && high) { s.trick = { id: i.trick ? trickAt(i.steer || 0, lift) : 'spin', t: 0 }; s.spin = TRICKS[s.trick.id].t; s.want = 0; ev('trick', { id: s.trick.id }); } // too close to the water for a spin: the tap counts for the next jump instead
      else if (i.grab && !s.gused) { s.grab = { id: grabAt(i.steer || 0, lift), t: 0 }; s.gused = true; ev('grab', { id: s.grab.id }); } }
    else if (s.trick) { s.trick.t += dt; s.spin = Math.max(0, TRICKS[s.trick.id].t - s.trick.t); if (s.spin <= 0) { const q = TRICKS[s.trick.id]; s.air.push({ id: s.trick.id, pts: q.pts }); if (q.turn) s.turns++; ev(q.turn ? 'spun' : 'did', { id: s.trick.id }); s.trick = null; } }
    else { s.grab.t += dt; if (!i.grab) { if (s.grab.t >= .18) { s.air.push({ id: s.grab.id, pts: TRICKS[s.grab.id].pts + 320 * Math.min(1.2, s.grab.t) }); ev('did', { id: s.grab.id, t: s.grab.t }); } s.grab = null; } } }
  if (!i.grab) s.gused = false; s.held = i.hold;
  if (!tube && !s.ground) { s.y += s.vy * dt - G * dt * dt / 2; s.vy -= G * dt; } const F = tube ? 0 : face(s.c), tall = tube ? DUCK : RIDER; let floor = F;
  for (const o of w.things) { if (o.x + o.hw + 1 < s.x) continue; if (o.x - o.hw - 1 > s.x) { if (o.x - o.hw > s.x + 40) break; continue; } const off = Math.abs(o.x - s.x), k = o.k;
    if (k === 'R') { if (off > o.hw + .3) continue; if (s.y >= o.top - .5 && s.vy <= 6) floor = Math.max(floor, o.top); else if (s.y < o.top - .5) { if (s.safe) { s.y = o.top; s.vy = Math.max(0, s.vy); floor = o.top; continue; } s.crash = o; } }
    else if (k === 'f' || k === 'J') { if (s.y < (k === 'J' ? 1 : .6) && s.vy < BALL - 2 && off < o.hw && s.c < .5) { s.vy = BALL; s.y = Math.max(.05, s.y); s.ground = false; ev(k === 'J' ? 'jelly' : 'bounce', { o }); } }
    else if (k === 'A') { if (s.ground && off < o.hw && s.c < .5) { s.vy = RAMP; s.y = Math.max(.6, s.y); s.ground = false; s.want = 0; ev('ramp', { o }); } }
    else if (k === 'H' || k === 'h') { if (s.y - F < .4 && s.vy <= 0 && off < o.hw && s.c < .6) { s.vy = SPOUT; s.y = Math.max(.3, s.y); s.ground = false; s.want = 0; ev('spout', { o }); } }
    else if (k === 'D') { if (off < o.hw && s.y - F > 1.1 && !s.met.has(o.i)) { s.met.add(o.i); s.flow = Math.min(1, s.flow + .2); ev('dolphin', { o, pts: add(s, 150) }); } }
    else if (off < o.hw + .3 && !s.safe && (o.col ? s.c < o.col : o.up ? s.c > o.up : o.rel ? s.y - F < o.h - .1 : o.low !== undefined && s.y + tall > o.low || (o.low === undefined || k === 'w') && s.y < o.h - .1 && s.y + tall > (o.base || 0))) s.crash = o;
    else if (px < o.x && s.x >= o.x && 'bcsWvn'.includes(k) && !s.ground && s.y - (o.rel ? F : 0) < o.h + 1.1) ev('close', { o, pts: add(s, 50) });
    if (s.crash) { if (!s.bubble) return s; s.bubble = 0; s.safe = 1.1; s.crash = null; ev('pop'); } }
  if (!tube) { if (s.ground) { if (s.y > floor + .5) { s.ground = false; s.vy = 0; } else s.y = floor; } // off the end of a raft
    else if (s.y <= floor && s.vy <= 0) { s.y = floor; s.vy = 0; s.ground = true; s.lip = false; if (s.trick || s.grab) fluff(s); else { ev('land', { tricks: s.air.length }); bank(s); } } }
  if (s.ground && s.multT > 0 && (s.multT -= dt) <= 0) { s.mult = 1; s.used = {}; ev('cool'); }
  return s; }

// ---------- a whole ride: flags, shells, falls, the score ----------
export const speed = run => pace(run.level, run.s.x) * (1 + .12 * run.s.flow);
const keep = run => ({ got: new Set(run.got), turns: run.s.turns, score: run.s.score, tricks: run.s.tricks, best: run.s.best, met: new Set(run.s.met) });
export function ride(level, x = 0) { const run = { level, w: WAVES[level], s: fresh(x), got: new Set(), from: x, falls: 0, wipes: 0, lives: level === KAHUNA ? 3 : 0, acc: 0, p: false, k: false, ev: [], down: false, over: null, result: null }; run.kept = keep(run); return run; }
const I = { press: false, trick: false, hold: false, grab: false, lift: 0, steer: 0 };
export function advance(run, dt, inp) { // one picture: steps the ride at 120 a second, faster when the wave is. What happened is listed in run.ev
  const s = run.s, w = run.w; run.ev.length = 0; if (run.down || run.over) return run; run.acc = Math.min(run.acc + dt * speed(run), .16); run.p ||= !!inp.press; run.k ||= !!inp.trick; I.hold = !!inp.hold; I.grab = !!inp.grab; I.lift = inp.lift || 0; I.steer = inp.steer || 0;
  while (run.acc >= H && !run.down && !run.over) { run.acc -= H; I.press = run.p; I.trick = run.k; run.p = run.k = false; step(s, w, I, H); for (const e of s.ev) run.ev.push(e);
    if (s.crash) { run.down = true; run.falls++; run.wipes++; if (run.lives && !--run.lives) finish(run, 'out'); run.ev.push({ k: 'crash', o: s.crash }); break; }
    for (const o of w.shells) if (!run.got.has(o.n) && touching(s, o)) { run.got.add(o.n); add(s, 50); run.ev.push({ k: 'shell', o }); }
    const c = Math.min(w.parts - 1, Math.floor(s.x / flag(1))); if (flag(c) > run.from) { run.from = flag(c); run.kept = keep(run); run.falls = 0; run.ev.push({ k: 'flag', n: c }); }
    if (s.x >= w.length) finish(run, 'end'); }
  return run; }
export const medal = (level, score) => WAVES[level].medals.filter(m => score >= m).length; // 0 none, 1 bronze, 2 silver, 3 gold, 4 legend
function finish(run, how) { const s = run.s, w = run.w, end = how === 'end'; bank(s); const bonus = end ? add(s, 500 + (run.wipes ? 0 : 500) + (run.got.size === w.shells.length ? 300 : 0)) : 0, stars = end ? 1 + (run.got.size >= w.shells.length * .7 ? 1 : 0) + (s.turns >= 3 ? 1 : 0) : 0;
  run.over = how; run.result = { stars, bonus, score: s.score, medal: medal(run.level, s.score), shells: run.got.size, of: w.shells.length, spins: s.turns, tricks: s.tricks, best: s.best, clean: !run.wipes, far: Math.round(Math.min(s.x, w.length) / STEP) }; run.ev.push({ k: end ? 'end' : 'over' }); }
export function again(run) { // back on the board at the last flag. After three falls in a row you get a bubble. Shells, spins and points go back to what you had at the flag
  const b = run.falls >= 3 ? 1 : 0, old = run.s, k = run.kept, s = run.s = fresh(run.from); s.bubble = b; if (run.lives) { s.turns = old.turns; s.score = old.score; s.tricks = old.tricks; s.best = old.best; s.met = old.met; } else { s.turns = k.turns; s.score = k.score; s.tricks = k.tricks; s.best = k.best; s.met = new Set(k.met); run.got = new Set(k.got); } run.down = false; run.acc = 0; run.p = run.k = false; return run; }

// ---------- what you can win ----------
export const BOARDS = [{ id: 'classic', name: 'Classic', top: '#fff6e2', stripe: '#ff6a5c', trail: '#ffffff', how: '' }, { id: 'banana', name: 'Banana Boat', top: '#ffd84a', stripe: '#8a5a1c', trail: '#ffe66b', how: 'Win any medal' }, { id: 'shark', name: 'Shark Bite', top: '#7d9fc0', stripe: '#26262e', trail: '#9fd8ff', how: 'Win 3 silver medals' },
  { id: 'glow', name: 'Glow Stick', top: '#2a1f7a', stripe: '#39ff9a', trail: '#39ff9a', how: 'Surf the Glow Tide' }, { id: 'storm', name: 'Thunder', top: '#3a4658', stripe: '#ffe14a', trail: '#ffe14a', how: 'Surf Storm Break' }, { id: 'squid', name: 'Captain Squid', top: '#b44ad6', stripe: '#ffd84a', trail: '#e79cff', how: 'Meet Captain Squid' },
  { id: 'rainbow', name: 'Rainbow', top: '#ffffff', stripe: '#ff4fa3', trail: 'rainbow', how: 'Land all 10 tricks' }, { id: 'gold', name: 'Golden Kahuna', top: '#ffc93c', stripe: '#fff6c8', trail: '#ffd84a', how: 'Score 6000 on the Big Kahuna' }];
export const blank = () => ({ v: 1, won: false, waves: [0, 1, 2, 3, 4].map(() => ({ score: 0, medal: 0, stars: 0 })), kahuna: { score: 0, far: 0 }, board: 'classic', tricks: [] });
export function tidy(q, old) { const b = blank(), n = (v, hi = 1e7) => Math.max(0, Math.min(hi, Math.floor(+v) || 0)); if (q && typeof q === 'object') { b.won = !!q.won; if (Array.isArray(q.waves)) q.waves.slice(0, 5).forEach((o, i) => { if (o) b.waves[i] = { score: n(o.score), medal: n(o.medal, 4), stars: n(o.stars, 3) }; }); if (q.kahuna) b.kahuna = { score: n(q.kahuna.score), far: n(q.kahuna.far) }; if (BOARDS.some(o => o.id === q.board)) b.board = q.board; if (Array.isArray(q.tricks)) b.tricks = Object.keys(TRICKS).filter(id => q.tricks.includes(id)); } if (old?.done) b.won = true; return b; } // old: what the big game saved when you won before
export function open(best, id) { const m = k => best.waves.filter(o => o.medal >= k).length; return id === 'classic' || id === 'banana' && m(1) >= 1 || id === 'shark' && m(2) >= 3 || id === 'glow' && (best.won || best.waves[2].stars > 0) || id === 'storm' && best.waves[3].stars > 0 || id === 'squid' && best.waves[4].stars > 0 || id === 'rainbow' && best.tricks.length >= 10 || id === 'gold' && best.kahuna.score >= 6000; }
export const unlocked = (best, level) => level < 3 || best.won; // the last two waves and the Big Kahuna open when you have surfed the first three
