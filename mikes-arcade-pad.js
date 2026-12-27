// Mike's Treehouse Arcade: one thumb stick and round buttons that every arcade game can share, so they all feel the same on a phone.
// The same pad also reads the keyboard and a game controller. How to use it is in BRIEF.md ("The shared pad").
//   const p = pad(kit.el.game, { stick: 'Move', buttons: [{ id: 'a', label: 'Jump', color: '#ff5a36', keys: ['Space'] }] });
//   each frame: const s = p.read();  s.x, s.y (-1 to 1, up is +1), s.on, s.held.a, s.hit.a (true once for each press)
// With two sticks on a phone held sideways, the buttons sit in a row under the top bar.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), SPOTS = [[18, 24, 90], [118, 18, 72], [26, 124, 68], [108, 100, 64]], TWIN = [[14, 196, 62], [14, 268, 62], [86, 232, 62], [86, 304, 62]]; // right, bottom, size
const CSS = `.mkpad{position:absolute;inset:0;pointer-events:none;font:800 16px/1 Grandstander,system-ui,sans-serif;-webkit-user-select:none;user-select:none}.mkpad[hidden]{display:none!important}
.mkpad i{position:absolute;border-radius:50%;pointer-events:none}.mkpad .mkbase{border:3px solid rgba(255,255,255,.8);background:radial-gradient(circle,rgba(20,24,50,.1) 40%,rgba(20,24,50,.42));transform:translate(-50%,-50%);opacity:.5;transition:opacity .15s}.mkpad .mkbase.on{opacity:1}
.mkpad .mkknob{left:50%;top:50%;background:radial-gradient(circle at 38% 32%,#fff,#fff3cf 55%,#e6cf96);box-shadow:0 3px 0 rgba(0,0,0,.28)}.mkpad .mkbase b{position:absolute;left:50%;top:calc(100% + 7px);transform:translateX(-50%);color:#fff;font-size:13px;text-shadow:0 1px 3px rgba(0,0,0,.7);white-space:nowrap}.mkpad .mkbase.on b{display:none}
.mkpad button.mkbtn{position:absolute;pointer-events:auto;touch-action:none;margin:0;padding:2px 2px 0;border-radius:50%;border:3px solid rgba(255,255,255,.9);color:#fff;font:inherit;line-height:1.05;text-shadow:0 1px 2px rgba(0,0,0,.45);box-shadow:0 5px 0 rgba(0,0,0,.28);display:grid;place-items:center;cursor:pointer;min-width:0;min-height:0;height:auto;transition:transform .05s,filter .05s,opacity .15s}
.mkpad button.mkbtn.on{transform:translateY(3px) scale(.94);filter:brightness(1.3);box-shadow:0 2px 0 rgba(0,0,0,.28)}.mkpad button.mkbtn.dim{opacity:.38}.mkpad button.mkbtn[hidden]{display:none}`;

