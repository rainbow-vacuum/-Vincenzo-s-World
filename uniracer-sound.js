// One Wheel Wild: the soundtrack and every sound effect, all made in code with the AudioContext. No sound files.
// Each tour has its own song: its own key, scale, speed, chords and drum beat. The song builds up in parts, and gets wilder when you are on fire.
const SCALES = { maj: [0, 2, 4, 5, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], dor: [0, 2, 3, 5, 7, 9, 10], min: [0, 2, 3, 5, 7, 8, 10], phr: [0, 1, 3, 5, 7, 8, 10], har: [0, 2, 3, 5, 7, 8, 11] };
// key (half steps above A), scale, beats a minute, four chords, drum beat, lead sound
const SONGS = [[3, 'maj', 138, [0, 5, 3, 4], 0, 'square'], [5, 'mix', 142, [0, 6, 3, 0], 1, 'triangle'], [0, 'dor', 146, [0, 3, 0, 4], 0, 'square'], [7, 'maj', 150, [0, 4, 5, 3], 2, 'sawtooth'], [2, 'dor', 154, [0, 6, 5, 6], 1, 'square'],
  [10, 'min', 158, [0, 5, 6, 4], 2, 'sawtooth'], [5, 'min', 162, [0, 6, 5, 4], 0, 'square'], [8, 'har', 168, [0, 5, 3, 4], 1, 'sawtooth'], [1, 'phr', 174, [0, 1, 0, 6], 2, 'sawtooth']];
const KICK = ['x...x...x...x...', 'x.....x...x.....', 'x..x....x..x..x.'], BASS = ['x..x..x.x..x..x.', 'x.x...x.x.x...x.', 'x...x.x...x.x.xx'];
const _ = undefined, LEADS = [ // steps on a five note ladder, two bars each
  [0, _, 2, _, 4, _, 2, 3, 4, _, _, _, 2, _, _, _, 5, _, 4, _, 3, _, 2, _, 3, _, 2, _, 0, _, _, _],
  [4, _, 4, 5, _, 4, _, 2, _, _, 2, 3, 4, _, _, _, 7, _, 5, _, 4, _, 5, _, 4, _, _, _, _, _, 2, 3],
  [0, 2, 4, 2, 5, 4, 2, 4, 7, _, 5, _, 4, _, _, _, 0, 2, 4, 2, 5, 4, 7, 5, 9, _, 7, _, 5, _, _, _],
  [7, _, _, 5, _, _, 4, _, 5, _, _, 4, _, _, 2, _, 4, _, 5, _, 7, _, 9, _, 7, _, _, _, _, _, _, _]];

