// Vincenzo's World: Pops' Packers football, in the style of an old 8-bit football game. Pick a play, run, pass, tackle and kick.
// The rules are in football-rules.js and the pictures in football-art.js. This file draws the screens, plays the chiptunes and reads the controls.
import * as THREE from './lib/three.module.min.js';
import { cleanLook, FURS, POPS } from './character.js';
import { GAMES } from './games.js';
import { Match, PLAYS, TEAMS, WIDE, DRIVES } from './football-rules.js';
import { GREEN, GOLD, WHITE, INK, text, textWidth, wrap, rect, oval, panel, player, football, cheese, bust } from './football-art.js';
import { intro } from './football-intro.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a), any = a => a[Math.random() * a.length | 0];
const PACK = { name: 'PACKERS', short: 'GB', shirt: '#24502f', helmet: GOLD, stripe: GREEN, trim: GOLD };

export function create(kit) {
  const { el, calm } = kit, game = GAMES.find(g => g.id === 'football'), pops = cleanLook(game?.host || POPS);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, .1, 10); scene.background = new THREE.Color('#0d1a12');
  const folk = (() => { try { return kit.mix(16, [pops.name]).map(o => cleanLook(o?.look || o)); } catch { return []; } })();
  while (folk.length < 16) folk.push(cleanLook({ fur: any(FURS) }));
  const me = cleanLook(kit.look), mine = [me, ...folk.slice(0, 5)], theirs = folk.slice(5, 11);

  // ---------- the screen: one small picture, blown up so that every pixel is square ----------
  const root = document.createElement('canvas'), c = root.getContext('2d'), css = document.createElement('style');
  root.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:auto;touch-action:none;visibility:visible;user-select:none;-webkit-user-select:none';
  el.game.prepend(root); el.game.append(css);
  // the start screen is a real 3D one, like the other games; the 8-bit pictures begin when you press Start
  let front = intro({ calm, look: me, pops, folk }); root.style.display = 'none';
  const retro = () => { if (!front) return; front.dispose(); front = null; el.tries.style.display = ''; root.style.display = ''; css.textContent = '#game[data-game=football] .gtrack,#game[data-game=football] #gstars,#game[data-game=football] #gtries,#game[data-game=football] #gsay{display:none}'; };
  let W = 400, H = 270, tall = false, U = 7, top = 34, left = 0, field = null, safe = 0;
  const S = (x, y) => tall ? [left + y * U, H * .56 - (x - cam) * U] : [W / 2 + (x - cam) * U, top + (y + 2.5) * U]; // where a spot on the field is on the screen
  function resize() {
    const w = innerWidth || 800, h = innerHeight || 600, k = Math.max(2, Math.floor(Math.min(w / 190, h / 240)));
    W = Math.ceil(w / k); H = Math.ceil(h / k); tall = H > W * 1.1; root.width = W; root.height = H; c.imageSmoothingEnabled = false;
    top = tall ? 0 : 32; U = tall ? Math.max(5, Math.floor((W - 12) / WIDE)) : Math.max(5, Math.floor((H - top) / (WIDE + 5))); left = Math.floor((W - WIDE * U) / 2); safe = W < 320 ? 30 : 0; paintField();
  }

  // ---------- the field and the stands, painted once for each screen size ----------
  const X0 = -30, X1 = 130, Y0 = -16, Y1 = 46;
  const FP = (x, y) => tall ? [(y - Y0) * U, (X1 - x) * U] : [(x - X0) * U, (y - Y0) * U]; // the same spot on the painted picture
  function paintField() {
    field = document.createElement('canvas'); field.width = (tall ? Y1 - Y0 : X1 - X0) * U; field.height = (tall ? X1 - X0 : Y1 - Y0) * U; const g = field.getContext('2d');
    const box = (x, y, w, h, col) => { const [a, b] = FP(x, y), [p, q] = FP(x + w, y + h); rect(g, Math.min(a, p), Math.min(b, q), Math.abs(p - a), Math.abs(q - b), col); };
    const snowy = round === 2;
    box(X0, Y0, X1 - X0, Y1 - Y0, '#3a2b4a');
    // the crowd: rows of gorillas, most of them in cheese hats
    let n = 0; for (let px = 3; px < field.width; px += 9) for (let py = 4; py < field.height; py += 9) {
      const fx = tall ? X1 - py / U : px / U + X0, fy = tall ? px / U + Y0 : py / U + Y0; if (fx > -13 && fx < 113 && fy > -4 && fy < WIDE + 4) continue;
      const seed = (px * 31 + py * 17 + (px * py) % 13) % 97, look = folk[seed % folk.length], x = px + (py / 9 & 1) * 4, fur = seed % 3 ? look.fur : FURS[seed % FURS.length];
      rect(g, x - 4, py - 1, 9, 6, seed % 4 ? GREEN : GOLD); oval(g, x, py - 2, 3, 3, fur); rect(g, x - 2, py - 2, 5, 3, look.skin); rect(g, x - 1, py - 2, 1, 1, INK); rect(g, x + 1, py - 2, 1, 1, INK);
      if (seed % 5 < 3) cheese(g, x, py - 4, .5); if (seed % 41 === 0) n++; }
    box(-13, -4, 126, WIDE + 8, snowy ? '#cfd8e2' : '#6b7a52'); // the sidelines
    for (let x = 0; x < 100; x += 5) box(x, 0, 5, WIDE, snowy ? (x / 5 & 1 ? '#8fb58f' : '#9cc19a') : x / 5 & 1 ? '#2f8a2f' : '#37992f');
    box(-10, 0, 10, WIDE, GREEN); box(100, 0, 10, WIDE, GREEN);
    for (let x = 0; x <= 100; x += 5) box(x - .1, 0, .22, WIDE, WHITE);
    for (let x = 1; x < 100; x++) for (const y of [.7, 10, 20, WIDE - 1.2]) box(x - .07, y, .16, .5, '#e8f0e0');
    for (const y of [-.3, WIDE]) box(-10, y, 120, .3, WHITE); for (const x of [-10.3, 110]) box(x, 0, .3, WIDE, WHITE);
    for (let x = 10; x < 100; x += 10) for (const y of [4, WIDE - 4]) { const [a, b] = FP(x, y); text(g, x > 50 ? 100 - x : x, a, b - 3, WHITE, 1, 'center', null); }
    { const [a, b] = FP(50, 15), k = U / 7; cheese(g, a, b + 9 * k, Math.max(1, Math.round(2.4 * k))); text(g, 'GREEN BAY', a, b + 11 * k, GOLD, 1, 'center'); }
    for (const [x, word] of [[-5, 'PACKERS'], [105, 'PACKERS']]) { const [a, b] = FP(x, 15), k = Math.max(1, Math.round(U / 4));
      if (tall) text(g, word, a, b - 4 * k, GOLD, Math.min(k, Math.floor(WIDE * U / 44)), 'center'); else [...word].forEach((ch, i) => text(g, ch, a, b - 28 * k + i * 8 * k, GOLD, k, 'center')); }
    for (const x of [-10, 110]) { const [a, b] = FP(x, 15), s = tall ? [a, b] : [a, b]; rect(g, s[0] - 1, s[1] - 22, 3, 22, GOLD); rect(g, s[0] - 10, s[1] - 24, 21, 3, GOLD); rect(g, s[0] - 10, s[1] - 36, 3, 12, GOLD); rect(g, s[0] + 8, s[1] - 36, 3, 12, GOLD); }
  }

  // ---------- sound: square waves, like an old console. All the tunes are made up here ----------
  const tone = (f0, f1, dur, vol, type = 'square', wait = 0) => { const ac = kit.sound(); if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + wait; o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur); o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + dur + .02); };
  const hz = n => 220 * 2 ** (n / 12), tune = (notes, beat, vol = .06, type = 'square') => notes.forEach((n, i) => n !== null && tone(hz(n), hz(n), beat * .9, vol, type, i * beat));
  const MARCH = [3, null, 7, 10, 15, null, 10, null, 12, 12, 10, 8, 10, null, 7, null, 3, null, 7, 10, 15, null, 17, null, 19, 17, 15, 14, 15, null, null, null], BASS = [-9, -2, -9, -2, -4, -2, -9, -2];
  const sfx = { blip: () => tone(880, 880, .05, .05), pick: () => tune([3, 10], .07), hut: () => { tone(200, 150, .09, .1); tone(200, 150, .09, .1, 'square', .2); }, throw: () => tone(300, 900, .18, .07, 'triangle'), catch: () => tune([10, 15], .06), hit: () => tone(160, 50, .16, .18, 'sawtooth'), mash: () => tone(500, 700, .04, .04), broke: () => tune([7, 10, 14, 19], .05), burst: () => tone(200, 600, .15, .05), whistle: () => { tone(2100, 2300, .12, .04); tone(2100, 2300, .28, .04, 'square', .16); },
    first: () => tune([10, 10, 15], .1), td: () => tune([3, 7, 10, 15, null, 10, 15, null, 19, 19, 19], .11, .09), sad: () => tune([10, 9, 8, 7], .2, .07, 'triangle'), good: () => tune([15, 19, 22], .1), no: () => tone(200, 90, .4, .09), win: () => tune([3, 3, 3, 7, 10, null, 7, 10, 15, 15, 15, 19, 22], .13, .09) };
  let note = 0, noteT = 0;
  function music(dt) { if (!['call', 'fourth'].includes(phase) || (noteT -= dt) > 0) return; noteT = .17; const n = MARCH[note % MARCH.length]; if (n !== null) tone(hz(n), hz(n), .15, .028); if (note % 2 === 0) { const b = BASS[(note / 2 | 0) % BASS.length]; tone(hz(b - 12), hz(b - 12), .2, .07, 'triangle'); } note++; }

  // ---------- the season: three games ----------
  let round = 0, stars = 0, losses = 0, lost = 0, match = null, phase = 'card', t = 0, clock = 0, cam = 25, gone = false, after = null, wait = 0, scene2 = null, banner = null, meter = 0, cursor = 0, line = '', tips = 0, flakes = [], queue = [];
  const foe = () => TEAMS[round];
  const say = s => { line = s; };
  const bannerFor = (big, small, secs, then, color = GOLD) => { phase = 'result'; banner = { big, small, color }; wait = secs; after = then; };
  const cut = (kind, secs = 2.4) => queue.push({ kind, secs });
  function start() { match = new Match(foe().skill - (lost > 1 ? 1 : 0)); match.events.length = 0; paintField(); cam = 25; queue = []; ball(); }
  function ball() { // whose ball, and what to do about it
    const m = match; keysUp(); if (m.state === 'over') return finish(); cursor = 0;
    if (m.state === 'kick') { if (m.side === 0) { phase = 'kick'; meter = 0; say('Kick it between the posts for one more point!'); } else bannerFor('EXTRA POINT', `${foe().name} are kicking`, 1.4, () => { m.kickDone(Math.random() < .88); listen(); sfx.whistle(); ball(); }); return; }
    if (m.down === 4) { if (m.side === 0) { phase = 'fourth'; say(m.toGo <= 3 ? 'Fourth and short. Go for it, I dare you!' : m.fieldGoal <= 50 ? 'That is field goal range, kid.' : 'A punt is the smart play here.'); return; }
      const what = m.theirFourth(); if (what === 'punt') return bannerFor('THEY PUNT!', 'Packers ball coming up', 1.6, () => { m.punt(); listen(); ball(); });
      if (what === 'goal') return bannerFor('THEY TRY A FIELD GOAL', `${Math.round(m.fieldGoal)} yards`, 1.8, () => { m.kick = 'goal'; const good = Math.random() < clamp(1.15 - m.fieldGoal / 70, .35, .92); m.kickDone(good); listen(); cut(good ? 'theirgoal' : 'blocked', 1.8); phase = 'flight'; after = ball; }, WHITE); }
    phase = 'call';
    if (m.side === 0) say(any(m.toGo > 7 ? ['Long way to go. Air it out!', 'A big bomb might just do it.', 'Try the slant, quick and easy.'] : m.toGo < 3 ? ['Just a few yards. Pound it!', 'Banana Dive! My favorite.', 'Run it right down their throats!'] : ['Go Pack Go! Pick your play.', 'Mix it up, keep them guessing.', 'In my day we ran the sweep.', 'I have a good feeling, kid.']));
    else say(any(m.toGo > 7 ? ['They need a lot. Watch for the pass!', 'Guess their play and we blitz!'] : m.toGo < 3 ? ['Short yardage. Think run!', 'Stuff them at the line!'] : ['Dee-fense! Guess their play!', 'Guess right and we blitz!', 'Get after them, Pack!']));
  }
  function call(i) { const m = match, pick = PLAYS[i]; sfx.pick(); let theirsNow = pick.id, guess;
    if (m.side === 0) { guess = Math.random() < .12 + foe().skill * .08 ? pick.id : any(PLAYS).id; theirsNow = pick.id; } else { theirsNow = m.theirCall(); guess = pick.id; }
    m.snap(theirsNow, guess); m.events.length = 0; phase = 'hut'; wait = .85; sfx.hut(); clock = 0; if (m.blitz) banner = { big: m.side ? 'YOU GUESSED IT!' : 'BLITZ!', small: m.side ? 'BLITZ!' : 'They guessed your play!', color: m.side ? GOLD : '#ff6a4d' }; else banner = null; }
  function fourth(i) { const m = match; sfx.pick(); if (i === 0) { phase = 'call'; say('Go for it! That is Packers football!'); return; }
    if (i === 1) return bannerFor('PUNT!', 'Boot it way down there', 1.3, () => { m.punt(); listen(); ball(); }, WHITE);
    if (m.fieldGoal > 55) { sfx.no(); say('Too far to kick from here, kid.'); return; } m.kick = 'goal'; m.state = 'kick'; phase = 'kick'; meter = 0; say('Stop the arrow in the green!'); }
  const kickZone = () => match.kick === 'extra' ? .2 : clamp(.34 - match.fieldGoal / 250, .1, .24); // how wide the good part of the meter is, each side of the middle
  const needle = () => Math.sin(meter * (match.kick === 'extra' ? 2.6 : 3 + foe().skill * .25));
  function kickNow() { const m = match, good = Math.abs(needle()) <= kickZone(), extra = m.kick === 'extra'; tone(120, 60, .15, .2, 'triangle'); phase = 'flight'; m.kickDone(good); listen(); queue.push({ kind: good ? extra ? 'extra' : 'goal' : 'miss', secs: 1.9 }); wait = 0; after = ball; }

  // ---------- what just happened ----------
  function listen() { const m = match; for (const e of m.events.splice(0)) {
    if (e.kind === 'throw') sfx.throw(); else if (e.kind === 'handoff') sfx.blip(); else if (e.kind === 'mash') sfx.mash(); else if (e.kind === 'burst') sfx.burst(); else if (e.kind === 'juke') { sfx.burst(); flash('JUKE!'); } else if (e.kind === 'switch') sfx.blip();
    else if (e.kind === 'grab') { sfx.hit(); shake = calm ? 0 : .25; } else if (e.kind === 'broke') { sfx.broke(); flash(e.mine ? 'BROKE FREE!' : 'HE SLIPPED AWAY!'); }
    else if (e.kind === 'catch') { sfx.catch(); if (e.deep && e.mine) cut('catch', 1.4); else flash(e.mine ? 'CAUGHT!' : 'COMPLETE'); }
    else if (e.kind === 'incomplete') sfx.whistle(); else if (e.kind === 'down') sfx.whistle();
    else if (e.kind === 'first') { sfx.first(); } else if (e.kind === 'sack') cut(e.mine ? 'sack' : 'sacked', 1.9); else if (e.kind === 'pick') cut(e.mine ? 'pick' : 'picked', 2.3); else if (e.kind === 'touchdown') { cut(e.mine ? 'td' : 'theirtd', 2.8); }
    else if (e.kind === 'safety') sfx[e.mine ? 'good' : 'sad'](); else if (e.kind === 'extra') flash('ONE MORE DRIVE EACH!'); } }
  let pop = '', popT = 0, shake = 0; const flash = s => { pop = s; popT = 1.1; };
  function finish() { const [us, them] = match.score, won = us > them; phase = 'card'; (won ? sfx.win : sfx.sad)();
    if (!won) { losses++; lost++; return el.card(`${foe().name} win, ${them} to ${us}`, 'Chin up, kid. The Pack never quits! Tap TAP TAP when you get grabbed, and on defense, guess their play.', 'Rematch'); }
    stars += lost ? 1 : us - them >= 8 ? 3 : 2; lost = 0;
    if (round < 2) { const beat = foe().name; round++; return el.card(`Packers win ${us} to ${them}!`, `You beat the ${beat}! ${round === 2 ? `Now it is the BANANA BOWL against the ${foe().city} ${foe().name}, out on the frozen tundra!` : `Next up: the ${foe().city} ${foe().name}.`}`, 'Next game'); }
    after = null; next = 'again'; queue = [{ kind: 'champs', secs: 4, done: () => { phase = 'card'; kit.done({ stars, of: 9, tries: losses + 1, text: `The Packers are Banana Bowl champions, ${us} to ${them}! You earned ${stars} of 9 stars.` }); } }]; phase = 'flight'; wait = 0; }
  let next = 'first';

  // ---------- controls: tap the big cards, steer with a thumb, two round buttons. Keys: arrows or WASD, Space and K, 1 to 4 ----------
  let spots = [], touch = matchMedia('(pointer: coarse)').matches; const thumb = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, keysUp = () => { thumb.id = null; thumb.x = thumb.y = 0; };
  const where = e => { const r = root.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  function down(e) { e.preventDefault(); if (gone || phase === 'card') return; const [x, y] = where(e); if (e.pointerType === 'touch') touch = true;
    const hit = spots.find(s => s.r ? Math.hypot(x - s.x, y - s.y) <= s.r : x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h); if (hit) return hit.run();
    if (queue.length) { if (queue[0].t > .5) queue[0].t = queue[0].secs; return; }
    if (phase === 'kick') return kickNow();
    if (phase !== 'live') return;
    if (match.grab) return match.press('a');
    if (match.side === 0 && match.canThrow) { const found = match.receivers.map((r, i) => { const [a, b] = S(r.x, r.y); return [Math.hypot(a - x, b - 7 - y), i, r]; }).sort((a, b) => a[0] - b[0])[0]; if (found[0] < 24) { match.target = found[1]; match.throwTo(found[2]); return listen(); } }
    if (e.pointerType === 'touch' && thumb.id === null) { thumb.id = e.pointerId; thumb.ox = x; thumb.oy = y; try { root.setPointerCapture(e.pointerId); } catch {} } }
  function drag(e) { if (e.pointerId !== thumb.id) return; const [x, y] = where(e), dx = (x - thumb.ox) / 18, dy = (y - thumb.oy) / 18, n = Math.max(1, Math.hypot(dx, dy)); thumb.x = dx / n; thumb.y = dy / n; if (n > 1.4) { thumb.ox += (x - thumb.ox) * (1 - 1.4 / n); thumb.oy += (y - thumb.oy) * (1 - 1.4 / n); } }
  const lift = e => { if (e.pointerId === thumb.id) keysUp(); };
  root.addEventListener('pointerdown', down); root.addEventListener('pointermove', drag); root.addEventListener('pointerup', lift); root.addEventListener('pointercancel', lift); addEventListener('blur', keysUp);
  function key(e) { const a = ['Space', 'Enter', 'KeyJ'].includes(e.code), b = ['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyL'].includes(e.code), n = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code), arrow = { ArrowLeft: -1, KeyA: -1, ArrowUp: -2, KeyW: -2, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2 }[e.code];
    if (phase === 'card') return false; if (queue.length) { if (a && !e.repeat && queue[0].t > .5) queue[0].t = queue[0].secs; return a; }
    if (phase === 'call' || phase === 'fourth') { const many = phase === 'call' ? 4 : 3, choose = phase === 'call' ? call : fourth; if (e.repeat) return true; if (n >= 0 && n < many) choose(n); else if (arrow) { cursor = (cursor + arrow + many) % many; sfx.blip(); } else if (a) choose(cursor); else return false; return true; }
    if (phase === 'kick') { if (a && !e.repeat) kickNow(); return a; }
    if (phase === 'live' && (a || b)) { if (!e.repeat) { match.press(a ? 'a' : 'b'); listen(); } return true; } return false; }

  // ---------- drawing ----------
  const button = (x, y, r, label, col, run, lit) => { oval(c, x, y + 2, r, r, INK); oval(c, x, y, r, r, INK); oval(c, x, y, r - 2, r - 2, col); if (lit) oval(c, x, y, r - 6, r - 6, lit); const words = label.split(' '); words.forEach((w, i) => text(c, w, x, y - words.length * 4 + i * 9 + 1, WHITE, 1, 'center')); spots.push({ x, y, r: r + 5, run }); };
  function bars() { // the score and the down, across the top
    const m = match, y = 3 + safe, w = Math.min(200, W - 6), x = Math.round((W - w) / 2), sides = [[PACK, 'PACKERS', m.score[0]], [foe(), W < 260 ? foe().short : foe().name, m.score[1]]];
    panel(c, x, y, w, 38); const half = (w - 8) / 2;
    sides.forEach(([team, name, pts], i) => { const bx = x + 4 + i * half; rect(c, bx, y + 4, half - 2, 9, team.shirt); text(c, textWidth(name) > half - 22 ? team.short : name, bx + 2, y + 5, i ? WHITE : GOLD); text(c, pts, bx + half - 4, y + 5, WHITE, 1, 'right'); if (m.side === i) football(c, bx + half - 22, y + 8); });
    const place = m.gained === 50 ? 'MIDFIELD' : `${m.gained < 50 ? 'OWN' : 'THEIR'} ${Math.round(m.gained < 50 ? m.gained : 100 - m.gained)}`, dn = `${['1ST', '2ND', '3RD', '4TH'][m.down - 1]} & ${m.goalToGo ? 'GOAL' : Math.max(1, Math.round(m.toGo))}`;
    text(c, `${dn}  ${place}`, W / 2, y + 16, '#9fe870', 1, 'center'); text(c, m.extra ? `GAME ${round + 1} OF 3 - OVERTIME` : `GAME ${round + 1} OF 3 - DRIVE ${Math.min(DRIVES, m.had[m.side])} OF ${DRIVES}`, W / 2, y + 29, WHITE, 1, 'center'); }
  function world(dt) {
    const m = match, b = m.ball, goal = clamp(b.x + (tall ? m.dir * 6 : m.dir * 8), tall ? -2 : -14 + W / U / 2, tall ? 102 : 114 - W / U / 2); cam += (goal - cam) * (1 - Math.exp(-5 * dt));
    c.save(); if (shake > 0) c.translate(rand(-2, 2) | 0, rand(-2, 2) | 0);
    const [ox, oy] = S(tall ? X1 : X0, Y0); c.drawImage(field, Math.round(ox), Math.round(oy));
    const mark = (x, col) => { if (x <= 0 || x >= 100) return; const [a, q] = S(x, 0), [d, e] = S(x, WIDE); rect(c, a, q, tall ? d - a : 1, tall ? 1 : e - q, col); };
    if (m.state !== 'kick') { mark(m.los, '#3a7bff'); mark(m.first, '#ffe23a'); }
    const list = m.players.map((p, i) => ({ p, i, at: S(p.x, p.y) })).sort((a, z) => a.at[1] - z.at[1]);
    for (const { p, i, at: [x, y] } of list) { if (x < -16 || x > W + 16 || y < -4 || y > H + 20) continue;
      const home = p.team === 0, look = home ? mine[i % 6] : theirs[i % 6], g = m.grab, moving = Math.hypot(p.vx, p.vy) > 1, qb = m.players[0];
      const lying = p.stun > .6 || m.state === 'dead' && (p === m.carrier && m.result?.text !== 'TOUCHDOWN!') || g && g.t > .4 && (p === g.c || p === g.by);
      const frame = lying ? 'down' : p === qb && m.pass && m.pass.t < .3 ? 'throw' : moving ? (p.step * 1.3 & 1 ? 'run1' : 'run2') : 'stand';
      const face = tall ? (p.vy < -1 ? -1 : p.vy > 1 ? 1 : home ? 1 : -1) : p.face;
      if (m.side === 0 && m.canThrow && phase === 'live') { const k = m.receivers.indexOf(p); if (k >= 0) { const open = m.open(p), col = open > 2.6 ? '#7dff6a' : open > 1.4 ? '#ffe23a' : '#ff6a4d'; oval(c, x, y - 1, 10, 5, col); oval(c, x, y - 1, 8, 3, '#2f8a2f'); if (k === m.target) { rect(c, x - 3, y - 24, 7, 2, col); rect(c, x - 2, y - 22, 5, 2, col); rect(c, x, y - 20, 1, 2, col); } } }
      player(c, frame, x + (g && p === g.c ? Math.sin(t * 40) * 1.5 : 0), y, home ? PACK : foe(), look.fur, look.skin, face);
      if (p === m.carrier && m.state !== 'dead') football(c, x + face * 6, y - 6);
      const controlled = m.state === 'live' && (m.side === 0 ? p === m.carrier : p === m.user);
      if (controlled) { const up = 24 + Math.sin(t * 8) * 1.5; rect(c, x - 3, y - up, 7, 2, WHITE); rect(c, x - 2, y - up + 2, 5, 2, WHITE); rect(c, x, y - up + 4, 1, 2, WHITE); text(c, 'YOU', x, y - up - 9, WHITE, 1, 'center'); } }
    if (m.pass) { const [x, y] = S(b.x, b.y), [tx, ty] = S(m.pass.to.x, m.pass.to.y); oval(c, tx, ty, 5, 2, 'rgba(255,255,255,.5)'); oval(c, x, y, 3, 1, 'rgba(0,0,0,.35)'); football(c, x, y - 7 - b.h * U * .7); }
    c.restore(); }
  function controls() {
    const m = match, r = 23, x = W - r - 6, y = H - r - 8;
    if (m.grab) { const g = m.grab, mineNow = g.c.team === 0; if (t * 10 & 1) text(c, mineNow ? 'TAP! TAP! TAP!' : 'WRAP UP! TAP!', W / 2, H * .7, WHITE, 2, 'center');
      if (mineNow) { const w = 100, k = m.breaks < 2 ? Math.min(1, g.taps / g.need) : 0; panel(c, W / 2 - w / 2 - 3, H * .7 + 18, w + 6, 11); rect(c, W / 2 - w / 2, H * .7 + 21, w * k, 5, GOLD); }
      return button(x, y, r + 3, 'TAP!', '#d93a2b', () => { m.press('a'); listen(); }); }
    const press = k => () => { m.press(k); listen(); };
    if (m.side === 0 && m.pass) return;
    const [a, b] = m.side ? ['DIVE', 'SWITCH'] : m.canThrow ? ['THROW', 'NEXT MAN'] : ['TURBO', 'JUKE'];
    button(x, y, r, a, m.cool > 0 && !m.canThrow ? '#5a6a60' : '#2f7d3f', press('a')); button(x - r - 25, y + 4, 19, b, '#c98a00', press('b'));
    if (touch) { const tx = thumb.id === null ? 34 : thumb.ox, ty = thumb.id === null ? H - 34 : thumb.oy; oval(c, tx, ty, 22, 22, 'rgba(255,255,255,.18)'); oval(c, tx + thumb.x * 13, ty + thumb.y * 13, 10, 10, 'rgba(255,255,255,.55)'); }
    if (m.side === 0 && m.canThrow && round === 0 && m.had[0] < 3) text(c, 'TAP A GORILLA TO THROW', W / 2, safe + 46, GOLD, 1, 'center'); }
  function diagram(x, y, w, h, i) { // the little chalk drawing on a play card
    rect(c, x, y, w, h, '#1c6b2a'); const cx = x + w / 2, by = y + h - 7, dot = (a, b, col) => rect(c, a - 1, b - 1, 3, 3, col), path = (pts, col) => { for (let k = 0; k < pts.length - 1; k++) { const [a, b] = pts[k], [d, e] = pts[k + 1], n = Math.max(Math.abs(d - a), Math.abs(e - b)); for (let j = 0; j <= n; j += 2) rect(c, a + (d - a) * j / n, b + (e - b) * j / n, 2, 2, col); } const [d, e] = pts.at(-1); rect(c, d - 2, e - 1, 6, 4, col); };
    rect(c, x + 2, by - 5, w - 4, 1, '#9fd0a0'); for (const s of [-.4, -.1, .1, .4]) dot(cx + s * w, by - 2, WHITE); dot(cx, by + 3, GOLD);
    const q = [cx, by + 3], wl = cx - .4 * w, wr = cx + .4 * w, ty = y + 4;
    if (i === 0) path([q, [cx, by - 8], [cx + 3, ty + 4]], GOLD); if (i === 1) path([q, [cx + w * .22, by], [cx + w * .34, by - 10], [cx + w * .34, ty + 4]], GOLD);
    if (i === 2) { path([[wl, by - 2], [wl, by - 14], [wl + w * .2, ty + 5]], GOLD); path([[wr, by - 2], [wr, by - 17], [wr - w * .2, by - 19]], WHITE); } if (i === 3) { path([[wl, by - 2], [wl, ty + 8], [wl + w * .15, ty]], GOLD); path([[wr, by - 2], [wr, ty + 8], [wr - w * .15, ty]], WHITE); } }
  function talk(x, y, w) { // Pops and what he has to say
    const lines = wrap(line.toUpperCase(), w - 52), h = Math.max(38, lines.length * 9 + 19); panel(c, x, y - h, w, h, GREEN, GOLD);
    c.save(); c.beginPath(); c.rect(x + 2, y - h - 14, 40, h + 12); c.clip(); bust(c, x + 22, y - 19, 1, { ...pops, cheese: true, pops: true, talk: (t * 6 & 1) && tips > 0, blink: t % 3 < .12 }); c.restore();
    text(c, 'POPS', x + 46, y - h + 5, GOLD); lines.forEach((s, i) => text(c, s, x + 46, y - h + 16 + i * 9)); return h; }
  function callScreen() {
    const m = match, four = phase === 'call', n = four ? 4 : 3, cols = W >= 340 ? n : 2, w = Math.min(96, Math.floor((W - 12 - (cols - 1) * 4) / cols)), h = four ? 66 : 40, rows = Math.ceil(n / cols), x0 = Math.round((W - cols * w - (cols - 1) * 4) / 2), y0 = H - rows * (h + 4) - 4;
    const title = four ? m.side ? 'DEFENSE: GUESS THEIR PLAY' : 'OFFENSE: PICK YOUR PLAY' : 'FOURTH DOWN! WHAT NOW?';
    rect(c, 0, y0 - 16, W, H - y0 + 16, 'rgba(6,10,8,.62)'); text(c, title, W / 2, y0 - 12, m.side ? '#ff9a7a' : GOLD, 1, 'center');
    talk(Math.round((W - Math.min(260, W - 8)) / 2), y0 - 20, Math.min(260, W - 8));
    for (let i = 0; i < n; i++) { const x = x0 + (i % cols) * (w + 4), y = y0 + (i / cols | 0) * (h + 4), on = i === cursor && !touch;
      if (four) { panel(c, x, y, w, h, INK, on ? GOLD : WHITE); diagram(x + 4, y + 4, w - 8, h - 27, i); const p = PLAYS[i]; wrap(p.name, w - 6).slice(0, 2).forEach((s, k) => text(c, s, x + w / 2, y + h - 20 + k * 9, on ? GOLD : WHITE, 1, 'center')); }
      else { const far = i === 2 && m.fieldGoal > 55; panel(c, x, y, w, h, far ? '#333' : INK, on ? GOLD : WHITE); const [a, b] = [['GO FOR IT', 'PLAY IT'], ['PUNT', 'KICK AWAY'], ['FIELD GOAL', far ? 'TOO FAR' : `${Math.round(m.fieldGoal)} YARDS`]][i]; text(c, a, x + w / 2, y + 11, GOLD, 1, 'center'); text(c, b, x + w / 2, y + 24, WHITE, 1, 'center'); }
      spots.push({ x, y, w, h, run: () => (four ? call : fourth)(i) }); } }
  function kickScreen() {
    const w = Math.min(180, W - 30), x = Math.round((W - w) / 2), y = H - 78, z = kickZone(), extra = match.kick === 'extra';
    panel(c, x - 8, y - 22, w + 16, 66); text(c, extra ? 'EXTRA POINT' : `FIELD GOAL - ${Math.round(match.fieldGoal)} YARDS`, W / 2, y - 16, GOLD, 1, 'center');
    rect(c, x, y, w, 12, '#b3402a'); rect(c, x + w / 2 - w / 2 * z, y, w * z, 12, '#3fbf4a'); const nx = x + w / 2 + needle() * (w / 2 - 2); rect(c, nx - 2, y - 4, 5, 20, INK); rect(c, nx - 1, y - 3, 3, 18, WHITE);
    text(c, 'TAP TO KICK!', W / 2, y + 26, t * 4 & 1 ? WHITE : '#9fe870', 1, 'center'); talk(Math.round((W - Math.min(260, W - 8)) / 2), y - 28, Math.min(260, W - 8)); }
  // the close-ups
  function cutScene(s) {
    const k = s.kind, p = s.t / s.secs, bad = ['theirtd', 'picked', 'sacked', 'miss', 'theirgoal'].includes(k), w = Math.min(W - 8, 300), h = Math.min(190, H - 60), x = Math.round((W - w) / 2), y = Math.round((H - h) / 2) + 10, cx = x + w / 2, cy = y + h / 2 + 8;
    rect(c, 0, 0, W, H, 'rgba(0,0,0,.72)'); panel(c, x, y, w, h, bad ? '#2a2030' : GREEN, bad ? WHITE : GOLD);
    c.save(); c.beginPath(); c.rect(x + 3, y + 3, w - 6, h - 6); c.clip();
    if (!calm && !bad) for (let i = -8; i < 16; i++) { const a = x + ((i * 34 + s.t * 60) % (w + 270)) - 90; c.fillStyle = 'rgba(255,182,18,.13)'; c.beginPath(); c.moveTo(a, y); c.lineTo(a + 14, y); c.lineTo(a - 50, y + h); c.lineTo(a - 64, y + h); c.fill(); }
    const hero = { fur: me.fur, skin: me.skin, shirt: PACK.shirt, trim: GOLD, helmet: GOLD, stripe: GREEN }, villain = { fur: theirs[1].fur, skin: theirs[1].skin, shirt: foe().shirt, trim: foe().trim, helmet: foe().helmet, stripe: foe().trim }, old = { ...pops, cheese: true, pops: true };
    const hop = calm ? 0 : Math.abs(Math.sin(s.t * 7)) * 8, in1 = 1 - (1 - Math.min(1, p * 3)) ** 3;
    if (k === 'td') { bust(c, cx, cy - hop, 3, { ...hero, talk: s.t * 6 & 1 }); football(c, cx + 44, cy - 18 - hop * 2, 4); if (w > 230) bust(c, x + 34, y + h - 40, 1.6, { ...old, talk: true }); }
    else if (k === 'theirtd') { bust(c, cx + 34, cy - hop / 2, 2.6, { ...villain, talk: true }); bust(c, x + 50, cy + 18, 2, { ...old, sad: true }); }
    else if (k === 'pick' || k === 'picked') { const who = k === 'pick' ? hero : villain; bust(c, x + w * in1 * .5, cy - 4, 3, who); football(c, x + w * .5 + (1 - in1) * w * .6, cy + 34, 6); }
    else if (k === 'sack' || k === 'sacked') { const a = k === 'sack' ? hero : villain, z = k === 'sack' ? villain : hero; bust(c, cx + 36 + (in1 - 1) * -20 + (p > .3 ? p * 24 : 0), cy + (p > .3 ? p * 20 : 0), 2.4, { ...z, sad: p > .3, blink: p > .35 }); bust(c, cx - 110 + in1 * 76, cy - 4, 2.7, a); if (p > .3 && p < .6) for (let i = 0; i < 8; i++) { const q = i * .785; rect(c, cx + Math.cos(q) * 40 - 4, cy + Math.sin(q) * 30 - 4, 8, 8, i & 1 ? WHITE : GOLD); } }
    else if (k === 'catch') { bust(c, cx - 14, cy + 4, 3, { ...hero }); football(c, x + w - 30 - in1 * (w / 2 - 40), y + 34 + in1 * 30, 5); }
    else if (k === 'champs') { bust(c, cx, cy + 4 - hop, 3, { ...old, talk: s.t * 5 & 1 }); if (w > 200) { bust(c, x + 40, cy + 30 - hop / 2, 1.8, hero); bust(c, x + w - 40, cy + 30 - hop / 2, 1.8, { ...folk[0], shirt: PACK.shirt, trim: GOLD, cheese: true }); } rect(c, cx + 44, cy - 34, 18, 20, GOLD); rect(c, cx + 40, cy - 38, 26, 5, GOLD); rect(c, cx + 50, cy - 14, 6, 10, GOLD); rect(c, cx + 44, cy - 4, 18, 4, GOLD); }
    else { const gx = cx, gy = y + h - 16, miss = k === 'miss' || k === 'blocked'; for (const [a, b, d, e] of [[-3, -46, 6, 46], [-52, -50, 104, 6], [-52, -112, 6, 64], [46, -112, 6, 64]]) rect(c, gx + a, gy + b, d, e, GOLD); const q = Math.min(1, p * 1.5); football(c, gx + (miss ? q * 86 : Math.sin(q * 2) * 6), gy - q * 104 + (1 - q) * 6, 6 - q * 2.5); }
    if (!bad && !calm) for (let i = 0; i < 60; i++) rect(c, x + (i * 47 % w), y + (i * 83 + s.t * (40 + i % 7 * 9)) % h, 2, 3, i % 3 ? i % 3 > 1 ? WHITE : GOLD : '#7dd05a');
    c.restore();
    const [big, small] = { td: ['TOUCHDOWN!', 'GO PACK GO!'], theirtd: ['TOUCHDOWN', `${foe().name} SCORE`], pick: ['INTERCEPTION!', 'PACKERS BALL!'], picked: ['PICKED OFF', 'THEY GOT IT'], sack: ['SACK!', 'CRUNCH!'], sacked: ['SACKED', 'SHAKE IT OFF, KID'], catch: ['WHAT A CATCH!', 'WAY DOWN FIELD'], goal: ['IT IS GOOD!', 'FIELD GOAL, 3 POINTS'], extra: ['IT IS GOOD!', 'EXTRA POINT'], miss: ['NO GOOD', 'WIDE RIGHT'], blocked: ['NO GOOD!', 'THEY MISSED IT'], theirgoal: ['IT IS GOOD', 'THEY GET 3'], champs: ['BANANA BOWL', 'CHAMPIONS!'] }[k];
    const big2 = textWidth(big, 2) < w - 10 ? 2 : 1; text(c, big, cx, y + 9, bad ? WHITE : GOLD, big2, 'center'); text(c, small, cx, y + 28, WHITE, 1, 'center'); }

  function frame(dt, inp) {
    dt = Math.min(dt, .05); if (front) return front.frame(dt, el.game.querySelector('#gcard').getBoundingClientRect().top || innerHeight * .55); t += dt; spots = []; if (!match) return;
    if (popT > 0) popT -= dt; if (shake > 0) shake -= dt; tips = phase === 'call' || phase === 'fourth' ? tips > 0 ? tips - dt : 0 : 1.6;
    rect(c, 0, 0, W, H, '#3a2b4a');
    const m = match, scening = queue.length > 0, paused = phase === 'card';
    if (!scening && !paused) {
      if (phase === 'hut' && (wait -= dt) <= 0) { phase = 'live'; banner = null; }
      else if (phase === 'live') {
        const sx = clamp((inp?.steer || 0) + thumb.x, -1, 1), sy = clamp(thumb.y - (inp?.lift || 0), -1, 1); // sx: right on the screen, sy: down the screen
        m.step(dt, tall ? { x: -sy, y: sx } : { x: sx, y: sy }); listen();
        if (m.state === 'dead') { phase = 'result'; banner = { big: m.result.text, small: m.result.note, color: m.result.text === 'TOUCHDOWN!' ? GOLD : WHITE }; wait = 1.7; after = () => { m.next(); listen(); ball(); }; } }
      else if (phase === 'result' && (wait -= dt) <= 0) { banner = null; const go = after; after = null; go?.(); }
      else if (phase === 'kick') meter += dt;
      else if (phase === 'flight' && after) { const go = after; after = null; go(); } }
    music(dt); world(dt); bars();
    if (round === 2 && !calm) for (let i = 0; i < 90; i++) rect(c, (i * 53 + Math.sin(t + i) * 9 + 999) % W, (i * 91 + t * (18 + i % 5 * 7)) % H, i % 4 ? 1 : 2, i % 4 ? 1 : 2, WHITE);
    if (!queue.length && !paused) {
      if (phase === 'call' || phase === 'fourth') callScreen();
      if (phase === 'kick') kickScreen();
      if (phase === 'hut') { text(c, wait > .4 ? 'HUT!' : 'HUT! HUT!', W / 2, H * .24, WHITE, 2, 'center'); }
      if (phase === 'live') controls();
      if (banner?.big) { const k = textWidth(banner.big, 2) < W - 16 ? 2 : 1, w = Math.max(textWidth(banner.big, k), textWidth(banner.small || '')) + 20, y = Math.round(H * .34); panel(c, (W - w) / 2, y, w, banner.small ? 38 : 26); text(c, banner.big, W / 2, y + 7, banner.color, k, 'center'); if (banner.small) text(c, banner.small, W / 2, y + 26, WHITE, 1, 'center'); }
      else if (popT > 0) text(c, pop, W / 2, H * .28, GOLD, textWidth(pop, 2) < W - 8 ? 2 : 1, 'center'); }
    if (queue.length) { const s = queue[0]; if (s.t === undefined) { s.t = 0; ({ td: sfx.td, theirtd: sfx.sad, pick: sfx.broke, picked: sfx.sad, sack: sfx.hit, sacked: sfx.hit, goal: sfx.good, extra: sfx.good, miss: sfx.no, blocked: sfx.good, theirgoal: sfx.sad, champs: sfx.win })[s.kind]?.(); } s.t += dt; cutScene(s); if (s.t >= s.secs) { queue.shift(); s.done?.(); } }
  }

  resize(); start(); addEventListener('resize', resize);
  el.stars.textContent = `Packers 0 : 0 ${foe().name}`; el.tries.textContent = innerWidth < 560 ? '' : 'Game 1 of 3'; el.tries.style.display = el.tries.textContent ? '' : 'none'; el.bar.style.width = '0%';
  return { get scene() { return front?.scene || scene; }, get camera() { return front?.camera || camera; }, frame, resize: a => { camera.aspect = a; camera.updateProjectionMatrix(); resize(); }, stick: '',
    intro: ['Pops’ Packers Football', 'I am Pops, and I bleed green and gold! You are the Green Bay Packers. Pick a play, run, throw, tackle and kick. Win three games to take home the Banana Bowl. Go Pack Go!'],
    go() { retro(); if (next === 'again') { round = stars = losses = lost = 0; next = 'first'; } if (next !== 'first') start(); next = 'on'; ball(); }, point() {}, key,
    get state() { return { phase, round, stars, match, queue, tall, W, H }; },
    dispose() { gone = true; front?.dispose(); front = null; el.tries.style.display = ''; removeEventListener('resize', resize); removeEventListener('blur', keysUp); root.remove(); css.remove(); } };
}
