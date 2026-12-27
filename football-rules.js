// Vincenzo's World: the rules of Pops' Packers football. No drawing here. Seven gorillas a side, a playbook, defenses, kicks, a clock and three visiting teams with habits.
// x runs down the field in yards (goal lines at 0 and 100), y runs across it (0 to 30). The Packers (team 0) always go toward 100, the visitors (team 1) toward 0.
// Nothing here looks at what the player picked or pressed to decide what the visitors do: their calls come from their own habits and the down, the distance, the score and the clock.
export const WIDE = 30, HALF = 300, RATE = 3, DRIVES = 3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), sign = v => v < 0 ? -1 : 1;
const fwd = team => team ? -1 : 1, goal = team => team ? 0 : 100; // which way a team runs, and the goal line it runs at

// ---------- the playbook. tab: where the card lives. level: how many wins it takes to earn the page ----------
export const PLAYS = [
  { id: 'dive', name: 'BANANA DIVE', tab: 'run', kind: 'run', form: 'i', about: 'RUN UP THE MIDDLE', level: 0 },
  { id: 'sweep', name: 'CHEESE SWEEP', tab: 'run', kind: 'run', form: 'i', about: 'RUN AROUND THE END', level: 0 },
  { id: 'sneak', name: 'GORILLA SNEAK', tab: 'run', kind: 'run', form: 'i', about: 'PUSH FOR ONE YARD', level: 0 },
  { id: 'draw', name: 'LAMBEAU DRAW', tab: 'run', kind: 'run', form: 'gun', about: 'FAKE A PASS, THEN RUN', level: 1 },
  { id: 'slant', name: 'TUNDRA SLANT', tab: 'pass', kind: 'pass', form: 'gun', about: 'QUICK SHORT PASS', level: 0 },
  { id: 'curls', name: 'CHEESE CURLS', tab: 'pass', kind: 'pass', form: 'gun', about: 'RUN, STOP AND TURN', level: 0 },
  { id: 'screen', name: 'BANANA SCREEN', tab: 'pass', kind: 'pass', form: 'gun', about: 'LET THEM RUSH, THEN DUMP IT', level: 0 },
  { id: 'bomb', name: 'BIG BOMB', tab: 'pass', kind: 'pass', form: 'gun', about: 'LONG DEEP PASS', level: 0 },
  { id: 'fake', name: 'FAKE AND FIRE', tab: 'trick', kind: 'pass', form: 'i', about: 'FAKE THE RUN, THROW DEEP', level: 1 },
  { id: 'reverse', name: 'SNEAKY REVERSE', tab: 'trick', kind: 'run', form: 'i', about: 'RUN ONE WAY, HAND IT BACK', level: 2 },
  { id: 'flea', name: 'FLEA FLICKER', tab: 'trick', kind: 'pass', form: 'i', about: 'HAND OFF, TOSS BACK, BOMB', level: 2 },
  { id: 'option', name: 'PITCH OPTION', tab: 'trick', kind: 'run', form: 'i', about: 'KEEP IT OR PITCH IT', level: 3 },
];
export const TABS = [['run', 'RUN'], ['pass', 'PASS'], ['trick', 'TRICK'], ['kick', 'KICK']];
export const KICKS = [{ id: 'punt', name: 'PUNT', about: 'KICK IT AWAY' }, { id: 'fg', name: 'FIELD GOAL', about: '3 POINTS' }, { id: 'spike', name: 'SPIKE', about: 'STOP THE CLOCK' }, { id: 'timeout', name: 'TIME OUT', about: 'STOP THE CLOCK' }];
export const DEFS = [
  { id: 'stack', name: 'CHEESE WALL', about: 'STUFF THE RUN', good: 'RUNS AND SNEAKS', bad: 'DEEP PASSES' },
  { id: 'zone', name: 'TUNDRA ZONE', about: 'WATCH EVERYTHING', good: 'SHORT PASSES, OPTIONS', bad: 'NOTHING MUCH' },
  { id: 'deep', name: 'DEEP FREEZE', about: 'NOTHING OVER THE TOP', good: 'BOMBS', bad: 'RUNS AND SCREENS' },
  { id: 'blitz', name: 'PACK ATTACK', about: 'EVERYBODY RUSH!', good: 'SLOW PLAYS, SACKS', bad: 'SCREENS, SLANTS' },
];
// where everybody stands: [yards behind the line, y]. Roles: qb rb l1 l2 wa wb te
const FORMS = { i: { qb: [-2.2, 15], rb: [-6, 15], l1: [-.7, 13.2], l2: [-.7, 16.8], wa: [-.7, 4], wb: [-.7, 26], te: [-.7, 19.6] },
  gun: { qb: [-5, 15], rb: [-5, 12.4], l1: [-.7, 13.2], l2: [-.7, 16.8], wa: [-.7, 3.2], wb: [-.7, 26.8], te: [-1.2, 22] } };
const SPEED = { qb: 6, rb: 7, l1: 4.6, l2: 4.6, wa: 7.4, wb: 7.4, te: 6.6, r1: 5.2, r2: 5.2, lb1: 7, lb2: 7, cb1: 7.6, cb2: 7.6, fs: 7.6 };
// how each play works. routes: [yards past the line, y]. tg: who the A, B and C buttons throw to. give: [when, to whom]. t0: when a computer quarterback first looks
const BOOK = {
  dive: { give: [[.45, 'rb']], hole: 15, show: .45 },
  sweep: { give: [[.28, 'rb']], hole: 25.5, show: .28 },
  sneak: { hole: 15, show: 0 },
  draw: { give: [[.95, 'rb']], hole: 15, show: .95, look: true, routes: { wa: [[22, 3]], wb: [[22, 27]], te: [[12, 23]] } },
  slant: { t0: .7, routes: { wa: [[3, 3.2], [12, 13]], wb: [[3, 26.8], [11, 17]], te: [[3, 22], [5, 27]] }, tg: ['wa', 'wb', 'te'], block: ['rb'] },
  curls: { t0: 1.3, routes: { wa: [[10, 3.2], [8.4, 5]], wb: [[10, 26.8], [8.4, 25]], te: [[7, 21], [6, 19]], rb: [[0, 8], [3, 4.5]] }, tg: ['wa', 'wb', 'te'] },
  screen: { t0: 1.15, routes: { rb: [[-3.5, 20], [-2.5, 24.5]], wa: [[18, 3.5]], te: [[3, 22], [8, 14]] }, tg: ['rb', 'wa', 'te'], release: .9, block: ['wb'] },
  bomb: { t0: 1.8, routes: { wa: [[12, 3], [44, 7]], wb: [[13, 27], [42, 19]], te: [[7, 22], [8, 27.5]] }, tg: ['wa', 'wb', 'te'], block: ['rb'] },
  fake: { t0: 1.5, fake: [.4, .8], show: .4, routes: { wa: [[11, 4], [38, 13]], te: [[4, 19.6], [13, 26]], wb: [[7, 26], [12, 16], [17, 7]] }, tg: ['wa', 'te', 'wb'], block: ['rb'] },
  flea: { t0: 2, give: [[.45, 'rb'], [1.25, 'qb']], fake: [.45, 1.25], show: .45, routes: { wa: [[9, 4], [46, 6]], wb: [[9, 26], [44, 20]] }, tg: ['wa', 'wb', 'rb'], block: ['te'] },
  reverse: { give: [[.4, 'rb'], [.95, 'wb']], hole: 3.5, show: .4 },
  option: { hole: 24.5, show: .2 },
};
// where the defense stands: lb [depth, y of one, y of the other], cb depth in front of his receiver, fs [depth, y]. react: how long before they believe a run. bite: how long a fake fools them
const SHAPES = {
  stack: { lb: [1.6, 10.8, 19.2], cb: 2.2, fs: [5, 15], cush: -.5, react: [.2, .5], bite: [.9, 1.2] },
  zone: { lb: [5, 9.5, 20.5], cb: 5, fs: [13, 15], cush: 3.4, react: [.45, 1], bite: [.45, .3] },
  deep: { lb: [7, 10, 20], cb: 9.5, fs: [18, 15], cush: 7, react: [.7, 1.4], bite: [.2, 0] },
  blitz: { lb: [1.3, 11.6, 18.4], cb: 2.6, fs: [7, 21], cush: -.5, react: [0, .6], bite: [0, .8] },
  robber: { lb: [4.5, 11, 19], cb: 3.6, fs: [9, 10], cush: 1.5, react: [.4, .8], bite: [.5, .6] },
};

// ---------- the visitors. off and def return a play from their habits; w picks from a weighted list with the match's own dice ----------
const w = (m, table) => { const all = Object.entries(table).filter(e => e[1] > 0), sum = all.reduce((s, e) => s + e[1], 0); let r = m.rnd() * sum; for (const [k, v] of all) if ((r -= v) < 0) return k; return all[0][0]; };
const late = m => m.half === 2 && m.clock <= 120, lead = m => m.score[1] - m.score[0];
export const TEAMS = [
  { city: 'WINDY CITY', name: 'GRIZZLIES', short: 'GRZ', shirt: '#1b2a57', trim: '#e8701a', helmet: '#1b2a57', weather: 'wind', power: true, bigLine: true, bite: .4, fgRange: 42,
    scout: ['THEY BLITZ WHEN YOU NEED 6 YARDS OR MORE. THROW THE SCREEN OR THE SLANT!', 'THEY RUN, RUN, RUN. BUILD A CHEESE WALL.', 'THEIR BIG BACK SHAKES OFF HITS FROM THE SIDE. MEET HIM HEAD ON, OR DIVE.'],
    off(m) { const g = m.toGo, d = m.down; if (late(m) && lead(m) < 0) return w(m, { curls: 5, slant: 4, sweep: 1 }); if (g <= 1) return w(m, { sneak: 5, dive: 5 }); if (d === 1) return w(m, { dive: 6, sweep: 4 }); if (g >= 7) return w(m, { curls: 4, sweep: 4, slant: 2 }); return w(m, { dive: 5, sweep: 4, curls: 1 }); },
    def(m) { const g = m.toGo; if (m.down > 1 && g >= 6) return w(m, { blitz: 8, zone: 2 }); if (g <= 2) return 'stack'; return w(m, { stack: 6, zone: 3, blitz: 1 }); } },
  { city: 'NORTHWOODS', name: 'LONGSHIPS', short: 'LNG', shirt: '#5b2a86', trim: '#f2f2f2', helmet: '#5b2a86', weather: 'rain', bite: 0, fgRange: 46, slowRead: .35, fastWide: true,
    scout: ['THEY THROW DEEP ON FIRST DOWN. FREEZE THEM DEEP, OR SEND THE PACK ATTACK!', 'THEIR DEFENSE SITS WAY BACK. RUN IT AND THROW SHORT ALL DAY.', 'THE BALL IS WET. LET GO OF TURBO BEFORE YOU GET HIT!'],
    off(m) { const g = m.toGo, d = m.down; if (g <= 2) return w(m, { draw: 5, slant: 4, dive: 2 }); if (100 - m.gained <= 18) return w(m, { slant: 4, fake: 3, draw: 2, curls: 2 }); if (d === 1) return w(m, { bomb: 6, fake: 2, curls: 2 }); if (d === 2) return w(m, { curls: 4, slant: 3, bomb: 2, draw: 1 }); return w(m, { bomb: 4, curls: 4, screen: 2 }); },
    def(m) { if (100 - m.gained <= 15) return w(m, { zone: 6, stack: 4 }); if (m.toGo <= 2) return w(m, { zone: 6, stack: 3, deep: 1 }); return w(m, { deep: 6, zone: 4 }); } },
  { city: 'CACTUS', name: 'RATTLERS', short: 'RAT', shirt: '#b3202a', trim: '#111111', helmet: '#22222a', weather: 'snow', shifty: true, divers: true, scrambles: true, bite: .1, fgRange: 40,
    scout: ['THEY RUN THE OPTION. THE TUNDRA ZONE KEEPS A MAN ON THE PITCH.', 'THEIR SAFETY SNAKES YOUR A RECEIVER. THROW TO B OR C, OR FLIP THE PLAY.', 'THEY DIVE AT YOUR LEGS. HURDLE RIGHT OVER THEM!'],
    off(m) { const g = m.toGo, d = m.down; if (late(m) && lead(m) < 0) return w(m, { slant: 5, curls: 3, option: 2 }); if (g <= 2) return w(m, { option: 5, sneak: 3, dive: 2 }); if (d === 3 && g >= 7) return w(m, { slant: 5, screen: 3, option: 2 }); return w(m, { option: 5, sweep: 2, fake: 1, slant: 2 }); },
    def(m) { if (m.toGo <= 1) return 'stack'; return w(m, { robber: 6, blitz: 3, stack: 1 }); } },
  // the last team of the Legends League: they play like a different team in each half
  { city: 'TITLETOWN', name: 'LEGENDS', short: 'LEG', shirt: '#e9e2c8', trim: '#7a5a1a', helmet: '#c9a23a', weather: 'snow', power: true, shifty: true, divers: true, bigLine: true, fastWide: true, bite: .2, fgRange: 48,
    scout: ['FIRST HALF: THEY BLITZ LIKE GRIZZLIES AND BOMB LIKE LONGSHIPS.', 'SECOND HALF: THEY RUN THE OPTION AND SNAKE YOUR A RECEIVER.', 'USE EVERYTHING YOU KNOW, KID.'],
    off(m) { return TEAMS[m.half === 1 ? 1 : 2].off(m); }, def(m) { return TEAMS[m.half === 1 ? 0 : 2].def(m); } },
];
export const SEASON = [0, 1, 2], LEGENDS = [0, 1, 2, 3];

