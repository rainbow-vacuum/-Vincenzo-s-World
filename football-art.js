// Vincenzo's World: the 8-bit pictures for Pops' Packers football. Everything is drawn in code, square pixel by square pixel.
export const GREEN = '#203731', GOLD = '#ffb612', WHITE = '#fcfcfc', INK = '#0c0c10';
// ---------- a small blocky alphabet, five wide and seven tall ----------
const F = { A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhf', H: 'hhhvhhh', I: 'e44444e', J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh', N: 'hhpljhh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u', T: 'v444444', U: 'hhhhhhe', V: 'hhhhha4', W: 'hhhllla', X: 'hha4ahh', Y: 'hha4444', Z: 'v1248gv',
  0: 'ehjlphe', 1: '4c4444e', 2: 'eh1248v', 3: 'v2421he', 4: '26aiv22', 5: 'vgu11he', 6: '68guhhe', 7: 'v124888', 8: 'ehhehhe', 9: 'ehhf12c', '!': '4444404', '?': 'eh12404', '.': '000000c', ',': '00000c8', ':': '0cc0cc0', '-': '000v000', '&': 'ciik8lij'.slice(0, 7), "'": '4480000', '/': '0124 8g0'.replace(' ', ''), '+': '044v440', '%': 'op248j3', '>': '8421248', '<': '2488842'.slice(0, 7) };
export const textWidth = (s, k = 1) => s.length * 6 * k - k;
export function text(c, s, x, y, color = WHITE, k = 1, align = 'left', shadow = INK) {
  s = String(s).toUpperCase().replace(/’/g, "'"); if (align !== 'left') x -= align === 'center' ? textWidth(s, k) / 2 : textWidth(s, k); x = Math.round(x); y = Math.round(y);
  const pass = (ox, col) => { c.fillStyle = col; let px = x + ox; for (const ch of s) { const g = F[ch]; if (g) for (let r = 0; r < 7; r++) { const bits = parseInt(g[r], 32); for (let i = 0; i < 5; i++) if (bits & 16 >> i) c.fillRect(px + i * k, y + ox + r * k, k, k); } px += 6 * k; } };
  if (shadow) pass(k, shadow); pass(0, color);
}
export function wrap(s, wide) { const out = []; let line = ''; for (const w of s.split(' ')) { const t = line ? `${line} ${w}` : w; if (textWidth(t) > wide && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
export const rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
export function oval(c, x, y, rx, ry, col) { c.fillStyle = col; for (let j = -Math.round(ry); j <= Math.round(ry); j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .4)) ** 2))); c.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2 + 1, 1); } }
export function panel(c, x, y, w, h, fill = INK, edge = WHITE) { rect(c, x + 1, y, w - 2, h, edge); rect(c, x, y + 1, w, h - 2, edge); rect(c, x + 2, y + 2, w - 4, h - 4, fill); }

// ---------- the players: legless gorillas that gallop on their long arms. H helmet, T stripe, S face, E eye, J jersey, R trim, F fur ----------
const SPRITES = {
  stand: ['.....KKKKK....', '....KHHTHHK...', '...KHHTHHHHK..', '...KHHTHSSSK..', '...KHHHSSESK..', '..KKKHHSSSSK..', '.KRJJKKKSSK...', 'KRJJJJJRJJJK..', 'KFJJJJJRJJFFK.', 'KFFKJJJJJKFFK.', 'KFFKJJJJJKFFK.', '.KFKKFFFKKFK..', '.KFK.KKK.KFK..', 'KSSSK...KSSSK.', '.KKK.....KKK..'],
  run1: ['.......KKKKK..', '......KHHTHHK.', '.....KHHTHHHHK', '.....KHHTHSSSK', '..KKKKHHHSSESK', '.KJJJRKKHSSSSK', 'KJJJJJRJJKKKK.', 'KFFJJJRJJFFK..', 'KFFFJJJJJFFFK.', '.KFFKJJJKKFFFK', 'KFFK.KKK..KFFK', 'KSSK.......KSSK', '.KK.........KK.'],
  run2: ['.......KKKKK..', '......KHHTHHK.', '.....KHHTHHHHK', '.....KHHTHSSSK', '..KKKKHHHSSESK', '.KJJJRKKHSSSSK', 'KJJJJJRJJKKKK.', '.KJJJFFFJJJK..', '..KJJFFFJJK...', '..KKKFFFKKK...', '....KFFFFK....', '....KSSSSSK...', '.....KKKKK....'],
  down: ['..............', '..............', '..............', '..............', '..............', '..............', '..KKKK...KKKK.', '.KFFFFKKKHHTHK', 'KSSFJJJRJHHHHK', 'KKKJJJJRJHSSSK', 'KFFJJJJRJKSEK.', '.KKKKKKKKKKK..'],
  throw: ['..........KBK.', '.....KKKKKKBK.', '....KHHTHHKFK.', '...KHHTHHHFFK.', '...KHHTHSSFFK.', '...KHHHSSEFK..', '..KKKHHSSSJK..', '.KRJJKKKJJK...', 'KRJJJJJRJJK...', 'KFJJJJJRJJK...', 'KFFKJJJJJK....', '.KFKKFFFKK....', '.KFK.KKK......', 'KSSSK.........', '.KKK..........'],
};
const cache = new Map();
function sprite(frame, team, fur, skin) {
  const key = `${frame}|${team.shirt}|${team.helmet}|${fur}|${skin}`; let cv = cache.get(key); if (cv) return cv;
  const rows = SPRITES[frame], col = { K: INK, H: team.helmet, T: team.stripe || team.trim, S: skin, E: INK, J: team.shirt, R: team.trim, F: fur, B: '#8a4a1c' };
  cv = document.createElement('canvas'); cv.width = 15; cv.height = rows.length; const c = cv.getContext('2d'); rows.forEach((r, y) => [...r].forEach((ch, x) => { if (col[ch]) { c.fillStyle = col[ch]; c.fillRect(x, y, 1, 1); } })); cache.set(key, cv); return cv;
}
export function player(c, frame, x, y, team, fur, skin, face) { // x, y: the feet
  const s = sprite(frame, team, fur, skin); rect(c, x - 5, y - 1, 11, 2, 'rgba(0,0,0,.3)'); c.save(); c.translate(Math.round(x), Math.round(y)); if (face < 0) c.scale(-1, 1); c.drawImage(s, -7, -s.height + 1); c.restore(); }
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