export function makeSound(kit) {
  let ac = null, out = null, mus = null, fxg = null, send = null, bassF = null, noise = null, hum = null, humG = null, wind = null, windG = null, windF = null, nodes = [], loops = [], step = 0, next = 0, mode = '', tour = -1;
  const node = n => { nodes.push(n); return n; };
  function drop() { for (const l of loops) { try { l.stop(); } catch {} } for (const n of nodes) { try { n.disconnect(); } catch {} } nodes = []; loops = []; ac = out = null; next = 0; }
  function live() { const a = kit.sound(); if (!a) { if (out) out.gain.value = 0; return null; } if (a !== ac) { drop(); ac = a; rig(); } out.gain.value = 1; return a; }
  function rig() { const comp = node(ac.createDynamicsCompressor()); comp.threshold.value = -14; comp.ratio.value = 8; comp.attack.value = .002; comp.release.value = .12; out = node(ac.createGain()); out.gain.value = .85; out.connect(comp).connect(ac.destination); mus = node(ac.createGain()); mus.gain.value = 1.05; mus.connect(out); fxg = node(ac.createGain()); fxg.gain.value = .7; fxg.connect(out);
    const d = node(ac.createDelay(1)), fb = node(ac.createGain()), wet = node(ac.createGain()); d.delayTime.value = .27; fb.gain.value = .3; wet.gain.value = .4; send = node(ac.createGain()); send.connect(d); d.connect(fb).connect(d); d.connect(wet).connect(mus); // an echo for the lead
    bassF = node(ac.createBiquadFilter()); bassF.type = 'lowpass'; bassF.frequency.value = 560; bassF.Q.value = 6; bassF.connect(mus);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const ch = noise.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    hum = node(ac.createOscillator()); hum.type = 'sawtooth'; const hf = node(ac.createBiquadFilter()); hf.type = 'lowpass'; hf.frequency.value = 380; humG = node(ac.createGain()); humG.gain.value = 0; hum.connect(hf).connect(humG).connect(fxg); hum.start(); // the wheel
    wind = node(ac.createBufferSource()); wind.buffer = noise; wind.loop = true; windF = node(ac.createBiquadFilter()); windF.type = 'bandpass'; windF.Q.value = .6; windG = node(ac.createGain()); windG.gain.value = 0; wind.connect(windF).connect(windG).connect(fxg); wind.start(); loops.push(hum, wind); }
  const tone = (dst, type, f0, f1, t, dur, vol, att = .004) => { const o = ac.createOscillator(), g = ac.createGain(); vol = Math.max(.0002, vol); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(dst); o.start(t); o.stop(t + dur + .03); o.onended = () => g.disconnect(); return g; };
  const hiss = (dst, t, dur, vol, type, f, q = .8, f1 = 0) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur); fl.Q.value = q; g.gain.setValueAtTime(Math.max(.0002, vol), t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl).connect(g).connect(dst); s.start(t, Math.random() * .5); s.stop(t + dur + .03); s.onended = () => g.disconnect(); };

  // ---------- the band ----------
  const kick = (t, v = .6) => { tone(mus, 'sine', 160, 42, t, .17, v, .002); hiss(mus, t, .02, v * .2, 'highpass', 3000); }, snare = (t, v = .3) => { hiss(mus, t, .14, v, 'bandpass', 1900, .7); tone(mus, 'triangle', 230, 150, t, .09, v * .6, .002); }, hat = (t, open, v = .09) => hiss(mus, t, open ? .11 : .035, v, 'highpass', 8200), clap = (t, v = .2) => { for (const w of [0, .012, .026]) hiss(mus, t + w, .07, v, 'bandpass', 1300, 1.4); };
  function play(i, t, st, len) { const [root, scale, , prog, beat, voice] = SONGS[st.tour], S = SCALES[scale], s = i % 16, bar = i >> 4, hz = n => 55 * 2 ** ((root + n) / 12), deg = d => S[(d % 7 + 7) % 7] + 12 * Math.floor(d / 7), five = scale === 'maj' || scale === 'mix' ? [0, 1, 2, 4, 5] : [0, 2, 3, 4, 6], rung = n => deg(five[(n % 5 + 5) % 5] + 7 * Math.floor(n / 5)), chord = prog[bar % 4];
    if (st.mode === 'menu') { if (s === 0) for (const k of [0, 2, 4]) tone(mus, 'triangle', hz(deg(chord + k)) * 2, 0, t, len * 15, .09, .3); if (s % 2 === 0) tone(mus, 'triangle', hz(deg(chord + [0, 2, 4, 7, 4, 2, 4, 2][s >> 1])) * 4, 0, t, .3, .08).connect(send); if (s % 8 === 4) hat(t, false, .04); return; } // the card: only a soft, slow pattern
    if (st.mode === 'count') { if (s % 4 === 0) hat(t, false, .12); if (s % 2 === 0) tone(bassF, 'sawtooth', hz(0), 0, t, len * 1.5, .16); return; }
    // the song in parts: a short start, part A with the runs, part B with the tune, a break, then everything at once
    const b = bar < 2 ? -1 : (bar - 2) % 28, part = b < 0 ? 'in' : b < 8 ? 'a' : b < 16 ? 'b' : b < 20 ? 'gap' : 'c', lastOfGap = part === 'gap' && b === 19, hot = st.fire, full = part === 'c' || hot;
    if (part !== 'gap') { if (KICK[beat][s] === 'x') kick(t); if (s === 4 || s === 12) { snare(t); if (full) clap(t, .14); } if (beat === 2 && s === 15) snare(t, .12); }
    else { if (s % 4 === 0 && b < 19) hat(t, true, .1); if (lastOfGap) { if (s >= 8 || s % 2 === 0) snare(t, .1 + s * .014); if (s === 0) hiss(mus, t, len * 16, .12, 'bandpass', 500, 1, 6000); } } // a drum roll and a rising whoosh lead back in
    if (s % 2 === 0) hat(t, s % 4 === 2 && (st.fast || full), s % 4 === 2 ? .1 : .06); else if (st.fast || full) hat(t, false, .04);
    if (part !== 'gap' && BASS[beat][s] === 'x') tone(bassF, 'sawtooth', hz(deg(chord)) * (s % 8 === 6 ? 2 : 1), 0, t, len * 1.7, .3);
    if (part === 'gap' && s === 0) tone(bassF, 'sawtooth', hz(deg(chord)), 0, t, len * 14, .2, .05);
    if (part !== 'in') { const run = [0, 2, 4, 7, 4, 2, 4, 2, 0, 2, 4, 7, 9, 7, 4, 2]; if (part !== 'b' || s % 2 === 0) tone(mus, 'triangle', hz(deg(chord + run[s])) * 4, 0, t, .1, part === 'gap' ? .07 : .05).connect(send); }
    if (part === 'b' || part === 'c') { const phrase = LEADS[part === 'b' ? [0, 1, 0, 3][(b - 8) >> 1 & 3] : [2, 1, 2, 3][(b - 20) >> 1 & 3]], at = (bar & 1) * 16 + s, n = phrase[at]; if (n !== _) { let hold = 1; while (hold < 6 && phrase[at + hold] === _ && at + hold < 32) hold++; const f = hz(rung(n)) * (full ? 8 : 4), g = tone(mus, voice, f, 0, t, len * hold * .92, voice === 'triangle' ? .1 : .055, .01); g.connect(send); if (hot) tone(mus, 'square', f * 2, 0, t, len * .8, .02); } } }

  const say = f => (...a) => { if (live()) f(ac.currentTime + .004, ...a); };
  const fx = {
    jump: say(t => tone(fxg, 'square', 240, 720, t, .14, .1)), land: say((t, h) => { tone(fxg, 'sine', 150, 52, t, .13, Math.min(.3, .06 + h / 90)); hiss(fxg, t, .05, .06, 'lowpass', 900); }),
    stunt: say((t, n) => { hiss(fxg, t, .22, .1, 'highpass', 1200); [0, 4, 7, 12, 16, 19].slice(0, 2 + Math.min(4, n)).forEach((k, i) => tone(fxg, 'triangle', 523 * 2 ** (k / 12), 0, t + i * .045, .17, .12)); }),
    chain: say((t, n) => { for (let i = 0; i < 3; i++) tone(fxg, 'square', 660 * 2 ** ((n * 2 + i * 4) / 12), 0, t + i * .05, .1, .07); }), fire: say(t => { hiss(fxg, t, .7, .22, 'bandpass', 300, .8, 3200); [0, 7, 12, 19, 24].forEach((k, i) => tone(fxg, 'sawtooth', 220 * 2 ** (k / 12), 0, t + i * .06, .3, .08)); }),
    wipe: say(t => { [0, .1, .22, .38].forEach((w, i) => tone(fxg, 'square', 260 - i * 40, 90, t + w, .12, .13)); hiss(fxg, t, .25, .2, 'lowpass', 700); }), bonk: say(t => { tone(fxg, 'triangle', 190, 60, t, .22, .3, .002); hiss(fxg, t, .12, .22, 'lowpass', 1100); tone(fxg, 'square', 520, 260, t + .05, .18, .06); }),
    slip: say(t => tone(fxg, 'sine', 900, 180, t, .32, .16)), fall: say(t => tone(fxg, 'sine', 900, 110, t, .8, .13)), mud: say(t => { hiss(fxg, t, .25, .22, 'lowpass', 500); tone(fxg, 'sine', 120, 60, t, .2, .16); }), helix: say(t => tone(fxg, 'sawtooth', 200, 1400, t, .35, .1)),
    nana: say((t, n) => tone(fxg, 'triangle', 880 * 2 ** (Math.min(12, n) / 12), 0, t, .09, .1, .002)), gold: say(t => [0, 4, 7, 12, 16, 19, 24].forEach((k, i) => tone(fxg, 'triangle', 660 * 2 ** (k / 12), 0, t + i * .055, .3, .12))), hoop: say((t, n) => { for (const k of [0, 7, 12]) tone(fxg, 'triangle', 587 * 2 ** ((k + n * 2 % 12) / 12), 0, t + k * .006, .28, .11); }),
    spring: say(t => { tone(fxg, 'sine', 160, 900, t, .3, .2); tone(fxg, 'triangle', 320, 1300, t + .03, .25, .07); }), pad: say(t => { hiss(fxg, t, .4, .16, 'bandpass', 500, 1.5, 5000); tone(fxg, 'sawtooth', 220, 880, t, .3, .07); }), slam: say(t => tone(fxg, 'sawtooth', 1300, 160, t, .26, .09)),
    thud: say(t => { tone(fxg, 'sine', 110, 34, t, .3, .5, .002); hiss(fxg, t, .2, .25, 'lowpass', 500); }), smash: say(t => { hiss(fxg, t, .2, .3, 'bandpass', 900, .5); for (let i = 0; i < 4; i++) tone(fxg, 'square', 300 + Math.random() * 700, 100, t + i * .025, .07, .07); }),
    stomp: say((t, v) => { tone(fxg, 'sine', 90, 30, t, .25, .35 * v, .002); hiss(fxg, t, .15, .2 * v, 'lowpass', 400); }), prank: say(t => [0, .12, .24].forEach((w, i) => tone(fxg, 'sawtooth', 300 - i * 60, 200 - i * 60, t + w, .14, .12))),
    count: say((t, go) => { tone(fxg, 'square', go ? 880 : 440, 0, t, go ? .45 : .14, .15); if (go) hiss(fxg, t, .5, .15, 'bandpass', 800, 1, 5000); }), lap: say(t => { tone(fxg, 'triangle', 660, 0, t, .1, .13); tone(fxg, 'triangle', 990, 0, t + .1, .22, .13); }),
    win: say(t => [0, 4, 7, 12, 7, 12, 16, 19, 24].forEach((k, i) => { tone(fxg, 'triangle', 523 * 2 ** (k / 12), 0, t + i * .09, .25, .14); tone(fxg, 'square', 261 * 2 ** (k / 12), 0, t + i * .09, .2, .04); })), lose: say(t => [0, -2, -4, -7].forEach((k, i) => tone(fxg, 'triangle', 330 * 2 ** (k / 12), 320 * 2 ** (k / 12), t + i * .18, .28, .12))),
    cheer: say(t => { for (let i = 0; i < 9; i++) { const f = 300 + Math.random() * 300; tone(fxg, 'sine', f, f * 1.5, t + Math.random() * .5, .25, .05); } hiss(fxg, t, 1.2, .08, 'bandpass', 1500, .4); }), ui: say(t => tone(fxg, 'triangle', 700, 0, t, .06, .08)), unlock: say(t => [0, 5, 7, 12, 17].forEach((k, i) => tone(fxg, 'square', 440 * 2 ** (k / 12), 0, t + i * .07, .2, .07))), dry: say(t => tone(fxg, 'square', 150, 110, t, .08, .06)),
  };
  // st: { tour, mode: 'menu' | 'count' | 'race', fast, fire, rush, speed, ground, turbo }. Call every frame.
  function tick(st) { const a = live(); if (!a) { next = 0; return; } const t = a.currentTime, v = Math.min(1, st.speed / 50), on = st.mode === 'race';
    humG.gain.setTargetAtTime(on && st.ground ? .012 + v * .035 : 0, t, .05); hum.frequency.setTargetAtTime(48 + st.speed * 3.6, t, .05); windG.gain.setTargetAtTime(on ? v * v * .11 + (st.turbo ? .14 : 0) : 0, t, .08); windF.frequency.setTargetAtTime(st.turbo ? 1900 : 350 + st.speed * 26, t, .1);
    bassF.frequency.setTargetAtTime(st.fire ? 1500 : 420 + v * 500, t, .2); if (st.mode !== mode || st.tour !== tour) { mode = st.mode; tour = st.tour; step = 0; next = 0; }
    if (next < t) next = t + .05; const len = 60 / SONGS[tour][2] / 4 / (st.rush ? 1.06 : 1) * (mode === 'menu' ? 1.5 : 1); while (next < t + .18) { play(step++, next, st, len); next += len; } }
  return { fx, tick, dispose: drop };
}