export class Match {
  constructor(o = {}) {
    this.foe = o.foe || TEAMS[0]; this.rnd = o.rnd || Math.random; this.pro = !!o.pro; this.weather = o.weather || this.foe.weather || 'clear'; this.level = o.level ?? 9;
    this.wind = (this.weather === 'wind' ? .75 : this.weather === 'snow' ? .3 : .12) * (this.rnd() < .5 ? -1 : 1); // blows across the field; kicks and lobs drift with it
    this.score = [0, 0]; this.half = 1; this.clock = HALF; this.timeouts = [2, 2]; this.events = []; this.players = []; this.ball = { x: 35, y: 15, h: 0 }; this.stam = 1; this.t = 0; this.los = 35; this.first = 45; this.down = 1; this.side = 0; this.ot = [0, 0];
    this.stats = { rush: 0, pass: 0, comp: 0, att: 0, sacks: 0, picks: 0, tds: 0, long: 0, fgLong: 0, ret: 0, breaks: 0, fakes: 0, hurdles: 0, firsts: 0, lostBall: 0, foeRun: 0, foePass: 0, foeBlitz: 0, foeDeep: 0, foeYards: 0, plays: 0 };
    this.kickoffBy(1);
  }
  emit(kind, more) { this.events.push({ kind, ...more }); }
  get dir() { return fwd(this.side); }
  get gained() { return this.side ? 100 - this.los : this.los; } // yards from the offense's own goal line
  get toGo() { return Math.max(0, (this.first - this.los) * this.dir); }
  get goalToGo() { return this.side ? this.first <= 0 : this.first >= 100; }
  get fieldGoal() { return 100 - this.gained + 17; }
  get snow() { return this.weather === 'snow'; }
  get twoMin() { return this.half < 3 && this.clock <= 120; }
  book(level = this.level) { return PLAYS.filter(p => p.level <= level); }
  of(team) { return this.players.filter(p => p.team === team); }
  open(r, at = r) { let best = 9; for (const p of this.players) if (p.team !== r.team && p.stun <= 0) best = Math.min(best, dist(p, at)); return best; }

  // ---------- whose ball: kickoffs, drives, downs, halves ----------
  kickoffBy(team) { this.kicker = team; this.side = 1 - team; this.state = 'kickoff'; this.mode = 'kick'; this.try2 = false; this.running = false; this.ticking = false; this.spot(team ? 65 : 35); this.emit('kickoff', { mine: team === 0 }); }
  spot(x) { // everybody stands around for a kick
    const k = this.kicker, d = fwd(k); this.players = []; const P = (team, role, px, y) => this.players.push(this.man(team, role, px, y, team === k ? d : -d));
    for (let i = 0; i < 7; i++) P(k, i === 3 ? 'k' : i < 3 ? 'lb' + (i % 2 + 1) : 'cb' + (i % 2 + 1), x - (i === 3 ? 3 : 1) * d, 3 + i * 4);
    P(1 - k, 'rb', x + 52 * d, 15); for (let i = 0; i < 6; i++) P(1 - k, i < 4 ? 'l1' : 'te', x + (i < 4 ? 14 : 30) * d, i < 4 ? 4.5 + i * 7 : 9 + (i - 4) * 12);
    this.players.forEach((p, i) => { p.num = [52, 56, 91, 4, 36, 21, 23, 28, 63, 74, 66, 71, 85, 87][i]; });
    this.carrier = null; this.pass = null; this.grab = null; this.loose = null; this.fly = null; this.user = null; this.ball = { x, y: 15, h: 0 }; this.returner = this.players[7]; this.play = { id: 'kick', kind: 'kick' }; this.targets = [];
  }
  man(team, role, x, y, face) { return { team, role, x, y, vx: 0, vy: 0, speed: SPEED[role] || (role === 'k' ? 5 : 6.4), stun: 0, hold: 0, engaged: null, step: 0, face, lunge: 0, cool: 0, juke: 0, air: 0, pose: '', poseT: 0, mx: x, my: y, num: 0 }; }
  // the kicker's foot: power 0 to 1, aim -1 to 1 (left and right of where he looks). With nothing given the visitors kick, by their own rule
  kick(power, aim = 0, onside = false) {
    const st = this.state === 'meter' ? this.meter.kind : this.state; if (!['kickoff', 'punt', 'fg', 'pat'].includes(st)) return; const auto = power === undefined;
    if (st === 'fg' || st === 'pat') { const far = st === 'pat' ? 20 : this.fieldGoal, reach = 30 + power * 30 - (this.snow ? 5 : 0), off = aim + this.wind * (.18 + far / 220), gap = clamp(.46 - far / 150, .14, .36), good = reach >= far && Math.abs(off) <= gap;
      this.emit('boot', { fg: true }); return this.kicked(st, good, far, reach < far ? 'SHORT' : off > 0 ? 'WIDE RIGHT' : 'WIDE LEFT'); }
    const k = this.kicker = st === 'punt' ? this.side : this.kicker, d = fwd(k);
    if (st === 'punt') this.spotPunt();
    if (auto) { power = .7 + this.rnd() * .2; aim = (this.rnd() - .5) * .9; onside = st === 'kickoff' && this.half === 2 && this.clock < 70 && this.score[k] < this.score[1 - k]; }
    const from = { x: this.ball.x, y: this.ball.y }, far = onside ? 13 : st === 'punt' ? (26 + power * 26) * (this.snow ? .9 : 1) : 38 + power * 30, time = onside ? 1.1 : 1.9 + power * 1.3;
    const to = { x: from.x + far * d, y: 15 + aim * 13 + this.wind * (onside ? 0 : 5) * time / 3 };
    this.fly = { from, to, t: 0, time, kind: st, onside, high: onside ? 1 : 9 }; this.state = 'live'; this.mode = 'kick'; this.t = 0; this.carrier = null; this.side = 1 - k; this.user = k === 0 ? this.nearest(0, to) : null; this.meter = null; this.clockOn = false;
    this.emit('boot', { mine: k === 0, onside, punt: st === 'punt' });
  }
  spotPunt() { const k = this.side, d = fwd(k), L = this.los, own = this.of(k), other = this.of(1 - k); // the punter drops back, their best returner goes deep
    own.forEach((p, i) => { p.x = L - (i === 0 ? 11 : .8) * d; p.y = i === 0 ? 15 : 3 + i * 4; p.role = i === 0 ? 'k' : p.role; p.engaged = null; p.stun = 0; }); other.forEach((p, i) => { p.x = L + (i === 0 ? 40 : 1.2 + (i % 2) * 5) * d; p.y = i === 0 ? 15 : 3 + i * 4; p.engaged = null; p.stun = 0; p.role = i === 0 ? 'rb' : p.role; p.speed = i === 0 ? 7.2 : p.speed; });
    this.returner = other[0]; this.ball = { x: own[0].x, y: 15, h: 0 }; this.carrier = null; this.pass = null; this.play = { id: 'kick', kind: 'kick' }; this.targets = []; }
  kicked(kind, good, far, why) { const s = this.side; this.state = 'dead';
    if (kind === 'pat') { if (good) this.score[s] += 1; this.emit('kick', { good, mine: s === 0, extra: true }); this.result = { text: good ? 'EXTRA POINT IS GOOD!' : 'NO GOOD!', note: good ? '' : why, kick: good ? 'good' : 'miss', by: s }; this.after = () => this.afterScore(s); return; }
    if (good) { this.score[s] += 3; if (s === 0) this.stats.fgLong = Math.max(this.stats.fgLong, Math.round(far)); }
    this.emit('kick', { good, mine: s === 0, far }); this.result = { text: good ? 'FIELD GOAL IS GOOD!' : 'NO GOOD!', note: good ? `${Math.round(far)} YARDS` : why, kick: good ? 'good' : 'miss', by: s };
    const own = Math.max(20, 100 - this.gained); this.after = () => good ? this.afterScore(s) : this.give(1 - s, own); }
  afterScore(team) { if (this.half === 3) return this.give(1 - team); this.endCheck(() => this.kickoffBy(team)); }
  // the ball goes to a team at a spot (yards from their own goal line), or in overtime to the next turn
  give(team, own) {
    if (this.half === 3) { this.ot[this.otSide]++; if (this.ot[0] === this.ot[1]) { if (this.score[0] !== this.score[1]) return this.finish(); this.emit('extra'); } this.otSide = 1 - this.otSide; return this.drive(this.otSide, 75); }
    this.endCheck(() => this.drive(team, clamp(own, 1, 99)));
  }
  endCheck(then) { if (this.half < 3 && this.clock <= 0) return this.endHalf(); then(); }
  endHalf() { this.ticking = this.running = false; if (this.half === 1) { this.state = 'half'; this.emit('half'); return; } if (this.score[0] !== this.score[1]) return this.finish(); this.half = 3; this.clock = 0; this.ot = [0, 0]; this.otSide = 0; this.emit('overtime'); this.drive(0, 75); }
  secondHalf() { if (this.state !== 'half') return; this.half = 2; this.clock = HALF; this.timeouts = [2, 2]; this.warned = false; this.stam = 1; this.kickoffBy(0); }
  finish() { this.state = 'over'; this.ticking = false; this.emit('final'); }
  drive(side, own) { this.side = side; this.los = side ? 100 - own : own; this.chains(); this.running = false; this.emit('drive', { side }); this.huddle(); }
  chains() { this.down = 1; this.first = clamp(this.los + 10 * this.dir, 0, 100); }
  // get ready for the next play. The clock runs off here, and the visitors decide here, before the player has picked anything
  huddle() {
    this.state = 'pick'; this.mode = 'scrim'; this.meter = null; this.ticking = false; this.stam = Math.min(1, this.stam + .3);
    if (this.half < 3 && this.running && !this.try2) { const mine = this.side === 0, before = this.clock;
      if (mine && this.twoMin) this.ticking = true; // the last two minutes: the clock runs while you choose
      else { this.clock -= mine ? 22 : this.score[1] >= this.score[0] ? 26 : this.twoMin ? 9 : 20; if (before > 120 && this.clock <= 120) this.clock = 120; }
      if (this.clock <= 0) { this.clock = 0; return this.endHalf(); } }
    if (this.half < 3 && this.clock <= 120 && !this.warned) { this.warned = true; this.running = this.ticking = false; this.emit('twomin'); }
    this.lineUp(null);
    if (this.side === 1) { const f = this.foe, far = this.fieldGoal, range = (f.fgRange || 42) - (this.snow ? 5 : 0), behind = this.score[1] < this.score[0];
      this.foePlan = this.try2 ? 'dive' : this.down < 4 ? (this.half < 3 && this.clock <= 12 && far <= range ? 'fg' : f.off(this)) : far <= range && !(late(this) && this.score[0] - this.score[1] > 3) ? 'fg' : this.toGo <= 1.5 && this.gained > 45 || behind && late(this) || this.half === 3 ? f.off(this) : 'punt'; }
    else this.foeDef = this.foe.def(this);
  }
  tick(dt) { if (!this.ticking || this.state !== 'pick' && this.state !== 'set') return; this.clock -= dt * RATE; if (this.clock <= 0) { this.clock = 0; this.emit('horn'); this.endHalf(); } }
  timeout() { if (this.state !== 'pick' && this.state !== 'set' || this.timeouts[0] <= 0 || this.half === 3 || !(this.ticking || this.running)) return false; this.timeouts[0]--; this.ticking = this.running = false; this.emit('timeout'); return true; }

