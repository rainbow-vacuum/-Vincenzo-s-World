// Jet Ski Joyride: the course and its rules. No drawing in here, so a test can play it by itself.
export const BEAT = .5, SPEED = 22, STEP = SPEED * BEAT, LANES = [-4, 0, 4], EDGE = 6;
const G = 38, JUMP = 13.7, SUPER = 18.6, PAD = 19.6, DOCK = 1.1, SECTION = 22;
// One word for each beat. L log, U spiky urchins, D dock to land on (number = beats long), P log on a dock, J bouncy jellyfish (lane), T tall wall (needs a jellyfish),
// V low vines (stay down), M drifting duck, R rocks (blocked lanes), s star (lane), sj star up in the air, sk star so high that it takes a super jump, z orange star for super speed (lane), h green star for super jumps (lane)
const SONG = [
  '. . . . s2 s2 . L+sj . . L+sj . . . R12+h3 . . R23+s1 . . L+sk .',
  '. . . R1+s2 . R3+z1 . . L . L+sj . . R13+s2 . L . . R2+s1 . . s2',
  '. . h2 . D2 . s2 . . U+sk . . R12+s3 . . U . . J2 T+sj . .',
  '. . . L . L+sj . R23+z1 . . V+s2 . . V+s2 . L . . J1 T+sj . .',
  '. . . M . s2 M . . D3 . P+sj . . . R13+h2 . L . L+sk . .',
  '. . . J2 T+sj . . U . . R12+z3 . . R23+s1 . V . L+sj . U . .',
];
export const SECTIONS = SONG.length, LENGTH = SECTIONS * SECTION * STEP;
export const checkpoint = i => i * SECTION * STEP;
export const course = []; export const stars = [];
SONG.forEach((line, s) => line.split(' ').forEach((word, i) => { const d = (s * SECTION + i) * STEP; for (const w of word.split('+')) { const k = w[0], a = w.slice(1); if (k === '.') continue;
  if ('szh'.includes(k)) stars.push({ d, kind: k, x: a === 'j' || a === 'k' ? null : LANES[a - 1], y: a === 'k' ? 5.3 : a === 'j' ? (word.includes('T') ? 4.9 : word.includes('P') ? 3.4 : 2.6) : .9, n: stars.length });
  else if (k === 'R') for (const l of a) course.push({ k, d, x: LANES[l - 1], hw: 1.7, hd: 1.1, h: 9 });
  else if (k === 'L') course.push({ k, d, x: 0, hw: 9, hd: .3, h: .8 });
  else if (k === 'P') course.push({ k, d, x: 0, hw: 9, hd: .3, h: DOCK + .8, base: DOCK });
  else if (k === 'U') course.push({ k, d, x: 0, hw: 9, hd: 1.9, h: .75 });
  else if (k === 'T') course.push({ k, d, x: 0, hw: 9, hd: .4, h: 3.2 });
  else if (k === 'V') course.push({ k, d, x: 0, hw: 9, hd: .3, h: 9, low: 2.45 });
  else if (k === 'M') course.push({ k, d, x: 0, hw: 1.35, hd: 1.1, h: 1.5, sway: 4.2, ph: s + i });
  else if (k === 'D') course.push({ k, d: d + a * STEP / 2, x: 0, hw: 9, hd: a * STEP / 2, top: DOCK });
  else if (k === 'J') course.push({ k, d, x: LANES[a - 1], hw: 1.9, hd: 1.3 }); } }));
course.sort((a, b) => a.d - b.d);
export const FAST = 2.6, HIGH = 6, touching = (s, o) => Math.abs(o.d - s.d) < 1.8 && Math.abs(s.y + .9 - o.y) < 1.7 && (o.x === null || Math.abs(o.x - s.x) < 1.7);
export const swayX = (o, d) => o.sway ? Math.sin(d / STEP * .75 + o.ph) * o.sway : o.x;
export const fresh = d => ({ d, x: 0, vx: 0, y: 0, vy: 0, ground: true, want: 0, crash: null, event: null, fast: -.6, high: 0, rate: 1, power: -1, smash: null }); // fast and high: seconds of super speed and super jumps left
export function step(s, steer, press, hold, dt) { // moves the jet ski; changes s
  s.event = s.smash = null; s.fast = Math.max(-.6, s.fast - dt); s.high = Math.max(0, s.high - dt); s.rate += ((s.fast > 0 ? 1.7 : 1) - s.rate) * (1 - Math.exp(-6 * dt)); const tough = s.fast > -.6; // nothing stops the ski during super speed, and for a moment after it
  s.want = press ? .16 : s.want - dt; s.vx += (steer * 12.5 - s.vx) * (1 - Math.exp(-11 * dt)); s.x += s.vx * dt; if (Math.abs(s.x) > EDGE) { s.x = Math.sign(s.x) * EDGE; s.vx = 0; }
  s.d += SPEED * s.rate * dt; for (const o of stars) if (o.kind !== 's' && o.n !== s.power && touching(s, o)) { s.power = o.n; if (o.kind === 'z') s.fast = FAST; else s.high = HIGH; s.event = o.kind === 'z' ? 'fast' : 'high'; } if (s.ground && (s.want > 0 || hold)) { s.vy = s.high > 0 ? SUPER : JUMP; s.ground = false; s.want = 0; s.event ||= 'jump'; }
  if (!s.ground) { s.y += s.vy * dt - G * dt * dt / 2; s.vy -= G * dt; } let floor = 0;
  for (const o of course) { if (o.d + o.hd + 1 < s.d) continue; if (o.d - o.hd - 1 > s.d) { if (o.d > s.d + 60) break; continue; } if (Math.abs(swayX(o, s.d) - s.x) > o.hw + .7) continue;
    if (o.k === 'D') { if (Math.abs(o.d - s.d) > o.hd + .4) continue; if (s.y >= o.top - .4 && s.vy <= 6) floor = o.top; else if (s.y < o.top - .4) { if (tough) { floor = o.top; s.y = Math.max(s.y, o.top); s.vy = Math.max(0, s.vy); continue; } s.crash = o; return s; } continue; }
    if (o.k === 'J') { if (s.y < .5 && Math.abs(o.d - s.d) < o.hd + .5) { s.vy = PAD; s.y = Math.max(s.y, .05); s.ground = false; s.event = 'bounce'; } continue; }
    if (o.low ? s.y + 1.8 > o.low : s.y < o.h - .1) { if (tough) { s.smash = o; continue; } s.crash = o; return s; } }
  if (s.y <= floor && s.vy <= 0) { if (!s.ground) s.event ||= 'land'; s.y = floor; s.vy = 0; s.ground = true; } else if (s.ground && s.y > floor + .01) { s.ground = false; s.vy = 0; }
  return s; }
