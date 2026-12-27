// Vincenzo's World: the 8-bit pictures for Pops' Packers football. Everything is drawn in code, square pixel by square pixel.
export const GREEN = '#203731', GOLD = '#ffb612', WHITE = '#fcfcfc', INK = '#0c0c10';
// ---------- a small blocky alphabet, five wide and seven tall ----------
const F = { A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhf', H: 'hhhvhhh', I: 'e44444e', J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh', N: 'hhpljhh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u', T: 'v444444', U: 'hhhhhhe', V: 'hhhhha4', W: 'hhhllla', X: 'hha4ahh', Y: 'hha4444', Z: 'v1248gv',
  0: 'ehjlphe', 1: '4c4444e', 2: 'eh1248v', 3: 'v2421he', 4: '26aiv22', 5: 'vgu11he', 6: '68guhhe', 7: 'v124888', 8: 'ehhehhe', 9: 'ehhf12c', '!': '4444404', '?': 'eh12404', '.': '000000c', ',': '00000c8', ':': '0cc0cc0', '-': '000v000', '&': 'ciik8lij'.slice(0, 7), "'": '4480000', '/': '0124 8g0'.replace(' ', ''), '+': '044v440', '%': 'op248j3', '>': '8421248', '<': '2488842'.slice(0, 7) };
export const textWidth = (s, k = 1) => String(s).length * 6 * k - k;
export function text(c, s, x, y, color = WHITE, k = 1, align = 'left', shadow = INK) {
  s = String(s).toUpperCase().replace(/’/g, "'"); if (align !== 'left') x -= align === 'center' ? textWidth(s, k) / 2 : textWidth(s, k); x = Math.round(x); y = Math.round(y);
  const pass = (ox, col) => { c.fillStyle = col; let px = x + ox; for (const ch of s) { const g = F[ch]; if (g) for (let r = 0; r < 7; r++) { const bits = parseInt(g[r], 32); for (let i = 0; i < 5; i++) if (bits & 16 >> i) c.fillRect(px + i * k, y + ox + r * k, k, k); } px += 6 * k; } };
  if (shadow) pass(k, shadow); pass(0, color);
}
export function wrap(s, wide) { const out = []; let line = ''; for (const w of s.split(' ')) { const t = line ? `${line} ${w}` : w; if (textWidth(t) > wide && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
export const rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
export function oval(c, x, y, rx, ry, col) { c.fillStyle = col; for (let j = -Math.round(ry); j <= Math.round(ry); j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .4)) ** 2))); c.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1); } }
export function panel(c, x, y, w, h, fill = INK, edge = WHITE) { rect(c, x + 1, y, w - 2, h, edge); rect(c, x, y + 1, w, h - 2, edge); rect(c, x + 2, y + 2, w - 4, h - 4, fill); }

