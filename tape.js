// Anthony's tape player: put a video from this device on the clubhouse TV. It wraps clubhouse.js, which stays as it is,
// so taking it out again is one line in games.js (load clubhouse.js instead of tape.js).
// The video never leaves the device: it is kept in this browser (IndexedDB "canopy.tapes") and is not part of the game's files.
import * as THREE from './lib/three.module.min.js';
import { create as room } from './clubhouse.js';

const MAX = 200e6, W = 2.96, H = 2.22, FAR = 4.2; // biggest file, size of the TV picture, how far the camera sits from it
const store = (kind, work) => new Promise((ok, no) => { const q = indexedDB.open('canopy.tapes', 1); q.onupgradeneeded = () => q.result.createObjectStore('tapes'); q.onerror = () => no(q.error); q.onblocked = () => no(new Error('blocked'));
  q.onsuccess = () => { const db = q.result; try { const t = db.transaction('tapes', kind), r = work(t.objectStore('tapes')); t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; } catch (e) { db.close(); no(e); } }; });

export function create(kit) {
  let on = false, gone = false, url = '', ready = false, blend = 0, seen = 0, picked = 0, lens = null;
  const base = room({ ...kit, sound: () => on ? null : kit.sound() }); // the room's own music waits while a tape plays
  const { scene, camera } = base, root = kit.el.extra, say = (words, long = 3200) => { const s = kit.el.say; s.textContent = words; s.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => s.classList.remove('on'), long); };
  let tv = null; scene.traverse(o => { const p = o.geometry?.parameters; if (o.geometry?.type === 'PlaneGeometry' && p.width === W && p.height === H) tv = o; });
  if (!tv) return base; // the TV has been rebuilt: leave the room as it is

  // the picture: black glass over the TV, and the video fitted onto it
  const video = document.createElement('video'); video.playsInline = true; video.setAttribute('playsinline', ''); video.preload = 'auto';
  const front = new THREE.Vector3(0, 0, 1).applyQuaternion(tv.quaternion), tex = new THREE.VideoTexture(video); tex.colorSpace = THREE.SRGBColorSpace;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ color: '#000000' })), film = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex }));
  [glass, film].forEach((m, i) => { m.position.copy(tv.position).addScaledVector(front, .012 + i * .012); m.quaternion.copy(tv.quaternion); m.visible = false; scene.add(m); });

  // the buttons
  const bar = document.createElement('div'), make = (words, sun, run) => { const b = document.createElement('button'); b.className = 'pill'; b.textContent = words; if (sun) b.style.cssText = 'background:var(--sun);color:var(--deep);font-weight:800;font-size:20px'; b.onclick = () => { b.blur(); run(); }; bar.append(b); return b; };
  bar.style.cssText = 'position:absolute;visibility:visible;display:flex;flex-wrap:wrap;gap:10px;left:max(12px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom))'; bar.hidden = true;
  const file = document.createElement('input'); file.type = 'file'; file.accept = 'video/mp4,video/webm,video/quicktime,video/*'; file.hidden = true; file.setAttribute('aria-label', 'Choose a video for the TV');
  const bPlay = make('Play the tape', true, start), bLoad = make('Load a tape', true, () => file.click()), bStop = make('Stop the tape', true, () => stop('Good tape! Want to see it again?')); bar.append(file); root.append(bar);

  function load(blob) { // resolves when this device can show the video
    const n = ++picked; ready = false; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
    return new Promise((ok, no) => { video.onloadedmetadata = () => { if (n !== picked) return; if (!video.videoWidth) return no(new Error('no picture')); const k = Math.min(W / video.videoWidth, H / video.videoHeight); film.scale.set(video.videoWidth * k, video.videoHeight * k, 1); ready = true; ok(); }; video.onerror = () => n === picked && no(video.error); video.src = url; video.load(); }); }
  file.onchange = async () => { const f = file.files[0]; file.value = ''; if (!f) return; if (f.size > MAX) return say('That tape is too big! Try one under 200 MB.', 4500); say('Popping the tape in...', 9000);
    try { await load(f); } catch { if (!gone) { say('This TV can’t play that one. Try an MP4!', 4500); restore(); } return; }
    if (gone) return; let kept = true; try { await store('readwrite', s => s.put(f, 'tv')); } catch { kept = false; } if (!gone) say(kept ? 'Tape’s in! Hit play!' : 'Tape’s in! I can only keep it until you leave, though.', 4500); };
  async function restore() { const n = picked; try { const b = await store('readonly', s => s.get('tv')); if (b && !gone && n === picked) await load(b); } catch {} }
  function start() { if (!ready || on) return; on = true; seen = performance.now(); video.currentTime = 0; video.muted = !kit.sound(); glass.visible = film.visible = true; kit.el.say.classList.remove('on');
    video.play().catch(() => { if (on && !gone) stop('The tape got stuck. Tap play again!'); }); }
  function stop(words) { if (!on) return; on = false; video.pause(); if (words) say(words); }
  video.onended = () => stop('Ha! Classic. Want to see it again?');
  const watch = setInterval(() => { if (on && !video.paused && performance.now() - seen > 900) video.pause(); }, 400); // the game is not being drawn (another tab, a locked phone): no sound from nowhere
  restore();

  const at = new THREE.Vector3(), turn = new THREE.Quaternion(), look = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
  function frame(dt, input) { seen = performance.now(); if (lens) { camera.fov = lens[0]; camera.near = lens[1]; camera.updateProjectionMatrix(); lens = null; } base.frame(dt, on ? {} : input);
    const s = base.s, free = base.state === 'room' && !s.playing && !base.picking; if (on && !free) stop(); if (on && video.paused && !video.ended && video.readyState > 2) video.play().catch(() => {});
    const show = (el, yes) => { if (el.hidden === yes) el.hidden = !yes; }, style = (b, words) => { if (b.textContent !== words) b.textContent = words; }; show(bar, free); show(bPlay, ready && !on); show(bLoad, !on); show(bStop, on); style(bLoad, ready ? 'Change the tape' : 'Load a tape');
    blend = kit.calm ? +on : Math.max(0, Math.min(1, blend + (on ? dt : -dt) * 1.6)); if (!on && !blend) glass.visible = film.visible = false;
    if (blend) { const k = blend * blend * (3 - 2 * blend), fov = 2 * Math.atan(Math.max(1.5, 1.85 / camera.aspect) / FAR) * 57.2958; lens = [camera.fov, camera.near]; at.copy(tv.position).addScaledVector(front, FAR); turn.setFromRotationMatrix(look.lookAt(at, tv.position, UP)); // sit right in front of the TV. Whatever stands in between is cut away by the near plane
      camera.position.lerp(at, k); camera.quaternion.slerp(turn, k); camera.fov += (fov - camera.fov) * k; camera.near += (FAR - .8 - camera.near) * k * k; camera.updateProjectionMatrix(); } }
  const out = Object.create(base); // everything else is the room's own
  Object.defineProperties(out, { point: { get: () => on ? () => {} : base.point }, stick: { get: () => on ? '' : base.stick }, tape: { get: () => ({ on, ready, video, blend }) }, id: { writable: true, value: '' } });
  return Object.assign(out, { frame, key: e => { if (on) { if (e.code === 'Escape') stop(); return ['Escape', 'Space', 'Enter'].includes(e.code) || e.code.startsWith('Arrow'); } return base.key(e); },
    resize(aspect) { lens = null; base.resize(aspect); }, dispose() { gone = true; on = false; clearInterval(watch); clearTimeout(say.t); video.onended = video.onerror = video.onloadedmetadata = null; video.pause(); video.removeAttribute('src'); video.load(); if (url) URL.revokeObjectURL(url); tex.dispose(); base.dispose(); } });
}
