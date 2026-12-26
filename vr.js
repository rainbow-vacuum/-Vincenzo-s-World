// Vincenzo's World: playing in a headset such as the Meta Quest. Looking around, walking, turning, jumping, and hands that follow the controllers.
// main.js runs the game as always. This file only takes over the camera, the sticks and the hands while a headset is on, and does nothing on other devices.
import * as THREE from './lib/three.module.min.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TURN = Math.PI / 6, STROLL = .55, DEAD = .15, LEAN = .6; // one flick of the right stick turns this far; walking speed next to running; how far a stick moves before it counts; how far you can lean while climbing, in metres
const HELP = ['Left stick: walk. Right stick: turn', 'A: jump. Press the left stick in: run'];

// A phone can say that it does VR too, with a cardboard viewer. There are no controllers for that, so it doesn't get the button
const phone = () => /Android|iPhone|iPad/i.test(navigator.userAgent) && !/OculusBrowser|Quest|Pico|VR/i.test(navigator.userAgent);

// g: { renderer, scene, camera, me, hands, placeArm, others, frame, resize, start, playing, door }
export function headset(g) {
  const { renderer, scene, camera, me } = g, xr = renderer.xr, eyes = new THREE.PerspectiveCamera(74, 1, .08, 700), rig = new THREE.Group(); rig.add(eyes); // rig: where the middle of the real room is in the forest
  const head = V(), was = V(), base = V(), lean = V(), last = V(), q = new THREE.Quaternion(), spin = new THREE.Quaternion(), step = V(), flat = new THREE.Euler();
  let session = null, fresh = true, seen = false, yaw = 0, turned = true, pressed = true, run = false, then = 0, slow = 0, dark = 1, told = null;

  // ---- a soft dark edge while moving fast, which keeps stomachs calm. All dark while the game is not ready to be seen
  const rim = new THREE.Mesh(new THREE.SphereGeometry(.6, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, uniforms: { edge: { value: 0 }, dark: { value: 1 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float edge, dark; varying vec3 d; void main(){ float a = acos(clamp(-normalize(d).z, -1., 1.)), i = mix(1.3, .5, edge); gl_FragColor = vec4(.03, .09, .06, max(dark, smoothstep(i, i + .3, a) * min(1., edge * 4.))); }' }));
  rim.renderOrder = 1000; rim.frustumCulled = false; rim.visible = false;

  // ---- messages: the page is not visible in a headset, so they float in front of the player
  const board = document.createElement('canvas'); board.width = 1024; board.height = 256; const pen = board.getContext('2d'), print = new THREE.CanvasTexture(board); print.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .375), new THREE.MeshBasicMaterial({ map: print, transparent: true, depthTest: false, depthWrite: false, fog: false })), queue = []; let left = 0; sign.renderOrder = 1001; sign.visible = false;
  function write(big, small) { const line = (text, y, size) => { do pen.font = `800 ${size}px Grandstander, system-ui, sans-serif`; while (pen.measureText(text).width > 940 && (size -= 2) > 20); pen.fillText(text, 512, y); };
    pen.clearRect(0, 0, 1024, 256); pen.fillStyle = 'rgba(23,59,44,.92)'; pen.beginPath(); pen.roundRect(8, 8, 1008, 240, 60); pen.fill(); pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillStyle = '#ffc93c'; line(big, 92, 64); pen.fillStyle = '#fff8e4'; line(small, 176, 48); print.needsUpdate = true; }
  function say(big, small, time = 4) { if (!session) return; if (queue.length > 2) queue.shift(); queue.push([big, small, time]); }
  function signs(dt) { left -= dt; if (left <= 0) { const m = queue.shift(), old = sign.visible; sign.visible = !!m; if (!old) sign.userData.eye = null; if (m) { write(m[0], m[1]); left = m[2]; } }
    if (!sign.visible) return; const f = V(0, 0, -1).applyQuaternion(camera.quaternion).setY(0); if (f.lengthSq() < .01) return; const to = f.normalize().multiplyScalar(2).add(camera.position); to.y -= .35; // it follows a turn of the head slowly, and the player's own movement at once
    const eye = sign.userData.eye; if (eye) { sign.position.add(step.subVectors(camera.position, eye)); eye.copy(camera.position); } else { sign.position.copy(to); sign.userData.eye = camera.position.clone(); } sign.position.lerp(to, 1 - Math.exp(-3 * dt)); sign.lookAt(camera.position); }

  // ---- where the head is
  const facing = () => flat.setFromQuaternion(q, 'YXZ').y;
  function pose() { const p = xr.getFrame()?.getViewerPose(xr.getReferenceSpace())?.transform; if (!p) return false; head.copy(p.position); q.copy(p.orientation); if (!seen) { seen = true; base.copy(head); was.copy(head); if (!fresh) yaw = me.yaw - facing(); } return true; }
  function seat() { spin.setFromAxisAngle(UP, yaw); camera.quaternion.copy(spin).multiply(q); rig.quaternion.copy(spin); rig.position.copy(camera.position).sub(step.copy(head).applyQuaternion(spin)); rig.updateMatrixWorld(true); }

  // ---- called by main.js in place of its own version, while a headset is on
  function input(dt) { const I = me.in; I.x = I.y = 0; I.grab = false; I.auto = true; me.boost = 0; if (!pose()) return;
    if (fresh || last.distanceTo(me.p) > 3) { fresh = false; yaw = me.yaw - facing(); lean.set(0, 0, 0); was.copy(head); } // just put somewhere else: face the way the game says
    const pads = {}; for (const s of session.inputSources) if (s.gamepad && s.handedness !== 'none') pads[s.handedness] = s.gamepad;
    const on = session.visibilityState === 'visible', L = on && pads.left, R = on && pads.right, axis = (p, i) => { const v = p?.axes?.[i] || 0; return Math.abs(v) < DEAD ? 0 : v; }, down = (p, i) => !!p?.buttons?.[i]?.pressed;
    const x = axis(L, 2), y = -axis(L, 3), n = Math.hypot(x, y), r = axis(R, 2); if (!n) run = false; if (down(L, 3)) run = true; // running lasts until the stick is let go
    if (n) { const k = Math.min(1, n) / n * (run || me.held || !me.grounded ? 1 : STROLL); I.x = x * k; I.y = y * k; if (Math.abs(I.x) < I.y * .3) I.x = 0; }
    if (Math.abs(r) > .6 && !turned) { turned = true; yaw -= Math.sign(r) * TURN; } if (Math.abs(r) < .3) turned = false;
    const jump = down(R, 4) || down(L, 4); if (jump && !pressed) me.in.push = true; pressed = jump;
    step.copy(head).sub(was).setY(0).applyAxisAngle(UP, yaw); was.copy(head); if (step.length() < .5) lean.add(step); // real steps in the room: on the ground the gorilla walks along, anywhere else you lean
    if (me.grounded && !me.held) { me.p.x += lean.x; me.p.z += lean.z; lean.set(0, 0, 0); } else lean.clampLength(0, LEAN);
    me.yaw = yaw + facing(); me.pitch = clamp(flat.x, -1.45, 1.45);
    const d = g.door(); if (d && d !== told) { told = d; say(d.game?.name || 'Paddle boat ride', 'Not ready for VR yet. Play it without the headset for now', 5); } if (!d) told = null; }
  function view(y) { camera.position.set(me.p.x + lean.x, y + head.y - base.y, me.p.z + lean.z); last.copy(me.p); seat(); } // also takes no notice when a vine or a slide turns the player: the view only turns when the head or the stick does
  function arms(dt) { const f = xr.getFrame(), ref = xr.getReferenceSpace(), turn = new THREE.Quaternion().setFromAxisAngle(UP, yaw + facing());
    g.hands.forEach((h, i) => { const s = [...session.inputSources].find(s => s.handedness === (h.side < 0 ? 'left' : 'right')), ray = s && f?.getPose(s.targetRaySpace, ref)?.transform, grip = s?.gripSpace && f.getPose(s.gripSpace, ref)?.transform || ray, sh = V(h.side * .3, -.42, .12).applyQuaternion(turn).add(camera.position); let curl = .3;
      if (ray) { h.at.copy(grip.position).applyMatrix4(rig.matrixWorld); h.q.copy(ray.orientation).premultiply(spin).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), h.side * -1.1)); const b = s.gamepad?.buttons; curl = .15 + .85 * Math.max(b?.[0]?.value || 0, b?.[1]?.value || 0); }
      else h.at.copy(V(h.side * .3, -.6, -.35).applyQuaternion(turn).add(camera.position)); // a controller that is out of sight rests at the side
      h.grip = null; h.moving = 0; h.curl += (curl - h.curl) * (1 - Math.exp(-20 * dt)); g.placeArm(i, sh); }); }
  function draw(dt) { const ready = g.playing(); if (!ready) { if (!pose()) return; seat(); fresh = true; } dark = clamp(dark + (ready ? -2.5 : 9) * dt, 0, 1);
    const fast = ready ? clamp((me.v.length() - 4.5) / 8, 0, 1) : 0, u = rim.material.uniforms; u.edge.value += (fast - u.edge.value) * (1 - Math.exp(-5 * dt)); u.dark.value = ready ? dark : 1; rim.visible = u.edge.value > .01 || u.dark.value > 0; rim.position.copy(camera.position); rim.quaternion.copy(camera.quaternion);
    if (ready) signs(dt); else sign.visible = false; renderer.render(scene, eyes); }

  // ---- going in and out
  function tick(ms) { const dt = clamp((ms - then) / 1000, 0, .1); then = ms; g.frame(dt); slow = dt > .021 ? slow + 1 : Math.max(0, slow - 1); if (slow > 60 && g.others.max > 10) { g.others.max = 10; g.others.fill(); } } // fewer gorillas when the headset can't keep up
  xr.addEventListener('sessionend', () => { session = null; xr.setAnimationLoop(null); scene.remove(rim, sign); sign.visible = false; queue.length = 0; left = 0; label(); g.resize(); });
  async function enter() { if (session) return session.end(); let s = null;
    try { s = await navigator.xr.requestSession('immersive-vr'); xr.enabled = true; xr.setReferenceSpaceType('local'); xr.setFramebufferScaleFactor(.9); await xr.setSession(s); if (s.supportedFrameRates?.includes?.(72)) s.updateTargetFrameRate(72).catch(() => {});
      xr.getReferenceSpace().addEventListener?.('reset', () => { seen = false; }); session = s; fresh = pressed = turned = true; seen = run = false; dark = 1; told = null; then = performance.now(); scene.add(rim, sign); label(); xr.setAnimationLoop(tick); g.start(); say(...HELP, 12); }
    catch (e) { console.warn('vr', e); s?.end().catch(() => {}); for (const b of buttons) b.textContent = 'VR did not start. Try again'; setTimeout(label, 4000); } }

  // ---- the buttons: one next to Play, one in the bar at the top
  const buttons = [], label = () => { for (const b of buttons) b.textContent = session ? 'Leave VR' : 'Enter VR'; };
  (async () => { if (phone() || !await navigator.xr?.isSessionSupported?.('immersive-vr').catch(() => false)) return; const go = document.getElementById('go'), wait = () => go.disabled ? setTimeout(wait, 200) : offer(); wait();
    function offer() { for (const [box, after, cls] of [[go.parentNode, go, 'vrgo'], [document.getElementById('top'), document.getElementById('menuBtn'), 'pill vrtop']]) { const b = document.createElement('button'); b.className = cls; b.onclick = () => { b.blur(); enter(); }; after.after(b); buttons.push(b); if (!box) b.remove(); }
      const css = document.createElement('style'); css.textContent = '.vrgo{background:#8a5be0;color:#fff;font-weight:900;font-size:min(38px,7.2vh);line-height:1;padding:.5em 1em .36em;border-radius:.7em;border:5px solid #143a28;box-shadow:0 9px 0 #143a28}.vrgo:active{transform:translateY(6px);box-shadow:0 3px 0 #143a28}.pill.vrtop{background:#8a5be0;color:#fff;font-weight:800;margin-right:auto}'; document.head.append(css); label(); } })();
  return { get on() { return !!session; }, input, view, arms, draw, say, enter };
}
