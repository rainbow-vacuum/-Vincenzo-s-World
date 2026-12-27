// Vincenzo's World: Pops' Packers football, in the style of an old 8-bit football game. Call plays from a playbook, run, juke, hurdle, pass, tackle and kick through a season to the Banana Bowl.
// The rules are in football-rules.js, the pictures in football-art.js, the close-ups in football-show.js and the band in football-music.js. This file draws the screens, runs the season and reads the controls.
import * as THREE from './lib/three.module.min.js';
import { cleanLook, FURS, POPS } from './character.js';
import { GAMES } from './games.js';
import { Match, Bot, PLAYS, DEFS, KICKS, TABS, TEAMS, SEASON, LEGENDS, WIDE, chalk, chalkDef } from './football-rules.js';
import { GREEN, GOLD, WHITE, INK, text, textWidth, wrap, rect, oval, panel, player, football, cheese, bust, fan, cheerer, zebra, posts, trophy, medal, shade, clearSprites } from './football-art.js';
import { intro } from './football-intro.js';
import { Band } from './football-music.js';
import { showScene, SCENES } from './football-show.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a), any = a => a[Math.random() * a.length | 0];
const PACK = { name: 'PACKERS', short: 'GB', shirt: '#24502f', helmet: GOLD, stripe: GREEN, trim: GOLD, pants: '#f0c030' };
const SAVE = 'canopy.football.save', RED = '#ff6a4d', LIME = '#9fe870', KEYCOL = { a: '#2f9d4f', b: '#d99a00', c: '#d0453a' };
const MEDALS = [['banana', 'B', 'BANANA BOWL', 'WIN THE BANANA BOWL'], ['shutout', '0', 'CHEESE WALL', 'WIN AND GIVE UP NO POINTS'], ['bomb', 'L', 'LONG BOMB', 'A PLAY OF 40 YARDS OR MORE'], ['picksix', '6', 'PICK SIX', 'SCORE WITH A STOLEN PASS'], ['kicker', 'K', 'GOLDEN TOE', 'A 45 YARD FIELD GOAL'],
  ['comeback', 'C', 'COMEBACK KID', 'BEHIND AT HALF, THEN WIN'], ['sacks', 'S', 'SACK ATTACK', '3 SACKS IN ONE GAME'], ['houdini', 'H', 'HOUDINI', '6 ESCAPES IN ONE GAME'], ['return', 'R', 'ALL THE WAY', 'RUN A KICK BACK 50 YARDS'], ['perfect', 'P', 'PERFECT', 'A SEASON WITH NO LOSS'], ['legend', 'G', 'LEGEND', 'WIN THE LEGENDS LEAGUE']];
const TIPS = { dive: 'RIGHT UP THE GUT. GOOD WHEN THEY SIT BACK.', sweep: 'AROUND THE END. FOLLOW YOUR BLOCKERS.', sneak: 'ONE YARD? THIS IS THE PLAY.', draw: 'LOOKS LIKE A PASS. BEATS A BLITZ AND A DEEP ZONE.', slant: 'QUICK AND SAFE. THROW IT BEFORE THE BLITZ GETS HOME.', curls: 'THEY RUN, STOP AND TURN. GREAT WHEN THE DEFENSE SITS DEEP.', screen: 'LET THEM RUSH, THEN DUMP IT TO A. BLITZ KILLER.', bomb: 'HOLD THE BUTTON FOR A HIGH LOB. BEST WHEN NOBODY IS DEEP.',
  fake: 'FAKE THE RUN, THEN FIRE. A CLOSE DEFENSE BITES ON IT.', reverse: 'THEY CHASE THE WRONG GORILLA. BEST AGAINST A CHEESE WALL OR A BLITZ.', flea: 'HAND OFF, TOSS IT BACK, THEN BOMB IT. NEEDS TIME.', option: 'RUN WIDE AND PRESS C TO PITCH BEFORE THEY GET YOU.' };

