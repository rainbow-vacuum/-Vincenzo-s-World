// Shared bits for the video games on cousin Anthony's TV: pixel drawing, words, sparks, floating numbers, shake and a fair dice. No 3D and no page in here.
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, TAU = Math.PI * 2;
export const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; // the same numbers every time, so both players get the same luck
const FONT = (c, n) => c.font = `800 ${n}px Grandstander, system-ui, sans-serif`;
export const text = (c, s, x, y, n, col, al = 'center') => { FONT(c, n); c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = n / 5; c.strokeStyle = 'rgba(10,8,30,.85)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
export const px = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
export const disc = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
export const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
export const pushed = i => Math.hypot(i.x, i.y) < .4 ? null : Math.abs(i.x) > Math.abs(i.y) ? [Math.sign(i.x), 0] : [0, Math.sign(i.y)];
// a small gorilla head, s wide. mood: 'grin', 'ouch', 'wow'
export function face(c, x, y, s, col, blink, mood) {
  const u = s / 14, r = (a, b, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x + a * u), Math.round(y + b * u), Math.ceil(w * u), Math.ceil(h * u)); }; r(-5, -7, 10, 2, col); r(-6, -5, 12, 11, col); r(-7, -2, 2, 4, col); r(5, -2, 2, 4, col); r(-4, -3, 8, 4, '#f0d3a8'); r(-5, 1, 10, 4, '#f0d3a8');
  if (mood === 'ouch') { r(-3, -2, 2, 1, '#201826'); r(1, -2, 2, 1, '#201826'); r(-2, 2, 4, 2, '#7a4a35'); } else { r(-3, -2, 2, blink ? 1 : 2, '#201826'); r(1, -2, 2, blink ? 1 : 2, '#201826'); if (mood === 'wow') r(-1, 2, 2, 2, '#7a4a35'); else { r(-3, 3, 6, 1, '#7a4a35'); if (mood === 'grin') { r(-3, 2, 1, 1, '#7a4a35'); r(2, 2, 1, 1, '#7a4a35'); } } } }
export const banana = (c, x, y, s) => { c.lineCap = 'round'; c.strokeStyle = '#8a5a12'; c.lineWidth = s * .62; c.beginPath(); c.arc(x, y - s * .45, s * .7, .5, 2.4); c.stroke(); c.strokeStyle = '#ffd935'; c.lineWidth = s * .42; c.beginPath(); c.arc(x, y - s * .45, s * .7, .5, 2.4); c.stroke(); };
export const coconut = (c, x, y, r, turn = 0) => { c.save(); c.translate(x, y); c.rotate(turn); disc(c, '#3a2214', 0, 0, r + 1); disc(c, '#7a4a28', 0, 0, r); disc(c, '#a06a3c', -r * .3, -r * .3, r * .45); c.fillStyle = '#3a2214'; for (const [a, b] of [[-.35, -.1], [.3, -.3], [.02, .35]]) c.fillRect(a * r - 1, b * r - 1, 2.4, 2.4); c.restore(); };
export const heart = (c, x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 3, 5); c.fillRect(x + 4, y, 3, 5); c.fillRect(x + 1, y + 4, 5, 3); c.fillRect(x + 2.5, y + 7, 2, 2); };
export const star = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
// a picture from rows of letters: made once, the first time it is drawn. pal: letter to color
export function sprite(rows, pal) { let img = null, flip = null; const w = rows[0].length, h = rows.length, make = mirror => { const e = document.createElement('canvas'), c = e.getContext('2d'); e.width = w; e.height = h; rows.forEach((r, y) => [...r].forEach((q, x) => { if (pal[q]) { c.fillStyle = pal[q]; c.fillRect(mirror ? w - 1 - x : x, y, 1, 1); } })); return e; };
  return (c, x, y, mirror, k = 1) => { const e = mirror ? flip ||= make(true) : img ||= make(false); c.drawImage(e, Math.round(x - w * k / 2), Math.round(y - h * k / 2), w * k, h * k); }; }
// sparks: little squares that fly and fade. Never more than max of them
export class Sparks { constructor(max = 140) { this.a = []; this.max = max; }
  add(x, y, n, cols, speed = 60, life = .5, grav = 0, size = 2) { for (let i = 0; i < n && this.a.length < this.max; i++) { const a = Math.random() * TAU, v = speed * (.35 + Math.random() * .65); this.a.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: life * (.6 + Math.random() * .4), life, g: grav, col: Array.isArray(cols) ? cols[i % cols.length] : cols, s: size }); } }
  step(dt) { const a = this.a; for (let i = a.length - 1; i >= 0; i--) { const p = a[i]; p.t -= dt; if (p.t <= 0) { a[i] = a[a.length - 1]; a.pop(); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; } }
  draw(c) { for (const p of this.a) { c.globalAlpha = Math.min(1, p.t / p.life * 2); c.fillStyle = p.col; c.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); } c.globalAlpha = 1; } }
// words and numbers that float up and fade
export class Pops { constructor() { this.a = []; } add(s, x, y, col = '#fff', n = 11, life = .9) { if (this.a.length > 14) this.a.shift(); this.a.push({ s, x, y, col, n, t: life, life }); }
  step(dt) { for (const p of this.a) { p.t -= dt; p.y -= 22 * dt; } while (this.a.length && this.a[0].t <= 0) this.a.shift(); }
  draw(c) { for (const p of this.a) if (p.t > 0) { c.globalAlpha = Math.min(1, p.t / p.life * 2.5); text(c, p.s, clamp(p.x, 24, 296), p.y, p.n, p.col); } c.globalAlpha = 1; } }
// what every game carries: sparks, floating words, a shake, a short freeze on a big hit, and the lists the room reads (sounds, Anthony's lines, medals)
export function juice(calm) { const j = { sparks: new Sparks(), pops: new Pops(), shake: 0, freeze: 0, flash: 0, flashCol: '#fff', fx: [], say: [], feats: [], calm,
  hit(shake = 3, freeze = .05) { j.shake = Math.max(j.shake, shake); j.freeze = Math.max(j.freeze, freeze); }, glow(col = '#fff', k = .5) { if (!calm) { j.flash = k; j.flashCol = col; } },
  step(dt) { j.sparks.step(dt); j.pops.step(dt); j.shake = Math.max(0, j.shake - dt * 14); j.flash = Math.max(0, j.flash - dt * 2.5); },
  open(c) { c.save(); if (!calm && j.shake > .2) c.translate(Math.round((Math.random() - .5) * j.shake * 2), Math.round((Math.random() - .5) * j.shake * 2)); },
  close(c) { j.sparks.draw(c); j.pops.draw(c); c.restore(); if (j.flash > 0) { c.globalAlpha = Math.min(.6, j.flash); c.fillStyle = j.flashCol; c.fillRect(0, 0, 320, 240); c.globalAlpha = 1; } } }; return j; }
// the sign that slides in before a stage and after it
export function banner(c, big, small, k, col = '#ffd23f') { const w = Math.min(1, k * 4); c.fillStyle = 'rgba(16,10,40,.78)'; c.fillRect(160 - 160 * w, 92, 320 * w, small ? 58 : 44); if (w < 1) return; text(c, big, 160, small ? 110 : 114, 24, col); if (small) text(c, small, 160, 134, 13, '#fff'); }