  // ---------- the call ----------
  // on offense: a play, or punt, fg, spike, kick (extra point), two. On defense: a defense. When the visitors are about to kick, anything at all
  call(id, flip = false) {
    if (this.state === 'pat') { if (id === 'two') { this.try2 = true; this.side = 0; this.los = 97; this.first = 100; this.down = 4; this.running = false; this.huddle(); return true; } this.state = 'meter'; this.meter = { kind: 'pat' }; this.ball = { x: 85, y: 15, h: 0 }; return true; }
    if (this.state !== 'pick') return false;
    if (this.side === 0) {
      if (id === 'timeout') return this.timeout();
      if (id === 'punt' || id === 'fg') { if (this.try2 || id === 'fg' && this.fieldGoal > 62) return false; this.ticking = false; this.state = 'meter'; this.meter = { kind: id }; if (id === 'punt') this.spotPunt(); return true; }
      if (id === 'spike') { if (!this.ticking && !this.running) return false; this.ticking = this.running = false; this.clock = Math.max(0, this.clock - 3); this.state = 'dead'; this.result = { text: 'SPIKE!', note: 'THE CLOCK STOPS' }; this.emit('spike'); this.after = () => this.nextDown(); return true; }
      const play = this.book().find(p => p.id === id); if (!play) return false; this.set(play, this.foeDef, flip); return true;
    }
    if (this.foePlan === 'punt') { this.state = 'punt'; this.kick(); return true; }
    if (this.foePlan === 'fg') { const far = this.fieldGoal; this.emit('boot', { fg: true }); this.kicked('fg', true, far); return true; }
    this.set(PLAYS.find(p => p.id === this.foePlan), DEFS.find(d => d.id === id) ? id : 'zone', this.rnd() < .5); return true;
  }
  set(play, def, flip) { this.play = play; this.def = def; this.flip = flip; this.lineUp(play, def, flip); this.state = 'set'; this.setT = 0; this.cadence = 1.5 + this.rnd() * 1.2; this.audibles = 0; this.emit('set'); }
  audible(id) { if (this.state !== 'set' || this.side !== 0) return false; const play = this.book().find(p => p.id === id); if (!play) return false; this.play = play; this.lineUp(play, this.def, this.flip); this.audibles++; this.emit('audible'); return true; }
  flipIt() { if (this.state !== 'set' || this.side !== 0) return false; this.flip = !this.flip; this.lineUp(this.play, this.def, this.flip); this.emit('audible'); return true; }
  lineUp(play, def = 'zone', flip = false) {
    const d = this.dir, L = this.los, o = this.side, F = FORMS[play?.form || 'i'], S = SHAPES[def] || SHAPES.zone, fy = y => flip ? WIDE - y : y; this.players = []; const R = this.R = {};
    const P = (team, role, dx, y) => { const p = this.man(team, role, L + dx * d, clamp(y, 1, WIDE - 1), team === o ? d : -d); this.players.push(p); R[role] = p; return p; };
    for (const role of ['qb', 'rb', 'l1', 'l2', 'wa', 'wb', 'te']) P(o, role, F[role][0], fy(F[role][1]));
    P(1 - o, 'r1', .8, 13.2); P(1 - o, 'r2', .8, 16.8); P(1 - o, 'lb1', S.lb[0], fy(S.lb[1])); P(1 - o, 'lb2', S.lb[0], fy(S.lb[2])); P(1 - o, 'cb1', S.cb, R.wa.y); P(1 - o, 'cb2', S.cb, R.wb.y);
    P(1 - o, 'fs', S.fs[0], def === 'robber' ? (R.wa.y + 15) / 2 : def === 'blitz' ? R.te.y : S.fs[1]);
    this.players.forEach((p, i) => { p.num = [12, 28, 63, 74, 87, 80, 85, 91, 97, 52, 56, 21, 23, 36][i]; });
    this.ball = { x: L, y: 15, h: 0 }; this.carrier = null; this.pass = null; this.grab = null; this.loose = null; this.fly = null; this.user = null; this.ran = false; this.mode = 'scrim'; this.targets = []; this.t = 0;
    if (o === 1 && this.foe.fastWide) R.wa.speed = R.wb.speed = 7.9; // the Longships' receivers fly
    if (o === 1 && play) this.user = R[play.kind === 'run' ? 'lb1' : 'fs'];
  }
  snap() {
    if (this.state !== 'set') return; const play = this.play, B = this.B = BOOK[play.id], R = this.R, d = this.dir, S = SHAPES[this.def], fy = y => this.flip ? WIDE - y : y;
    this.state = 'live'; this.t = 0; this.ticking = false; this.clockOn = this.half < 3 && !this.try2; this.gives = (B.give || []).slice(); this.hole = B.hole !== undefined ? fy(B.hole) : 15; this.ran = false; this.breaks = 0; this.turbo = false; this.jukeT = this.spinT = this.airT = this.coolJ = this.coolH = this.slow = 0; this.charge = null; this.pitched = false; this.thrown = false; this.reads = 0; this.gave = 0; this.decoy = null;
    for (const p of this.players) { p.route = null; p.job = ''; p.spent = false; p.engaged = null; p.broke = false; }
    for (const [role, pts] of Object.entries(B.routes || {})) this.route(R[role], pts.map(([dx, y]) => ({ x: this.los + dx * d, y: fy(y) })));
    for (const role of B.block || []) R[role].job = 'block';
    this.targets = (B.tg || []).map(r => R[r]); this.carrier = R.qb; this.throwFrom = B.fake ? B.fake[1] + .15 : .2;
    // the defense's jobs
    const jobs = { stack: ['fill', 'fill', 'man', 'man', 'fill'], zone: ['zone', 'zone', 'man', 'man', 'deep'], deep: ['zone', 'zone', 'deepman', 'deepman', 'deep'], blitz: ['blitz', 'blitz', 'man', 'man', 'man'], robber: ['man', 'man', 'man', 'man', 'robber'] }[this.def];
    ['lb1', 'lb2', 'cb1', 'cb2', 'fs'].forEach((role, i) => { const p = R[role]; p.job = jobs[i]; p.zx = p.x; p.zy = p.y; p.react = S.react[role === 'fs' ? 1 : 0] + (role[0] === 'c' ? .5 : 0); p.bite = S.bite[role === 'fs' ? 1 : 0] + (role[0] === 'c' ? 0 : (this.side === 0 ? this.foe.bite || 0 : 0)); });
    R.r1.job = R.r2.job = 'rush'; R.cb1.cover = R.wa; R.cb2.cover = R.wb; R.lb1.cover = R.rb; R.lb2.cover = R.te; R.fs.cover = this.def === 'robber' ? (this.targets[0] || R.wa) : R.te;
    if (this.def === 'stack') { R.lb1.cover = R.rb; R.lb2.cover = R.te; }
    this.stats.plays++; if (this.side === 0) { if (this.def === 'blitz') this.stats.foeBlitz++; if (this.def === 'deep') this.stats.foeDeep++; } else this.stats[play.kind === 'run' ? 'foeRun' : 'foePass']++;
    this.emit('snap', { play: play.id, def: this.def });
  }
  get canThrow() { return this.state === 'live' && this.mode === 'scrim' && this.play.kind === 'pass' && !this.pass && !this.grab && !this.loose && this.carrier === this.R.qb && !this.ran && !this.thrown && this.t >= this.throwFrom && !this.gives.length; }
  get running2() { const c = this.carrier, R = this.R; if (!c) return false; if (this.mode !== 'scrim') return true; return c !== R.qb || this.ran || this.play.kind === 'run' && !this.gives.length && !BOOK[this.play.id].look; }
  // ---------- throwing. i: 0, 1 or 2 for A, B and C. lob: high and slow, over the top. lead: push the stick to throw ahead of him, or away from a defender ----------
  throwTo(i, lob = false, lead = null) {
    const r = this.targets[i]; if (!this.canThrow || !r) return false; const q = this.carrier, d0 = dist(q, r); if (d0 > 30) lob = true; const v = lob ? 20 : 27;
    let t = clamp(d0 / v, .22, 2.6), tx = r.x, ty = r.y; for (let k = 0; k < 3; k++) { [tx, ty] = this.future(r, t); t = clamp(Math.hypot(tx - q.x, ty - q.y) / v, .22, 2.6); }
    if (lead && Math.hypot(lead.x, lead.y) > .3) { const n = Math.hypot(lead.x, lead.y); tx += lead.x / n * 3.2; ty += lead.y / n * 3.2; }
    if (lob) ty += this.wind * 1.6 * t; // a high ball drifts
    const far = Math.hypot(tx - q.x, ty - q.y); if (far > 50) { const k = 50 / far; tx = q.x + (tx - q.x) * k; ty = q.y + (ty - q.y) * k; }
    this.pass = { r, t: 0, time: t, lob, from: { x: q.x, y: q.y }, to: { x: tx, y: ty }, deep: d0 > 17, by: q.team }; this.carrier = null; this.thrown = true; this.charge = null; q.pose = 'throw'; q.poseT = .35;
    if (q.team === 0) this.stats.att++; this.emit('throw', { lob, mine: q.team === 0 }); return true;
  }
  future(r, t) { // where a receiver will be in t seconds if he keeps to his route
    let x = r.x, y = r.y, left = r.speed * t * .96; if (!r.route || r.stun > 0) return [r.x + r.vx * t * .9, r.y + r.vy * t * .9];
    for (let i = r.ri; i < r.route.length; i++) { const g = r.route[i], n = Math.hypot(g.x - x, g.y - y); if (n >= left) return [x + (g.x - x) * left / n, y + (g.y - y) * left / n]; left -= n; x = g.x; y = g.y; }
    if (r.curl) return [x, y]; return [clamp(x + r.hx * left, -9, 109), clamp(y + r.hy * left, 1, WIDE - 1)]; }
  route(p, pts) { const a = pts.length > 1 ? pts[pts.length - 2] : p, b = pts[pts.length - 1], n = Math.hypot(b.x - a.x, b.y - a.y) || 1; p.route = pts; p.ri = 0; p.hx = (b.x - a.x) / n; p.hy = (b.y - a.y) / n; p.curl = p.hx * fwd(p.team) < 0; }
  // ---------- the buttons: 'a', 'b', 'c'. What they do depends on the moment; labels() says what ----------
  labels() { const m = this;
    if (m.state === 'set') return m.side === 0 ? ['HUT!', 'AUDIBLE', 'FLIP'] : ['', 'SWITCH', ''];
    if (m.state !== 'live') return ['', '', ''];
    if (m.grab) return m.grab.c.team === 0 ? ['BREAK!', '', ''] : ['', '', ''];
    const c = m.carrier, mine = c ? c.team === 0 : m.pass ? m.pass.r.team === 0 : m.fly ? m.side === 0 : m.loose ? false : m.side === 0;
    if (m.fly) return m.side === 0 ? ['TURBO', '', m.fly.kind === 'punt' ? 'FAIR CATCH' : ''] : ['TACKLE', 'SWITCH', ''];
    if (m.loose) return ['DIVE', 'SWITCH', ''];
    if (m.canThrow && c.team === 0) return ['A', 'B', 'C'];
    if (m.pass) return mine ? ['', '', ''] : ['TACKLE', 'SWITCH', 'SWAT'];
    if (mine) return ['TURBO', 'JUKE', m.play.id === 'option' && !m.pitched && c === m.R?.qb && m.mode === 'scrim' ? 'PITCH' : 'HURDLE'];
    return ['TACKLE', 'SWITCH', 'SWAT']; }
  press(k) {
    const m = this;
    if (m.state === 'set') { if (m.side === 0) { if (k === 'a') m.snap(); else if (k === 'c') m.flipIt(); } else if (k === 'b') m.switchMan(); return; }
    if (m.state !== 'live') return;
    if (m.grab) { const g = m.grab; if (k === 'a' && g.c.team === 0 && !g.done) { const r = 1 - g.t / g.T; g.done = true; if (r >= g.lo && r <= g.hi) m.breakFree(); else { m.emit('mistimed', { early: r > g.hi }); m.tackled('down'); } } return; }
    const c = m.carrier, i = 'abc'.indexOf(k);
    if (m.canThrow && c.team === 0) { if (!m.charge) m.charge = { i, t: 0 }; return; }
    if (c && c.team === 0) { // the runner's moves
      if (k === 'a') m.turbo = true;
      else if (k === 'b' && m.coolJ <= 0 && m.airT <= 0 && m.stam >= .15 && m.play.id !== 'sneak') { m.stam = Math.max(0, m.stam - .25); const side = Math.abs(m.stickY || 0) > .35; m.coolJ = side ? 1 : 1.3;
        if (side) { m.jukeT = .32; m.jukeY = sign(m.stickY); c.pose = 'juke'; c.poseT = .32; m.emit('juke'); } else { m.spinT = .3; c.pose = 'spin'; c.poseT = .34; m.emit('spin'); } }
      else if (k === 'c') { if (m.play.id === 'option' && !m.pitched && c === m.R.qb && m.mode === 'scrim') m.pitch(); else if (m.coolH <= 0 && m.jukeT <= 0 && m.stam >= .15 && m.play.id !== 'sneak') { m.stam = Math.max(0, m.stam - .25); m.airT = .46; m.coolH = 1.2; c.pose = 'hurdle'; c.poseT = .46; m.emit('hurdle'); } }
      return; }
    if (m.fly && m.side === 0) { if (k === 'a') m.turbo = true; if (k === 'c' && m.fly.kind === 'punt' && !m.fair) { m.fair = true; m.emit('fair'); } return; }
    // defense
    if (k === 'b') return m.switchMan();
    const u = m.user; if (!u || u.stun > 0 || u.engaged) return;
    if (k === 'a' && u.cool <= 0 && u.lunge <= 0) { const at = m.carrier || m.loose || (m.pass ? m.pass.to : m.ball); let dx = at.x - u.x, dy = at.y - u.y; if (Math.hypot(m.stickX || 0, m.stickY || 0) > .4) { dx = m.stickX; dy = m.stickY; } const n = Math.hypot(dx, dy) || 1; u.lunge = .26; u.lx = dx / n; u.ly = dy / n; u.cool = 1.1; u.pose = 'dive'; u.poseT = .26; m.emit('dive'); }
    if (k === 'c' && u.cool <= 0) { u.swat = .45; u.cool = .9; u.pose = 'jump'; u.poseT = .45; m.emit('jump'); }
  }
  release(k) { const m = this; if (k === 'a') m.turbo = false; if (m.charge && 'abc'[m.charge.i] === k && m.state === 'live') { const { i, t } = m.charge; m.charge = null; m.throwTo(i, t >= .28, { x: m.stickX || 0, y: m.stickY || 0 }); } }
  switchMan() { const at = this.carrier || this.loose || (this.pass ? this.pass.to : this.ball), next = this.of(0).filter(p => p !== this.user && p.stun <= 0 && !p.engaged && p.role !== 'k').sort((a, b) => dist(a, at) - dist(b, at))[0]; if (next) { this.user = next; this.emit('switch'); } }
  nearest(team, at) { return this.of(team).filter(p => p.stun <= 0 && p.role !== 'k').sort((a, b) => dist(a, at) - dist(b, at))[0]; }
  pitch() { const q = this.carrier, r = this.R.rb; if (!q || this.pitched || r.stun > 0) return; this.pitched = true; this.carrier = null; this.toss = { from: { x: q.x, y: q.y }, r, t: 0, time: clamp(dist(q, r) / 16, .15, .5) }; q.pose = 'throw'; q.poseT = .3; this.emit('pitch', { mine: q.team === 0 }); }
  breakFree() { const g = this.grab; this.grab = null; g.by.stun = 1.3; g.by.pose = 'down'; this.breaks++; this.stats.breaks++; this.stam = Math.max(0, this.stam - .3); g.c.pose = 'stiff'; g.c.poseT = .4; this.slow = .25; this.emit('broke', { mine: true }); }