export function create(kit) {
  const { el, calm } = kit, game = GAMES.find(g => g.id === 'football'), pops = cleanLook(game?.host || POPS);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, .1, 10); scene.background = new THREE.Color('#0d1a12');
  const folk = (() => { try { return kit.mix(18, [pops.name]).map(o => cleanLook(o?.look || o)); } catch { return []; } })();
  while (folk.length < 18) folk.push(cleanLook({ fur: FURS[folk.length % FURS.length] }));
  const me = cleanLook(kit.look), mine = [me, ...folk.slice(0, 6)], theirs = folk.slice(6, 13), band = Band(kit);

  // ---------- what is kept between visits: the season so far, the playbook pages, medals and records ----------
  const fresh = () => ({ v: 1, league: 0, round: 0, stars: 0, losses: 0, lost: 0, level: 0, champ: 0, legend: 0, medals: {}, rec: { points: 0, long: 0, margin: 0, fg: 0, wins: 0 }, seen: {} });
  const sv = (() => { try { const o = JSON.parse(localStorage.getItem(SAVE)); return o && o.v === 1 ? { ...fresh(), ...o, medals: { ...o.medals }, rec: { ...fresh().rec, ...o.rec }, seen: { ...o.seen } } : fresh(); } catch { return fresh(); } })();
  const keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(sv)); } catch {} };
  const list = () => sv.league ? LEGENDS : SEASON, foe = () => TEAMS[list()[Math.min(sv.round, list().length - 1)]];

  // ---------- the screen: one small picture, blown up so that every pixel is square ----------
  const root = document.createElement('canvas'), c = root.getContext('2d'), css = document.createElement('style');
  root.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:auto;touch-action:none;visibility:visible;user-select:none;-webkit-user-select:none';
  el.game.prepend(root); el.game.append(css);
  // the start screen is a real 3D one, like the other games; the 8-bit pictures begin when you press Start
  let front = intro({ calm, look: me, pops, folk }); root.style.display = 'none';
  const retro = () => { if (!front) return; front.dispose(); front = null; el.tries.style.display = ''; root.style.display = ''; css.textContent = '#game[data-game=football] .gtrack,#game[data-game=football] #gstars,#game[data-game=football] #gtries,#game[data-game=football] #gsay{display:none}'; };
  let W = 400, H = 270, tall = false, U = 7, top = 34, left = 0, fieldA = null, fieldB = null, painted = '', cam = 25, px = 2;
  const S = (x, y) => tall ? [left + y * U, H * .56 - (x - cam) * U] : [W / 2 + (x - cam) * U, top + (y + 2.5) * U]; // where a spot on the field is on the screen
  function resize() {
    const w = innerWidth || 800, h = innerHeight || 600; px = Math.max(2, Math.floor(Math.min(w / 190, h / 240)));
    W = Math.ceil(w / px); H = Math.ceil(h / px); tall = H > W * 1.1; root.width = W; root.height = H; c.imageSmoothingEnabled = false;
    top = tall ? 0 : 34; U = tall ? Math.max(5, Math.floor((W - 12) / WIDE)) : Math.max(5, Math.floor((H - top) / (WIDE + 5))); left = Math.floor((W - WIDE * U) / 2); painted = '';
  }

  // ---------- the field and the stands, painted once for each screen size and each kind of weather. Twice: the crowd sits, the crowd jumps ----------
  const X0 = -30, X1 = 130, Y0 = -16, Y1 = 46;
  const FP = (x, y) => tall ? [(y - Y0) * U, (X1 - x) * U] : [(x - X0) * U, (y - Y0) * U];
  const weather = () => match?.weather || foe().weather || 'clear';
  function paintField() {
    const wx = weather(), key = `${W}|${H}|${wx}|${foe().name}`; if (painted === key) return; painted = key;
    const snowy = wx === 'snow', wet = wx === 'rain', night = snowy;
    const make = up => { const cv = document.createElement('canvas'); cv.width = (tall ? Y1 - Y0 : X1 - X0) * U; cv.height = (tall ? X1 - X0 : Y1 - Y0) * U; const g = cv.getContext('2d');
      const box = (x, y, w, h, col) => { const [a, b] = FP(x, y), [p, q] = FP(x + w, y + h); rect(g, Math.min(a, p), Math.min(b, q), Math.abs(p - a), Math.abs(q - b), col); };
      box(X0, Y0, X1 - X0, Y1 - Y0, night ? '#1d1830' : wet ? '#2c2a3c' : '#3a2b4a');
      // the crowd: rows of gorillas in green and gold, most of them in cheese hats, with a few visitors and some signs
      for (let px = 3; px < cv.width; px += 9) for (let py = 5; py < cv.height; py += 9) {
        const fx = tall ? X1 - py / U : px / U + X0, fy = tall ? px / U + Y0 : py / U + Y0; if (fx > -14.5 && fx < 114.5 && fy > -5.5 && fy < WIDE + 5.5) continue;
        const seed = (px * 31 + py * 17 + (px * py) % 13) % 97, look = folk[seed % folk.length], x = px + (py / 9 & 1) * 4, fur = seed % 3 ? look.fur : FURS[seed % FURS.length], away = seed % 23 === 0, hop = up && seed % 3 !== 1;
        if (seed % 31 === 7) { rect(g, x - 8, py - 6, 17, 8, WHITE); text(g, seed & 1 ? 'GO' : 'GB', x - 5, py - 6, GREEN, 1, 'left', null); continue; }
        fan(g, x, py - (hop ? 1 : 0), night ? shade(fur, .8) : fur, look.skin, away ? foe().shirt : seed % 4 ? (night ? '#1a4a2c' : '#24502f') : GOLD, !away && seed % 5 < 3, hop && seed % 2 === 0); }
      for (let r = 0; r < 4; r++) { box(X0, -5.6 - r * 3.4, X1 - X0, .25, 'rgba(0,0,0,.35)'); box(X0, WIDE + 5.4 + r * 3.4, X1 - X0, .25, 'rgba(0,0,0,.35)'); }
      box(-14.5, -5.5, 129, WIDE + 11, '#143a26'); box(-14.5, -5.5, 129, .5, GOLD); box(-14.5, WIDE + 5, 129, .5, GOLD); box(-14.5, -5.5, .5, WIDE + 11, GOLD); box(114, -5.5, .5, WIDE + 11, GOLD); // the wall around the field
      for (let x = -10; x < 110; x += 24) for (const y of [-5, WIDE + 4.1]) { const [a, b] = FP(x + 6, y); if (!tall) text(g, x / 24 & 1 ? 'GO PACK GO' : 'TITLETOWN', a, b + 1, GOLD, 1, 'center', null); }
      box(-13, -4, 126, WIDE + 8, snowy ? '#d5dde8' : wet ? '#5b664e' : '#6b7a52'); // the sidelines
      const A = snowy ? '#86b08a' : wet ? '#2a7a3a' : '#2f8a2f', B = snowy ? '#95bd97' : wet ? '#318442' : '#37992f';
      for (let x = 0; x < 100; x += 5) box(x, 0, 5, WIDE, x / 5 & 1 ? A : B);
      for (const x of [-10, 100]) { box(x, 0, 10, WIDE, GREEN); const [a, b] = FP(x, 0), [p, q] = FP(x + 10, WIDE), x0 = Math.min(a, p), y0 = Math.min(b, q), w = Math.abs(p - a), h = Math.abs(q - b); g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); for (let i = -h; i < w + h; i += 8) for (let j = 0; j < h; j++) rect(g, x0 + i + j, y0 + j, 3, 1, '#28503f'); g.restore(); }
      for (let x = 0; x <= 100; x += 5) box(x - .1, 0, .22, WIDE, WHITE);
      for (let x = 1; x < 100; x++) for (const y of [.7, 10, 20, WIDE - 1.2]) box(x - .07, y, .16, .5, '#e8f0e0');
      for (const y of [-.3, WIDE]) box(-10, y, 120, .3, WHITE); for (const x of [-10.3, 110]) box(x, 0, .3, WIDE, WHITE);
      for (let x = 10; x < 100; x += 10) for (const y of [4, WIDE - 4]) { const [a, b] = FP(x, y); text(g, x > 50 ? 100 - x : x, a, b - 3, WHITE, 1, 'center', null); }
      { const [a, b] = FP(50, 15), k = U / 7; oval(g, a, b, 12 * k, 9 * k, shade(GREEN, 1.2)); oval(g, a, b, 11 * k, 8 * k, A); cheese(g, a, b + 3 * k, Math.max(1, Math.round(1.6 * k))); text(g, 'GREEN BAY', a, b + 5 * k, GOLD, 1, 'center'); }
      for (const [x, word] of [[-5, 'PACKERS'], [105, 'PACKERS']]) { const [a, b] = FP(x, 15), k = Math.max(1, Math.round(U / 4));
        if (tall) text(g, word, a, b - 4 * k, GOLD, Math.min(k, Math.floor(WIDE * U / 44)), 'center'); else [...word].forEach((ch, i) => text(g, ch, a, b - 28 * k + i * 8 * k, GOLD, k, 'center')); }
      for (const x of [0, 100]) for (const y of [0, WIDE]) { const [a, b] = FP(x, y); rect(g, a - 1, b - 2, 3, 3, '#ff7a1a'); } // pylons
      for (const y of [-3.2, WIDE + 2.2]) { box(30, y, 40, 1, '#7a5a3a'); for (let x = 31; x < 70; x += 3) { const [a, b] = FP(x, y + (y < 0 ? 0 : 1)); fan(g, a, b - 2, folk[x % folk.length].fur, folk[x % folk.length].skin, y < 0 ? foe().shirt : PACK.shirt, false, up && x % 2); } } // the benches
      if (snowy) { for (let i = 0; i < cv.width * cv.height / 26; i++) { const x = (i * 7919) % cv.width, y = (i * 104729) % cv.height; rect(g, x, y, 1 + (i % 3 === 0), 1, 'rgba(255,255,255,.75)'); } for (let x = -13; x < 113; x += 3) for (const y of [-4.2, WIDE + 3.4]) { const [a, b] = FP(x, y); oval(g, a, b, 5, 2, WHITE); } }
      if (wet) for (let i = 0; i < 160; i++) { const x = 8 + (i * 37) % 84, y = 9 + (i * 53) % 12, [a, b] = FP(x, y); rect(g, a, b, 2 + i % 3, 1, i % 4 ? '#5a4a2a' : '#6b5a36'); } // mud between the hash marks
      if (night) { g.fillStyle = 'rgba(10,14,50,.2)'; g.fillRect(0, 0, cv.width, cv.height); }
      return cv; };
    fieldA = make(false); fieldB = make(true);
  }

  // ---------- the season ----------
  let match = null, phase = 'card', ui = '', t = 0, gone = false, wait = 0, after = null, banner = null, queue = [], line = '', lineT = 0, next = 'first', seen = '', acc = 0, tab = 'run', cursor = 0, meter = null, audi = 0, called = '', hype = 0, hopT = 0, robot = null, tdCount = 0, behindAtHalf = false, hubLine = 0, bookPick = -1;
  let pop = '', popT = 0, popCol = GOLD, shake = 0, flashT = 0, ticker = '', tickT = 0; const parts = [];
  const say = s => { line = s; lineT = 0; }, flash = (s, col = GOLD) => { pop = s; popT = 1.2; popCol = col; }, tell = s => { ticker = s; tickT = 2.6; };
  const rumble = v => { if (!calm) { shake = Math.max(shake, v); } }, glow = () => { if (!calm) flashT = .18; };
  const puff = (x, y, n, col, sp = 1) => { if (calm) n = Math.min(n, 4); for (let i = 0; i < n && parts.length < 90; i++) parts.push({ x, y, vx: rand(-4, 4) * sp, vy: rand(-4, 4) * sp, h: rand(0, 1), vh: rand(2, 6) * sp, t: rand(.4, .9), col }); };
  const bannerFor = (big, small, secs, then, color = GOLD) => { banner = { big, small, color }; wait = secs; after = then; ui = 'wait'; };
  const cut = (kind, secs, more) => { queue.push({ kind, secs: secs || SCENES[kind]?.secs || 2.4, ...more }); };
  const pro = () => sv.league === 1;
  function startGame() { match = new Match({ foe: foe(), pro: pro(), level: pro() ? 9 : sv.level }); match.events.length = 0; painted = ''; paintField(); cam = 50; queue = []; banner = null; tdCount = 0; behindAtHalf = false; tab = 'run'; phase = 'game'; seen = ''; parts.length = 0; band.crowd(.5);
    say(`${foe().city} ${foe().name} today. ${foe().scout[0]}`); sync(); }
  // look at the match and decide what is on the screen now
  function sync() { const m = match; seen = m.state; keysUp(); cursor = 0; meter = null;
    if (m.state === 'over') return finish();
    if (m.state === 'half') { behindAtHalf = m.score[0] < m.score[1]; band.play('half'); cut('half', 9, { done: () => { m.secondHalf(); sync(); } }); ui = 'wait'; wait = 0; after = null; return; }
    if (m.state === 'kickoff') { if (m.kicker === 0) { ui = 'meter'; meter = { kind: 'kickoff', stage: 0, t: 0, onside: false }; say(any(['Boot it deep, kid!', 'Kick it away and go get him!', 'Stop the bar near the top, then aim.'])); band.play('drive'); } else bannerFor('KICKOFF', 'Catch it and run it back!', 1.5, () => { m.kick(); sync(); }, WHITE); return; }
    if (m.state === 'pat') { ui = 'pat'; say(any(['Kick it for one, or go for two!', 'One more point, kid. Or be bold and go for two.'])); return; }
    if (m.state === 'meter') { ui = 'meter'; meter = { kind: m.meter.kind, stage: 0, t: 0 }; say(m.meter.kind === 'punt' ? 'Punt it! Pin them deep in a corner.' : m.wind > .4 ? 'The wind blows right. Aim a bit left!' : m.wind < -.4 ? 'The wind blows left. Aim a bit right!' : 'Stop the bar near the top, then stop the arrow in the green!'); return; }
    if (m.state === 'pick') { band.play(m.twoMin && m.half === 2 || m.half === 3 ? 'clutch' : m.side ? 'wall' : 'drive'); band.crowd(m.side ? .8 : .45);
      if (m.side === 1 && m.foePlan === 'punt') return bannerFor('THEY PUNT!', 'Catch it and run. C is a fair catch.', 1.6, () => { m.call('zone'); sync(); }, WHITE);
      if (m.side === 1 && m.foePlan === 'fg') return bannerFor('THEY TRY A FIELD GOAL', `${Math.round(m.fieldGoal)} yards`, 1.6, () => { m.call('zone'); listen(); sync(); }, WHITE);
      ui = 'call'; if (m.side === 0) { tab = m.down === 4 && !m.try2 && m.toGo > 2 ? 'kick' : tab === 'kick' ? 'run' : tab; coach(); } else coach(); return; }
    if (m.state === 'set') { ui = 'set'; audi = 0; called = m.play.id; band.sfx.hut(); if (m.side === 0 && !pro()) say(readDefense()); return; }
    if (m.state === 'live') { ui = 'live'; return; }
    if (m.state === 'dead') { const r = m.result; banner = { big: r.text, small: r.note, color: r.td || r.kick === 'good' ? GOLD : WHITE }; wait = r.td ? .9 : 1.6; after = () => { m.advance(); listen(); sync(); }; ui = 'wait'; }
  }
  // Pops on the headset: his old lines, and new ones about the down, the clock and the other team's habits
  function coach() { const m = match, f = foe();
    if (m.try2) return say('Two-point try from the three! One play. Make it count.');
    if (m.side === 0) { if (m.ticking) return say(any(['The clock is running! Hurry, kid!', 'No time to chat! Pick one, or spike it!', 'Tick tock! Use a time out if you need one.']));
      if (m.down === 4) return say(m.toGo <= 2 ? 'Fourth and short. Go for it, I dare you!' : m.fieldGoal <= 50 ? 'That is field goal range, kid.' : 'A punt is the smart play here.');
      if (Math.random() < .4 && sv.league === 0) return say(f.scout[m.stats.plays % 2 ? 1 : 0].replace(/^THEY/, 'They').toLowerCase().replace(/^./, s => s.toUpperCase()).replace(/\bi\b/g, 'I'));
      return say(any(m.toGo > 7 ? ['Long way to go. Air it out!', 'A big bomb might just do it.', 'Try the slant, quick and easy.'] : m.toGo < 3 ? ['Just a few yards. Pound it!', 'Banana Dive! My favorite.', 'Run it right down their throats!'] : ['Go Pack Go! Pick your play.', 'Mix it up, keep them guessing.', 'In my day we ran the sweep.', 'I have a good feeling, kid.'])); }
    const s = m.stats, n = s.foeRun + s.foePass; if (n >= 4 && Math.random() < .5) return say(s.foeRun > s.foePass * 1.5 ? `They ran ${s.foeRun} of ${n} plays. Build that Cheese Wall!` : s.foePass > s.foeRun * 1.5 ? `They threw ${s.foePass} of ${n} plays. Drop back in a zone!` : 'They mix it up. Watch the down and the distance.');
    say(any(m.toGo > 7 ? ['They need a lot. Watch for the pass!', 'Long way for them. Drop back deep!'] : m.toGo < 3 ? ['Short yardage. Think run!', 'Stuff them at the line!'] : ['Dee-fense! Pick a defense, then go get him!', 'You are the gorilla with the arrow. Go make the tackle!', 'Get after them, Pack!'])); }
  const readDefense = () => ({ stack: 'They are packed in close. Nobody is deep!', blitz: 'Linebackers on the line. Blitz! Throw it quick!', deep: 'They are way back there. Run it, or throw short.', zone: 'A balanced look. Take what they give you.', robber: 'Their safety is sneaking over to your A receiver!' }[match.def] || '');
  function choose(id) { const m = match; if (ui !== 'call' && ui !== 'pat') return; band.sfx.pick();
    if (id === 'timeout') { if (m.timeout()) { tell('TIME OUT, PACKERS'); band.sfx.whistle(); say('Good. Catch your breath and think.'); } else band.sfx.no(); return; }
    if (!m.call(id)) { band.sfx.no(); say(id === 'fg' ? 'Too far to kick from here, kid.' : 'Not that one, not now.'); return; } listen(); sync(); }
  function finish() { const m = match, [us, them] = m.score, won = us > them, s = m.stats, f = foe(), got = []; phase = 'card'; ui = ''; band.play('locker'); band.jingle(won ? 'win' : 'sad');
    const give = id => { if (!sv.medals[id]) { sv.medals[id] = 1; got.push(MEDALS.find(q => q[0] === id)[2]); } };
    sv.rec.points = Math.max(sv.rec.points, us); sv.rec.long = Math.max(sv.rec.long, s.long, s.ret); sv.rec.fg = Math.max(sv.rec.fg, s.fgLong);
    if (s.long >= 40) give('bomb'); if (s.fgLong >= 45) give('kicker'); if (s.ret >= 50) give('return'); if (s.sacks >= 3) give('sacks'); if (s.breaks + s.fakes + s.hurdles >= 6) give('houdini'); if (m.pickSix) give('picksix');
    if (!won) { sv.losses++; sv.lost++; keep(); return el.card(`${f.name} win, ${them} to ${us}`, `Chin up, kid. The Pack never quits! ${any(f.scout).toLowerCase().replace(/^./, q => q.toUpperCase())}${got.length ? ` New medal: ${got.join(', ')}.` : ''}`, 'Rematch'); }
    sv.rec.wins++; sv.rec.margin = Math.max(sv.rec.margin, us - them); if (!them) give('shutout'); if (behindAtHalf) give('comeback');
    sv.stars += sv.lost ? 1 : us - them >= 8 ? 3 : 2; sv.lost = 0; const last = sv.round >= list().length - 1, newPage = !pro() && sv.level < sv.round + 1; if (newPage) sv.level = sv.round + 1; const pages = PLAYS.filter(p => p.level === sv.level && newPage).map(p => p.name);
    if (!last) { const beat = f.name; sv.round++; keep(); const nf = foe(); return el.card(`Packers win ${us} to ${them}!`, `You beat the ${beat}! ${sv.round === list().length - 1 ? pro() ? `One game left: the ${nf.city} ${nf.name}!` : `Now it is the BANANA BOWL against the ${nf.city} ${nf.name}, out on the frozen tundra!` : `Next up: the ${nf.city} ${nf.name}.`}${pages.length ? ` New in your playbook: ${pages.join(' and ')}.` : ''}${got.length ? ` New medal: ${got.join(', ')}.` : ''}`, 'Next game'); }
    // the last game is won
    const stars = sv.stars, tries = sv.losses + 1, legends = pro(); if (!sv.losses) give('perfect'); give(legends ? 'legend' : 'banana'); if (legends) sv.legend++; else sv.champ++;
    sv.round = 0; sv.stars = 0; sv.losses = 0; sv.lost = 0; keep(); next = 'again'; phase = 'game'; ui = 'wait'; wait = 0; after = null; band.play('fight');
    queue = [{ kind: legends ? 'legend' : 'champs', secs: 6, done: () => { phase = 'card'; if (legends) return el.card('LEGENDS!', `You beat the Titletown Legends ${us} to ${them}. Pops says you are the greatest Packer he ever saw. Your golden trophy is on the shelf.`, 'Locker room'); kit.done({ stars, of: 9, tries, text: `The Packers are Banana Bowl champions, ${us} to ${them}! You earned ${stars} of 9 stars.${pages.length ? ` New play: ${pages.join(', ')}.` : ''} The Legends League is open now.` }); } }]; }

  // ---------- what just happened: sounds, the crowd, shakes, Pops calling the game, and the close-ups ----------
  function listen() { const m = match, x = S(m.ball.x, m.ball.y); for (const e of m.events.splice(0)) { const k = e.kind, mineE = e.mine;
    if (k === 'snap') { band.sfx.snap(); }
    else if (k === 'throw') { band.sfx.throw(e.lob); }
    else if (k === 'handoff' || k === 'switch') band.sfx[k === 'switch' ? 'switch' : 'blip']();
    else if (k === 'pitch') { band.sfx.whoosh(); if (mineE && match.play?.id === 'option') flash('PITCH!'); }
    else if (k === 'juke') { band.sfx.juke(); if (!e.theirs) puff(x[0], x[1], 4, WHITE, .6); }
    else if (k === 'spin') { band.sfx.spin(); }
    else if (k === 'hurdle') band.sfx.hurdle();
    else if (k === 'dive' || k === 'lunge' || k === 'jump') band.sfx.whoosh();
    else if (k === 'faked') { if (mineE) { flash(any(['JUKED HIM!', 'OLE!', 'MISSED ME!']), LIME); band.cheer(.4); tell(any(['He left him grabbing air!', 'What a move!'])); } else { flash('HE SLIPPED AWAY!', RED); } puff(x[0], x[1], 6, WHITE); }
    else if (k === 'hurdled') { flash('HURDLE!', LIME); band.cheer(.5); tell('Right over the top of him!'); }
    else if (k === 'whiff') { band.sfx.whiff(); if (mineE) flash('MISSED!', RED); }
    else if (k === 'grab') { band.sfx.hit(); rumble(e.dive ? .2 : .14); puff(x[0], x[1], 5, '#d8c9a0'); if (e.tired) flash('OUT OF BREATH!', RED); if (e.air) flash('CAUGHT IN THE AIR!', RED); }
    else if (k === 'broke') { if (mineE) { band.sfx.broke(); flash('BROKE FREE!', LIME); band.cheer(.6); tell(any(['He will not go down!', 'Stiff arm! Get off me!'])); glow(); } else { flash('HE SHOOK HIM OFF!', RED); band.sfx.whiff(); tell(foe().power ? 'Hit that big fella head on!' : 'Wrap him up!'); } }
    else if (k === 'mistimed') flash(e.early ? 'TOO EARLY!' : 'TOO LATE!', RED);
    else if (k === 'catch') { band.sfx.catch(); if (e.kick || e.toss) continue; if (mineE) { if (e.deep) { band.cheer(1); tell(any(['What a catch!', 'He hauled it in!'])); flash('BIG CATCH!', LIME); } else flash('CAUGHT!', LIME); } else flash('COMPLETE', WHITE); }
    else if (k === 'incomplete') { band.sfx.whistle(); if (e.user) { band.cheer(.7); tell('You knocked it away! Atta kid!'); } else if (m.side === 0) band.groan(); }
    else if (k === 'down') { band.sfx.whistle(); if (e.how === 'dive' || e.how === 'gang') { band.sfx.crunch(); rumble(.3); } }
    else if (k === 'first') { band.jingle('first'); if (mineE) { flash('FIRST DOWN!', GOLD); band.cheer(.5); } }
    else if (k === 'downs') { tell(mineE ? 'We turned it over on downs.' : 'Stopped them on fourth down!'); if (!mineE) band.cheer(1); }
    else if (k === 'sack') { cut(mineE ? 'sack' : 'sacked'); if (mineE) band.cheer(1); else band.groan(); }
    else if (k === 'pick') { cut(mineE ? 'pick' : 'picked'); band.jingle(mineE ? 'pick' : 'bad'); if (mineE) band.cheer(1); else band.groan(); tell(mineE ? 'We got it! Run it back!' : 'Oh no. Go get him, kid!'); }
    else if (k === 'fumble') { band.sfx.fumble(); flash('FUMBLE!', RED); rumble(.3); tell(e.muff ? 'He dropped the punt! Get on it!' : 'The ball is loose! Get on it!'); }
    else if (k === 'recover') { flash(mineE ? 'PACKERS BALL!' : `${foe().name} BALL!`, mineE ? LIME : RED); if (mineE) band.cheer(.8); else band.groan(); }
    else if (k === 'touchdown') { if (mineE) { tdCount++; if (e.ret && m.play?.kind !== 'kick') m.pickSix = true; cut(tdCount % 2 ? 'td' : 'leap'); band.jingle('td'); band.cheer(2); band.chant(); hopT = 5; glow(); rumble(.3); } else { cut('theirtd'); band.jingle('bad'); band.groan(); } }
    else if (k === 'two') { flash(mineE ? 'TWO POINTS!' : 'THEY GET TWO', mineE ? GOLD : RED); band.jingle(mineE ? 'good' : 'bad'); }
    else if (k === 'safety') { cut(mineE ? 'safety' : 'theirsafety'); band.jingle(mineE ? 'good' : 'bad'); }
    else if (k === 'boot') band.sfx.boot();
    else if (k === 'kick') { if (e.extra && !mineE) { tell(`${foe().name} kick the extra point.`); continue; } cut(mineE ? e.good ? (e.extra ? 'extra' : 'goal') : 'miss' : e.good ? 'theirgoal' : 'blocked', 2, { far: e.far }); band.jingle(e.good === mineE ? 'good' : 'bad'); if (e.good && mineE) band.cheer(1); if (!e.good && mineE) band.sfx.doink(); }
    else if (k === 'twomin') { cut('twomin', 2.2); band.sfx.whistle(); band.jingle('two'); }
    else if (k === 'horn') band.sfx.horn();
    else if (k === 'timeout') band.sfx.whistle();
    else if (k === 'spike') { band.sfx.hit(); }
    else if (k === 'audible') band.sfx.audible();
    else if (k === 'fair') { flash('FAIR CATCH', WHITE); band.sfx.blip(); }
    else if (k === 'overtime') { cut('overtime', 2.4); band.sfx.horn(); }
    else if (k === 'extra') flash('ONE MORE DRIVE EACH!');
    else if (k === 'bounce') tell('It hit the ground! Go get it!'); } }

  // ---------- controls: a stick under the left thumb and three round buttons under the right. Keys: arrows or WASD, J K L (or Space, Shift, F), 1 to 4, Q and E ----------
  let spots = [], btns = [], touch = matchMedia('(pointer: coarse)').matches; const thumb = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, held = new Map(), keys = {};
  const keysUp = () => { thumb.id = null; thumb.x = thumb.y = 0; for (const k of new Set([...held.values(), ...Object.keys(keys).filter(q => keys[q])])) match?.release(k); held.clear(); keys.a = keys.b = keys.c = false; };
  const where = e => { const r = root.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  function pressBtn(k) { const m = match; if (!m || queue.length) return;
    if (ui === 'meter') return meterPress(k);
    if (ui === 'set' && m.side === 0 && k === 'b') { const opts = [called, 'slant', 'dive', 'screen'].filter((id, i, a) => a.indexOf(id) === i && m.book().some(p => p.id === id)); audi = (audi + 1) % opts.length; m.audible(opts[audi]); flash(`AUDIBLE: ${m.play.name}`, WHITE); say(TIPS[m.play.id]); listen(); return; }
    if (ui !== 'live' && ui !== 'set') return; m.press(k); listen(); if (m.state !== seen) sync(); }
  function releaseBtn(k) { const m = match; if (!m || ui !== 'live') return; m.release(k); listen(); }
  function down(e) { e.preventDefault(); if (gone || phase === 'card') return; const [x, y] = where(e); if (e.pointerType === 'touch') touch = true;
    if (queue.length) { if (queue[0].t > .6) queue[0].t = queue[0].secs; return; }
    const hit = spots.find(s => s.r ? Math.hypot(x - s.x, y - s.y) <= s.r : x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h); if (hit) return hit.run();
    const b = btns.find(s => Math.hypot(x - s.x, y - s.y) <= s.r + 5); if (b) { held.set(e.pointerId, b.k); try { root.setPointerCapture(e.pointerId); } catch {} return pressBtn(b.k); }
    if (ui === 'meter') return meterPress('a');
    if (ui !== 'live' && ui !== 'set') return; const m = match;
    if (ui === 'live' && m.grab) return pressBtn('a');
    if (ui === 'live' && m.canThrow && m.carrier.team === 0) { const found = m.targets.map((r, i) => { const [a, q] = S(r.x, r.y); return [Math.hypot(a - x, q - 9 - y), i, r]; }).sort((a, q) => a[0] - q[0])[0]; if (found && found[0] < 20) { m.throwTo(found[1], Math.hypot(found[2].x - m.carrier.x, found[2].y - m.carrier.y) > 20, null); return listen(); } }
    if (thumb.id === null && (e.pointerType !== 'mouse' || x < W * .6)) { thumb.id = e.pointerId; thumb.ox = x; thumb.oy = y; try { root.setPointerCapture(e.pointerId); } catch {} } }
  function drag(e) { if (e.pointerId !== thumb.id) return; const [x, y] = where(e), dx = (x - thumb.ox) / 16, dy = (y - thumb.oy) / 16, n = Math.max(1, Math.hypot(dx, dy)); thumb.x = dx / n; thumb.y = dy / n; if (n > 1.4) { thumb.ox += (x - thumb.ox) * (1 - 1.4 / n); thumb.oy += (y - thumb.oy) * (1 - 1.4 / n); } }
  const lift = e => { const k = held.get(e.pointerId); if (k) { held.delete(e.pointerId); releaseBtn(k); } if (e.pointerId === thumb.id) { thumb.id = null; thumb.x = thumb.y = 0; } };
  root.addEventListener('pointerdown', down); root.addEventListener('pointermove', drag); root.addEventListener('pointerup', lift); root.addEventListener('pointercancel', lift); addEventListener('blur', keysUp);
  const KEYS = { Space: 'a', Enter: 'a', KeyJ: 'a', ShiftLeft: 'b', ShiftRight: 'b', KeyK: 'b', KeyL: 'c', KeyF: 'c', Semicolon: 'c' };
  function key(e) { const k = KEYS[e.code], n = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code), arrow = { ArrowLeft: -1, KeyA: -1, ArrowUp: -2, KeyW: -2, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2 }[e.code];
    if (phase === 'card' || gone) return false; touch = false;
    if (queue.length) { if (k === 'a' && !e.repeat && queue[0].t > .6) queue[0].t = queue[0].secs; return !!k; }
    if (phase !== 'game') { if (e.repeat) return true; const many = spots.filter(s => s.key !== false).length; if (arrow && many) { cursor = (cursor + (arrow > 0 ? 1 : -1) + many) % many; band.sfx.blip(); return true; } if (k === 'a' && spots.filter(s => s.key !== false)[cursor]) { spots.filter(s => s.key !== false)[cursor].run(); return true; } return !!arrow; }
    if (ui === 'call' || ui === 'pat') { if (e.repeat) return true; const cards = spots.filter(s => s.card), tabsN = spots.filter(s => s.tab);
      if (e.code === 'KeyQ' || e.code === 'KeyE' || e.code === 'Tab') { const i = tabsN.findIndex(s => s.on), nx = tabsN[(i + (e.code === 'KeyQ' ? -1 : 1) + tabsN.length) % tabsN.length]; nx?.run(); return true; }
      if (e.code === 'KeyT') { choose('timeout'); return true; }
      if (n >= 0 && cards[n]) cards[n].run(); else if (arrow && cards.length) { cursor = (cursor + (Math.abs(arrow) === 2 ? (W >= 340 ? 0 : arrow) : arrow) + cards.length) % cards.length; band.sfx.blip(); } else if (k === 'a' && cards[cursor]) cards[cursor].run(); else return !!arrow; return true; }
    if (k) { if (!e.repeat && !keys[k]) { keys[k] = true; pressBtn(k); } return true; } return false; }
  const keyUp = e => { const k = KEYS[e.code]; if (k && keys[k]) { keys[k] = false; releaseBtn(k); } };
  addEventListener('keyup', keyUp);
  // the kick meter: first the power, then the aim
  const powerOf = q => { const s = (q * (pro() ? 1.25 : 1)) % 2; return s < 1 ? s : 2 - s; }, aimOf = q => Math.sin(q * (meter.kind === 'fg' ? 2.2 + match.fieldGoal / 40 : meter.kind === 'pat' ? 2.4 : 2.2) * (pro() ? 1.2 : 1));
  function meterPress(k) { const m = match; if (!meter || ui !== 'meter') return;
    if (k === 'c' && meter.kind === 'kickoff' && meter.stage === 0) { meter.onside = !meter.onside; band.sfx.tab(); return; } if (k !== 'a') return;
    if (meter.stage === 0) { meter.power = powerOf(meter.t); meter.stage = 1; meter.t = 0; band.sfx.meter(); return; }
    const aim = aimOf(meter.t), kind = meter.kind, onside = meter.onside; band.sfx.meter(); ui = 'live'; m.kick(meter.power, aim, onside); meter = null; listen(); sync(); }

  // ---------- drawing: the field ----------
  const lookOf = p => (p.team === 0 ? mine : theirs)[match.players.filter(q => q.team === p.team).indexOf(p) % 7] || me;
  function man(p, x, y) { const m = match, home = p.team === 0, look = lookOf(p), sp = Math.hypot(p.vx, p.vy), moving = sp > 1.2, vsx = tall ? p.vy : p.vx, vsy = tall ? -p.vx : p.vy, g = m.grab;
    let pose = p.pose || (moving ? 'run' : ui === 'set' && m.state === 'set' && /^(l|r)\d/.test(p.role) ? 'set' : 'stand'), view = 'side', flip = moving ? vsx < 0 : tall ? false : p.face < 0, f = 0, liftY = 0;
    if (p.stun > .35 && pose !== 'down' && m.state === 'live') pose = 'down'; if (m.state === 'dead' && p === m.carrier && !m.result?.td && !m.result?.kick) pose = 'down'; if (g && (p === g.c || p === g.by)) pose = p === g.c ? 'stiff' : 'block';
    if (p.engaged && pose !== 'down') pose = 'block'; if (m.state === 'dead' && m.result?.td && p.team === m.result.score && p.stun <= 0) pose = 'cheer';
    const up = home ? 1 : -1; // which way he is headed on a tall screen: the Packers run up it
    if (pose === 'dive' || pose === 'down') { view = 'side'; flip = tall ? (p.lx ? p.ly < 0 : !home) : p.lx ? p.lx < 0 : p.face < 0; }
    else if (pose === 'spin') { const q = Math.floor((.34 - p.poseT) / .085) & 3; pose = 'run'; view = ['side', 'front', 'side', 'back'][q]; flip = q === 2; f = q; }
    else if (tall) { const side = moving && Math.abs(vsx) > Math.abs(vsy) * 1.5; view = side ? 'side' : (moving ? vsy < 0 : up > 0) ? 'back' : 'front'; if (!side) flip = false; }
    if (pose === 'run') f = Math.floor(p.step * 1.5) & 3; else if (pose === 'throw') f = p.poseT < .2 ? 1 : 0; else if (pose === 'cheer') f = Math.floor(t * 7 + p.num) & 1; else if (pose === 'juke') f = (tall ? vsx : p.vy) > 0 ? 1 : 0; else if (pose === 'stiff') f = Math.floor(t * 12) & 3; else if (pose === 'kick') f = 1;
    if (pose === 'hurdle') liftY = Math.sin(clamp(1 - p.poseT / .46, 0, 1) * Math.PI) * 6; if (pose === 'jump') liftY = Math.sin(clamp(1 - p.poseT / .45, 0, 1) * Math.PI) * 5;
    const wob = g && p === g.c && !calm ? Math.sin(t * 40) * 1.2 : 0;
    return player(c, view, pose, f, x + wob, y, home ? PACK : foe(), look.fur, look.skin, p.num, flip, liftY); }
  function world(dt) {
    const m = match, b = m.ball; let aimX = b.x + (tall ? m.dir * 7 : m.dir * 8); if (ui === 'meter' && meter && (meter.kind === 'kickoff' || meter.kind === 'punt')) aimX = b.x + (m.state === 'kickoff' ? (m.kicker ? -1 : 1) : m.dir) * (tall ? 30 : 34); if (m.fly) aimX = (b.x + m.fly.to.x) / 2; if (m.pass) aimX = (b.x * 2 + m.pass.to.x) / 3;
    const goal = clamp(aimX, tall ? -2 : -14 + W / U / 2, tall ? 102 : 114 - W / U / 2); cam += (goal - cam) * (1 - Math.exp(-(calm ? 3 : 5) * dt));
    c.save(); if (shake > 0) c.translate(rand(-2, 2) * Math.min(1, shake * 5) | 0, rand(-2, 2) * Math.min(1, shake * 5) | 0);
    const [ox, oy] = S(tall ? X1 : X0, Y0), beat = hopT > 0 ? t * 6 & 1 : hype > .6 ? t * 3 & 1 : 0; c.drawImage(beat ? fieldB : fieldA, Math.round(ox), Math.round(oy));
    if (weather() === 'snow' && !calm) for (let i = 0; i < 14; i++) { const fx = (i * 37 + (t * .7 + i * .3 | 0) * 53) % 150 - 25, fy = i % 2 ? -8 - (i * 7 % 6) : WIDE + 8 + (i * 5 % 6), [a, q] = S(fx, fy); if ((t * 3 + i) % 4 < .5) rect(c, a, q, 2, 2, WHITE); } // cameras flashing in the dark
    const mark = (x, col) => { if (x <= 0 || x >= 100) return; const [a, q] = S(x, 0), [d, e] = S(x, WIDE); rect(c, Math.min(a, d), Math.min(q, e), tall ? Math.abs(d - a) : 1, tall ? 1 : Math.abs(e - q), col); };
    if (m.mode === 'scrim' && m.state !== 'meter' && m.state !== 'pat') { mark(m.los, '#3a7bff'); if (!m.try2) mark(m.first, '#ffe23a'); const [a, q] = S(m.first, WIDE + 1.4), [d, e] = S(m.los, WIDE + 1.4); rect(c, a - 1, q - 9, 2, 9, '#ff7a1a'); rect(c, a - 2, q - 11, 5, 3, '#ff7a1a'); rect(c, d - 1, e - 9, 2, 9, '#ff7a1a'); rect(c, d - 2, e - 11, 5, 3, '#ffb14a'); }
    // people beside the field: cheerleaders, the referee and Pops in his cheese hat
    const up = hopT > 0; for (let i = 0; i < 6; i++) { const [a, q] = S(22 + i * 11, i % 2 ? -2.6 : WIDE + 3.6); if (a > -10 && a < W + 10 && q > -4 && q < H + 20) cheerer(c, a, q, t + i * .4, folk[(i + 13) % folk.length].fur, folk[(i + 13) % folk.length].skin, up); }
    { const [a, q] = S(clamp(m.los, 4, 96) + 3, -1.4); zebra(c, a, q, t, m.state === 'dead' && (m.result?.td || m.result?.kick === 'good')); const [d, e] = S(clamp(m.los - m.dir * 6, 6, 94), WIDE + 2.2), hop = up && !calm ? Math.abs(Math.sin(t * 8)) * 4 : 0; rect(c, d - 5, e, 11, 2, 'rgba(0,0,0,.3)'); c.save(); c.beginPath(); c.rect(d - 14, e - 30 - hop, 28, 30); c.clip(); bust(c, d, e - 12 - hop, .55, { ...pops, cheese: true, pops: true, talk: up }); c.restore(); }
    for (const x of [-10, 110]) { const [a, q] = S(x, 15); if (tall ? q > -10 && q < H + 60 : a > -30 && a < W + 30) posts(c, a, q, tall ? Math.max(1, U / 5 | 0) : 1, tall); }
    // the kick's target, sweeping across
    if (ui === 'meter' && meter && meter.stage === 1 && (meter.kind === 'kickoff' || meter.kind === 'punt')) { const k = m.state === 'kickoff' ? m.kicker : m.side, d = k ? -1 : 1, far = meter.onside ? 13 : meter.kind === 'punt' ? (26 + meter.power * 26) * (m.snow ? .9 : 1) : 38 + meter.power * 30, [a, q] = S(b.x + far * d, clamp(15 + aimOf(meter.t) * 13, -2, WIDE + 2)); oval(c, a, q, 7, 4, 'rgba(0,0,0,.35)'); oval(c, a, q, 6, 3, t * 8 & 1 ? GOLD : WHITE); oval(c, a, q, 3, 1, RED); }
    const order = m.players.map(p => ({ p, at: S(p.x, p.y) })).sort((a, z) => a.at[1] - z.at[1]), u = m.state === 'live' || m.state === 'set' ? (m.carrier && m.carrier.team === 0 ? m.carrier : m.fly && m.side === 0 ? m.returner : m.user) : null;
    for (const { p, at: [x, y] } of order) { if (x < -16 || x > W + 16 || y < -4 || y > H + 26) continue;
      if (m.canThrow && m.carrier.team === 0 && ui === 'live') { const k = m.targets.indexOf(p); if (k >= 0) { const open = m.open(p), col = open > 2.6 ? '#7dff6a' : open > 1.5 ? '#ffe23a' : RED; oval(c, x, y - 1, 10, 5, col); oval(c, x, y - 1, 8, 3, 'rgba(20,80,30,.9)'); } }
      if (p === u) { oval(c, x, y - 1, 9, 4, 'rgba(255,255,255,.55)'); oval(c, x, y - 1, 7, 2, 'rgba(20,80,30,.8)'); }
      const hand = man(p, x, y);
      if (p === m.carrier && m.state !== 'dead' && p.pose !== 'down') football(c, hand[0], hand[1]);
      if (m.canThrow && m.carrier.team === 0 && ui === 'live') { const k = m.targets.indexOf(p); if (k >= 0) { const ch = m.charge?.i === k; oval(c, x, y - 31, 6, 6, INK); oval(c, x, y - 31, 5, 5, ch && t * 12 & 1 ? WHITE : KEYCOL['abc'[k]]); text(c, 'ABC'[k], x - 2, y - 34, WHITE, 1, 'left', null); } }
      if (p === u && ui === 'live' || p === u && ui === 'set' && m.side === 1) { const upY = 30 + Math.sin(t * 8) * 1.5; rect(c, x - 3, y - upY, 7, 2, WHITE); rect(c, x - 2, y - upY + 2, 5, 2, WHITE); rect(c, x, y - upY + 4, 1, 2, WHITE); if (m.t < 1.2 || ui === 'set') text(c, 'YOU', x, y - upY - 9, WHITE, 1, 'center'); } }
    if (m.grab && m.grab.c.team === 0 && !m.grab.ai) { const g = m.grab, [x, y] = S(g.c.x, g.c.y), r = 1 - g.t / g.T, R = 36; ring(x, y - 10, R * g.hi + 4, R * g.lo + 4, 'rgba(255,200,40,.85)'); ring(x, y - 10, R * r + 5, R * r + 3.4, r >= g.lo && r <= g.hi ? WHITE : RED); } // the break-free ring: press when the closing ring is inside the gold band
    if (m.pass || m.toss) { const s = m.pass || m.toss, [x, y] = S(b.x, b.y), to = m.pass ? s.to : s.r, [tx, ty] = S(to.x, to.y); if (m.pass) { oval(c, tx, ty, 6, 3, 'rgba(255,255,255,.4)'); oval(c, tx, ty, 3, 1, m.pass.lob ? GOLD : WHITE); } oval(c, x, y, 3, 1, 'rgba(0,0,0,.35)'); football(c, x, y - 6 - b.h * U * .7); }
    else if (m.fly || m.loose) { const [x, y] = S(b.x, b.y); if (m.fly) { const [tx, ty] = S(m.fly.to.x, m.fly.to.y); oval(c, tx, ty, 7, 3, 'rgba(255,255,255,.35)'); oval(c, tx, ty, 4, 2, t * 8 & 1 ? GOLD : WHITE); } oval(c, x, y, 3, 1, 'rgba(0,0,0,.35)'); football(c, x, y - 3 - b.h * U * .8); if (m.loose && t * 8 & 1) text(c, '!', x - 2, y - 22, RED, 2, 'left'); }
    else if (!m.carrier && (m.state === 'kickoff' || m.state === 'meter' || m.state === 'pat' || m.state === 'set' || m.state === 'pick')) { const [x, y] = S(b.x, b.y); football(c, x, y - 2); }
    for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t -= dt; if (q.t <= 0) { parts.splice(i, 1); continue; } q.x += q.vx * dt * 6; q.y += q.vy * dt * 3; q.h += q.vh * dt; q.vh -= 14 * dt; rect(c, q.x, q.y - Math.max(0, q.h) * 5, 2, 2, q.col); }
    c.restore();
    // the weather, in front of everything
    const wx = weather(), n = calm ? 24 : 80; if (wx === 'snow') for (let i = 0; i < n; i++) rect(c, (i * 53 + Math.sin(t + i) * 9 + t * m.wind * 30 + 9999) % W, (i * 91 + t * (18 + i % 5 * 7)) % H, i % 4 ? 1 : 2, i % 4 ? 1 : 2, WHITE);
    else if (wx === 'rain') { for (let i = 0; i < n; i++) { const x = (i * 71 + t * 40 + 9999) % W, y = (i * 113 + t * (240 + i % 4 * 40)) % H; rect(c, x, y, 1, 4, 'rgba(190,215,255,.55)'); } rect(c, 0, 0, W, H, 'rgba(20,30,70,.14)'); }
    else if (wx === 'wind') for (let i = 0; i < (calm ? 4 : 12); i++) { const x = (i * 97 + t * m.wind * (60 + i * 9) * (tall ? 1 : .2) + 99999) % W, y = (i * 61 + t * (tall ? 12 : m.wind * 50) + Math.sin(t * 2 + i) * 6 + 99999) % H; rect(c, x, y, 2, 1, i % 3 ? '#d98a2a' : '#c9c23a'); rect(c, x + 1, y + 1, 1, 1, '#8a5a1a'); } // leaves on the wind
  }
  function ring(x, y, r1, r0, col) { c.fillStyle = col; for (let a = 0; a < 48; a++) { const q = a / 48 * 6.283; for (let r = r0; r <= r1; r += .9) c.fillRect(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r * .6), 1, 1); } }

  // ---------- drawing: the scoreboard, the buttons, the cards ----------
  const mmss = s => `${Math.floor(Math.ceil(s) / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`;
  function bars() { // the score, the clock and the down, across the top, clear of the Leave button
    const m = match, narrow = W < 320, w = narrow ? W - 56 : Math.min(230, W - 120), x = narrow ? 54 : Math.round((W - w) / 2), y = 2, f = foe(), half = Math.floor((w - 50) / 2), hot = m.twoMin && m.half < 3;
    panel(c, x, y, w, 31, INK, hot && t * 2 & 1 ? RED : WHITE);
    [[PACK, 'GB', m.score[0]], [f, f.short, m.score[1]]].forEach(([team, name, pts], i) => { const bx = i ? x + w - 3 - half : x + 3; rect(c, bx, y + 3, half, 11, team.shirt === '#e9e2c8' ? '#7a5a1a' : team.shirt); text(c, !narrow && half > 70 ? team.name : name, bx + 2, y + 5, i ? WHITE : GOLD); text(c, pts, bx + half - 2, y + 5, WHITE, 1, 'right'); if (m.side === i && m.state !== 'kickoff') football(c, bx + half - (pts > 9 ? 20 : 14), y + 8); });
    text(c, m.half === 3 ? 'OT' : mmss(m.clock), x + w / 2, y + 3, hot ? RED : LIME, 1, 'center'); text(c, m.half === 3 ? '' : m.half === 1 ? '1ST' : '2ND', x + w / 2, y + 11, WHITE, 1, 'center');
    const place = m.gained === 50 ? '50' : `${m.gained < 50 ? 'OWN' : 'OPP'} ${Math.round(m.gained < 50 ? m.gained : 100 - m.gained)}`, dn = m.try2 ? 'TWO-POINT TRY' : m.state === 'kickoff' || m.mode !== 'scrim' || m.state === 'pat' ? (m.state === 'pat' ? 'EXTRA POINT' : 'KICK') : `${['1ST', '2ND', '3RD', '4TH'][m.down - 1]} & ${m.goalToGo ? 'GOAL' : Math.max(1, Math.round(m.toGo))}  ${place}`;
    text(c, dn, x + 4, y + 20, LIME); for (let i = 0; i < 2; i++) rect(c, x + w - 8 - i * 6, y + 21, 4, 5, i < m.timeouts[0] ? GOLD : '#444'); if (!narrow) text(c, 'T.O.', x + w - 44, y + 20, '#aaa');
    { const wd = m.wind, wx = narrow ? 30 : x + w + 18, wy = narrow ? 40 : 8, n = Math.round(Math.abs(wd) * 4); if (n > 0 && phase === 'game') { rect(c, wx - 13, wy - 2, 26, 27, 'rgba(8,20,12,.72)'); rect(c, wx - 1, wy, 2, 14, '#ddd'); for (let i = 0; i < 3 + n * 2; i++) rect(c, wx + (wd > 0 ? 1 + i : -1 - i), wy + Math.round(Math.sin(t * 9 + i * .8) * (i / 5)), 1, 5, i & 2 ? GOLD : '#2f9d4f'); text(c, 'WIND', wx, wy + 16, WHITE, 1, 'center'); } }
    if (tickT > 0 && ui !== 'call') { const wt = Math.min(W - 8, textWidth(ticker) + 28), tx = Math.round((W - wt) / 2), ty = narrow ? 58 : 36; panel(c, tx, ty, wt, 13, GREEN, GOLD); c.save(); c.beginPath(); c.rect(tx + 2, ty + 1, 18, 11); c.clip(); bust(c, tx + 10, ty + 7, .4, { ...pops, cheese: true, pops: true, talk: t * 8 & 1 }); c.restore(); text(c, textWidth(ticker) > wt - 26 ? ticker.slice(0, Math.floor((wt - 26) / 6)) : ticker, tx + 22, ty + 3, WHITE); } }
  const button = (x, y, r, label, k, lit) => { const col = KEYCOL[k], on = [...held.values()].includes(k) || keys[k]; oval(c, x, y + 2, r, r, INK); oval(c, x, y + (on ? 1 : 0), r, r, INK); oval(c, x, y + (on ? 1 : 0), r - 2, r - 2, lit ? WHITE : col); oval(c, x - r * .3, y - r * .35 + (on ? 1 : 0), r * .3, r * .2, 'rgba(255,255,255,.25)');
    const words = label.split(' '); words.forEach((s, i) => text(c, s, x, y - words.length * 4 + i * 9 + 1 + (on ? 1 : 0), lit ? INK : WHITE, textWidth(s, 2) < r * 1.6 && words.length === 1 && s.length < 3 ? 2 : 1, 'center', lit ? null : INK)); if (!touch && r > 12) text(c, { a: 'J', b: 'K', c: 'L' }[k], x + r - 3, y + r - 6, '#ddd'); btns.push({ x, y, r, k }); };
  function controls(labels, hot) { const R = tall ? 22 : 20, x = W - R - 7, y = H - R - 9, [a, b, cc] = labels;
    if (a) button(x, y, R, a, 'a', hot && t * 10 & 1); if (b) button(x - R - 21, y + 5, 16, b, 'b'); if (cc) button(x - 6, y - R - 22, 16, cc, 'c');
    if (touch || thumb.id !== null) { const tx = thumb.id === null ? 34 : thumb.ox, ty = thumb.id === null ? H - 36 : thumb.oy; oval(c, tx, ty, 22, 22, 'rgba(0,0,0,.25)'); oval(c, tx, ty, 20, 20, 'rgba(255,255,255,.16)'); oval(c, tx + thumb.x * 13, ty + thumb.y * 13, 10, 10, 'rgba(255,255,255,.6)'); oval(c, tx + thumb.x * 13, ty + thumb.y * 13, 7, 7, 'rgba(255,255,255,.35)'); } }
  function liveHud() { const m = match, labels = m.labels(); controls(labels, !!m.grab);
    const mineBall = m.carrier ? m.carrier.team === 0 : m.fly ? m.side === 0 : false, x = W - 62, y = H - (tall ? 92 : 84);
    if (mineBall && !m.canThrow && !m.grab) { panel(c, x - 30, y, 34, 9, INK, m.stam < .15 && t * 6 & 1 ? RED : WHITE); rect(c, x - 28, y + 2, 30 * m.stam, 5, m.stam > .3 ? LIME : RED); text(c, 'TURBO', x - 30, y - 9, WHITE); for (let i = 0; i < 2; i++) rect(c, x - 28 + i * 7, y + 11, 5, 4, i < 2 - (m.breaks || 0) ? GOLD : '#444'); }
    if (m.grab && m.grab.c.team === 0 && !m.grab.ai && t * 10 & 1) text(c, 'PRESS IN THE GOLD!', W / 2, H * (tall ? .74 : .8), WHITE, textWidth('PRESS IN THE GOLD!', 2) < W - 8 ? 2 : 1, 'center');
    const hint = (id, s) => { if ((sv.seen[id] || 0) > 3) return false; if (hintOn !== id) { hintOn = id; sv.seen[id] = (sv.seen[id] || 0) + 1; } const lines = wrap(s, W - 16), y0 = W < 320 ? 60 : 38; rect(c, 0, y0 - 3, W, lines.length * 10 + 5, 'rgba(6,10,8,.66)'); lines.forEach((ln, i) => text(c, ln, W / 2, y0 + i * 10, GOLD, 1, 'center')); return true; };
    if (m.canThrow && m.carrier.team === 0) hint('throw', 'A, B, C: THROW TO THAT GORILLA. HOLD THE BUTTON FOR A HIGH LOB. GREEN RING: HE IS OPEN.');
    else if (m.grab && m.grab.c.team === 0) hint('grab', 'PRESS A WHEN THE RING CLOSES INTO THE GOLD BAND!');
    else if (m.carrier && m.carrier.team === 0 && m.running2) hint('run', 'HOLD A: TURBO. B: JUKE (PUSH THE STICK SIDEWAYS) OR SPIN. C: HURDLE A DIVER.');
    else if (m.fly && m.side === 0) hint('return', 'RUN UNDER THE BALL TO CATCH IT!');
    else if (m.pass && m.pass.r.team === 1) hint('swat', 'RUN TO THE WHITE SPOT AND PRESS C AS THE BALL COMES DOWN!');
    else if (m.side === 1 && m.mode === 'scrim') hint('tackle', 'YOU ARE THE GORILLA WITH THE ARROW. A: DIVE TACKLE. B: SWITCH GORILLA.'); else hintOn = ''; }
  let hintOn = '';
  function diagram(x, y, w, h, id, def) { // the chalk drawing on a card
    rect(c, x, y, w, h, '#1c6b2a'); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const at = (dx, fy) => [x + 2 + fy / 30 * (w - 4), y + h - 3 - (dx + 7.5) / (def ? 27 : 26) * (h - 4)], [lx, ly] = at(0, 0);
    rect(c, x + 2, ly, w - 4, 1, '#9fd0a0'); const dot = (a, b, col) => rect(c, a - 1, b - 1, 3, 3, col), path = (pts, col) => { for (let k = 0; k < pts.length - 1; k++) { const [a, b] = pts[k], [d, e] = pts[k + 1], n = Math.max(1, Math.abs(d - a), Math.abs(e - b)); for (let j = 0; j <= n; j += 2) rect(c, a + (d - a) * j / n, b + (e - b) * j / n, 2, 2, col); } const [d, e] = pts.at(-1); rect(c, d - 1, e - 1, 4, 4, col); };
    if (def) { for (const [dx, fy] of chalkDef(id)) { const [a, b] = at(dx, fy); text(c, 'X', a - 2, b - 3, id === 'blitz' && dx < 2 && dx > 1 ? RED : WHITE, 1, 'left', null); } for (const fy of [4, 13.2, 16.8, 26, 19.6]) { const [a, b] = at(-.8, fy); dot(a, b, '#7fae84'); } if (id === 'blitz') for (const fy of [11.6, 18.4]) path([at(1.3, fy), at(-4, 15)], RED); }
    else { const k = chalk(id); for (const q of k.paths) path(q.pts.map(([dx, fy]) => at(Math.min(dx, 17), fy)), q.run ? GOLD : q.tag ? KEYCOL[q.tag.toLowerCase()] : '#cfe8d0'); for (const q of k.men) { const [a, b] = at(q.dx, q.y); dot(a, b, q.role === 'qb' ? GOLD : WHITE); } for (const q of k.paths) if (q.tag) { const [a, b] = at(Math.min(q.pts.at(-1)[0], 15), q.pts.at(-1)[1]); text(c, q.tag, clamp(a - 2, x + 1, x + w - 7), clamp(b - 9, y + 1, y + h - 8), WHITE, 1, 'left'); } }
    c.restore(); }
  function talk(x, y, w) { // Pops and what he has to say
    lineT += 1 / 60; const lines = wrap(line.toUpperCase(), w - 50), h = Math.max(34, lines.length * 9 + 17); panel(c, x, y - h, w, h, GREEN, GOLD);
    c.save(); c.beginPath(); c.rect(x + 2, y - h - 14, 40, h + 12); c.clip(); bust(c, x + 22, y - 17, 1, { ...pops, cheese: true, pops: true, talk: (t * 6 & 1) && lineT < 1.6, blink: t % 3 < .12 }); c.restore();
    text(c, 'POPS', x + 46, y - h + 4, GOLD); lines.forEach((s, i) => text(c, s, x + 46, y - h + 14 + i * 9)); return h; }
  function callScreen() {
    const m = match, off = m.side === 0 && ui === 'call', pat = ui === 'pat', wide4 = W >= 340, cols = wide4 ? 4 : 2;
    const cards = pat ? [{ id: 'kick', name: 'KICK IT', about: '1 POINT' }, { id: 'two', name: 'GO FOR TWO', about: '2 POINTS, ONE PLAY' }] : off ? (tab === 'kick' ? KICKS : PLAYS.filter(p => p.tab === tab)) : DEFS;
    const w = Math.min(96, Math.floor((W - 8 - (cols - 1) * 3) / cols)), h = wide4 ? Math.min(66, H - 122) : Math.min(64, Math.floor((H * .42 - 22) / 2)), rows = Math.ceil(cards.length / cols), x0 = Math.round((W - cols * w - (cols - 1) * 3) / 2), y0 = H - rows * (h + 3) - 3, tabsY = y0 - 15;
    rect(c, 0, tabsY - 4, W, H - tabsY + 4, 'rgba(6,10,8,.72)');
    if (off) { const tw = Math.floor((cols * w + (cols - 1) * 3) / 4); TABS.forEach(([id, name], i) => { const x = x0 + i * tw, on = id === tab; panel(c, x, tabsY, tw - 2, 13, on ? GOLD : '#22302a', on ? WHITE : '#6a7a70'); text(c, name, x + tw / 2 - 1, tabsY + 3, on ? INK : WHITE, 1, 'center', on ? null : INK); spots.push({ x, y: tabsY - 3, w: tw - 2, h: 17, tab: true, on, run: () => { tab = id; cursor = 0; band.sfx.tab(); } }); }); }
    else text(c, pat ? 'TOUCHDOWN! ONE POINT OR TWO?' : (textWidth('DEFENSE: PICK ONE, THEN GO TACKLE') > W - 6 ? 'PICK A DEFENSE, THEN TACKLE' : 'DEFENSE: PICK ONE, THEN GO TACKLE'), W / 2, tabsY + 3, pat ? GOLD : '#ff9a7a', 1, 'center');
    const tw = Math.min(250, W - 8); talk(Math.round((W - tw) / 2), tabsY - 6, tw);
    if (m.ticking && t * 3 & 1) text(c, 'CLOCK IS RUNNING!', W / 2, tabsY - 58, RED, textWidth('CLOCK IS RUNNING!', 2) < W ? 2 : 1, 'center');
    cards.forEach((p, i) => { const x = x0 + (i % cols) * (w + 3), y = y0 + (i / cols | 0) * (h + 3), on = i === cursor && !touch, locked = off && tab !== 'kick' && p.level > m.level, dead = off && tab === 'kick' && (p.id === 'fg' && m.fieldGoal > 62 || p.id === 'spike' && !m.ticking && !m.running || p.id === 'timeout' && (!m.timeouts[0] || !(m.ticking || m.running)) || m.try2), dim = locked || dead;
      panel(c, x, y, w, h, dim ? '#26262c' : INK, on ? GOLD : dim ? '#555' : WHITE);
      if (off && tab !== 'kick' || !off && !pat) { diagram(x + 3, y + 3, w - 6, h - 24, p.id, !off); if (locked) { rect(c, x + 3, y + 3, w - 6, h - 24, 'rgba(10,10,14,.78)'); rect(c, x + w / 2 - 5, y + h / 2 - 14, 10, 8, '#999'); rect(c, x + w / 2 - 3, y + h / 2 - 19, 6, 6, '#999'); rect(c, x + w / 2 - 1, y + h / 2 - 17, 2, 4, '#26262c'); } }
      else { const big = p.id === 'fg' ? `${Math.round(m.fieldGoal)} YD` : p.id === 'timeout' ? `${m.timeouts[0]} LEFT` : p.id === 'kick' ? '+1' : p.id === 'two' ? '+2' : p.id === 'punt' ? 'PUNT' : 'SPIKE'; text(c, big, x + w / 2, y + (h - 24) / 2 - 4, dim ? '#777' : GOLD, textWidth(big, 2) < w - 6 ? 2 : 1, 'center'); }
      const nm = wrap(locked ? `WIN ${p.level} GAME${p.level > 1 ? 'S' : ''}` : p.name, w - 4).slice(0, 2); nm.forEach((s, k) => text(c, s, x + w / 2, y + h - (nm.length > 1 ? 20 : 15) + k * 9, dim ? '#888' : on ? GOLD : WHITE, 1, 'center'));
      if (!touch && !dim) text(c, i + 1, x + 3, y + 3, GOLD);
      spots.push({ x, y, w, h, card: true, run: () => { if (dim) { band.sfx.no(); say(locked ? `Win ${p.level} game${p.level > 1 ? 's' : ''} and that page is yours.` : 'Not that one, not now.'); return; } if (i !== cursor && touch) cursor = i; choose(p.id); } }); });
    const cur = cards[cursor]; if (cur && !touch && off && tab !== 'kick' && TIPS[cur.id] && line !== TIPS[cur.id] && lineT > 2.5) say(TIPS[cur.id]);
    if (off && tab !== 'kick' && m.timeouts[0] > 0 && (m.ticking || m.running) && m.twoMin) { const bw = 56, bx = W - bw - 3, by = tabsY - 68; panel(c, bx, by, bw, 13, '#8a2a1a', WHITE); text(c, 'TIME OUT', bx + bw / 2, by + 3, WHITE, 1, 'center'); spots.push({ x: bx, y: by - 3, w: bw, h: 19, run: () => choose('timeout') }); } }
  function meterScreen() { const m = match, k = meter.kind, post = k === 'fg' || k === 'pat', w = Math.min(170, W - 70), x = Math.round((W - w) / 2) - (tall ? 12 : 0), y = H - (tall ? 118 : 84);
    const title = k === 'kickoff' ? (meter.onside ? 'ONSIDE KICK' : 'KICKOFF') : k === 'punt' ? 'PUNT' : k === 'pat' ? 'EXTRA POINT' : `FIELD GOAL - ${Math.round(m.fieldGoal)} YARDS`; panel(c, x - 8, y - 16, w + 16, 58); text(c, title, x + w / 2, y - 11, GOLD, 1, 'center');
    const pw = meter.stage ? meter.power : powerOf(meter.t), need = post ? clamp(((k === 'pat' ? 20 : m.fieldGoal) + (m.snow ? 5 : 0) - 30) / 30, 0, 1) : 0;
    rect(c, x, y, w, 9, '#333'); rect(c, x, y, w * pw, 9, pw > .9 ? GOLD : pw >= need ? '#3fbf4a' : '#b3402a'); if (post) rect(c, x + w * need - 1, y - 2, 2, 13, WHITE); text(c, 'POWER', x + 2, y + 1, WHITE, 1, 'left', INK);
    if (post) { const far = k === 'pat' ? 20 : m.fieldGoal, gap = clamp(.46 - far / 150, .14, .36), mid = -m.wind * (.18 + far / 220); rect(c, x, y + 14, w, 11, '#b3402a'); rect(c, x + w / 2 + (mid - gap) * w / 2, y + 14, gap * w, 11, '#3fbf4a'); rect(c, x + w / 2, y + 12, 1, 15, 'rgba(255,255,255,.4)'); if (meter.stage) { const nx = x + w / 2 + aimOf(meter.t) * (w / 2 - 2); rect(c, nx - 2, y + 11, 5, 17, INK); rect(c, nx - 1, y + 12, 3, 15, WHITE); } }
    else if (meter.stage) { const long = 'NOW AIM: TAP WHEN THE TARGET IS RIGHT'; text(c, textWidth(long) > w + 12 ? 'NOW TAP TO AIM IT' : long, x + w / 2, y + 15, WHITE, 1, 'center'); }
    text(c, meter.stage ? (post ? 'TAP IN THE GREEN!' : '') : 'TAP FOR POWER!', x + w / 2, y + 30, t * 4 & 1 ? WHITE : LIME, 1, 'center');
    const tw = Math.min(250, W - 8); talk(Math.round((W - tw) / 2), y - 22, tw);
    controls(['KICK', '', k === 'kickoff' && meter.stage === 0 ? (meter.onside ? 'DEEP KICK' : 'ONSIDE') : ''], false); }

  // ---------- the locker room: the season board, the playbook and the trophy shelf ----------
  const tile = (x, y, w, h, label, run, col = '#2f7d3f', on = false, small) => { panel(c, x, y, w, h, col, on ? GOLD : WHITE); const k = !small && textWidth(label, 2) < w - 6 && h >= 20 ? 2 : 1; text(c, label, x + w / 2, y + (h - 7 * k) / 2, WHITE, k, 'center'); spots.push({ x, y, w, h, run }); };
  function backdrop() { rect(c, 0, 0, W, H, '#16281e'); for (let y = 0; y < H; y += 12) rect(c, 0, y, W, 1, '#1c3226'); for (let x = 0; x < W; x += 28) { rect(c, x, 0, 2, H, '#122018'); } rect(c, 0, H - 14, W, 14, '#3a2a1c'); rect(c, 0, H - 15, W, 1, GOLD); }
  function hub() { backdrop(); const f = foe(), n = list().length, sideBy = !tall && W >= 380, top0 = W < 320 ? 38 : 6, key = spots.length;
    text(c, pro() ? 'THE LEGENDS LEAGUE' : 'THE SEASON', W / 2, top0, GOLD, textWidth('THE LEGENDS LEAGUE', 2) < W - 120 ? 2 : 1, 'center');
    // the road to the bowl
    const cw = Math.min(46, Math.floor((W - 30) / (n + 1))), bx = Math.round((W - cw * (n + 1)) / 2), by = top0 + 20;
    list().forEach((ti, i) => { const tm = TEAMS[ti], x = bx + i * cw, done = i < sv.round, now = i === sv.round; panel(c, x, by, cw - 3, 24, tm.shirt === '#e9e2c8' ? '#7a5a1a' : tm.shirt, now ? GOLD : done ? LIME : '#667'); text(c, tm.short, x + cw / 2 - 1, by + 4, WHITE, 1, 'center'); text(c, done ? 'WON' : now ? (t * 2 & 1 ? 'NEXT' : '') : i === n - 1 ? 'BOWL' : '', x + cw / 2 - 1, by + 14, done ? LIME : GOLD, 1, 'center'); });
    trophy(c, bx + n * cw + cw / 2 - 2, by + 24, 1, pro() ? '#fff0a0' : GOLD);
    // today's game
    const vy = by + 30, vw = sideBy ? Math.floor(W / 2) - 8 : W - 8, vx = 4, vh = sideBy ? H - vy - 22 : Math.min(84, H * .24); panel(c, vx, vy, vw, vh, '#0e1a14', WHITE);
    c.save(); c.beginPath(); c.rect(vx + 2, vy + 2, vw - 4, vh - 4); c.clip(); const cy = vy + vh / 2 + 4, k = vh > 90 ? 1.8 : 1.2; bust(c, vx + vw * .2, cy, k, { fur: me.fur, skin: me.skin, shirt: PACK.shirt, trim: GOLD, helmet: GOLD, stripe: GREEN }); bust(c, vx + vw * .8, cy, k, { fur: theirs[1].fur, skin: theirs[1].skin, shirt: f.shirt, trim: f.trim, helmet: f.helmet, stripe: f.trim }); c.restore();
    text(c, 'VS', vx + vw / 2, cy - 8, GOLD, 2, 'center'); text(c, sv.round === n - 1 ? (pro() ? 'THE LEGENDS BOWL' : 'THE BANANA BOWL') : `GAME ${sv.round + 1} OF ${n}`, vx + vw / 2, vy + 5, WHITE, 1, 'center'); rect(c, vx + 2, vy + vh - 23, vw - 4, 21, 'rgba(8,20,12,.78)'); text(c, `${f.city} ${f.name}`, vx + vw / 2, vy + vh - 20, WHITE, 1, 'center'); text(c, { wind: 'A WINDY DAY', rain: 'RAIN AND MUD', snow: 'SNOW AT LAMBEAU', clear: 'A FINE DAY' }[f.weather], vx + vw / 2, vy + vh - 11, LIME, 1, 'center');
    // Pops' scouting report, and the doors
    const rx = sideBy ? vx + vw + 6 : 4, rw = sideBy ? W - rx - 4 : W - 8, ry = sideBy ? vy : vy + vh + 4; if ((hubLine += 1 / 60) > 15) hubLine = 0; const tip = f.scout[Math.floor(hubLine / 5) % 3]; if (line !== tip) say(tip);
    const th = talk(rx, ry + Math.max(46, wrap(tip, rw - 50).length * 9 + 17), rw); let y = ry + Math.max(46, th) + 5; const bh = clamp(Math.floor((H - y - 20) / 3) - 3, 15, 26), half = Math.floor((rw - 3) / 2);
    tile(rx, y, rw, bh + 4, 'KICK OFF!', () => { band.sfx.pick(); startGame(); }, '#b3402a', cursor === 0 && !touch); y += bh + 7;
    tile(rx, y, half, bh, 'PLAYBOOK', () => { phase = 'book'; cursor = 0; bookPick = -1; band.sfx.tab(); say('Every page you earn stays in the book.'); }, '#2f7d3f', cursor === 1 && !touch, true); tile(rx + half + 3, y, half, bh, 'TROPHIES', () => { phase = 'shelf'; cursor = 0; band.sfx.tab(); }, '#2f7d3f', cursor === 2 && !touch, true); y += bh + 3;
    if (sv.champ > 0 && y + bh <= H - 16) tile(rx, y, rw, bh, pro() ? 'BACK TO THE SEASON' : 'LEGENDS LEAGUE', () => { const o = sv.other || { round: 0, stars: 0, losses: 0, lost: 0 }; sv.other = { round: sv.round, stars: sv.stars, losses: sv.losses, lost: sv.lost }; sv.league = 1 - sv.league; Object.assign(sv, o); keep(); band.sfx.tab(); hubLine = 0; }, '#6a4a9a', cursor === 3 && !touch, true);
    y += bh + 6; if (H - y > 62) { const r = sv.rec, ph = Math.min(64, H - y - 22); panel(c, rx, y, rw, ph, '#0e1a14', '#667'); trophy(c, rx + 16, y + ph - 8, 1, sv.champ ? GOLD : '#3a3a44'); trophy(c, rx + rw - 16, y + ph - 8, 1, sv.legend ? '#fff0a0' : '#3a3a44'); // the bottom of a tall screen: your records so far
      text(c, 'YOUR RECORDS', rx + rw / 2, y + 5, GOLD, 1, 'center'); text(c, `WINS ${r.wins}   MOST POINTS ${r.points}`, rx + rw / 2, y + 17, WHITE, 1, 'center'); text(c, `LONGEST PLAY ${r.long} YARDS`, rx + rw / 2, y + 27, WHITE, 1, 'center'); if (ph > 50) text(c, `MEDALS ${Object.keys(sv.medals).length} OF ${MEDALS.length}`, rx + rw / 2, y + 37, LIME, 1, 'center'); }
    void key; }
  function shelf() { backdrop(); const top0 = W < 320 ? 38 : 6; text(c, 'TROPHY SHELF', W / 2, top0, GOLD, 2, 'center');
    const sy = top0 + 52; rect(c, 6, sy, W - 12, 4, '#7a4f22'); rect(c, 6, sy + 4, W - 12, 2, '#4a2f14');
    for (let i = 0; i < 2; i++) { const x = W / 2 + (i ? 40 : -40), got = i ? sv.legend : sv.champ; trophy(c, x, sy, 1.6, got ? (i ? '#fff0a0' : GOLD) : '#3a3a44'); text(c, i ? 'LEGENDS' : 'BANANA BOWL', x, sy + 9, got ? WHITE : '#777', 1, 'center'); text(c, got ? `X ${got}` : 'NOT YET', x, sy + 18, got ? LIME : '#777', 1, 'center'); }
    const cols = tall ? 1 : 2, cw = Math.floor((W - 12) / cols), my = sy + 32, rh = clamp(Math.floor((H - my - 62) / Math.ceil(MEDALS.length / cols)), 12, 19);
    MEDALS.forEach(([id, icon, name, how], i) => { const x = 8 + (i % cols) * cw, y = my + (i / cols | 0) * rh, got = sv.medals[id]; oval(c, x + 6, y + 5, 5, 5, INK); oval(c, x + 6, y + 5, 4, 4, got ? GOLD : '#555560'); text(c, got ? icon : '?', x + 4, y + 2, got ? '#6b4a00' : '#999', 1, 'left', null); text(c, name, x + 15, y - 1, got ? WHITE : '#8a8a94'); if (rh >= 17) text(c, textWidth(how) > cw - 18 ? how.slice(0, Math.floor((cw - 18) / 6)) : how, x + 15, y + 8, got ? LIME : '#6a6a74'); });
    const r = sv.rec, ry = H - 58; text(c, `MOST POINTS ${r.points}   LONGEST PLAY ${r.long}`, W / 2, ry, WHITE, 1, 'center'); text(c, `LONGEST KICK ${r.fg}   WINS ${r.wins}`, W / 2, ry + 10, WHITE, 1, 'center');
    tile(Math.round(W / 2 - 40), H - 36, 80, 18, 'BACK', () => { phase = 'hub'; cursor = 0; band.sfx.tab(); }, '#2f7d3f', !touch, true); }
  function book() { backdrop(); const top0 = W < 320 ? 38 : 6; text(c, 'THE PLAYBOOK', W / 2, top0, GOLD, 2, 'center');
    const cols = tall ? 3 : 6, w = Math.min(64, Math.floor((W - 8 - (cols - 1) * 3) / cols)), rows = 12 / cols, hAvail = H - top0 - 20 - (tall ? 106 : 70), h = clamp(Math.floor(hAvail / rows) - 3, 28, 56), x0 = Math.round((W - cols * w - (cols - 1) * 3) / 2), y0 = top0 + 20;
    PLAYS.forEach((p, i) => { const x = x0 + (i % cols) * (w + 3), y = y0 + (i / cols | 0) * (h + 3), locked = p.level > sv.level && !sv.champ, on = i === bookPick; panel(c, x, y, w, h, locked ? '#26262c' : INK, on ? GOLD : locked ? '#555' : WHITE); diagram(x + 3, y + 3, w - 6, h - 15, p.id); if (locked) rect(c, x + 3, y + 3, w - 6, h - 15, 'rgba(10,10,14,.8)');
      const nm = locked ? `WIN ${p.level}` : p.name.split(' ').pop(); text(c, nm, x + w / 2, y + h - 10, locked ? '#888' : WHITE, 1, 'center'); spots.push({ x, y, w, h, key: false, run: () => { bookPick = i; band.sfx.blip(); say(locked ? `Win ${p.level} game${p.level > 1 ? 's' : ''} this season and I will give you that page.` : `${p.name}. ${TIPS[p.id]}`); } }); });
    const tw = Math.min(260, W - 8), ty = y0 + rows * (h + 3) + 2; talk(Math.round((W - tw) / 2), Math.min(H - 40, ty + Math.max(44, wrap(line || '', tw - 50).length * 9 + 17)), tw);
    tile(Math.round(W / 2 - 40), H - 36, 80, 18, 'BACK', () => { phase = 'hub'; cursor = 0; band.sfx.tab(); }, '#2f7d3f', !touch, true); }

  // ---------- one frame ----------
  function update(dt, inp) { const m = match;
    if (ui === 'call' || ui === 'set') { const was = m.clock; m.tick(dt); if (m.ticking && Math.floor(was / 10) !== Math.floor(m.clock / 10)) band.sfx.tick(); if (m.state !== seen) { listen(); return sync(); } }
    if (ui === 'meter' && meter) { meter.t += dt; if (robot) { if (meter.stage === 0 ? powerOf(meter.t) > .9 : meter.kind === 'kickoff' || meter.kind === 'punt' ? true : Math.abs(aimOf(meter.t) + m.wind * (.18 + (meter.kind === 'pat' ? 20 : m.fieldGoal) / 220)) < .06) meterPress('a'); } return; }
    if (ui === 'wait') { if (!queue.length && after && (wait -= dt) <= 0) { banner = null; const go = after; after = null; go(); } return; }
    if (robot && (ui === 'call' || ui === 'pat')) { if ((robot.wait = (robot.wait || 0) + dt) > .25) { robot.wait = 0; const id = ui === 'pat' ? 'kick' : m.side === 0 ? robot.pickPlay(m) : robot.pickDef(m); if (!m.call(id)) m.call(m.down === 4 ? 'punt' : 'dive'); listen(); sync(); } return; }
    if (ui === 'live' || ui === 'set') { const sx = clamp((inp?.steer || 0) + thumb.x, -1, 1), sy = clamp(thumb.y - (inp?.lift || 0), -1, 1), stick = tall ? { x: -sy, y: sx } : { x: sx, y: sy }; // sx: right on the screen, sy: down the screen
      acc += dt; let n = 0; while (acc >= 1 / 60 && n++ < 6) { acc -= 1 / 60; m.step(1 / 60, robot ? robot.drive(m, 1 / 60) : stick); listen(); if (m.state !== seen) { acc = 0; sync(); break; } } } }
  function frame(dt, inp) {
    dt = Math.min(dt, .1); if (front) return front.frame(Math.min(dt, .05), el.game.querySelector('#gcard').getBoundingClientRect().top || innerHeight * .55); t += dt; spots = []; btns = []; band.tick();
    if (popT > 0) popT -= dt; if (shake > 0) shake -= dt; if (flashT > 0) flashT -= dt; if (tickT > 0) tickT -= dt; if (hopT > 0) hopT -= dt;
    if (phase === 'hub' || phase === 'card' && !match) return hub(); if (phase === 'shelf') return shelf(); if (phase === 'book') return book(); if (!match) return;
    const m = match, paused = phase === 'card'; paintField();
    if (!paused && !queue.length) update(dt, inp); else if (!paused && queue.length && ui === 'wait') { /* a close-up is showing: the game holds its breath */ }
    hype += ((m.state === 'live' ? .8 : .3) - hype) * dt; rect(c, 0, 0, W, H, '#1d1830'); world(dt); bars();
    if (!queue.length && !paused) {
      if (ui === 'call' || ui === 'pat') callScreen();
      if (ui === 'meter' && meter) meterScreen();
      if (ui === 'set') { controls(m.labels(), false); if (m.side === 0) { const tw = Math.min(250, W - 8); if (line && !pro()) talk(Math.round((W - tw) / 2), H - (tall ? 110 : 62), Math.min(tw, W - (tall ? 8 : 150))); text(c, m.play.name, W / 2, W < 320 ? 60 : 40, GOLD, 1, 'center'); if (m.ticking && t * 3 & 1) text(c, 'CLOCK IS RUNNING!', W / 2, (W < 320 ? 60 : 40) + 12, RED, 1, 'center'); } else text(c, m.setT > m.cadence - .5 ? 'HUT! HUT!' : 'HUT!', W / 2, H * .24, WHITE, 2, 'center'); }
      if (ui === 'live') liveHud();
      if (banner?.big) { const k = textWidth(banner.big, 2) < W - 16 ? 2 : 1, w = Math.min(W - 4, Math.max(textWidth(banner.big, k), textWidth(banner.small || '')) + 20), y = Math.round(H * .34); panel(c, (W - w) / 2, y, w, banner.small ? 38 : 26); text(c, banner.big, W / 2, y + 7, banner.color, k, 'center'); if (banner.small) text(c, banner.small, W / 2, y + 26, WHITE, 1, 'center'); }
      else if (popT > 0) text(c, pop, W / 2, H * .34 - (calm ? 0 : Math.max(0, popT - 1) * 30), popCol, textWidth(pop, 2) < W - 8 ? 2 : 1, 'center'); }
    if (flashT > 0) rect(c, 0, 0, W, H, `rgba(255,255,255,${flashT * 1.6})`);
    if (queue.length) { const s = queue[0]; if (s.t === undefined) { s.t = 0; SCENES[s.kind]?.sound?.(band); } s.t += dt; showScene(c, s, { W, H, t, calm, me, pops, folk, foe: foe(), PACK, villain: theirs[1], m, sv }); if (s.t >= s.secs) { queue.shift(); s.done?.(); } }
  }

  resize(); addEventListener('resize', resize);
  el.stars.textContent = 'Packers'; el.tries.textContent = ''; el.tries.style.display = 'none'; el.bar.style.width = '0%';
  return { get scene() { return front?.scene || scene; }, get camera() { return front?.camera || camera; }, frame, resize: a => { camera.aspect = a; camera.updateProjectionMatrix(); resize(); }, stick: '',
    intro: ['Pops’ Packers Football', 'I am Pops, and I bleed green and gold! You are the Green Bay Packers. Call the plays, run, throw, tackle and kick. Win three games to take home the Banana Bowl. Go Pack Go!'],
    go() { retro(); band.play('locker'); if (next === 'first') band.jingle('td'); next = 'on'; phase = 'hub'; cursor = 0; match = null; ui = ''; queue = []; hubLine = 0; }, point() {}, key,
    get state() { return { phase, ui, match, queue, tall, W, H, sv, meter, spots, btns, tab, px }; },
    test: { robot: (skill = .6, smart = true) => { robot = skill === null ? null : new Bot(smart, Math.random, skill); }, start: () => startGame(), skip: () => { for (const s of queue) s.t = s.secs; }, press: pressBtn, release: releaseBtn, choose, set: o => Object.assign(sv, o) },
    dispose() { gone = true; band.dispose(); front?.dispose(); front = null; el.tries.style.display = ''; removeEventListener('resize', resize); removeEventListener('blur', keysUp); removeEventListener('keyup', keyUp); root.remove(); css.remove(); clearSprites(); fieldA = fieldB = null; keep(); } };
}