// ---------- the players, built from parts so that they can run, throw, dive, juke, hurdle and cheer, seen from the side, the front or the back ----------
// A sprite is 26 wide and 28 tall with the feet at (13, 25). Each one is drawn once and kept.
const DIG = { 0: '75557', 1: '22222', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71111', 8: '75757', 9: '75717' };
const cache = new Map();
export const clearSprites = () => cache.clear();
export function sprite(view, pose, f, team, fur, skin, num = 0) {
  const key = `${view}|${pose}|${f}|${team.shirt}|${team.helmet}|${fur}|${skin}|${num}`; let cv = cache.get(key); if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = 26; cv.height = 28; const g = cv.getContext('2d'), H = team.helmet, T = team.stripe || team.trim, J = team.shirt, R = team.trim, mask = '#aab2c0', pants = team.pants || '#e8e2c4';
  const P = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const limb = (x0, y0, x1, y1, col, wd = 2) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, wd, wd, col); };
  const hand = (x, y) => P(x, y, 2, 2, skin), foot = (x, y) => P(x - 1, y, 3, 2, '#1a1a22');
  const digits = (x, y, col) => { const s = String(num).padStart(2, '0').slice(-2); [...s].forEach((ch, k) => DIG[ch].split('').forEach((row, r) => { for (let b = 0; b < 3; b++) if (+row & 4 >> b) P(x + k * 4 + b, y + r, 1, 1, col); })); };
  const s = Math.sin(f / 4 * Math.PI * 2), a = Math.abs(s), bob = pose === 'run' ? (f & 1) : 0; let ball = [16, 15];
  if (view === 'side') {
    if (pose === 'dive' || pose === 'down') { const lie = pose === 'down', y = lie ? 20 : 17; // flat out
      limb(4, y + 2, 8, y + 3, fur); foot(3, y + 2); limb(5, y + 4, 8, y + 4, fur); foot(3, y + 4); P(8, y, 9, 5, J); P(8, y, 9, 1, R); P(10, y + 2, 2, 2, WHITE); P(13, y + 2, 2, 2, WHITE);
      oval(g, 19, y + 2, 3, 3, H); P(17, y - 1, 5, 1, T); P(20, y + 1, 3, 3, skin); P(21, y + 2, 1, 1, INK); P(22, y + 3, 2, 1, mask);
      if (lie) { limb(14, y, 15, y - 3, fur); hand(15, y - 4); } else { limb(16, y + 3, 23, y + 4, fur); hand(24, y + 4); limb(16, y + 1, 23, y, fur); hand(24, y); } ball = [22, y + 3]; }
    else {
      let by = 10 + bob, lean = 0, f1 = [11 - 4 * s, 23 - (s > 0 ? 2 * a : 0)], f2 = [12 + 4 * s, 23 - (s < 0 ? 2 * a : 0)], h1 = [13 + 5 * s, 18 - 2 * a + bob], h2 = [9 - 5 * s, 18 - 2 * a + bob], up = 0;
      if (pose === 'stand') { f1 = [10, 23]; f2 = [14, 23]; h1 = [15, 18]; h2 = [8, 18]; }
      if (pose === 'set') { by = 13; f1 = [8, 23]; f2 = [12, 23]; h1 = [17, 23]; h2 = [9, 20]; lean = 2; }
      if (pose === 'throw') { f1 = [9, 23]; f2 = [15, 23]; h1 = [17, 12]; h2 = f ? [18, 5] : [6, 4]; ball = f ? [20, 4] : [5, 3]; }
      if (pose === 'catch' || pose === 'jump') { up = pose === 'jump' ? 4 : 1; f1 = [10, 23]; f2 = [14, 23]; h1 = [16, 3]; h2 = [13, 2]; ball = [16, 2]; }
      if (pose === 'cheer') { up = f & 1 ? 3 : 0; f1 = [10, 23]; f2 = [14, 23]; h1 = [17, 3]; h2 = [6, 3]; ball = [18, 2]; }
      if (pose === 'juke') { lean = -2; f1 = [5, 23]; f2 = [17, 23]; h1 = [18, 13]; h2 = [5, 13]; }
      if (pose === 'hurdle') { up = 5; f1 = [18, 20]; f2 = [5, 21]; h1 = [17, 12]; h2 = [7, 9]; lean = 1; }
      if (pose === 'block') { by = 11; lean = 2; f1 = [8, 23]; f2 = [13, 23]; h1 = [19, 11]; h2 = [19, 14]; }
      if (pose === 'stiff') { f1 = [8, 23 - 2 * a]; f2 = [14, 23]; h1 = [21, 10]; h2 = [8, 15]; }
      if (pose === 'kick') { f1 = [10, 23]; f2 = f ? [19, 15] : [5, 20]; h1 = [16, 14]; h2 = [6, 13]; lean = f ? -1 : 1; }
      by -= up; const hx = 12 + lean, sh = [hx - 1, by + 1], hip = [hx - 2, by + 6];
      limb(sh[0] - 1, sh[1], h2[0], h2[1] - up, shade(fur)); hand(h2[0], h2[1] - up); limb(hip[0], hip[1], f2[0], f2[1] - up - 2, shade(fur)); foot(f2[0], f2[1] - up); // the far arm and leg
      P(hx - 5, by, 9, 7, J); P(hx - 5, by, 9, 1, R); P(hx - 5, by + 6, 9, 2, pants); P(hx - 3, by + 2, 2, 3, WHITE); P(hx, by + 2, 2, 3, WHITE); // jersey with a blur of a number
      limb(hip[0] + 3, hip[1], f1[0], f1[1] - up - 2, fur); foot(f1[0], f1[1] - up);
      oval(g, hx + 1, by - 4, 4, 4, H); P(hx - 2, by - 8, 6, 1, T); P(hx + 2, by - 5, 4, 4, skin); P(hx + 4, by - 4, 1, 1, INK); P(hx + 3, by - 1, 4, 1, mask); P(hx + 6, by - 3, 1, 2, mask); P(hx - 3, by - 3, 2, 2, shade(H));
      limb(sh[0] + 2, sh[1], h1[0], h1[1] - up, fur); hand(h1[0], h1[1] - up); if (!['throw', 'catch', 'jump', 'cheer'].includes(pose)) ball = [h1[0] + 1, h1[1] - up + 1]; else ball = [ball[0], ball[1] - up]; }
  } else { // from behind (going up the screen) or from the front (coming down it)
    const back = view === 'back'; let by = 10 + bob, up = 0, lean = 0, f1 = [10, 23 - (s > 0 ? 3 * a : 0)], f2 = [15, 23 - (s < 0 ? 3 * a : 0)], h1 = [6, 17 + 3 * s], h2 = [19, 17 - 3 * s];
    if (pose === 'stand') { f1 = [10, 23]; f2 = [15, 23]; h1 = [6, 18]; h2 = [19, 18]; }
    if (pose === 'set') { by = 13; f1 = [9, 23]; f2 = [16, 23]; h1 = [7, 22]; h2 = [18, 22]; }
    if (pose === 'throw') { f1 = [9, 23]; f2 = [16, 23]; h1 = [5, 14]; h2 = f ? [20, 8] : [20, 2]; }
    if (pose === 'catch' || pose === 'jump' || pose === 'cheer') { up = pose === 'jump' ? 4 : pose === 'cheer' && f & 1 ? 3 : 1; f1 = [10, 23]; f2 = [15, 23]; h1 = [6, 3]; h2 = [19, 3]; }
    if (pose === 'juke') { lean = f ? 3 : -3; f1 = [8 + lean, 23]; f2 = [17 + lean, 23]; h1 = [3 + lean, 13]; h2 = [22 + lean, 13]; }
    if (pose === 'hurdle') { up = 5; f1 = [8, 19]; f2 = [17, 19]; h1 = [4, 9]; h2 = [21, 9]; }
    if (pose === 'block' || pose === 'stiff') { by = 11; f1 = [9, 23]; f2 = [16, 23]; h1 = [8, 9]; h2 = [17, 9]; }
    if (pose === 'kick') { f1 = [10, 23]; f2 = f ? [16, 16] : [16, 23]; h1 = [5, 14]; h2 = [20, 14]; }
    if (pose === 'dive' || pose === 'down') { by = pose === 'down' ? 17 : 14; f1 = [9, 25]; f2 = [16, 25]; h1 = [6, by - 4]; h2 = [19, by - 4]; }
    by -= up; const cx = 12 + lean;
    limb(cx - 2, by + 6, f1[0], f1[1] - up - 2, fur); foot(f1[0], f1[1] - up); limb(cx + 2, by + 6, f2[0], f2[1] - up - 2, fur); foot(f2[0], f2[1] - up);
    P(cx - 4, by, 10, 7, J); P(cx - 5, by, 12, 2, R); P(cx - 4, by + 7, 10, 2, pants); digits(cx - 3, by + 2, J === '#24502f' ? GOLD : J === '#e9e2c8' ? '#7a5a1a' : WHITE);
    limb(cx - 5, by + 1, h1[0], h1[1] - up, fur); hand(h1[0], h1[1] - up); limb(cx + 5, by + 1, h2[0], h2[1] - up, fur); hand(h2[0], h2[1] - up);
    oval(g, cx + 1, by - 4, 4, 4, H); P(cx, by - 8, 2, back ? 8 : 3, T);
    if (!back) { P(cx - 2, by - 5, 6, 4, skin); P(cx - 1, by - 4, 1, 1, INK); P(cx + 2, by - 4, 1, 1, INK); P(cx - 2, by - 2, 6, 1, mask); P(cx, by - 3, 2, 3, mask); } else P(cx - 2, by - 1, 6, 1, shade(H));
    ball = pose === 'throw' ? [h2[0] + 1, h2[1] - up - 1] : [back ? h2[0] : h1[0] + 1, (back ? h2[1] : h1[1]) - up]; }
  // a dark line around everything
  const img = g.getImageData(0, 0, 26, 28), d = img.data, solid = (x, y) => x >= 0 && y >= 0 && x < 26 && y < 28 && d[(y * 26 + x) * 4 + 3] > 0, edge = [];
  for (let y = 0; y < 28; y++) for (let x = 0; x < 26; x++) if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) edge.push(x, y);
  for (let i = 0; i < edge.length; i += 2) P(edge[i], edge[i + 1], 1, 1, INK);
  cv.ball = ball; cache.set(key, cv); return cv;
}
const shades = new Map();
export function shade(hex, k = .72) { const key = hex + k; let v = shades.get(key); if (v) return v; const n = parseInt(hex.slice(1), 16), f = x => Math.max(0, Math.min(255, Math.round(x * k))); v = `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; shades.set(key, v); return v; }
// draw one: x, y are the feet. flip faces him left. Returns where his hands are, for the ball
export function player(c, view, pose, f, x, y, team, fur, skin, num, flip, lift = 0) {
  const s = sprite(view, pose, f, team, fur, skin, num); x = Math.round(x); y = Math.round(y); rect(c, x - 5 + (lift ? 1 : 0), y - 1, lift ? 9 : 11, 2, 'rgba(0,0,0,.3)');
  if (flip) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(s, -13, y - 25 - lift); c.restore(); return [x - (s.ball[0] - 13), y - 25 - lift + s.ball[1]]; }
  c.drawImage(s, x - 13, y - 25 - lift); return [x + s.ball[0] - 13, y - 25 - lift + s.ball[1]]; }
// ---------- people beside the field ----------
export function fan(g, x, y, fur, skin, shirt, hat, arms) { // one seat in the stands
  rect(g, x - 4, y, 9, 5, shirt); oval(g, x, y - 2, 3, 3, fur); rect(g, x - 2, y - 2, 5, 3, skin); rect(g, x - 1, y - 2, 1, 1, INK); rect(g, x + 1, y - 2, 1, 1, INK);
  if (arms) { rect(g, x - 5, y - 5, 2, 5, fur); rect(g, x + 4, y - 5, 2, 5, fur); } if (hat) cheese(g, x, y - 4, .5); }
export function cheerer(c, x, y, t, fur, skin, up) { // a cheerleader with pom-poms
  const a = Math.sin(t * 8) > 0 || up, hop = up ? Math.abs(Math.sin(t * 9)) * 3 : 0; y -= hop; rect(c, x - 3, y + hop, 7, 1, 'rgba(0,0,0,.3)');
  rect(c, x - 2, y - 4, 2, 4, fur); rect(c, x + 1, y - 4, 2, 4, fur); rect(c, x - 3, y - 9, 7, 5, GOLD); rect(c, x - 3, y - 6, 7, 2, GREEN); oval(c, x, y - 12, 3, 3, fur); rect(c, x - 2, y - 13, 5, 3, skin); rect(c, x - 1, y - 12, 1, 1, INK); rect(c, x + 1, y - 12, 1, 1, INK); rect(c, x - 1, y - 16, 3, 2, '#ff5fa8');
  const py = a ? -16 : -7; for (const sx of [-6, 6]) { rect(c, x + sx - (sx < 0 ? 0 : 1), y + py + 3, 2, a ? 6 : 3, fur); oval(c, x + sx, y + py, 2, 2, a ? GOLD : WHITE); rect(c, x + sx - 1, y + py - 1, 1, 1, a ? WHITE : GOLD); } }
export function zebra(c, x, y, t, arm) { // the referee
  rect(c, x - 3, y, 7, 1, 'rgba(0,0,0,.3)'); rect(c, x - 2, y - 4, 2, 4, '#111'); rect(c, x + 1, y - 4, 2, 4, '#111'); for (let i = 0; i < 7; i++) rect(c, x - 3 + i, y - 10, 1, 6, i & 1 ? '#111' : WHITE); oval(c, x, y - 13, 3, 3, '#6b4a2e'); rect(c, x - 2, y - 14, 5, 3, '#d8b58c'); rect(c, x - 3, y - 17, 7, 2, '#111'); rect(c, x - 1, y - 13, 1, 1, INK); rect(c, x + 1, y - 13, 1, 1, INK);
  if (arm) { rect(c, x - 5, y - 18, 2, 8, WHITE); rect(c, x + 4, y - 18, 2, 8, WHITE); } }
export function posts(c, x, y, k = 1, tall) { // goal posts, seen from the field
  if (tall) { rect(c, x - 1, y - 6 * k, 2 * k, 6 * k, '#c99a00'); rect(c, x - 9 * k, y - 8 * k, 18 * k + 2, 2 * k, GOLD); rect(c, x - 9 * k, y - 20 * k, 2 * k, 12 * k, GOLD); rect(c, x + 9 * k, y - 20 * k, 2 * k, 12 * k, GOLD); rect(c, x - 9 * k, y - 21 * k, 2 * k, k, '#ff5a3a'); rect(c, x + 9 * k, y - 21 * k, 2 * k, k, '#ff5a3a'); }
  else { rect(c, x - 1, y - 22 * k, 3 * k, 22 * k, GOLD); rect(c, x - 10 * k, y - 24 * k, 21 * k, 3 * k, GOLD); rect(c, x - 10 * k, y - 36 * k, 3 * k, 12 * k, GOLD); rect(c, x + 8 * k, y - 36 * k, 3 * k, 12 * k, GOLD); } }
export function trophy(c, x, y, k = 1, col = GOLD) { // a cup with a banana on top; x, y: the middle of its foot
  const R = (dx, dy, w, h, cl) => rect(c, x + dx * k, y + dy * k, w * k, h * k, cl); R(-6, -2, 12, 2, '#5a3a1a'); R(-4, -4, 8, 2, '#7a4f22'); R(-1, -9, 2, 5, col); R(-5, -17, 10, 8, col); R(-4, -9, 8, 1, shade(col)); R(-7, -16, 2, 5, col); R(5, -16, 2, 5, col); R(-3, -16, 2, 5, '#fff3b0'); R(-2, -21, 5, 2, '#ffe14a'); R(2, -22, 2, 2, '#ffe14a'); R(-3, -20, 2, 2, '#ffe14a'); R(4, -23, 1, 1, '#6b4a1a'); }
export function medal(c, x, y, icon, got) { // a round medal on a ribbon, for the shelf
  rect(c, x - 3, y - 12, 3, 8, got ? '#2f7d3f' : '#3a3a44'); rect(c, x + 1, y - 12, 3, 8, got ? GOLD : '#4a4a55'); oval(c, x, y, 7, 7, INK); oval(c, x, y, 6, 6, got ? GOLD : '#555560'); oval(c, x, y, 4, 4, got ? '#ffe9a0' : '#6a6a76'); text(c, got ? icon : '?', x - 2, y - 3, got ? '#6b4a00' : '#888', 1, 'left', null); }
export function football(c, x, y, k = 1) { oval(c, x, y, 3 * k, 2 * k, INK); oval(c, x, y, 3 * k - 1, 2 * k - 1, '#9a5422'); rect(c, x - k, y - k * .5, 2 * k + 1, k > 1 ? k * .5 : 1, WHITE); }
export function cheese(c, x, y, k = 1) { // a wedge of cheese, k pixels to the unit; x, y: the middle of its bottom edge
  for (let i = 0; i < 7; i++) rect(c, x - 7 * k + i * k * 1.1, y - (i + 2) * k, (14 - i * 1.1) * k, k + 1, i > 5 ? '#ffe36a' : '#ffc20e');
  rect(c, x - 4 * k, y - 3 * k, 2 * k, k, '#d98c00'); rect(c, x + 2 * k, y - 5 * k, 2 * k, 2 * k, '#d98c00'); rect(c, x + k, y - 2 * k, k, k, '#d98c00'); }

// ---------- big close-ups, for the cut scenes and for Pops. k: pixels per unit (a head is about 24 units wide) ----------
export function bust(c, x, y, k, who) { // x, y: the middle of the face
  const R = (dx, dy, w, h, col) => rect(c, x + dx * k, y + dy * k, w * k, h * k, col), O = (dx, dy, rx, ry, col) => oval(c, x + dx * k, y + dy * k, rx * k, ry * k, col);
  const { fur, skin, shirt = GREEN, trim = GOLD } = who;
  O(0, 19, 17, 10, INK); O(0, 19, 16, 9, shirt); R(-15, 16, 5, 2, trim); R(10, 16, 5, 2, trim); R(-15, 20, 5, 1, WHITE); R(10, 20, 5, 1, WHITE); R(-4, 11, 8, 3, trim);
  O(-12, 0, 4, 4, INK); O(12, 0, 4, 4, INK); O(-12, 0, 3, 3, fur); O(12, 0, 3, 3, fur); O(-12, 0, 1, 2, skin); O(12, 0, 1, 2, skin);
  O(0, -1, 12, 13, INK); O(0, -1, 11, 12, fur); O(-4, 0, 5, 5, skin); O(4, 0, 5, 5, skin); O(0, 6, 9, 6, skin);
  const shut = who.blink; R(-6, -2, 4, shut ? 1 : 3, shut ? INK : WHITE); R(2, -2, 4, shut ? 1 : 3, shut ? INK : WHITE); if (!shut) { R(-4, -1, 2, 2, INK); R(2, -1, 2, 2, INK); }
  R(-3, 3, 2, 2, INK); R(1, 3, 2, 2, INK);
  if (who.talk) { O(0, 9, 3, 2, INK); R(-1, 10, 2, 1, '#e0606a'); } else if (who.sad) { R(-3, 9, 6, 1, INK); R(-4, 10, 1, 1, INK); R(3, 10, 1, 1, INK); } else { R(-4, 8, 8, 1, INK); R(-3, 9, 6, 2, WHITE); R(-3, 11, 6, 1, INK); }
  if (who.pops) { R(-6, -5, 5, 1, WHITE); R(1, -5, 5, 1, WHITE); // bushy white eyebrows, gold spectacles and a big white moustache: that is Pops
    for (const s of [-7, 1]) { R(s, -3, 6, 1, GOLD); R(s, 1, 6, 1, GOLD); R(s, -3, 1, 5, GOLD); R(s + 5, -3, 1, 5, GOLD); } R(-1, -1, 2, 1, GOLD);
    O(-4, 7, 4, 2, WHITE); O(4, 7, 4, 2, WHITE); R(-9, 6, 2, 2, WHITE); R(7, 6, 2, 2, WHITE); R(-1, 5, 2, 2, '#d9d9e0'); }
  if (who.cheese) cheese(c, x, y - 9 * k, k * 1.45);
  if (who.helmet) { O(0, -8, 12, 7, INK); O(0, -8, 11, 6, who.helmet); R(-2, -14, 4, 8, who.stripe || trim); R(-12, -6, 24, 2, who.helmet); R(-12, -4, 3, 8, who.helmet); R(9, -4, 3, 8, who.helmet); R(-10, 5, 3, 1, '#9aa0ac'); R(7, 5, 3, 1, '#9aa0ac'); R(-10, 8, 20, 1, '#9aa0ac'); }
}