  // ---------- one small step of time. stick: x toward 100, y across the field ----------
  step(dt, stick = { x: 0, y: 0 }) {
    this.stickX = stick.x; this.stickY = stick.y; dt60 = dt;
    if (this.state === 'set') return this.wait(dt, stick);
    if (this.state !== 'live') return;
    this.t += dt; if (this.clockOn) this.clock = Math.max(0, this.clock - dt * RATE);
    if (this.jukeT > 0 && this.jukeT <= dt || this.airT > 0 && this.airT <= dt || this.spinT > 0 && this.spinT <= dt) this.slow = .3;
    this.jukeT -= dt; this.spinT -= dt; this.airT -= dt; this.coolJ -= dt; this.coolH -= dt; this.slow -= dt;
    const c0 = this.carrier, userRuns = c0 && c0.team === 0 || this.fly && this.side === 0;
    if (this.turbo && userRuns && this.stam > 0 && !this.canThrow) this.stam = Math.max(0, this.stam - dt / 2.4); else this.stam = Math.min(1, this.stam + dt / 12);
    if (this.charge) { this.charge.t += dt; if (this.charge.t > .75 || !this.canThrow) { const { i } = this.charge; this.charge = null; this.throwTo(i, true, { x: stick.x, y: stick.y }); } }
    if (this.grab) return this.wrestle(dt);
    if (this.mode === 'scrim' && !this.pass && !this.loose) this.script();
    if (this.mode === 'scrim' && this.side === 1 && this.carrier === this.R.qb) this.brain();
    for (const p of this.players) this.move(p, dt, stick);
    const P = this.players; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j]; if (a.engaged === b || a.air > 0 || b.air > 0) continue; const n = dist(a, b); if (n < .9 && n > .001) { const k = (.9 - n) / 2 / n, x = (b.x - a.x) * k, y = (b.y - a.y) * k; a.x -= x; a.y -= y; b.x += x; b.y += y; } }
    this.blocks(dt);
    if (this.fly) return this.kickFlies(dt);
    if (this.toss) return this.tossFlies(dt);
    if (this.pass) return this.passFlies(dt);
    if (this.loose) return this.ballRolls(dt);
    const h = this.carrier; if (!h) return; h.air = this.airT > 0 && h.team === 0 ? this.airT : 0;
    this.ball = { x: h.x, y: h.y, h: h.air > 0 ? 1 : 0 };
    if ((h.x - goal(h.team)) * fwd(h.team) >= 0) return this.scored(h.team);
    if (h.y < 0 || h.y > WIDE) return this.tackled('out');
    this.hits(h, dt);
  }
  wait(dt, stick) { // before the snap: you may walk your defender about; the visitors snap on their own count
    this.setT += dt; const u = this.user; if (this.side === 1) { if (u) { const d = this.dir, n = Math.max(1, Math.hypot(stick.x, stick.y)); u.x += stick.x / n * 5 * dt; u.y = clamp(u.y + stick.y / n * 5 * dt, 1, WIDE - 1); if ((u.x - this.los) * d < .9) u.x = this.los + .9 * d; if ((u.x - this.los) * d > 20) u.x = this.los + 20 * d; u.zx = u.x; u.zy = u.y; u.vx = stick.x * 3; u.vy = stick.y * 3; u.step += Math.hypot(stick.x, stick.y) * 5 * dt; } if (this.setT >= this.cadence) this.snap(); } }
  script() { // hand-offs and tosses happen on their count, when the two are close enough
    const g = this.gives[0], c = this.carrier; if (!g || !c || this.t < g[0]) return; const to = this.R[g[1]], near = dist(c, to);
    if (to.stun > 0 || near > (this.play.id === 'reverse' && g[1] === 'wb' ? 1.8 : 7)) { if (this.t > g[0] + 1.2) this.gives.length = 0; return; }
    this.gives.shift(); this.carrier = to; this.gave++; if (this.play.id === 'reverse' && g[1] === 'wb') { this.decoy = c; this.decoyT = this.t; } to.pose = ''; this.emit(near > 2.5 ? 'pitch' : 'handoff', { mine: c.team === 0 }); if (g[1] === 'qb') this.throwFrom = this.t + .2;
  }
  // the visitors' quarterback: he reads A, then B, then C, and throws to the first one who is open. With a rusher in his face he gets rid of it
  brain() {
    const q = this.R.qb, B = this.B, id = this.play.id, d = this.dir;
    if (id === 'option' && !this.pitched) { const near = this.of(0).filter(p => p.stun <= 0 && !p.engaged).sort((a, b) => dist(a, q) - dist(b, q))[0], rb = this.R.rb;
      if (near && dist(near, q) < 3.4 && this.t > .5) { if (dist(near, rb) > 3.2 && this.open(rb) > 2.6) this.pitch(); else this.pitched = true; } return; }
    if (!this.canThrow) return; const t0 = B.t0 + (B.t0 > 1.2 ? this.foe.slowRead || 0 : 0), D = this.of(0).filter(p => p.stun <= 0 && !p.engaged), rush = D.reduce((b, p) => Math.min(b, dist(p, q)), 9);
    // how open a receiver will be when the ball gets there: every defender is given the time of the flight to run at the spot, and a low ball must have a clear lane
    const view = i => { const r = this.targets[i]; if (!r || r.stun > 0) return -9; const far = dist(q, r), lob = far > 22, v = lob ? 20 : 27; let tf = far / v, [fx, fy] = this.future(r, tf); tf = Math.hypot(fx - q.x, fy - q.y) / v; [fx, fy] = this.future(r, tf);
      if ((fx - this.los) * d < (id === 'screen' ? -6 : .5) || fy < 1 || fy > WIDE - 1) return -9; let sep = 9; const ax = fx - q.x, ay = fy - q.y, n2 = ax * ax + ay * ay || 1;
      if (lob && D.some(p => (p.x - r.x) * d > -1 && Math.abs(p.y - fy) < 8)) return -9; // he only throws it deep when his man has got behind everybody
      for (const p of D) { sep = Math.min(sep, lob ? Math.hypot(p.x - fx, p.y - fy) + 1 - p.speed * tf * .9 : Math.hypot(p.x + p.vx * tf - fx, p.y + p.vy * tf - fy) - Math.max(0, p.speed - Math.hypot(p.vx, p.vy)) * Math.max(0, tf - .3)); if (!lob && p.job !== 'rush') { const k = clamp(((p.x - q.x) * ax + (p.y - q.y) * ay) / n2, 0, .92); if (Math.hypot(q.x + ax * k - p.x, q.y + ay * k - p.y) < 1.15) return -9; } } return sep; };
    const go = i => this.throwTo(i, dist(q, this.targets[i]) > 22), best = () => this.targets.map((r, i) => [view(i), i]).sort((a, b) => b[0] - a[0])[0];
    if (rush < 2.3 && this.t > .45) { const b = best(); if (b[0] > .3) return go(b[1]); if (this.foe.scrambles) this.ran = true; return; }
    if (this.t < t0) return; const upTo = Math.min(2, Math.floor((this.t - t0) / .3)); for (let i = 0; i <= upTo; i++) if (view(i) > 1) return go(i);
    if (this.t > t0 + 1.8) { const b = best(); if (b[0] > .5) return go(b[1]); if (rush > 4 || this.foe.scrambles) { this.ran = true; return; } this.thrown = true; this.emit('incomplete', { away: true }); this.over({ text: 'THROWN AWAY', stay: true, stop: true }); }
  }
  believesRun(p) { const B = this.B; if (!B || B.show === undefined || this.t < B.show + p.react) return false; if (B.fake && this.t >= B.fake[1] + (p.bite || 0)) return false; return true; }
  // where a gorilla wants to go, and how fast
  move(p, dt, stick) {
    if (p.poseT > 0) { p.poseT -= dt; if (p.poseT <= 0 && p.pose !== 'down') p.pose = ''; } p.cool -= dt; if (p.swat > 0) p.swat -= dt;
    if (p.stun > 0) { p.stun -= dt; p.vx *= .8; p.vy *= .8; p.x += p.vx * dt; p.y = clamp(p.y + p.vy * dt, .5, WIDE - .5); if (p.stun <= 0 && p.pose === 'down') p.pose = ''; return; }
    if (p.lunge > 0) { p.lunge -= dt; p.vx = p.lx * 12; p.vy = p.ly * 12; p.x += p.vx * dt; p.y = clamp(p.y + p.vy * dt, .5, WIDE - .5); if (p.lunge <= 0) { p.stun = p === this.user ? .8 : 1.1; p.pose = 'down'; if (this.state === 'live') this.emit('whiff', { mine: p.team === 0 }); } return; }
    if (p.engaged) { p.vx *= .7; p.vy *= .7; return; }
    const c = this.carrier, R = this.R, d = this.dir, scrim = this.mode === 'scrim', ballTeam = c ? c.team : this.pass ? this.pass.r.team : this.toss ? this.toss.r.team : this.side, has = p.team === ballTeam;
    let tx = p.x, ty = p.y, speed = p.speed * (scrim ? Math.min(1, .35 + this.t * 1.6) : 1);
    const user = p.team === 0 && (c && c.team === 0 ? p === c : this.fly && this.side === 0 ? p === this.returner : p === this.user), pushed = Math.hypot(stick.x, stick.y) > .2;
    if (user && (pushed || c !== p && !(this.fly && this.side === 0))) {
      let mx = stick.x, my = stick.y;
      if (!pushed) { [tx, ty] = this.chase(p); mx = tx - p.x; my = ty - p.y; speed *= .85; if (Math.hypot(mx, my) < .3) mx = my = 0; } // left alone, your defender does his job a little slowly
      const n = Math.max(1, Math.hypot(mx, my)); tx = p.x + mx / n * 3; ty = p.y + my / n * 3;
    } else if (p === c) {
      if (this.running2) { const [mx, my] = this.steer(p); tx += mx * 3; ty += my * 3; if (p.team === 1 && this.foe.shifty) this.dodge(p); }
      else if (p === R.qb) { const id = this.play.id, back = this.los - (id === 'slant' ? 5.5 : BOOK[id].look ? 5.5 : 7) * d; if (p.team === 0) { tx = p.x; ty = p.y; } else { tx = back; ty = 15; speed *= .6; } if (this.gives.length) { tx = this.los - 4 * d; ty = 15; speed *= .5; } }
    } else if (this.fly) { [tx, ty, speed] = this.kickRun(p, speed); }
    else if (this.loose) { tx = this.loose.x; ty = this.loose.y; }
    else if (has) { [tx, ty, speed] = this.offense(p, speed); }
    else { [tx, ty, speed] = this.defense(p, speed); }
    if (user && c === p) { if (this.turbo && this.stam > 0) speed *= 1.22; else if (this.stam <= .02) speed *= .93; if (this.slow > 0) speed *= .62; if (this.spinT > 0) speed *= .9; if (this.jukeT > .14) { p.y += this.jukeY * (this.snow ? 8 : 12) * dt; } if (this.airT > 0) { tx = p.x + p.vx; ty = p.y + p.vy; } }
    if (user && this.fly && this.turbo && this.stam > 0) speed *= 1.25;
    if (p === c && this.running2) speed *= this.play.id === 'sneak' && this.mode === 'scrim' ? .7 : p.team === 1 && this.mode === 'scrim' ? 1 : .93; // the ball is heavy: the pack runs a loose runner down, unless he has blockers or turbo left
    if (p.jk > 0) { p.jk -= dt; p.y += p.jy * 10 * dt; }
    const dx = tx - p.x, dy = ty - p.y, n = Math.hypot(dx, dy), k = n > .15 ? Math.min(speed, n / dt) / n : 0, ease = 1 - Math.exp(-(this.snow ? 6 : 9) * dt);
    p.vx += (dx * k - p.vx) * ease; p.vy += (dy * k - p.vy) * ease; p.x = clamp(p.x + p.vx * dt, -9.5, 109.5); p.y += p.vy * dt; p.step += Math.hypot(p.vx, p.vy) * dt; if (Math.abs(p.vx) > 1) p.face = sign(p.vx);
    if (p !== c) p.y = clamp(p.y, .5, WIDE - .5);
  }
  dodge(p) { // a slippery runner side-steps the first tackler who comes at him head on. He needs a breath before he can do it again
    if (p.cool > 0) return; const f = fwd(p.team); for (const q of this.players) if (q.team !== p.team && q.stun <= 0 && !q.engaged && q.lunge <= 0) { const ax = (q.x - p.x) * f, ay = q.y - p.y; if (ax > .3 && ax < 2.3 && Math.abs(ay) < 1.3) { p.juke = .3; p.jk = .2; p.jy = p.y < 3 ? 1 : p.y > WIDE - 3 ? -1 : -sign(ay || (p.y - 15)); p.cool = 2.2; p.pose = 'juke'; p.poseT = .3; this.emit('juke', { theirs: true }); return; } } }
  offense(p, speed) {
    const c = this.carrier, R = this.R, d = fwd(p.team), scrim = this.mode === 'scrim', id = this.play.id, B = this.B; let tx = p.x, ty = p.y;
    if (this.pass && this.pass.r === p) return [this.pass.to.x, this.pass.to.y, speed];
    if (this.toss && this.toss.r === p) return [p.x + d, p.y, speed * .6];
    const run = this.running2 && c !== p;
    if (!scrim || run && !(p.role[0] === 'l' && !p.spent && this.t < 1.6) && id !== 'reverse' || run && id === 'reverse' && this.gives.length === 0) { // block for the runner: take the nearest one who is in his way
      if (p.spent) return [p.x + d * 3, p.y, speed * .7]; const ahead = this.players.filter(q => q.team !== p.team && q.stun <= 0 && !q.engaged && (q.x - c.x) * d > -3).sort((a, b) => dist(a, p) + dist(a, c) * .5 - dist(b, p) - dist(b, c) * .5)[0];
      if (ahead && dist(ahead, p) < 9) return [ahead.x, ahead.y, speed * .9]; return [c.x + 4 * d, p.y + clamp(c.y - p.y, -2, 2), speed * .85]; }
    if (p === R.qb) return [this.los - 6 * d, 15, speed * .4];
    if (p.role === 'l1' || p.role === 'l2') { const r = R[p.role === 'l1' ? 'r1' : 'r2']; if (B.release && this.t > B.release) return [this.los + 1 * d, R.rb.y + (p.role === 'l1' ? -2 : 0), speed]; return this.play.kind === 'pass' || B.look && this.gives.length ? [Math.abs(r.x - p.x) < 3 ? r.x - .5 * d : this.los - 1.5 * d, r.y, speed * .8] : [r.x, r.y, speed]; }
    if (p.job === 'block' || p.route == null && this.play.kind === 'pass') { const rusher = this.players.filter(q => q.team !== p.team && (q.job === 'blitz' || q.job === 'rush' && q.broke) && q.stun <= 0 && !q.engaged).sort((a, b) => dist(a, R.qb) - dist(b, R.qb))[0]; if (rusher && p.role !== 'wb' && p.role !== 'wa') return [(rusher.x + R.qb.x) / 2, (rusher.y + R.qb.y) / 2, speed]; if (p.role[0] === 'w') { const cb = R[p.role === 'wa' ? 'cb1' : 'cb2']; return [cb.x, cb.y, speed * .8]; } return [R.qb.x + 1.5 * d, R.qb.y + (p.role === 'rb' ? -1.5 : 1.5), speed * .6]; }
    if (p === R.rb && this.gives.length && this.gives[0][1] === 'rb') return id === 'sweep' ? [R.qb.x - 1.5 * d, p.y + sign(this.hole - 15) * 3, speed] : [R.qb.x + .5 * d, R.qb.y, speed];
    if (id === 'reverse') { if (p === R.wb && this.gives.length) return [this.los - 4.6 * d, p.y - sign(p.y - 15) * 4, speed]; if (p === R.rb && this.gives.length === 0) return [p.x + 3 * d, p.y + sign(p.y - 15) * 1.5, speed]; }
    if (id === 'flea' && p === R.rb && this.gave === 2 && !p.route) { this.route(p, [{ x: this.los + 1 * d, y: clamp(p.y - 7, 2, 28) }]); p.curl = true; }
    if (id === 'option' && p === R.rb && !this.pitched) return [R.qb.x - 3.2 * d, clamp(R.qb.y + sign(this.hole - 15) * 4.2, 1, 29), speed * 1.05];
    if (p.route) { const g = p.route[p.ri]; if (g) { if (dist(p, g) < .9) p.ri++; return [g.x, g.y, speed]; } if (p.curl) return [p.x, p.y, 0]; return [p.x + p.hx * 3, p.y + p.hy * 3, speed]; }
    // run plays: receivers and the tight end go and block their men
    const mine = R[{ wa: 'cb1', wb: 'cb2', te: id === 'reverse' ? 'lb1' : 'lb2', rb: 'lb1' }[p.role]]; if (mine && !p.spent && mine.stun <= 0) return [mine.x, mine.y, speed * .9]; return [p.x + 3 * d, p.y, speed * .7];
  }
  defense(p, speed) {
    const c = this.carrier, R = this.R, d = this.dir, scrim = this.mode === 'scrim', s = this.pass; let tx = p.x, ty = p.y;
    if (s && s.t > .3 && dist(p, s.to) < 11) return [s.to.x, s.to.y, speed];
    if (this.toss) return [this.toss.r.x, this.toss.r.y, speed];
    if (!scrim) { if (!c) return [tx, ty, speed]; const [x, y] = this.cut(p, c); return [x, y, speed * .97]; }
    const run = this.running2, past = c && (c.x - this.los) * d > 0, sees = run && (past || p.job === 'rush' || p.job === 'blitz' || this.believesRun(p) || this.ran || this.t > 2.2 && this.play.kind === 'run');
    if (c && (sees || !run && (p.job === 'rush' || p.job === 'blitz'))) {
      if (this.play.id === 'option' && !this.pitched && this.def === 'zone' && p.job === 'zone' && Math.abs(p.zy - R.rb.y) < Math.abs((p === R.lb1 ? R.lb2 : R.lb1).zy - R.rb.y)) return [R.rb.x + d, R.rb.y, speed]; // the zone keeps one man on the pitch
      if (p.job === 'zone' && run && !past && Math.abs(c.y - p.zy) > 9 && this.t < 1.5) return [p.zx - 2 * d, p.zy, speed * .6]; // the far side stays home for a moment: the reverse does not fool a zone
      const fooled = this.decoy && !past && this.t < this.decoyT + (p.job === 'rush' || p.job === 'blitz' ? .7 : p.bite + .25), [x, y] = this.cut(p, fooled ? this.decoy : c); return [x, y, speed]; } // the reverse: they chase the wrong gorilla for as long as their defense bites on fakes
    if (!c && !s) return [tx, ty, speed];
    const fake = this.B.fake && this.believesRun(p) && c; if (fake && (p.job !== 'deepman')) return [R.rb.x, R.rb.y, speed * .9]; // fooled by the fake: he goes for the runner who does not have it
    if (p.job === 'man' || p.job === 'deepman') { const r = p.cover, cush = p.job === 'deepman' ? 7 : SHAPES[this.def].cush, lag = 1 - Math.exp(-dt60 * (p.job === 'deepman' ? 3 : this.pro ? 5.2 : 4.2)); p.mx += (r.x - p.mx) * lag; p.my += (r.y - p.my) * lag; const deep = (r.x - this.los) * d;
      if (deep < -1.2 && r.role[0] === 'w') return [p.zx, p.zy, speed * .5]; // his man went backward behind the line: he waits to see what it is
      if (cush < 0 && p.job === 'man') return [p.mx, p.my, speed]; // tight: he runs a step behind his man. Fast cuts and deep balls beat him, and nobody is behind him
      return [p.mx + (p.job === 'deepman' ? Math.max(3, cush - deep * .1) : Math.max(.4, cush - Math.max(0, deep) * .12)) * d, p.my + (p.job === 'deepman' ? 0 : (15 - p.my) * .04), speed]; }
    if (p.job === 'zone') { let x = p.zx, y = p.zy; const r = this.targets.filter(q => dist(q, { x: p.zx, y: p.zy }) < 7).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (r) { x += (r.x - x) * .6; y += (r.y - y) * .6; } return [x, y, speed * .8]; }
    if (p.job === 'deep') { const deepest = this.targets.slice().sort((a, b) => (b.x - a.x) * d)[0] || R.wa, x = this.los + Math.max((p.zx - this.los) * d, (deepest.x - this.los) * d + 3.5) * d; return [x, p.zy + (deepest.y - p.zy) * ((deepest.x - this.los) * d > 12 ? .55 : .15), speed]; }
    if (p.job === 'robber') { const r = p.cover; return [r.x + 1.6 * d, r.y + (15 - r.y) * .12, speed]; }
    if (p.job === 'fill') return this.t > .8 && this.play.kind === 'pass' && !this.believesRun(p) && c ? (p.role === 'fs' ? [p.cover.x + 1.5 * d, p.cover.y, speed] : [c.x, c.y, speed]) : [p.zx, p.zy, speed * .5]; // the wall: when they see a pass, the linebackers come
    return [tx, ty, speed];
  }
  kickRun(p, speed) { const f = this.fly, d = fwd(p.team), k = this.kicker; if (p.team === k) return p.role === 'k' ? [p.x + d, p.y, speed * .3] : [f.to.x - 4 * d + (f.onside ? 4 * d : 0), p.y + (f.to.y - p.y) * .35, speed * (f.onside ? 1 : .93)];
    if (p === this.returner || f.onside && dist(p, f.to) < 12) return [f.to.x, f.to.y, speed]; return [f.to.x + (f.onside ? 0 : 12) * -d * -1 * (p.role === 'te' ? .6 : 1), p.y + (f.to.y - p.y) * .2, speed * .7]; }
  blocks(dt) { // a blocker and his man lock up for a while; then the defender sheds him
    const R = this.R, P = this.players, c = this.carrier, pass = this.play.kind === 'pass' || this.B?.look && this.gives?.length;
    for (const b of P) { const q = b.engaged; if (!q || b.team === (this.mode === 'scrim' ? 1 - this.side : -1)) continue; }
    for (const p of P) if (p.engaged && p.holdT !== undefined) { p.holdT -= dt; const b = p.engaged; if (this.B?.release && this.t > this.B.release && b.role[0] === 'l') { p.engaged = b.engaged = null; p.holdT = undefined; p.broke = true; continue; }
      if (c && this.mode === 'scrim' && this.running2 && !pass) { const away = sign(p.y - this.hole) || 1; p.y = clamp(p.y + away * .9 * dt, 1, 29); b.y = clamp(b.y + away * .9 * dt, 1, 29); }
      if (p.holdT <= 0 || b.stun > 0) { p.engaged = b.engaged = null; p.holdT = undefined; p.broke = true; b.stun = Math.max(b.stun, .7); b.spent = true; b.pose = 'down'; } }
    const ballTeam = c ? c.team : this.pass ? this.pass.by : this.side;
    for (const b of P) { if (b.team !== ballTeam || b === c || b.stun > 0 || b.engaged || b.spent || b.role === 'qb' || b.role === 'k' || this.pass?.r === b || this.fly) continue;
      const line = b.role[0] === 'l', scrim = this.mode === 'scrim'; if (scrim && !line && b.route && this.play.kind === 'pass' && !this.running2) continue; if (scrim && b.job !== 'block' && !line && !this.running2) continue;
      for (const q of P) { if (q.team === b.team || q.engaged || q.stun > 0 || q.lunge > 0 || q.broke && line && scrim) continue; if (dist(b, q) < 1.25) { b.engaged = q; q.engaged = b; b.pose = 'block'; b.poseT = 9;
        q.holdT = line && scrim ? (this.def === 'blitz' && false ? 1 : pass ? 3.2 - (this.pro ? .4 : 0) : this.play.id === 'reverse' ? 2.4 : (this.def === 'stack' ? .8 : 1.35) + (this.side === 1 && this.foe.bigLine ? (this.def === 'stack' ? .15 : .7) : 0)) : b.role === 'te' ? 1.5 : b.role === 'rb' ? 1.4 : 1; if (q === this.user) q.holdT *= .45; break; } } }
  }
  hits(h, dt) { // can anybody get the runner? Rushers and linebackers wrap him up, backs dive at his legs
    const f = fwd(h.team), userBall = h.team === 0; if (h.juke > 0) h.juke -= dt;
    for (const p of this.players) { if (p.team === h.team || p.stun > 0 || p.engaged) continue; const n = dist(p, h), diver = p.role[0] === 'c' || p.role === 'fs' || (userBall && this.foe.divers && p.role[0] === 'l' && p.role[1] === 'b');
      if (p.lunge > 0) { if (n < 1.05) return this.hit('dive', p, h); continue; }
      if (n < 1.2) return this.hit('wrap', p, h);
      if (userBall && diver && p !== this.user && n < 2.7 && n > 1.5 && p.cool <= 0 && this.running2 && this.players.some(q => q !== p && q.team === p.team && q.stun <= 0 && !q.engaged && dist(q, h) < 8)) { const lead = .14, ax = h.x + h.vx * lead - p.x, ay = h.y + h.vy * lead - p.y, k = Math.hypot(ax, ay) || 1; p.lunge = .27; p.lx = ax / k; p.ly = ay / k; p.cool = 2; p.pose = 'dive'; p.poseT = .27; this.emit('lunge'); }
    }
  }
  hit(kind, p, h) {
    const mine = h.team === 0, R = this.R, qbPocket = this.mode === 'scrim' && h === R.qb && this.play.kind === 'pass' && !this.ran;
    const miss = why => { p.lunge = 0; p.stun = 1; p.pose = 'down'; p.vx = p.lx * 6 || p.vx; p.vy = p.ly * 6 || p.vy; this.emit(why, { mine }); if (mine) this.stats[why === 'hurdled' ? 'hurdles' : 'fakes']++; };
    if (mine) {
      if (this.airT > 0) { if (kind === 'dive') return miss('hurdled'); this.emit('grab', { mine, air: true }); return this.tackled('air'); } // caught in the air: no way to break that one
      if (this.jukeT > 0 || this.spinT > 0) { this.jukeT = Math.min(this.jukeT, .08); this.spinT = Math.min(this.spinT, .08); return miss('faked'); } // one move fools one tackler
      if (kind === 'dive') { if (this.weather === 'rain' && this.turbo && this.stam > 0) return this.fumble(h, p); p.lunge = 0; p.pose = 'down'; p.stun = .6; this.emit('grab', { mine, dive: true }); return this.tackled('dive'); }
      if (this.breaks >= 2) { this.emit('grab', { mine, tired: true }); return this.tackled('down'); } // two escapes a play, then he is out of breath
      const T = .75, half = Math.max(.06, .14 - this.breaks * .04 - (this.stam < .15 ? .04 : 0) - (qbPocket ? .04 : 0) - (this.pro ? .03 : 0)); this.grab = { c: h, by: p, t: 0, T, lo: .3 - half, hi: .3 + half }; this.turbo = false; this.emit('grab', { mine, sack: qbPocket }); return;
    }
    if (h.juke > 0) return miss('faked');
    if (kind === 'dive') { p.lunge = 0; p.pose = 'down'; p.stun = .5; this.emit('grab', { mine, dive: true, user: p === this.user }); if (qbPocket && this.charge2 > 0) return this.fumble(h, p); return this.tackled('dive'); }
    const front = (p.x - h.x) * h.vx + (p.y - h.y) * h.vy > .3 * dist(p, h) * Math.hypot(h.vx, h.vy) || Math.hypot(h.vx, h.vy) < 1.5;
    if (!front && this.foe.power && !h.shook && !qbPocket) { h.shook = true; p.stun = 1.1; p.pose = 'down'; return this.emit('broke', { mine: false }); }
    this.grab = { c: h, by: p, t: 0, T: p === this.user ? (front ? .15 : .35) : front ? .55 : .9, ai: true }; this.emit('grab', { mine, user: p === this.user }); // your own tackles stop him dead; your team mates get dragged a yard or two
  }
  wrestle(dt) { const g = this.grab; g.t += dt; g.by.vx = g.by.vy = 0; const c = g.c;
    if (g.ai) { c.x = clamp(c.x + fwd(c.team) * 3.1 * dt, -9.5, 109.5); c.vx = c.vy = 0; g.by.x = c.x - fwd(c.team) * .6; if ((c.x - goal(c.team)) * fwd(c.team) >= 0) { this.grab = null; return this.scored(c.team); } }
    else { c.vx = c.vy = 0; for (const p of this.players) if (p.team !== c.team && p !== g.by && p.stun <= 0 && !p.engaged && dist(p, c) < 1.1 && g.t > .12) return this.tackled('gang'); }
    if (g.t >= g.T) return this.tackled('down'); }
  fumble(h, by) { this.grab = null; this.carrier = null; h.stun = .9; h.pose = 'down'; by.lunge = 0; by.stun = .35; const a = this.rnd() * 6.283; this.loose = { x: h.x, y: h.y, vx: Math.cos(a) * 5 - fwd(h.team) * 2, vy: Math.sin(a) * 5, t: 0, from: h.team }; this.charge = null; this.emit('fumble', { mine: h.team === 0 }); if (h.team !== 0 || true) this.user = this.nearest(0, this.loose) || this.user; }
  ballRolls(dt) { const b = this.loose; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 1 - 2.2 * dt; b.vy *= 1 - 2.2 * dt; this.ball = { x: b.x, y: b.y, h: Math.abs(Math.sin(b.t * 9)) * Math.max(0, 1.2 - b.t) };
    if (b.y < 0 || b.y > WIDE || b.x < -9.5 || b.x > 109.5) { const T = b.from; this.loose = null; return this.deadAt(T, clamp(b.x, 1, 99), 'OUT OF BOUNDS'); }
    if (b.t > .28) for (const p of this.players.slice().sort((a, z) => dist(a, b) - dist(z, b))) if (p.stun <= 0 && !p.engaged && dist(p, b) < (p.lunge > 0 ? 1.5 : 1)) { this.loose = null; p.lunge = 0; this.airT = this.jukeT = this.spinT = 0; this.carrier = p; this.ball = { x: p.x, y: p.y, h: 0 }; const turned = p.team !== b.from; this.emit('recover', { mine: p.team === 0, turned });
      if (turned || this.mode !== 'scrim') { this.mode = 'return'; if (b.from === 0 && turned) this.stats.lostBall++; if (p.team === 1) this.user = this.nearest(0, p); } else this.ran = true; return; }
    if (b.t > 4) { const T = b.from; this.loose = null; this.deadAt(T, clamp(b.x, 1, 99), 'DEAD BALL'); } }
  // which way a runner heads when nobody steers him: forward, around whoever is in front
  steer(p) { const d = fwd(p.team); let mx = 1.4 * d, my = 0;
    if (this.mode === 'scrim' && this.play.id === 'reverse' && this.gives.length && p === this.R.rb) return [(this.los - 4.6 * d - p.x) * .5, sign(15 - this.hole)]; // first he runs the wrong way on purpose
    if (this.mode === 'scrim' && p.team === this.side && this.play.kind === 'run' && (p.x - this.los) * d < (this.play.id === 'reverse' ? 4 : 1.2)) { const id = this.play.id, wide = Math.abs(this.hole - 15) > 5; my = clamp((this.hole - p.y) / 3, -1.4, 1.4); mx = (wide && Math.abs(this.hole - p.y) > 3 ? (id === 'reverse' ? .75 : .2) : 1) * d; }
    for (const q of this.players) if (q.team !== p.team && q.stun <= 0 && !q.engaged) { const ax = (q.x - p.x) * d, ay = q.y - p.y; if (ax > -.5 && ax < 5 && Math.abs(ay) < 4) my -= (ay >= 0 ? 1 : -1) * (5 - ax) * (4 - Math.abs(ay)) / 22; }
    if (p.y < 3) my += 1.5; if (p.y > WIDE - 3) my -= 1.5; const n = Math.max(1, Math.hypot(mx, my)); return [mx / n, my / n]; }
  cut(p, c) { let t = 0; for (let i = 0; i < 3; i++) t = clamp(Math.hypot(c.x + c.vx * t - p.x, c.y + c.vy * t - p.y) / (p.speed || 7), 0, 1.8); return [clamp(c.x + c.vx * t, -9, 109), clamp(c.y + c.vy * t, .5, WIDE - .5)]; } // run to where he will be, not to where he is
  chase(p) { if (this.state === 'live' && this.mode === 'scrim' && !this.carrier?.team === false && !this.pass && !this.loose && !this.running2) { const [x, y] = this.defense(p, 1); return [x, y]; } const c = this.pass ? this.pass.to : this.loose || this.carrier || this.ball; return c.vx === undefined || c === this.loose ? [c.x, c.y] : this.cut(p, c); }

  // ---------- the ball in the air ----------
  passFlies(dt) { const s = this.pass; s.t += dt; const k = Math.min(1, s.t / s.time), r = s.r, mine = r.team === 0, u = this.user;
    this.ball = { x: s.from.x + (s.to.x - s.from.x) * k, y: s.from.y + (s.to.y - s.from.y) * k, h: Math.sin(k * Math.PI) * (s.lob ? 3 + s.time * 3.2 : 1.1) + 1 };
    if (!s.lob && k > .1 && k < .9) for (const p of this.players) if (p.team !== r.team && p.stun <= 0 && !p.engaged && p.job !== 'rush' && dist(p, this.ball) < (p === u ? (p.swat > 0 ? 1.2 : .6) : mine ? .75 : .5)) { this.pass = null; p.pose = 'jump'; p.poseT = .3; return dist(p, this.ball) < .25 || p === u && p.swat > 0 && dist(p, this.ball) < .7 ? this.picked(p, s) : this.incomplete('TIPPED AWAY!', p); } // a low fast ball can be knocked down on the way
    if (k < 1) return; this.pass = null;
    const far = dist(r, s.to), def = this.players.filter(p => p.team !== r.team && p.stun <= 0 && !p.engaged).sort((a, b) => dist(a, s.to) - dist(b, s.to))[0], cover = def ? dist(def, s.to) : 9, jumped = def === u && u?.swat > 0, perfect = jumped && u.swat < .3 && u.swat > .08; // you have to jump just as it comes down
    if (s.to.x < -9.5 || s.to.x > 109.5 || s.to.y < 0 || s.to.y > WIDE) return this.incomplete('OUT OF REACH');
    const mate = def && def.team === 0 && def !== u ? .6 : 1; // your team mates are steady, not stars: the big plays on defense are yours to make
    if (def && (cover < .95 * mate && cover < far - .15 && far > .55 || perfect && cover < .55 && cover < far + .3)) { def.pose = 'jump'; def.poseT = .3; return cover < .45 * mate || perfect ? this.picked(def, s) : this.incomplete('KNOCKED AWAY!', def); }
    if (jumped && cover < 1.15) { def.pose = 'jump'; return this.incomplete('SWATTED!', def); }
    if (def && s.lob && cover < .8 * mate && far < 1.35) { def.pose = 'jump'; def.poseT = .3; return this.incomplete('KNOCKED AWAY!', def); } // a high ball into a crowd
    if (far > 1.35 || r.stun > 0) return this.incomplete(far > 3 ? 'OVERTHROWN' : 'JUST OUT OF REACH');
    this.carrier = r; r.x = s.to.x; r.y = s.to.y; r.pose = 'catch'; r.poseT = .25; this.ball = { x: r.x, y: r.y, h: 0 }; this.ran = true; const yards = Math.round((r.x - this.los) * this.dir); if (mine) this.stats.comp++;
    this.emit('catch', { mine, yards, deep: s.deep, lob: s.lob }); if ((r.x - goal(r.team)) * fwd(r.team) >= 0) this.scored(r.team); }
  incomplete(text, by) { this.emit('incomplete', { by: by?.team, user: by && by === this.user }); this.over({ text: 'INCOMPLETE', note: text, stay: true, stop: true }); }
  picked(p, s) { this.carrier = p; this.mode = 'return'; p.pose = 'catch'; p.poseT = .3; this.ball = { x: p.x, y: p.y, h: 0 }; if (p.team === 0) { this.stats.picks++; } else { this.stats.lostBall++; this.user = this.nearest(0, p); } this.emit('pick', { mine: p.team === 0, user: p === this.user }); }
  tossFlies(dt) { const s = this.toss; s.t += dt; const k = Math.min(1, s.t / s.time), r = s.r; this.ball = { x: s.from.x + (r.x - s.from.x) * k, y: s.from.y + (r.y - s.from.y) * k, h: 1 + Math.sin(k * Math.PI) }; if (k < 1) return; this.toss = null;
    const thief = this.players.find(p => p.team !== r.team && p.stun <= 0 && !p.engaged && dist(p, r) < 1.2); if (thief || r.stun > 0) { this.loose = { x: r.x, y: r.y, vx: -fwd(r.team) * 3, vy: (this.rnd() - .5) * 6, t: 0, from: r.team }; this.emit('fumble', { mine: r.team === 0 }); this.user = this.nearest(0, this.loose); return; } this.carrier = r; this.emit('catch', { mine: r.team === 0, toss: true }); }
  kickFlies(dt) { const f = this.fly; f.t += dt; const k = Math.min(1, f.t / f.time), R = this.returner, T = R.team; this.ball = { x: f.from.x + (f.to.x - f.from.x) * k, y: f.from.y + (f.to.y - f.from.y) * k, h: Math.sin(k * Math.PI) * f.high + (f.onside ? Math.abs(Math.sin(k * 12)) : 0) };
    if (k < 1) return; this.fly = null; this.clockOn = this.half < 3; const x = f.to.x, y = f.to.y, own = (goal(T) - x) * fwd(T), kind = f.kind; // own: yards from the catching team's own goal line... measured from the far goal
    const ownYard = 100 - own;
    if (y < 0 || y > WIDE) return this.deadAt(T, T ? 100 - (kind === 'punt' ? clamp(ownYard, 1, 99) : 40) : (kind === 'punt' ? clamp(ownYard, 1, 99) : 40), 'OUT OF BOUNDS', true);
    if (ownYard <= 0) return this.deadAt(T, T ? 100 - (kind === 'punt' ? 20 : 25) : kind === 'punt' ? 20 : 25, 'TOUCHBACK', true);
    if (f.onside) { this.loose = { x, y, vx: fwd(this.kicker) * 3, vy: (this.rnd() - .5) * 4, t: .1, from: T }; this.mode = 'return'; if (!this.user) this.user = this.nearest(0, this.loose); return; }
    if (dist(R, f.to) < 1.6 && R.stun <= 0) { const hitter = this.players.find(p => p.team !== T && p.stun <= 0 && dist(p, R) < 1.3); this.mode = 'return';
      if (this.fair && T === 0) return this.deadAt(T, clamp(x, 1, 99), 'FAIR CATCH', true);
      if (hitter && kind === 'punt') { this.loose = { x, y, vx: fwd(T) * -2, vy: (this.rnd() - .5) * 5, t: 0, from: T }; this.emit('fumble', { mine: T === 0, muff: true }); this.user = this.nearest(0, this.loose); return; } // hit as he catches a punt: he drops it. A fair catch is the safe way
      this.carrier = R; R.x = x; R.y = y; R.pose = 'catch'; R.poseT = .2; this.caught = x; this.emit('catch', { mine: T === 0, kick: true }); if (T === 1) this.user = this.nearest(0, R); return; }
    this.loose = { x, y, vx: fwd(this.kicker) * 6, vy: (this.rnd() - .5) * 3, t: 0, from: T }; this.mode = 'return'; this.emit('bounce'); if (T === 1 || true) this.user = T === 0 ? this.user : this.nearest(0, this.loose);
  }

  // ---------- the play is over ----------
  tackled(how) { const c = this.carrier; this.grab = null; c.pose = 'down'; c.stun = 9; this.emit('down', { how, mine: c.team === 0 });
    if (this.mode === 'scrim' && c.team === this.side) return this.scrimEnd(c, how);
    const T = c.team, inEnd = (c.x - (100 - goal(T))) * fwd(T) <= 0; if (this.caught !== undefined && T === 0) this.stats.ret = Math.max(this.stats.ret, Math.round(Math.abs(c.x - this.caught)));
    this.deadAt(T, inEnd ? (T ? 80 : 20) : clamp(Math.round(c.x), 1, 99), inEnd ? 'TOUCHBACK' : how === 'out' ? 'OUT OF BOUNDS' : 'DOWN', true); }
  deadAt(team, x, text, changed) { // a kick, a fumble or a runback ends: this team has it at x
    this.state = 'dead'; this.caught = undefined; this.fair = false; const own = team ? 100 - x : x, was = this.side, kept = this.mode === 'scrim' && team === was && !changed;
    this.result = { text, note: team === 0 ? 'PACKERS BALL' : `${this.foe.name} BALL`, turnover: !kept && this.mode !== 'kick' && !this.wasKick };
    if (kept) { this.los = x; this.running = false; this.after = () => this.nextDown(); } else this.after = () => this.give(team, own);
  }
  scrimEnd(c, how) { const d = this.dir, own = this.side ? 100 : 0, yards = Math.round((c.x - this.los) * d), R = this.R, sack = c === R.qb && this.play.kind === 'pass' && !this.ran && yards < 0, mine = this.side === 0;
    if ((c.x - own) * d <= 0) { this.score[1 - this.side] += 2; this.emit('safety', { mine: !mine }); const s = this.side; this.state = 'dead'; this.result = { text: 'SAFETY! 2 POINTS', note: '', score: 1 - s }; this.after = () => this.try2 ? this.afterScore(s) : this.give(1 - s, 30); return; }
    if (sack) { this.emit('sack', { mine: !mine }); if (!mine) this.stats.sacks++; }
    if (mine) { this.stats[this.thrown ? 'pass' : 'rush'] += yards; this.stats.long = Math.max(this.stats.long, yards); } else this.stats.foeYards += yards;
    this.over({ spot: clamp(Math.round(c.x), 1, 99), text: sack ? `SACKED! ${-yards} YARD LOSS` : how === 'out' ? `OUT OF BOUNDS. ${gain(yards)}` : gain(yards), stop: how === 'out' }); }
  over({ spot, stay, text, note = '', stop }) { // move the chains
    this.state = 'dead'; this.grab = null; this.charge = null; this.running = !stop; if (!stay) this.los = spot;
    if (this.try2) { this.result = { text: 'NO GOOD!', note: 'THE TRY FAILS' }; const s = this.side; this.after = () => this.afterScore(s); return; }
    this.result = { text, note }; this.after = () => this.nextDown(); }
  nextDown() { const s = this.side;
    if ((this.los - this.first) * this.dir >= 0) { this.chains(); if (s === 0) this.stats.firsts++; this.emit('first', { mine: s === 0 }); return this.endCheck(() => this.huddle()); }
    if (this.down === 4) { const own = 100 - this.gained; this.emit('downs', { mine: s === 0 }); this.running = false; return this.give(1 - s, own); }
    this.down++; this.endCheck(() => this.huddle()); }
  scored(team) { this.grab = null; this.state = 'dead'; const two = this.try2 && team === this.side, c = this.carrier; if (c) c.pose = 'cheer';
    this.score[team] += two ? 2 : 6; this.running = false; if (team === 0 && !two) { this.stats.tds++; const yards = Math.round((100 - this.los)); if (this.mode === 'scrim') { this.stats[this.thrown ? 'pass' : 'rush'] += yards; this.stats.long = Math.max(this.stats.long, yards); } else if (this.caught !== undefined) this.stats.ret = Math.max(this.stats.ret, Math.round(Math.abs(100 - this.caught))); }
    this.caught = undefined; this.result = { text: two ? 'TWO POINTS!' : 'TOUCHDOWN!', note: '', score: team, td: !two, ret: this.mode !== 'scrim' }; this.emit(two ? 'two' : 'touchdown', { mine: team === 0, ret: this.mode !== 'scrim' });
    this.after = () => { if (two || this.try2) { this.try2 = false; return this.afterScore(team); } this.side = team; this.try2 = false;
      if (team === 0) { this.state = 'pat'; this.lineUp(null); return; } // you choose: kick for 1, or go for 2
      const diff = this.score[0] - this.score[1]; if (diff === 2 && this.half >= 2) { this.try2 = true; this.los = 3; this.first = 0; this.down = 4; return this.huddle(); } this.score[1] += 1; this.emit('kick', { good: true, mine: false, extra: true }); this.afterScore(1); }; }
  advance() { if (this.state !== 'dead') return; const go = this.after; this.after = null; this.try2 = this.try2 && this.state === 'dead' && false ? false : this.try2; go?.(); }
}
let dt60 = 1 / 60;
// the chalk drawing for a play card: where they stand and where they go, in [yards past the line, y]
export function chalk(id) { const p = PLAYS.find(q => q.id === id), F = FORMS[p.form], B = BOOK[id], out = { men: Object.entries(F).map(([role, [dx, y]]) => ({ role, dx, y })), paths: [] };
  for (const [role, pts] of Object.entries(B.routes || {})) out.paths.push({ pts: [F[role], ...pts], tag: B.tg ? 'ABC'[B.tg.indexOf(role)] || '' : '' });
  if (p.kind === 'run') { const who = id === 'sneak' || id === 'option' ? 'qb' : 'rb'; if (id === 'reverse') out.paths.push({ pts: [F.rb, [-4.6, 21]], run: true }, { pts: [F.wb, [-4.6, 21], [-4, 9], [8, 3.5]], run: true }); else out.paths.push({ pts: [F[who], [-.5, B.hole > 20 ? 21 : B.hole], [9, B.hole]], run: true }); if (id === 'option') out.paths.push({ pts: [F.rb, [-5, 22], [-2, 28]], tag: 'C' }); }
  if (id === 'flea') out.paths.push({ pts: [F.rb, [-1.5, 15], F.qb], run: true }); if (id === 'fake') out.paths.push({ pts: [F.rb, [-1, 14]], run: true });
  return out; }
