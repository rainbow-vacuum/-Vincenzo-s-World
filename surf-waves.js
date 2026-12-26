// Clara's Surf Shack: the waves and their rules. No drawing in here, so a test can play it by itself.
// You ride to the right. x: how far along the wave, y: height above the water. One button: tap to jump, tap again high in the air for a spin, hold and let go inside a barrel.
export const BEAT = .5, SPEED = 10, STEP = SPEED * BEAT, PART = 18, ROOF = 5; // a wave has four parts of 18 beats, with a flag after each
const G = 38, JUMP = 13.7, BALL = 19.6, SPIN = .42, RIDER = 1.75, DUCK = 1.25;
// One word for each beat. b buoy, c crab on a rock, s shark (all: jump), g seagull (stay down), f beach ball (bounces you), t sandcastle tower (needs a ball), R raft to land on (number: beats long), r crab on a raft,
// B barrel (number: beats long); inside it u coral from below, d seaweed from above, w a gap between both. Shells: o low, O at jump height, p up high; in a barrel 1, 2, 3 from low to high
export const WAVES = [
  { name: 'Sunny Shallows', swell: .35, parts: [
    '. . . o . . b+O . . o . . c+O . . o . b+O',
    '. . o . s+O . . o . g+o . . b+O . . R2 O .',
    '. . . B9 2 2 u . 3 2 d . . . . o . .',
    '. . b+O . . f t+p . . o . g+o . . s+O . . o'] },
  { name: 'Sunset Swell', swell: .7, parts: [
    '. . . c+O . . s+O . g+o . b+O . . f t+p . . .',
    '. o . R3 . r+O . . . b+O . . c+O . g+o . . .',
    '. . B12 2 u . 3 d . 1 u 3 . d 1 . . .',
    '. . f t+p . . s+O . . R2 O . . g+o . b+O . .'] },
  { name: 'Glow Tide', swell: .95, parts: [
    '. . . b+O . c+O . g+o . s+O . . f t+p . . b+O .',
    '. . R4 . r+O . . . . s+O . g+o . b+O . c+O . .',
    '. B14 2 u . d 1 . w+2 . 3 u . d . 1 . . .',
    '. . f t+p . . c+O . g+o . R3 . r+O . . . s+O .'] },
].map(w => { const things = [], shells = [], barrels = []; let n = 0; w.parts.join(' ').split(' ').forEach((word, i) => { const x = i * STEP; for (const q of word.split('+')) { const k = q[0], a = +q.slice(1); if (k === '.') continue;
    if ('oOp123'.includes(k)) shells.push({ x, y: { o: .9, O: 3.1, p: 5.5, 1: .8, 2: 2.3, 3: 3.7 }[k], n: n++ });
    else if (k === 'B') barrels.push({ a: x, b: x + a * STEP });
    else if (k === 'R') things.push({ k, x: x + a * STEP / 2, hw: a * STEP / 2, top: 1.1 });
    else things.push({ k, x, ...{ b: { hw: .4, h: 1.1 }, c: { hw: .6, h: 1.05 }, s: { hw: .95, h: 1.05 }, g: { hw: .6, h: 9, low: 2.35 }, f: { hw: .9 }, t: { hw: .6, h: 3.1 }, r: { hw: .45, h: 1.95, base: 1.1 }, u: { hw: .5, h: 1.6 }, d: { hw: .5, h: 9, low: 2.9 }, w: { hw: .4, h: .95, low: 4.3 } }[k] }); } });
  things.sort((p, q) => p.x - p.hw - q.x + q.hw); return { name: w.name, swell: w.swell, things, shells, barrels, length: w.parts.length * PART * STEP, parts: w.parts.length }; });
export const flag = i => i * PART * STEP, inside = (w, x) => w.barrels.some(b => x > b.a && x < b.b);
export const pace = (level, x) => 1 + .05 * (level * 4 + Math.max(0, Math.min(3, Math.floor(x / flag(1))))); // every flag is a bit faster, and it keeps building from wave to wave
export const height = (w, x) => w.swell * Math.max(0, Math.min(1, (w.length - 4 - x) / 30)) * (Math.sin(x * .16) + .55 * Math.sin(x * .27 + 1.7)); // the swell: only for the eyes, everything rides on top of it. It calms down at the beach
export const fresh = (x = 0) => ({ x, y: 0, vy: 0, ground: true, want: 0, spin: 0, turns: 0, bubble: 0, safe: 0, crash: null, event: null, tube: false });
export const touching = (s, o) => Math.abs(o.x - s.x) < 1.25 && Math.abs(s.y + (s.tube ? .6 : .9) - o.y) < 1.5;
export function step(s, w, press, hold, dt) { // moves the surfer; changes s
  s.event = null; s.x += SPEED * dt; s.safe = Math.max(0, s.safe - dt); s.want = press ? .16 : s.want - dt; const tube = inside(w, s.x); if (tube !== s.tube) { s.tube = tube; s.event = tube ? 'in' : 'out'; s.spin = 0; if (tube) s.ground = false; }
  if (tube) { s.vy += ((hold ? 4.6 : -4.3) - s.vy) * (1 - Math.exp(-8 * dt)); s.y += s.vy * dt; if (s.y < 0) { s.y = 0; s.vy = Math.max(0, s.vy); } if (s.y > ROOF - DUCK) { s.y = ROOF - DUCK; s.vy = Math.min(0, s.vy); } }
  else if (s.ground) { if (s.want > 0 || hold && !s.held) { s.vy = JUMP; s.ground = false; s.want = 0; s.event = 'jump'; } }
  else if (press && !s.spin && s.y > 1.25 && s.vy > -7) { s.spin = SPIN; s.want = 0; s.event = 'spin'; } // too close to the water for a spin: the tap counts for the next jump instead
  s.held = hold; if (s.spin > 0) { s.spin -= dt; if (s.spin <= 0) { s.spin = 0; s.turns++; s.event = 'spun'; } }
  if (!tube && !s.ground) { s.y += s.vy * dt - G * dt * dt / 2; s.vy -= G * dt; } let floor = 0; const tall = tube ? DUCK : RIDER;
  for (const o of w.things) { if (o.x + o.hw + 1 < s.x) continue; if (o.x - o.hw - 1 > s.x) { if (o.x - o.hw > s.x + 40) break; continue; } const off = Math.abs(o.x - s.x);
    if (o.k === 'R') { if (off > o.hw + .3) continue; if (s.y >= o.top - .5 && s.vy <= 6) floor = o.top; else if (s.y < o.top - .5) { if (s.safe) { s.y = o.top; s.vy = Math.max(0, s.vy); floor = o.top; continue; } s.crash = o; } }
    else if (o.k === 'f') { if (s.y < .6 && off < o.hw) { s.vy = BALL; s.y = Math.max(.05, s.y); s.ground = false; s.event = 'bounce'; } }
    else if (off < o.hw + .3 && (o.low !== undefined && s.y + tall > o.low || (o.low === undefined || o.k === 'w') && s.y < o.h - .1 && s.y + tall > (o.base || 0)) && !s.safe) s.crash = o;
    if (s.crash) { if (!s.bubble) return s; s.bubble = 0; s.safe = 1.1; s.crash = null; s.event = 'pop'; } }
  if (!tube) { if (s.y <= floor && s.vy <= 0) { if (!s.ground) s.event = s.spin ? 'wobble' : 'land'; s.spin = 0; s.y = floor; s.vy = 0; s.ground = true; } else if (s.ground && s.y > floor + .01) { s.ground = false; s.vy = 0; } }
  return s; }
