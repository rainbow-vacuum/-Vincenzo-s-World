// Vincenzo's World: the jumbotron of Pops' Packers football. Little pixel films for touchdowns, sacks, steals, kicks, the two-minute warning, the halftime band and the trophy.
import { GREEN, GOLD, WHITE, INK, text, textWidth, wrap, rect, oval, panel, sprite, football, cheese, bust, fan, zebra, posts, trophy, cheerer } from './football-art.js';

const RED = '#ff6a4d', LIME = '#9fe870';
export const SCENES = { td: { secs: 3.2 }, leap: { secs: 3.4 }, theirtd: { secs: 2.4 }, sack: { secs: 2 }, sacked: { secs: 2 }, pick: { secs: 2.2 }, picked: { secs: 2.2 }, goal: { secs: 2.2 }, extra: { secs: 1.9 }, miss: { secs: 2 }, theirgoal: { secs: 1.9 }, blocked: { secs: 1.9 },
  safety: { secs: 2.2 }, theirsafety: { secs: 2.2 }, twomin: { secs: 2.2 }, overtime: { secs: 2.4 }, half: { secs: 9 }, champs: { secs: 6, sound: b => b.jingle('win') }, legend: { secs: 6, sound: b => b.jingle('win') } };
const WORDS = { td: ['TOUCHDOWN!', 'GO PACK GO!'], leap: ['TOUCHDOWN!', 'THE LAMBEAU LEAP!'], theirtd: ['TOUCHDOWN', '# SCORE'], pick: ['INTERCEPTION!', 'PACKERS BALL!'], picked: ['PICKED OFF', 'THEY GOT IT'], sack: ['SACK!', 'CRUNCH!'], sacked: ['SACKED', 'SHAKE IT OFF, KID'], goal: ['IT IS GOOD!', 'FIELD GOAL, 3 POINTS'], extra: ['IT IS GOOD!', 'EXTRA POINT'], miss: ['NO GOOD', 'KEEP YOUR HEAD UP'], blocked: ['NO GOOD!', 'THEY MISSED IT'], theirgoal: ['IT IS GOOD', 'THEY GET 3'],
  safety: ['SAFETY!', '2 POINTS FOR THE PACK'], theirsafety: ['SAFETY', 'THEY GET 2'], twomin: ['TWO MINUTE WARNING', 'THE CLOCK IS YOUR ENEMY NOW'], overtime: ['OVERTIME!', 'ONE DRIVE EACH FROM THE 25'], half: ['HALFTIME', ''], champs: ['BANANA BOWL', 'CHAMPIONS!'], legend: ['LEGENDS LEAGUE', 'CHAMPIONS!'] };

// a player sprite, blown up k times; x, y: his feet
function big(c, x, y, k, view, pose, f, team, who, num, flip) { const s = sprite(view, pose, f, team, who.fur, who.skin, num); c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(flip ? -k : k, k); c.drawImage(s, -13, -25); c.restore(); }
const stands = (c, x, y, w, rows, t, folk, up, calm) => { for (let r = 0; r < rows; r++) for (let i = 0; i * 10 < w; i++) { const seed = i * 7 + r * 13, look = folk[seed % folk.length], hop = up && !calm && (t * 6 + seed) % 2 < 1; fan(c, x + 5 + i * 10 + (r & 1) * 5, y + r * 9 - (hop ? 2 : 0), look.fur, look.skin, seed % 4 ? '#24502f' : GOLD, seed % 5 < 3, up && seed % 2 === 0); } };
const confetti = (c, x, y, w, h, t, n = 60) => { for (let i = 0; i < n; i++) rect(c, x + (i * 47 + Math.sin(t * 2 + i) * 8) % w, y + (i * 83 + t * (40 + i % 7 * 9)) % h, 2, 3, i % 3 ? i % 3 > 1 ? WHITE : GOLD : '#7dd05a'); };
const burst = (c, x, y, r, n = 10) => { for (let i = 0; i < n; i++) { const q = i / n * 6.283; rect(c, x + Math.cos(q) * r - 3, y + Math.sin(q) * r * .7 - 3, 6, 6, i & 1 ? WHITE : GOLD); rect(c, x + Math.cos(q) * r * .55 - 2, y + Math.sin(q) * r * .4 - 2, 4, 4, i & 1 ? GOLD : RED); } };