export function pad(host, o = {}) {
  const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0, seen = !!(o.always ?? touch), twin = !!o.twin, card = document.getElementById('gcard');
  const root = document.createElement('div'); root.className = 'mkpad'; root.append(Object.assign(document.createElement('style'), { textContent: CSS })); host.append(root);
  const mk = (tag, cls, parent = root) => { const e = document.createElement(tag); e.className = cls; parent.append(e); return e; };
  const stick = (label, right) => { const base = mk('i', 'mkbase'), knob = mk('i', 'mkknob', base), tag = mk('b', '', base); tag.textContent = typeof label === 'string' ? label : ''; return { base, knob, right, id: null, ox: 0, oy: 0, x: 0, y: 0 }; };
  const sticks = [o.stick === false ? null : stick(o.stick ?? 'Move', false), twin ? stick(o.twin, true) : null], lift = o.lift || 0;
  const btns = (o.buttons || []).slice(0, 4).map((b, i) => { const el = mk('button', 'mkbtn'), q = { ...b, i, el, down: new Set(), hit: false, pad: false }; el.type = 'button'; el.tabIndex = -1; el.textContent = b.label || ''; el.style.background = b.color || '#ff5a36'; if (b.label) el.setAttribute('aria-label', b.label);
    const off = e => { q.down.delete(e.pointerId); el.classList.toggle('on', q.down.size > 0); };
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (q.dim) return; q.down.add(e.pointerId); q.hit = true; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch {} if (!o.still) try { navigator.vibrate?.(8); } catch {} });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, off); el.addEventListener('contextmenu', e => e.preventDefault()); return q; });
  let size = 1, off = false; const R = () => 46 * size;
  function place() { size = clamp(Math.min(innerWidth, innerHeight) / 400, .82, 1.2); const safe = 'env(safe-area-inset-bottom,0px)';
    for (const s of sticks) if (s) { s.base.style.width = s.base.style.height = 116 * size + 'px'; s.knob.style.width = s.knob.style.height = 54 * size + 'px'; s.knob.style.margin = -27 * size + 'px'; if (s.id === null) rest(s); }
    btns.forEach(b => { let [r, y, d] = (twin ? TWIN : SPOTS)[b.i]; if (twin && innerHeight < 520) { r = 14 + b.i * 72; y = (innerHeight - 78) / size - d - lift / size; } Object.assign(b.el.style, { right: `calc(${r * size}px + env(safe-area-inset-right,0px))`, bottom: `calc(${y * size + lift}px + ${safe})`, width: d * size + 'px', height: d * size + 'px', fontSize: clamp(d * size * (b.label?.length > 5 ? .2 : .25), 11, 22) + 'px' }); }); }
  function rest(s) { s.x = s.y = 0; s.base.classList.remove('on'); s.base.style.left = (s.right ? innerWidth - 92 * size : 92 * size) + 'px'; s.base.style.top = innerHeight - 100 * size - lift + 'px'; s.knob.style.transform = ''; s.base.hidden = !seen; }
  const free = s => { if (s) { s.id = null; rest(s); } }, shown = () => !off && (!card || card.hidden);
  function down(e) { if (!shown() || e.target.closest?.('button,a,input,select,textarea,[data-nopad]') || (e.pointerType === 'mouse' && !o.mouse)) return; const right = e.clientX >= innerWidth / 2, s = twin ? sticks[right ? 1 : 0] : right && !o.anywhere ? null : sticks[0]; if (!s || s.id !== null) return;
    s.id = e.pointerId; s.ox = e.clientX; s.oy = e.clientY; s.base.hidden = false; s.base.classList.add('on'); s.base.style.left = s.ox + 'px'; s.base.style.top = s.oy + 'px'; }
  function move(e) { const s = sticks.find(q => q && q.id === e.pointerId); if (!s) return; const r = R(); let x = (e.clientX - s.ox) / r, y = (e.clientY - s.oy) / r; const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; if (l > 1.3) { s.ox += x * (l - 1.3) * r; s.oy += y * (l - 1.3) * r; s.base.style.left = s.ox + 'px'; s.base.style.top = s.oy + 'px'; } } s.x = x; s.y = -y; s.knob.style.transform = `translate(${x * r * .72}px,${y * r * .72}px)`; }
  const up = e => free(sticks.find(q => q && q.id === e.pointerId));
  // keys: the left stick takes WASD and the arrows, and with two sticks the arrows belong to the right one
  const keys = new Set(), MOVE = twin || o.keys === 'wasd' ? [['KeyA'], ['KeyD'], ['KeyW'], ['KeyS']] : [['KeyA', 'ArrowLeft'], ['KeyD', 'ArrowRight'], ['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']], AIM = [['ArrowLeft'], ['ArrowRight'], ['ArrowUp'], ['ArrowDown']];
  const mine = new Set([...(sticks[0] ? MOVE.flat() : []), ...(twin ? AIM.flat() : []), ...btns.flatMap(b => b.keys || [])]), axis = (m, a, b) => (m[b].some(k => keys.has(k)) ? 1 : 0) - (m[a].some(k => keys.has(k)) ? 1 : 0);
  const kd = e => { if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !mine.has(e.code)) return; keys.add(e.code); if (shown()) for (const b of btns) if (b.keys?.includes(e.code) && !b.dim) b.hit = true; }, ku = e => keys.delete(e.code);
  const blur = () => { keys.clear(); sticks.forEach(free); for (const b of btns) { b.down.clear(); b.el.classList.remove('on'); } };
  addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', blur); addEventListener('resize', place); place(); root.hidden = !seen; // on a computer without touch the pad is not drawn, but the keys and a controller still work
  const s = { x: 0, y: 0, on: false, x2: 0, y2: 0, on2: false, held: {}, hit: {} }, dead = v => Math.abs(v) < .16 ? 0 : v; let was = true;
  function read() { const live = shown(); if (live !== was) { was = live; root.hidden = !live || !seen; if (!live) blur(); }
    let gp = null; try { for (const g of navigator.getGamepads?.() || []) if (g?.connected && g.axes.length >= 2) { gp = g; break; } } catch {}
    const one = (st, m, ax) => { let x = 0, y = 0; if (st) { x = st.x; y = st.y; } if (m) { x += axis(m, 0, 1); y += axis(m, 3, 2); } if (gp) { x += dead(gp.axes[ax] || 0); y -= dead(gp.axes[ax + 1] || 0); if (!ax) { x += (gp.buttons[15]?.pressed ? 1 : 0) - (gp.buttons[14]?.pressed ? 1 : 0); y += (gp.buttons[12]?.pressed ? 1 : 0) - (gp.buttons[13]?.pressed ? 1 : 0); } } const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l < .1) x = y = 0; return [x, y]; };
    [s.x, s.y] = live && sticks[0] ? one(sticks[0], MOVE, 0) : [0, 0]; s.on = !!(s.x || s.y); [s.x2, s.y2] = live && twin ? one(sticks[1], AIM, 2) : [0, 0]; s.on2 = !!(s.x2 || s.y2);
    for (const b of btns) { const g = !!gp?.buttons[b.i]?.pressed; if (g && !b.pad && !b.dim) b.hit = true; b.pad = g; s.held[b.id] = live && !b.dim && (b.down.size > 0 || g || !!b.keys?.some(k => keys.has(k))); s.hit[b.id] = live && b.hit; b.hit = false; } return s; }
  return { read, touch, key: e => mine.has(e.code), // key(e): true when the pad uses that key, for your own key(e) to return
    set(id, ch) { const b = btns.find(q => q.id === id); if (!b) return; if ('label' in ch) { b.label = ch.label; b.el.textContent = ch.label; place(); } if ('color' in ch) b.el.style.background = ch.color; if ('hidden' in ch) b.el.hidden = !!ch.hidden; if ('dim' in ch) { b.dim = !!ch.dim; b.el.classList.toggle('dim', b.dim); if (b.dim) { b.down.clear(); b.el.classList.remove('on'); } } },
    show(v) { off = !v; }, // hide it yourself, for a shop or a map. It hides by itself while a card is up
    dispose() { removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', blur); removeEventListener('resize', place); root.remove(); } };
}
