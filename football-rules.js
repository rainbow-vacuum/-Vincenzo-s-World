// Vincenzo's World: the rules of Pops' Packers football. No drawing here. Six gorillas a side, play calls, drives and kicks.
// x runs down the field in yards (goal lines at 0 and 100), y runs across it (0 to 30). The Packers always go toward 100, the visitors toward 0.
export const WIDE = 30, DRIVES = 3;
export const PLAYS = [
  { id: 'dive', name: 'BANANA DIVE', kind: 'run', about: 'RUN UP THE MIDDLE' },
  { id: 'sweep', name: 'CHEESE SWEEP', kind: 'run', about: 'RUN AROUND THE END' },
  { id: 'slant', name: 'TUNDRA SLANT', kind: 'pass', about: 'QUICK SHORT PASS' },
  { id: 'bomb', name: 'BIG BOMB', kind: 'pass', about: 'LONG DEEP PASS' },
];
export const TEAMS = [
  { city: 'WINDY CITY', name: 'GRIZZLIES', short: 'GRZ', shirt: '#1b2a57', trim: '#e8701a', helmet: '#1b2a57', skill: 0 },
  { city: 'NORTHWOODS', name: 'LONGSHIPS', short: 'LNG', shirt: '#5b2a86', trim: '#f2f2f2', helmet: '#5b2a86', skill: 1 },
  { city: 'CACTUS', name: 'RATTLERS', short: 'RAT', shirt: '#b3202a', trim: '#111111', helmet: '#22222a', skill: 2 },
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class Match {
  constructor(skill = 0, random = Math.random) {
    this.skill = skill; this.rnd = random; this.score = [0, 0]; this.had = [0, 0]; this.extra = 0; this.events = []; this.side = 0; this.players = []; this.ball = { x: 25, y: WIDE / 2, h: 0 };
    this.state = 'pick'; this.t = 0; this.drive(0, 25);
  }
  emit(kind, more) { this.events.push({ kind, ...more }); }
  get dir() { return this.side ? -1 : 1; } // the way the team with the ball is going
  get gained() { return this.side ? 100 - this.los : this.los; } // yards from the offense's own goal line
  get toGo() { return Math.max(0, (this.first - this.los) * this.dir); }
  get goalToGo() { return this.side ? this.first <= 0 : this.first >= 100; }
  get fieldGoal() { return 100 - this.gained + 17; } // how long a field goal would be
  drive(side, own) { this.side = side; this.had[side]++; this.los = side ? 100 - own : own; this.chains(); this.state = 'pick'; this.lineUp(null); this.emit('drive', { side }); }
  chains() { this.down = 1; this.first = clamp(this.los + 10 * this.dir, 0, 100); }
  // ---------- the players ----------
  lineUp(play) {
    const d = this.dir, L = this.los, o = this.side, P = (team, role, dx, y, speed) => ({ team, role, x: L + dx * d, y, speed, vx: 0, vy: 0, stun: 0, hold: 0, engaged: null, step: 0, face: team === o ? d : -d });
    const me = o === 0, sk = this.skill, mine = 1, theirs = .86 + sk * .042, so = me ? mine : theirs, sd = me ? theirs : mine;
    const wide = play?.id === 'bomb' ? [3, 27] : [4, 26];
    this.players = [
      P(o, 'qb', -4.5, 15, 6.0 * so), P(o, 'rb', -6.5, play?.id === 'sweep' ? 16.5 : 14, 7.0 * so),
      P(o, 'line', -.7, 13, 4.6 * so), P(o, 'line', -.7, 17, 4.6 * so),
      P(o, 'wr', -.7, wide[0], 7.0 * so), P(o, 'wr', -.7, wide[1], 6.9 * so),
      P(1 - o, 'rush', .8, 13, 5.0 * sd), P(1 - o, 'rush', .8, 17, 5.0 * sd),
      P(1 - o, 'lb', 4.5, 11, 5.8 * sd), P(1 - o, 'lb', 4.5, 19, 5.8 * sd),
      P(1 - o, 'db', 5.5, wide[0] + 1, 6.45 * sd), P(1 - o, 'db', 5.5, wide[1] - 1, 6.4 * sd),
    ];
    this.ball = { x: L, y: 15, h: 0 }; this.carrier = null; this.pass = null; this.grab = null; this.user = null; this.target = 0; this.ran = false; this.dive = 0;
  }
  snap(call, guess) { // call: the offense's play. guess: what the defense thinks it will be
    const play = PLAYS.find(p => p.id === call) || PLAYS[0]; this.play = play; this.guess = guess; this.lineUp(play); this.state = 'live'; this.t = 0; this.cool = 0; this.burst = 0; this.slip = 0; this.breaks = 0;
    this.blitz = guess === play.id; this.read = !this.blitz && PLAYS.find(p => p.id === guess)?.kind === play.kind;
    const [qb, rb, , , a, b] = this.players, mid = 15;
    const route = (p, pts) => { p.route = pts.map(([dx, y]) => ({ x: this.los + dx * this.dir, y })); };
    if (play.id === 'slant') { route(a, [[5, a.y], [11, a.y + 8]]); route(b, [[7, b.y], [8, b.y - 7]]); route(rb, [[1, 23], [8, 25]]); }
    else if (play.id === 'bomb') { route(a, [[14, a.y], [45, a.y + 6]]); route(b, [[12, b.y], [40, b.y - 4]]); route(rb, [[2, 7], [9, 6]]); }
    else { route(a, [[18, a.y]]); route(b, [[18, b.y]]); }
    this.carrier = qb; this.handoff = play.kind === 'run' ? .4 : 0; this.hole = play.id === 'sweep' ? 23 : mid; this.throwAt = 1.3 + this.rnd() * 1.1;
    for (const p of this.players) if (p.team !== this.side) p.wait = p.role === 'rush' ? 0 : this.blitz ? 0 : this.read ? .1 : .35;
    if (this.blitz) for (const p of this.players) if (p.team !== this.side) p.speed *= 1.12;
    if (this.side === 1) this.user = this.players[play.kind === 'run' ? 8 : 9];
    this.emit('snap', { blitz: this.blitz });
  }
  get receivers() { const p = this.players; return [p[4], p[5], p[1]]; }
  get canThrow() { return this.state === 'live' && this.play.kind === 'pass' && !this.pass && !this.grab && this.carrier === this.players[0] && (this.carrier.x - this.los) * this.dir < .2 && !this.ran; }
  open(r) { return Math.min(...this.players.filter(p => p.team !== r.team && p.stun <= 0).map(p => dist(p, r)), 9); }
  throwTo(r) {
    if (!this.canThrow) return false; const q = this.carrier, d0 = dist(q, r); let t = clamp(d0 / 24, .25, 1.6); for (let i = 0; i < 2; i++) t = clamp(Math.hypot(r.x + r.vx * t - q.x, r.y + r.vy * t - q.y) / 24, .25, 1.6);
    this.pass = { r, t: 0, time: t, from: { x: q.x, y: q.y }, to: { x: clamp(r.x + r.vx * t, -9, 109), y: clamp(r.y + r.vy * t, 1, WIDE - 1) }, deep: d0 > 18 }; this.carrier = null; this.emit('throw'); return true;
  }
  // ---------- the buttons ----------
  press(button) { // 'a' or 'b'
    if (this.state !== 'live') return;
    if (this.grab) { if (button === 'a') { if (this.grab.c.team === 0) this.grab.taps++; else this.grab.wraps++; this.emit('mash'); } return; }
    if (this.side === 0) {
      if (this.canThrow) { if (button === 'a') this.throwTo(this.receivers[this.target]); else { this.target = (this.target + 1) % 3; this.emit('switch'); } }
      else if (this.carrier && this.cool <= 0 && !this.pass) { if (button === 'a') { this.burst = .55; this.cool = 1.1; this.emit('burst'); } else { this.slip = .4; this.cool = 1.3; this.jukeY = this.carrier.y > 15 ? -1 : 1; this.emit('juke'); } }
    } else {
      if (button === 'b') { const at = this.carrier || this.ball, mine = this.players.filter(p => p.team === 0 && p !== this.user && p.stun <= 0).sort((m, n) => dist(m, at) - dist(n, at))[0]; if (mine) { this.user = mine; this.emit('switch'); } }
      else if (this.user && this.cool <= 0 && this.user.stun <= 0) { this.dive = .35; this.cool = .9; this.emit('burst'); }
    }
  }
  // ---------- one small step of time ----------
  step(dt, stick = { x: 0, y: 0 }) { // stick: x is down the field toward 100, y is across the field
    if (this.state !== 'live') return; this.t += dt; this.cool -= dt; this.burst -= dt; this.slip -= dt; this.dive -= dt;
    const d = this.dir, P = this.players, [qb, rb] = P, pushed = Math.hypot(stick.x, stick.y) > .2;
    if (this.handoff && this.t >= this.handoff && this.carrier === qb && !this.grab) { this.carrier = rb; this.handoff = 0; this.emit('handoff'); }
    if (this.grab) return this.wrestle(dt);
    if (this.side === 1 && this.canThrow && (this.t > this.throwAt || this.t > .7 && this.players.some(q => q.team === 0 && dist(q, qb) < 2.4))) { // the visitors' quarterback looks for an open gorilla, further is better
      const best = this.receivers.map(r => [this.open(r) + (r.x - this.los) * d * (this.play.id === 'bomb' ? .16 : .03) + this.rnd() * (3 - this.skill), r]).sort((a, b) => b[0] - a[0])[0]; this.throwTo(best[1]); }
    const c = this.carrier, running = c && (c !== qb || this.play.kind === 'run' && !this.handoff || (c.x - this.los) * d > .3);
    if (c === qb && this.play.kind === 'pass' && running) this.ran = true;
    // line blocking: each rusher is held up by a lineman for a while
    for (let i = 0; i < 2; i++) { const l = P[2 + i], r = P[6 + i];
      if (!r.broke && !r.engaged && dist(l, r) < 1.3) { r.engaged = l; r.hold = (this.blitz ? .15 : this.play.kind === 'pass' ? this.side ? 1.7 : 2.6 : 1) + this.rnd() * (this.side ? 1 : 1.6 - this.skill * .25); }
      if (r.engaged) { r.hold -= dt; if (r.hold <= 0) { r.engaged = null; r.broke = true; l.stun = .9; } } }
    for (const p of P) {
      if (p.stun > 0) { p.stun -= dt; p.vx *= .8; p.vy *= .8; p.x += p.vx * dt; p.y += p.vy * dt; continue; }
      let tx = p.x, ty = p.y, speed = p.speed * Math.min(1, .35 + this.t * 1.6);
      const off = p.team === this.side, controlled = p.team === 0 && (this.side === 0 ? p === c : p === this.user);
      if (controlled) {
        let mx = stick.x, my = stick.y;
        if (!pushed && this.side === 0) { if (running) { [mx, my] = this.steer(p); } else mx = my = 0; } // no thumb on the stick: the runner finds the way himself
        else if (!pushed) { if (running || this.pass || this.play.kind === 'run' && this.t > .7) { [mx, my] = this.chase(p); speed *= .8; } else { mx = clamp((this.los + 6 * d - p.x) / 3, -1, 1); my = clamp((15 + (p.y < 15 ? -4 : 4) - p.y) / 3, -1, 1); speed *= .6; } } // left alone, your defender covers the middle and then goes for the ball
        if (this.side === 0 && this.burst > 0) speed *= 1.4; if (this.side === 0 && this.slip > 0) { my += this.jukeY * 1.3; speed *= 1.15; }
        if (this.side === 1 && this.dive > 0) speed *= 1.75;
        const n = Math.max(1, Math.hypot(mx, my)); tx = p.x + mx / n * 3; ty = p.y + my / n * 3;
      } else if (off) {
        if (p === c && running) { const [mx, my] = this.steer(p); tx += mx * 3; ty += my * 3; }
        else if (p === c) { if (this.play.kind === 'pass') { const near = P.filter(q => q.team !== p.team && dist(q, p) < 4)[0]; tx = this.los - 6 * d; ty = near ? p.y + Math.sign(p.y - near.y || 1) * 3 : 15; speed *= .6; } else { tx = this.los - 5 * d; ty = rb.y; speed *= .5; } }
        else if (this.pass?.r === p) { tx = this.pass.to.x; ty = this.pass.to.y; }
        else if (p.role === 'line') { const r = P[p === P[2] ? 6 : 7]; if (this.play.kind === 'pass') { tx = Math.abs(r.x - p.x) < 3 ? r.x - .5 * d : this.los - 1.5 * d; ty = r.y; speed *= .8; } else { tx = r.x; ty = r.y + (this.hole > 18 ? -1 : p === P[2] ? 1 : -1); } if (running && r.broke) { tx = c.x + 3 * d; ty = c.y; } }
        else if (p.role === 'rb' && this.handoff) { tx = qb.x + .5 * d; ty = qb.y; }
        else if (running && c !== p) { const foe = P.filter(q => q.team !== p.team && q.role !== 'rush').sort((m, n) => dist(m, p) - dist(n, p))[0]; if (foe && dist(foe, p) < 6) { tx = foe.x; ty = foe.y; speed *= .8; if (dist(foe, p) < 1.1 && !foe.blocked) { foe.blocked = true; foe.stun = .55; p.stun = .5; } } else { tx = p.x + 4 * d; speed *= .8; } }
        else if (p.route) { const g = p.route[0]; if (g) { tx = g.x; ty = g.y; if (dist(p, g) < .8) p.route.shift(); } else tx = p.x + 3 * d; }
      } else {
        if (p.engaged) { p.x += d * -.5 * dt * (this.side ? .6 : 1); p.vx = p.vy = 0; continue; }
        if (p.wait > 0 && this.t < p.wait) continue;
        const i = P.indexOf(p);
        if (this.pass && dist(p, this.pass.to) < 12) { tx = this.pass.to.x; ty = this.pass.to.y; speed *= .9; }
        else if (running || c && (p.role === 'rush' || this.blitz)) { [tx, ty] = this.cut(p, c); speed *= .95; }
        else if (p.role === 'db') { const w = P[i === 10 ? 4 : 5], lag = this.play.id === 'bomb' ? 1.2 : 2; tx = w.x + d * lag + w.vx * .15; ty = w.y + w.vy * .15; }
        else if (p.role === 'lb') { if (this.play.kind === 'run' && this.t > .7) { [tx, ty] = this.cut(p, c); } else { tx = this.los + 6 * d; ty = i === 8 ? Math.min(14, rb.y) : Math.max(16, rb.y); speed *= .7; } }
      }
      const dx = tx - p.x, dy = ty - p.y, n = Math.hypot(dx, dy), k = n > .15 ? Math.min(speed, n / dt) / n : 0, ease = 1 - Math.exp(-9 * dt);
      p.vx += (dx * k - p.vx) * ease; p.vy += (dy * k - p.vy) * ease; p.x = clamp(p.x + p.vx * dt, -9.5, 109.5); p.y += p.vy * dt; p.step += Math.hypot(p.vx, p.vy) * dt; if (Math.abs(p.vx) > 1) p.face = Math.sign(p.vx);
      if (p !== c) p.y = clamp(p.y, .5, WIDE - .5);
    }
    // bodies do not pass through each other
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], n = dist(a, b); if (n < .9 && n > .001) { const k = (.9 - n) / 2 / n, x = (b.x - a.x) * k, y = (b.y - a.y) * k; a.x -= x; a.y -= y; b.x += x; b.y += y; } }
    if (this.pass) return this.fly(dt);
    const h = this.carrier; if (!h) return;
    this.ball = { x: h.x, y: h.y, h: 0 };
    if ((h.x - (this.side ? 0 : 100)) * d >= 0) return this.scored();
    if (h.y < 0 || h.y > WIDE) return this.tackled('out');
    if (this.side === 0 && this.slip > 0) return;
    for (const p of P) if (p.team !== h.team && p.stun <= 0 && !p.engaged) {
      const reach = p === this.user && this.dive > 0 ? 1.6 : 1.05;
      if (dist(p, h) < reach) { this.grab = { c: h, by: p, t: 0, taps: 0, wraps: 0, need: h.team === 0 ? 3 + this.breaks * 2 + (this.blitz ? 2 : 0) + (h === qb && !this.ran && this.play.kind === 'pass' ? 2 : 0) : 0 }; this.emit('grab', { mine: h.team === 0, sack: h === qb && this.play.kind === 'pass' && !running }); break; }
    }
  }
  wrestle(dt) { const g = this.grab; g.t += dt; g.c.vx = g.c.vy = g.by.vx = g.by.vy = 0;
    const free = () => { this.grab = null; g.by.stun = 1.3; this.breaks++; this.burst = g.c.team === 0 ? .3 : 0; this.emit('broke', { mine: g.c.team === 0 }); };
    if (g.c.team === 0) { if (g.taps >= g.need && this.breaks < 2) return free(); if (g.t > .85) return this.tackled('down'); }
    else if (g.t > .55) { const chance = this.breaks ? 0 : Math.max(0, (g.by.team === 0 && g.by === this.user ? .14 : .22) + this.skill * .05 - g.wraps * .05); if (this.rnd() < chance) return free(); return this.tackled('down'); }
  }
  // which way an AI runner heads: forward, around whoever is in front
  steer(p) { const d = this.dir; let mx = 1.4 * d, my = 0;
    if (this.play.kind === 'run' && (p.x - this.los) * d < 1) { my = clamp((this.hole - p.y) / 3, -1.3, 1.3); mx = (this.play.id === 'sweep' && p.y < 21 ? .25 : 1) * d; }
    for (const q of this.players) if (q.team !== p.team && q.stun <= 0) { const ax = (q.x - p.x) * d, ay = q.y - p.y; if (ax > -.5 && ax < 5 && Math.abs(ay) < 4) my -= (ay >= 0 ? 1 : -1) * (5 - ax) * (4 - Math.abs(ay)) / 22; }
    if (p.y < 3) my += 1.5; if (p.y > WIDE - 3) my -= 1.5; const n = Math.max(1, Math.hypot(mx, my)); return [mx / n, my / n]; }
  cut(p, c) { if (!c) return [p.x, p.y]; const lead = clamp(dist(p, c) / 12, 0, .8); return [c.x + c.vx * lead, c.y + c.vy * lead]; }
  chase(p) { const c = this.pass ? this.pass.to : this.carrier || this.ball; const [x, y] = c.vx === undefined ? [c.x, c.y] : this.cut(p, c), n = Math.max(1, Math.hypot(x - p.x, y - p.y)); return [(x - p.x) / n, (y - p.y) / n]; }
  fly(dt) { const s = this.pass; s.t += dt; const k = Math.min(1, s.t / s.time);
    this.ball = { x: s.from.x + (s.to.x - s.from.x) * k, y: s.from.y + (s.to.y - s.from.y) * k, h: Math.sin(k * Math.PI) * (s.deep ? 6 : 2) };
    if (k < 1) return;
    const r = s.r, near = this.players.filter(p => p.team !== r.team && p.stun <= 0).sort((a, b) => dist(a, s.to) - dist(b, s.to))[0], cover = near ? dist(near, s.to) : 9, far = dist(r, s.to);
    const mine = r.team === 0, userThere = !mine && near === this.user && cover < 2.2;
    let p = far > 3 ? 0 : cover > 2.8 ? .95 : cover > 1.4 ? .72 : .42; if (s.deep) p *= .85; if (mine) p = Math.min(.97, p * 1.08); else p *= .76 + this.skill * .06; if (userThere) p *= .5;
    this.pass = null;
    if (s.to.x <= -10 || s.to.x >= 110) p = 0;
    if (this.rnd() < p) { this.carrier = r; r.x = s.to.x; r.y = s.to.y; this.ball = { x: r.x, y: r.y, h: 0 }; this.ran = true; this.burst = 0; this.cool = 0; this.emit('catch', { mine, yards: Math.round((r.x - this.los) * this.dir), deep: s.deep }); if (near && cover < .8) near.stun = .3; if ((r.x - (this.side ? 0 : 100)) * this.dir >= 0) this.scored(); return; }
    const pick = far < 3 && cover < 2 && this.rnd() < (userThere ? .55 : mine ? .16 + this.skill * .06 : .22);
    if (pick) { const at = clamp(s.to.x, 2, 98); this.emit('pick', { mine: near.team === 0, at }); this.over({ turnover: true, at, text: near.team === 0 ? 'INTERCEPTION!' : 'PICKED OFF!' }); return; }
    this.emit('incomplete'); this.over({ text: 'INCOMPLETE', stay: true });
  }
  tackled(how) { const c = this.carrier, d = this.dir, spot = Math.round(c.x), own = this.side ? 100 : 0;
    this.grab = null;
    if ((c.x - own) * d <= 0) { this.score[1 - this.side] += 2; this.emit('safety', { mine: this.side === 1 }); return this.over({ text: 'SAFETY! 2 POINTS', turnover: true, safety: true }); }
    const yards = Math.round((c.x - this.los) * d), sack = c === this.players[0] && this.play.kind === 'pass' && yards < 0;
    if (sack) this.emit('sack', { mine: this.side === 1 });
    this.emit('down', { how });
    this.over({ spot: clamp(spot, 1, 99), text: sack ? `SACKED! ${-yards} YARD LOSS` : how === 'out' ? `OUT OF BOUNDS. ${gain(yards)}` : gain(yards) });
  }
  over({ spot, stay, turnover, at, safety, text }) { // the play is finished: move the chains
    this.state = 'dead'; const before = this.side; let note = '';
    if (safety) this.next = () => this.turn(30);
    else if (turnover) { const own = before ? at : 100 - at; this.next = () => this.turn(own); }
    else {
      if (!stay) this.los = spot;
      if ((this.los - this.first) * this.dir >= 0) { this.chains(); note = 'FIRST DOWN!'; this.emit('first', { mine: before === 0 }); this.next = () => this.again(); }
      else if (this.down === 4) { note = 'TURNOVER ON DOWNS'; const own = 100 - this.gained; this.next = () => this.turn(own); }
      else { this.down++; this.next = () => this.again(); }
    }
    this.result = { text, note };
  }
  again() { this.state = 'pick'; this.lineUp(null); }
  scored() { const s = this.side; this.grab = null; this.score[s] += 6; this.state = 'dead'; this.result = { text: 'TOUCHDOWN!', note: '' }; this.emit('touchdown', { mine: s === 0 }); this.next = () => { this.state = 'kick'; this.kick = 'extra'; }; }
  // ---------- kicks: good says whether the foot met the ball well ----------
  kickDone(good) { const s = this.side;
    if (this.kick === 'extra') { if (good) this.score[s] += 1; this.emit('kick', { good, mine: s === 0, extra: true }); return this.turn(25); }
    if (this.kick === 'goal') { if (good) this.score[s] += 3; this.emit('kick', { good, mine: s === 0 }); return this.turn(good ? 25 : Math.max(25, 100 - this.gained)); }
  }
  punt() { const far = 36 + Math.floor(this.rnd() * 10), land = this.gained + far; this.emit('punt', { far }); this.turn(land >= 100 ? 25 : Math.max(5, 100 - land)); }
  // the ball goes to the other team, unless the game is finished
  turn(own) { const next = 1 - this.side, level = this.had[0] === this.had[1];
    if (level && this.had[0] >= DRIVES) { if (this.score[0] !== this.score[1]) { this.state = 'over'; this.emit('final'); return; } this.extra++; this.emit('extra'); }
    this.drive(next, clamp(own, 1, 99)); }
  // what the visitors call on offense
  theirCall() { const far = this.toGo, r = this.rnd(); if (far > 8) return r < .4 ? 'slant' : r < .75 ? 'bomb' : r < .88 ? 'sweep' : 'dive'; if (far < 3) return r < .45 ? 'dive' : r < .75 ? 'sweep' : r < .92 ? 'slant' : 'bomb'; return PLAYS[r * 4 | 0].id; }
  theirFourth() { return this.fieldGoal <= 45 ? 'goal' : this.toGo <= 2 && this.gained > 50 ? 'go' : 'punt'; }
}
const gain = y => y > 0 ? `GAIN OF ${y} YARD${y === 1 ? '' : 'S'}` : y < 0 ? `LOSS OF ${-y} YARD${y === -1 ? '' : 'S'}` : 'NO GAIN';
