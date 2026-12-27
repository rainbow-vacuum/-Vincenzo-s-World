// Muddy Knuckles: the music and the sounds. Our own tunes, written here as notes and played by the browser. Nothing is loaded from outside.
// A tune: bpm, root (a MIDI note), scale, the chord of each bar (a step of the scale), and for each bar eight notes of melody.
// Melody and bass letters: 0-9 and a-e are steps of the scale (7 is one octave up), "." is a rest, "-" holds the note before.
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], MIXO = [0, 2, 4, 5, 7, 9, 10], HARM = [0, 2, 3, 5, 7, 8, 11];
export const TUNES = {
  jungle: { bpm: 132, root: 60, scale: MAJOR, bars: [0, 0, 3, 4, 0, 0, 3, 4], voice: 'marimba', bass: '0..04.0.', arp: [0, 2, 1, 2],
    lead: ['4.4247.4', '5.4.2.0.', '3.357.75', '4.6.8.64', '4.4247.9', '8.7.4.2.', '5.7.9.75', '8.6.4.6.'], kick: 'x..x..x.x..x..x.', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx' },
  canyon: { bpm: 138, root: 52, scale: MIXO, bars: [0, 0, 6, 3, 0, 0, 6, 3], voice: 'square', bass: '00.00.70', arp: null, up: 12,
    lead: ['7.7.6.4.', '4.6.7---', '8.8.6.8.', '7.5.3.5.', '7.7.9.b.', 'b.9.7---', 'a.8.6.8.', '7.5.7.9.'], kick: 'x.....x.x.....x.', snare: '....x.......x..x', hat: 'x.x.x.x.x.x.x.x.' },
  snow: { bpm: 126, root: 55, scale: MAJOR, bars: [0, 5, 3, 4, 0, 5, 3, 4], voice: 'bell', bass: '0.4.0.47', arp: [0, 1, 2, 3], up: 12,
    lead: ['2.4.7.4.', '7.5.7.9.', '7.5.3.5.', '6.4.6.8.', '9.7.4.7.', '9.7.5.7.', 'a.7.5.7.', '8.6.4.1.'], kick: 'x.......x.x.....', snare: '....x.......x...', hat: '..x...x...x...xx' },
  night: { bpm: 116, root: 50, scale: MINOR, bars: [0, 6, 5, 6, 0, 6, 5, 6], voice: 'soft', bass: '0..0.07.', arp: [0, 2, 3, 2], up: 12,
    lead: ['7..7.4.2', '8..8.6.4', '7..7.5.2', '6.8.a.8.', '7..9.7.4', '8..a.8.6', '9..7.5.7', '8.6.4.6.'], kick: 'x..x....x.x.....', snare: '....x..x....x...', hat: 'x.x.x.xxx.x.x.xx' },
  lava: { bpm: 150, root: 52, scale: HARM, bars: [0, 0, 5, 4, 0, 0, 5, 4], voice: 'square', bass: '07070707', arp: [0, 1, 2, 1], up: 12,
    lead: ['0247.742', '0247.9.7', '5.79.c97', '4.68.b86', '7.9.b.97', 'e.b.9.7.', 'c.9.7.9.', 'b.8.6.4.'], kick: 'x...x...x...x.x.', snare: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx' },
  shop: { bpm: 100, root: 53, scale: MAJOR, bars: [0, 5, 1, 4], voice: 'marimba', bass: '0...4...', arp: [0, 1, 2, 1], up: 12, swing: .3,
    lead: ['4.2.0.2.', '7.5.2.5.', '5.3.1.3.', '4.6.8.6.'], kick: 'x.......x.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
};
const num = ch => ch >= 'a' ? ch.charCodeAt(0) - 87 : +ch, hz = m => 440 * 2 ** ((m - 69) / 12);

export function Sound(kit) {
  const noises = new WeakMap(), noise = ac => { let b = noises.get(ac); if (!b) { b = ac.createBuffer(1, ac.sampleRate * .6 | 0, ac.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noises.set(ac, b); } return b; };
  // one note: slide from f0 to f1, fading out
  function tone(f0, f1, dur, vol, type = 'triangle', wait = 0, out, at0) { const ac = out ? out.context : kit.sound(); if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = (at0 ?? ac.currentTime) + wait; o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(out || ac.destination); o.start(t); o.stop(t + dur + .02); }
  function hiss(dur, vol, freq, kind = 'bandpass', wait = 0, out, at0, q = 1) { const ac = out ? out.context : kit.sound(); if (!ac) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = (at0 ?? ac.currentTime) + wait; s.buffer = noise(ac); f.type = kind; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f).connect(g).connect(out || ac.destination); s.start(t, Math.random() * .3); s.stop(t + dur + .02); }

  // ---------- music ----------
  let band = null;
  const hush = () => { if (!band) return; try { const b = band.bus; b.gain.setTargetAtTime(0, band.ac.currentTime, .06); setTimeout(() => { try { b.disconnect(); } catch { /* gone already */ } }, 500); } catch { /* the sound was switched off */ } band = null; };
  const VOICE = { marimba: (o, t, f, d, v) => { tone(f, f, Math.min(d, .28), v * 1.5, 'triangle', 0, o, t); tone(f * 4, f * 4, .05, v * .35, 'sine', 0, o, t); }, bell: (o, t, f, d, v) => { tone(f, f, d * 1.5, v * 1.2, 'sine', 0, o, t); tone(f * 2, f * 2, d, v * .5, 'triangle', 0, o, t); tone(f * 3, f * 3, .1, v * .2, 'sine', 0, o, t); },
    square: (o, t, f, d, v) => { tone(f, f, d, v * .55, 'square', 0, o, t); tone(f * 1.005, f * 1.005, d, v * .3, 'sawtooth', 0, o, t); }, soft: (o, t, f, d, v) => { tone(f, f, d * 1.2, v * 1.25, 'triangle', 0, o, t); tone(f * .5, f * .5, d, v * .5, 'sine', 0, o, t); } };
  function step(tu, n, t, len) { const o = band.bus, bar = Math.floor(n / 16) % tu.bars.length, s = n % 16, chord = tu.bars[bar], note = d => tu.root + tu.scale[(d % 7 + 7) % 7] + 12 * Math.floor(d / 7);
    if (tu.kick[s] === 'x') tone(150, 44, .13, .3, 'sine', 0, o, t); if (tu.snare[s] === 'x') { hiss(.11, .13, 1900, 'bandpass', 0, o, t); tone(190, 120, .06, .07, 'triangle', 0, o, t); } if (tu.hat[s] === 'x') hiss(.035, s % 4 === 2 ? .05 : .03, 7500, 'highpass', 0, o, t);
    if (s % 2 === 0) { const i = s / 2, b = tu.bass[i]; if (b !== '.' && b !== '-') { const f = hz(note(chord + num(b)) - 24 + (tu.up || 0)); tone(f, f, len * 1.9, .15, 'triangle', 0, o, t); tone(f, f, len * 1.3, .035, 'sawtooth', 0, o, t); }
      const l = tu.lead[bar % tu.lead.length], c = l[i]; if (c !== '.' && c !== '-') { let hold = 1; while (i + hold < 8 && l[i + hold] === '-') hold++; VOICE[tu.voice](o, t, hz(note(num(c)) + (tu.up || 0)), len * 2 * hold * .92, .075); } }
    if (tu.arp) { const a = tu.arp[s % tu.arp.length], f = hz(note(chord + [0, 2, 4, 7][a]) + (tu.up || 0) - 12); if (s % 2 || !tu.swing) tone(f, f, len * .9, .028, 'triangle', 0, o, t); } }
  // call every frame: id is a tune's name, or '' for silence. fast is for the last lap
  function music(id, fast) { const ac = id ? kit.sound() : null; if (!ac) return hush(); if (band && band.ac !== ac) hush(); if (!band) { const bus = ac.createGain(); bus.gain.value = .0001; bus.gain.setTargetAtTime(.7, ac.currentTime, .15); bus.connect(ac.destination); band = { ac, bus, id: '', n: 0, at: 0 }; }
    if (band.id !== id) { band.id = id; band.n = 0; band.at = ac.currentTime + .1; } const tu = TUNES[id], len = 60 / (tu.bpm * (fast ? 1.13 : 1)) / 4; if (band.at < ac.currentTime - .3) band.at = ac.currentTime + .05;
    while (band.at < ac.currentTime + .16) { step(tu, band.n, band.at + (tu.swing && band.n % 2 ? len * tu.swing : 0), len); band.n++; band.at += len; } }

  // ---------- the engine: two buzzing notes that rise with the speed ----------
  let motor = null; const quiet = () => { if (!motor) return; try { motor.g.gain.setTargetAtTime(0, motor.ac.currentTime, .05); for (const o of motor.o) o.stop(motor.ac.currentTime + .3); } catch { /* already stopped */ } motor = null; };
  function engine(on, car) { const ac = on ? kit.sound() : null; if (!ac || motor && motor.ac !== ac) return quiet(); if (!motor) { const g = ac.createGain(), f = ac.createBiquadFilter(), o = [ac.createOscillator(), ac.createOscillator()]; f.type = 'lowpass'; f.frequency.value = 600; g.gain.value = 0; o[0].type = 'sawtooth'; o[1].type = 'square'; for (const x of o) { x.connect(f); x.start(); } o[0].onended = () => g.disconnect(); f.connect(g).connect(ac.destination); motor = { ac, g, f, o }; }
    const v = Math.hypot(car.vx, car.vz), fast = car.boost > 0 || car.zip > 0, f0 = 44 + v * 7 + (car.thr > 0 ? 12 : 0) + (car.air > .06 ? 30 : 0) + (fast ? 34 : 0), t = ac.currentTime; motor.o[0].frequency.setTargetAtTime(f0, t, .05); motor.o[1].frequency.setTargetAtTime(f0 * .502, t, .05); motor.f.frequency.setTargetAtTime(350 + v * 60 + (fast ? 900 : 0), t, .05); motor.g.gain.setTargetAtTime(car.thr > 0 ? .05 : .028, t, .08); }

  const run = (list, dur, vol, type = 'triangle', gap = .09) => list.forEach((m, i) => { const f = hz(m); tone(f, f, dur, vol, type, i * gap); });
  const sfx = { nitro: v => { tone(180, 900, .45, .13 * v, 'sawtooth'); tone(90, 220, .5, .14 * v, 'square'); hiss(.5, .1 * v, 1200, 'bandpass'); }, pad: () => { tone(300, 1200, .3, .12, 'sawtooth'); hiss(.3, .07, 3000, 'highpass'); }, wall: h => { tone(150, 55, .12, Math.min(.22, h * .035), 'square'); hiss(.08, Math.min(.14, h * .02), 900); }, land: h => { tone(110, 45, .14, Math.min(.28, h * .035)); hiss(.12, Math.min(.12, h * .015), 500, 'lowpass'); },
    crash: () => { tone(210, 70, .13, .15, 'square'); hiss(.07, .1, 2500); }, splash: () => { hiss(.3, .16, 1400, 'bandpass', 0, null, null, .6); tone(700, 160, .25, .06, 'sine'); }, cash: () => run([81, 86, 93], .1, .09, 'square', .06), can: () => run([69, 76, 83], .1, .12, 'triangle', .05), grab: () => run([72, 79], .09, .11, 'triangle', .05),
    beep: go => tone(go ? 880 : 440, go ? 880 : 440, go ? .55 : .16, .14, 'square'), lap: () => run([76, 81], .12, .1), record: () => run([76, 81, 85, 88], .12, .11, 'triangle', .07), buy: () => { tone(300, 600, .08, .12, 'square'); tone(1200, 1500, .14, .08, 'triangle', .08); }, no: () => tone(200, 150, .18, .1, 'square'), tick: () => tone(660, 660, .04, .06, 'square'),
    trick: () => tone(500, 1400, .32, .1, 'triangle'), stunt: () => { run([72, 76, 79, 84], .11, .12, 'square', .055); hiss(.25, .05, 5000, 'highpass'); }, flop: () => { tone(260, 80, .3, .14, 'sawtooth'); hiss(.2, .12, 600, 'lowpass'); }, slide: () => { tone(500, 1000, .16, .1, 'sawtooth'); hiss(.2, .06, 4000, 'highpass'); }, skid: v => hiss(.09, .035 * v, 2600, 'bandpass', 0, null, null, 3),
    spin: () => { for (let i = 0; i < 4; i++) tone(900 - i * 120, 500 - i * 60, .11, .09, 'triangle', i * .1); }, bonk: () => { tone(120, 40, .22, .3, 'sine'); hiss(.14, .14, 400, 'lowpass'); }, thud: v => { tone(140, 50, .18, .2 * v, 'sine'); hiss(.1, .1 * v, 700, 'lowpass'); }, rumble: v => hiss(.5, .07 * v, 180, 'lowpass'), spout: v => { hiss(.9, .2 * v, 900, 'bandpass', 0, null, null, .5); tone(80, 260, .5, .08 * v, 'sawtooth'); }, fling: () => tone(200, 900, .4, .14, 'sine'),
    drop: () => tone(500, 250, .12, .1, 'sine'), out: () => run([64, 60, 55], .2, .12, 'square', .13), gold: () => { run([76, 79, 83, 88, 91], .16, .13, 'triangle', .07); run([88, 91, 95], .3, .07, 'sine', .14); }, launch: () => { tone(200, 1400, .5, .14, 'sawtooth'); hiss(.5, .1, 2000); },
    win: () => { run([67, 72, 76, 79, 76, 79, 84], .2, .12, 'square', .11); run([48, 55, 60], .5, .12, 'triangle', .33); }, place: () => run([67, 72, 76, 72, 79], .2, .11, 'triangle', .12), lose: () => run([67, 65, 63, 60], .28, .11, 'triangle', .18), cup: () => { run([72, 72, 72, 76, 79, 76, 79, 84, 88], .24, .12, 'square', .13); run([48, 52, 55, 60, 64], .6, .12, 'triangle', .26); hiss(1.2, .04, 6000, 'highpass', .9); },
    cheer: v => { hiss(1.1, .06 * v, 1600, 'bandpass', 0, null, null, .4); hiss(.9, .04 * v, 3200, 'bandpass', .1, null, null, .5); } };
  return { sfx, music, engine, stop() { hush(); quiet(); } };
}