export function chalkDef(id) { const S = SHAPES[id]; return [[.8, 13.2], [.8, 16.8], [S.lb[0], S.lb[1]], [S.lb[0], S.lb[2]], [S.cb, 4], [S.cb, 26], S.fs]; }
const gain = y => y > 0 ? `GAIN OF ${y} YARD${y === 1 ? '' : 'S'}` : y < 0 ? `LOSS OF ${-y} YARD${y === -1 ? '' : 'S'}` : 'NO GAIN';
export const kickOk = (m, kind) => kind === 'fg' ? m.fieldGoal <= 62 : true;

// ---------- a robot player, for the tests and for Pops' coaching tips. It sees only what a person on the couch sees: the field, the down, the scouting report ----------
export class Bot {
  constructor(smart = true, rnd = Math.random, skill = 1) { this.smart = smart; this.rnd = rnd; this.t = 0; this.skill = skill; this.seen = new Map(); }
  sure(key) { if (!this.seen.has(key)) this.seen.set(key, this.rnd() < this.skill); return this.seen.get(key); } // a person does not get every move right
  pickPlay(m) { const have = id => m.book().some(p => p.id === id), any = a => a[this.rnd() * a.length | 0];
    if (!this.smart) return any(m.book()).id;
    const g = m.toGo, f = m.foe.name;
    if (m.down === 4 && !m.try2) { if (g <= 1 && m.gained > 40) return 'sneak'; if (m.fieldGoal <= 50) return 'fg'; if (m.half === 2 && m.clock < 100 && m.score[0] < m.score[1]) return 'slant'; return m.gained > 62 ? 'curls' : 'punt'; }
    if (m.half < 3 && m.clock <= 8 && m.fieldGoal <= 52 && m.score[0] <= m.score[1] + 3) return 'fg';
    if (g <= 1) return 'sneak';
    if (f === 'GRIZZLIES') return g >= 6 && m.down > 1 ? any(['screen', 'slant']) : any(['sweep', 'curls', 'slant', 'dive']);
    if (f === 'LONGSHIPS') return any(['dive', 'curls', 'sweep', 'curls', 'screen']);
    return any(['curls', 'slant', 'sweep', 'screen', 'dive']); }
  pickDef(m) { if (!this.smart) return DEFS[this.rnd() * 4 | 0].id; const f = m.foe.name === 'LEGENDS' ? (m.half === 1 ? 'LONGSHIPS' : 'RATTLERS') : m.foe.name, g = m.toGo;
    if (f === 'GRIZZLIES') return g >= 7 && m.down > 1 ? 'zone' : 'stack'; if (f === 'LONGSHIPS') return g <= 2 ? 'zone' : m.down === 1 ? 'deep' : 'zone'; return g <= 1 ? 'stack' : 'zone'; }
  // one frame of thumbs. Returns the stick; presses buttons on the match itself
  drive(m, dt) { this.t += dt; const none = { x: 0, y: 0 };
    if (m.state === 'set') { this.seen.clear(); if (m.side === 0 && m.setT > .4) m.press('a'); return none; }
    if (m.state !== 'live') return none; if (!this.smart) { if (this.rnd() < .02) { const k = 'abc'[this.rnd() * 3 | 0]; m.press(k); m.release(k); } return none; }
    const c = m.carrier, foes = m.of(1).filter(p => p.stun <= 0 && !p.engaged);
    if (m.grab) { const g = m.grab; if (g.c.team === 0 && !g.done) { const r = 1 - g.t / g.T; if (r <= (this.sure(g) ? .3 + (g.hi - .3) * .5 : .7)) m.press('a'); } return none; }
    if (c && c === m.R?.qb && m.mode === 'scrim' && m.play.kind === 'pass' && !m.ran && !m.canThrow) return none;
    if (m.canThrow && c.team === 0) { const q = c, rush = foes.reduce((b, p) => Math.min(b, dist(p, q)), 9), B = BOOK[m.play.id]; let best = -1, score = 1.9;
      m.targets.forEach((r, i) => { const t = dist(q, r) / 24, [fx, fy] = m.future(r, t), at = { x: fx, y: fy }, o = Math.min(m.open(r, at), m.open(r) + .6) + (r.x - m.los) * .02, lane = foes.every(p => { const ax = at.x - q.x, ay = at.y - q.y, k = clamp(((p.x - q.x) * ax + (p.y - q.y) * ay) / (ax * ax + ay * ay), 0, 1); return Math.hypot(q.x + ax * k - p.x, q.y + ay * k - p.y) > 1.3; }); if ((lane || dist(q, r) > 16) && o > score && (r.x - m.los > 1 || m.play.id === 'screen' && m.t > 1)) { score = o; best = i; } });
      if (best >= 0 && (m.t > B.t0 - .2 || rush < 3)) { m.throwTo(best, dist(q, m.targets[best]) > 19); return none; } if (rush < 2 && m.t > 1) { m.ran = true; } return { x: rush < 3.5 ? -.6 : 0, y: 0 }; }
    if (c && c.team === 0) { // run: go forward, lean away from the nearest tackler, juke the wrappers, hurdle the divers
      let [x, y] = m.steer(c); const near = foes.sort((a, b) => dist(a, c) - dist(b, c))[0], n = near ? dist(near, c) : 9; m.turbo = m.stam > .2 && n > 2 && m.weather !== 'rain';
      if (m.play.id === 'option' && !m.pitched && c === m.R.qb && m.mode === 'scrim') { if (near && n < 3.2 && dist(near, m.R.rb) > 3.5) m.press('c'); }
      else if (near && near.lunge > 0 && n < 2.4 && m.coolH <= 0 && m.jukeT <= 0) { if (this.sure(near)) m.press('c'); }
      else if (near && near.lunge <= 0 && n < 1.75 && (near.x - c.x) > -.5 && m.coolJ <= 0 && m.airT <= 0) { if (this.sure(near)) { m.stickY = y = c.y < 4 ? 1 : c.y > 26 ? -1 : -sign(near.y - c.y || 1); m.press('b'); } }
      return { x, y }; }
    if (m.fly && m.side === 0) { const r = m.returner, f = m.fly.to, dx = f.x - r.x, dy = f.y - r.y, n = Math.hypot(dx, dy); return n > .3 ? { x: dx / n, y: dy / n } : none; }
    const u = m.user; if (!u || this.lazy) return none; const at = m.pass ? m.pass.to : m.loose || m.carrier;
    if (m.pass && m.pass.r.team === 1) { if (m.pass.t < .15 + (1 - this.skill) * .5) return none; const left = m.pass.time - m.pass.t; if (left < (this.sure(m.pass) ? .3 : .44) && dist(u, m.pass.to) < 2 && !(u.swat > 0)) m.press('c'); else if (dist(u, m.pass.to) > 6 && this.t > .3) { this.t = 0; m.switchMan(); } const dx = at.x - u.x, dy = at.y - u.y, n = Math.hypot(dx, dy) || 1; return { x: dx / n, y: dy / n }; }
    if (at && (m.running2 || m.loose)) { if ((u.stun > 0 || u.engaged || dist(u, at) > 9) && this.t > .35 + (1 - this.skill) * .9) { this.t = 0; m.switchMan(); } const lead = clamp(dist(u, at) / 11, 0, .7) * this.skill * this.skill, tx = at.x + (at.vx || 0) * lead, ty = at.y + (at.vy || 0) * lead, dx = tx - u.x, dy = ty - u.y, n = Math.hypot(dx, dy) || 1;
      if (m.carrier && dist(u, at) < (this.sure('d' + (m.t * 1.5 | 0)) ? 2.6 : 3.7) && u.cool <= 0) { m.stickX = dx / n; m.stickY = dy / n; m.press('a'); } return { x: dx / n, y: dy / n }; }
    return none; }
  kick(m) { const kind = m.state === 'meter' ? m.meter.kind : m.state; if (!this.smart) return m.kick(this.rnd(), this.rnd() * 2 - 1); if (kind === 'fg' || kind === 'pat') return m.kick(.97, -m.wind * (.18 + (kind === 'pat' ? 20 : m.fieldGoal) / 220)); return m.kick(.85, kind === 'punt' ? .5 : 0); }
}
// play one whole game with a robot at the controls. Returns the match
export function autoGame(o = {}, bot = new Bot(true, o.rnd), max = 60 * 60 * 30) { const m = new Match(o), dt = 1 / 60; let wait = 0;
  for (let i = 0; i < max && m.state !== 'over'; i++) { m.events.length = 0;
    if (m.state === 'kickoff') m.kicker === 0 ? bot.kick(m) : m.kick();
    else if (m.state === 'pick') { if (m.side === 0) { if (!m.call(bot.pickPlay(m))) m.call(m.down === 4 ? 'punt' : 'dive'); } else m.call(bot.pickDef(m)); }
    else if (m.state === 'meter') bot.kick(m);
    else if (m.state === 'pat') m.call('kick');
    else if (m.state === 'set' || m.state === 'live') { m.tick(dt); if (m.state === 'set' || m.state === 'live') m.step(dt, bot.drive(m, dt)); }
    else if (m.state === 'dead') m.advance();
    else if (m.state === 'half') m.secondHalf(); }
  return m; }