export function showScene(c, s, env) {
  const { W, H, calm, me, pops, folk, foe, PACK, villain, m } = env, k = s.kind, p = Math.min(1, s.t / s.secs), T = s.t, bad = ['theirtd', 'picked', 'sacked', 'miss', 'theirgoal', 'theirsafety'].includes(k);
  const w = Math.min(W - 8, 300), h = Math.min(k === 'half' || k === 'champs' || k === 'legend' ? 210 : 176, H - 64), x = Math.round((W - w) / 2), y = Math.round((H - h) / 2) + 12, cx = x + w / 2, floor = y + h - 14;
  rect(c, 0, 0, W, H, 'rgba(0,0,0,.7)');
  // the big screen: a fat frame with light bulbs around it
  panel(c, x - 4, y - 4, w + 8, h + 8, '#1a1a22', '#3a3a48'); for (let i = 0; i < (w + h) * 2 / 8; i++) { const d = i * 8, on = (i + Math.floor(T * 6)) % 3 === 0, bx = d < w ? x + d : d < w + h ? x + w + 1 : d < 2 * w + h ? x + w - (d - w - h) : x - 3, by = d < w ? y - 3 : d < w + h ? y + d - w : d < 2 * w + h ? y + h + 1 : y + h - (d - 2 * w - h); rect(c, bx, by, 2, 2, on ? (bad ? WHITE : GOLD) : '#55556a'); }
  rect(c, x, y, w, h, bad ? '#2a2030' : k === 'half' ? '#1d5a2a' : GREEN);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const hero = { fur: me.fur, skin: me.skin }, hop = calm ? 0 : Math.abs(Math.sin(T * 8)) * 6, in1 = 1 - (1 - Math.min(1, p * 3)) ** 3, old = { ...pops, cheese: true, pops: true }, hb = { ...hero, shirt: PACK.shirt, trim: GOLD, helmet: GOLD, stripe: GREEN }, vb = { fur: villain.fur, skin: villain.skin, shirt: foe.shirt, trim: foe.trim, helmet: foe.helmet, stripe: foe.trim };
  const grass = () => { rect(c, x, floor - 6, w, h, '#2f8a2f'); for (let i = 0; i < w; i += 16) rect(c, x + i, floor - 6, 8, h, '#37992f'); rect(c, x, floor - 7, w, 1, WHITE); };
  if (k === 'td') { // he runs in, spikes the ball and dances
    stands(c, x, y + 42, w, 3, T, folk, true, calm); grass(); const run = T < .9, hx = run ? x - 30 + (cx - x + 30) * (T / .9) : cx, sp = T > .9 && T < 1.3;
    big(c, hx, floor + 2 - (run ? 0 : hop), 4, 'side', run ? 'run' : sp ? 'throw' : 'cheer', run ? Math.floor(T * 12) & 3 : sp ? 1 : Math.floor(T * 8) & 1, PACK, hero, 12);
    if (T > 1.1) { const q = T - 1.1, by = floor - Math.abs(Math.sin(q * 5)) * 60 * Math.exp(-q * 1.2); football(c, cx + 44 + q * 14, by, 3); } else if (!run) football(c, cx + 30, floor - 80, 3);
    if (w > 200) { c.save(); c.beginPath(); c.rect(x, floor - 60, 70, 80); c.clip(); bust(c, x + 30, floor - 14 - hop / 2, 1.5, { ...old, talk: T * 6 & 1 }); c.restore(); }
    if (!calm) confetti(c, x, y, w, h, T); }
  else if (k === 'leap') { // the Lambeau Leap: up into the arms of the crowd
    rect(c, x, y + 34, w, 62, '#143a26'); rect(c, x, y + 94, w, 3, GOLD); stands(c, x, y + 44, w, 5, T, folk, true, calm); grass(); const q = Math.min(1, T / 1.1), jy = floor + 2 - Math.sin(q * Math.PI / 2) * 74;
    big(c, cx, jy - (T > 1.1 ? hop / 2 : 0), 4, 'back', T < 1.1 ? 'run' : 'cheer', T < 1.1 ? Math.floor(T * 12) & 3 : Math.floor(T * 8) & 1, PACK, hero, 12);
    for (const dx of [-34, 34]) fan(c, cx + dx, jy - 86 + (T > 1.1 ? 0 : 20), folk[2].fur, folk[2].skin, GOLD, true, true);
    if (!calm) confetti(c, x, y, w, h, T, 40); }
  else if (k === 'theirtd') { grass(); big(c, cx + 30, floor + 2 - hop / 2, 4, 'side', 'cheer', Math.floor(T * 6) & 1, foe, villain, 21, true); c.save(); c.beginPath(); c.rect(x, floor - 70, 90, 90); c.clip(); bust(c, x + 44, floor - 20, 1.8, { ...old, sad: true, blink: T % 1 < .5 }); c.restore(); }
  else if (k === 'sack' || k === 'sacked') { grass(); const a = k === 'sack' ? [PACK, hero] : [foe, villain], z = k === 'sack' ? [foe, villain] : [PACK, hero], hitAt = .3, done = p > hitAt;
    big(c, cx + 34 + (done ? (p - hitAt) * 40 : 0), floor + 2, 4, 'side', done ? 'down' : 'throw', 0, z[0], z[1], 12, true); big(c, cx - 150 + in1 * 150, floor + 2, 4, 'side', done ? 'dive' : 'run', Math.floor(T * 14) & 3, a[0], a[1], 52);
    if (p > hitAt && p < hitAt + .3 && !calm) burst(c, cx + 20, floor - 40, 20 + (p - hitAt) * 120); if (done) text(c, k === 'sack' ? 'CRUNCH!' : 'OOF!', cx, y + 50, k === 'sack' ? GOLD : WHITE, 2, 'center'); }
  else if (k === 'pick' || k === 'picked') { grass(); const who = k === 'pick' ? [PACK, hero] : [foe, villain], jy = Math.sin(Math.min(1, p * 2.2) * Math.PI) * 26; big(c, cx, floor + 2 - jy, 4, 'side', p < .45 ? 'jump' : 'run', Math.floor(T * 12) & 3, who[0], who[1], 36, k === 'picked');
    if (p < .4) { const q = p / .4; football(c, x + w - 20 - q * (w / 2 - 34), y + 30 + q * (floor - 104 - y - 30 + 30), 3); } if (p > .4 && k === 'pick' && !calm) confetti(c, x, y, w, h, T, 24); }
  else if (k === 'safety' || k === 'theirsafety') { grass(); rect(c, x, floor - 6, w * .45, h, GREEN); const a = k === 'safety' ? [PACK, hero] : [foe, villain], z = k === 'safety' ? [foe, villain] : [PACK, hero]; big(c, x + w * .25, floor + 2, 4, 'side', 'down', 0, z[0], z[1], 28); big(c, x + w * .25 + 60 - in1 * 30, floor + 2 - hop / 2, 4, 'side', 'cheer', Math.floor(T * 8) & 1, a[0], a[1], 91, true); }
  else if (k === 'twomin' || k === 'overtime') { grass(); c.save(); c.translate(cx, floor); c.scale(4, 4); zebra(c, 0, 0, T, T % .6 < .3); c.restore(); if (T % .5 < .25) { text(c, 'TWEET!', cx + 46, floor - 78, WHITE, 1, 'center'); } }
  else if (k === 'half') { // the band marches into shapes, the scoreboard tells the story so far
    rect(c, x, y, w, h, '#2f8a2f'); for (let i = 0; i < w; i += 20) rect(c, x + i, y, 10, h, '#37992f'); const st = m.stats, phase = Math.floor(T / 2.2) % 4, mix = Math.min(1, (T % 2.2) / .8), N = 22;
    const shape = (n, i) => { const q = i / N; if (n === 0) return [(i % 11 - 5) * 11, (i < 11 ? -8 : 8)]; if (n === 1) { const e = i < 8 ? [-40 + i * 10, 22] : i < 15 ? [38 - (i - 8) * 3, 22 - (i - 8) * 7] : [-40 + (i - 15) * 8.5, 14 - (i - 15) * 5.4]; return e; } if (n === 2) return [Math.cos(q * 6.283) * 44, Math.sin(q * 6.283) * 20]; return [(i % 11 - 5) * 11, (i < 11 ? -12 : 12) + Math.sin(i + T * 4) * 3]; };
    const cyB = y + h * .44; for (let i = 0; i < N; i++) { const a = shape((phase + 3) % 4, i), b = shape(phase, i), bx = cx + a[0] + (b[0] - a[0]) * mix, by = cyB + a[1] + (b[1] - a[1]) * mix, look = folk[i % folk.length], step = calm ? 0 : Math.floor(T * 6 + i) & 1; rect(c, bx - 3, by + 1, 7, 1, 'rgba(0,0,0,.3)'); rect(c, bx - 2 + step, by - 3, 2, 4, '#f0c030'); rect(c, bx + 1 - step, by - 3, 2, 4, '#f0c030'); rect(c, bx - 3, by - 9, 7, 6, i % 2 ? GOLD : '#24502f'); oval(c, bx, by - 12, 3, 3, look.fur); rect(c, bx - 2, by - 13, 5, 3, look.skin); rect(c, bx - 2, by - 18, 5, 4, i % 2 ? '#24502f' : GOLD); rect(c, bx, by - 21, 1, 3, WHITE); if (i % 3 === 0) { rect(c, bx + 3, by - 9, 5, 2, '#e8c040'); rect(c, bx + 7, by - 11, 2, 5, '#e8c040'); } else if (i % 3 === 1) { oval(c, bx + 5, by - 6, 3, 3, WHITE); rect(c, bx + 3, by - 7, 5, 1, '#b3402a'); } }
    text(c, ['GO!', 'CHEESE!', 'PACK!', 'GO!'][phase], cx, cyB + 34, GOLD, 2, 'center');
    const py = y + h - 62; panel(c, x + 6, py, w - 12, 56, 'rgba(10,20,14,.9)', GOLD); text(c, `PACKERS ${m.score[0]}   ${foe.name} ${m.score[1]}`, cx, py + 5, WHITE, 1, 'center'); text(c, `RUN ${st.rush}  PASS ${st.pass}  SACKS ${st.sacks}`, cx, py + 16, LIME, 1, 'center');
    const n = st.foeRun + st.foePass, tip = m.score[0] < m.score[1] ? 'WE ARE NOT DONE. ' + foe.scout[1] : st.foeBlitz >= 3 ? 'THEY KEEP BLITZING. SCREENS AND SLANTS!' : n && st.foeRun > st.foePass ? 'THEY LIKE TO RUN. BUILD THE WALL.' : 'KEEP IT UP, KID. GO PACK GO!'; wrap(`POPS: ${tip}`, w - 24).slice(0, 3).forEach((ln, i) => text(c, ln, cx, py + 27 + i * 9, WHITE, 1, 'center')); }
  else if (k === 'champs' || k === 'legend') { stands(c, x, y + 36, w, 4, T, folk, true, calm); grass(); const lift = Math.min(1, T / 1.5);
    big(c, cx, floor + 2 - hop / 2, 4, 'front', 'cheer', Math.floor(T * 6) & 1, PACK, hero, 12); trophy(c, cx, floor - 92 - lift * 10 - hop / 2, 3, k === 'legend' ? '#fff0a0' : GOLD);
    if (w > 180) { for (const [dx, i] of [[-70, 0], [70, 1]]) big(c, cx + dx, floor + 2 - (calm ? 0 : Math.abs(Math.sin(T * 8 + i)) * 5), 3, 'front', 'cheer', Math.floor(T * 6 + i) & 1, PACK, folk[i], 80 + i * 7); c.save(); c.beginPath(); c.rect(x, floor - 60, 64, 80); c.clip(); bust(c, x + 28, floor - 14, 1.4, { ...old, talk: T * 6 & 1 }); c.restore(); }
    if (!calm) { confetti(c, x, y, w, h, T, 80); for (let i = 0; i < 3; i++) { const q = (T * .7 + i * .37) % 1; burst(c, x + w * (.2 + i * .3), y + 34 + i * 8, q * 26, 12); } } }
  else { // a kick, seen from behind the kicker
    rect(c, x, y, w, h * .5, bad ? '#2a2030' : '#27406a'); stands(c, x, y + 40, w, 2, T, folk, !bad, calm); grass(); const miss = k === 'miss' || k === 'blocked', q = Math.min(1, p * 1.5), gx = cx, gy = floor - 8;
    posts(c, gx, gy, 3, true); football(c, gx + (miss ? q * 62 : Math.sin(q * 2) * 5), floor - 4 - q * (miss ? 60 : 84), 5 - q * 3); if (q >= 1 && !miss) { c.save(); c.translate(gx - 60, floor); c.scale(2, 2); zebra(c, 0, 0, T, true); c.restore(); if (!calm && !bad) confetti(c, x, y, w, h, T, 30); } }
  c.restore();
  const [bigT, small] = WORDS[k] || ['', ''], sm = small.replace('#', foe.name), k2 = textWidth(bigT, 2) < w - 10 ? 2 : 1; rect(c, x, y, w, k2 === 2 ? 34 : 26, 'rgba(0,0,0,.45)'); text(c, bigT, cx, y + 5, bad ? WHITE : GOLD, k2, 'center'); text(c, sm, cx, y + (k2 === 2 ? 23 : 15), WHITE, 1, 'center');
  if (s.t > .8 && s.secs > 3 && s.t % 1 < .6) text(c, 'TAP TO GO ON', cx, y + h + 8, '#bbb', 1, 'center');
}
