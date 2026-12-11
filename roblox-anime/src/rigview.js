// R6 rig viewer: ?clip=walk&view=three&bones=1&emo=happy  |  ?sheet=1 (every clip, 4 phases each)  |  window.exportGLB()
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { R6 } from './r6/model.js';
import { makeClips } from './r6/anims.js';
const q = new URLSearchParams(location.search), W = innerWidth, H = innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x232a38);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
const key = new THREE.DirectionalLight(0xfff1e0, 2.6); key.position.set(5, 9, 8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -8, right: 8, top: 10, bottom: -2 }); scene.add(key);
const rim = new THREE.DirectionalLight(0x9cc4ff, 2.0); rim.position.set(-6, 6, -8); scene.add(rim);
scene.add(new THREE.HemisphereLight(0xcfd8ff, 0x3a3440, 0.6));
const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: 0x2c3444, roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const clips = makeClips(), byName = Object.fromEntries(clips.map((c) => [c.name, c]));
const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 300);
const VIEWS = { front: 0, three: 0.6, side: Math.PI / 2, back: Math.PI, threeL: -0.6 };
function frame(target, ang, dist, y) { cam.position.set(target.x + Math.sin(ang) * dist, y + 0.8, target.z + Math.cos(ang) * dist); cam.lookAt(target.x, y, target.z); }
const chars = [];
function makeChar(x, clipName, emo) {
  const c = new R6(); c.root.position.x = x; scene.add(c.root);
  const mixer = new THREE.AnimationMixer(c.root); const clip = byName[clipName]; let act = null;
  if (clip) { act = mixer.clipAction(clip); act.play(); if (!clip.userData.loop) { act.setLoop(THREE.LoopOnce); act.clampWhenFinished = true; } }
  const o = { c, mixer, act, clip, emo }; chars.push(o); return o;
}
let helper = null;
if (q.get('sheet')) { // grid: every clip at a characteristic phase, labelled
  const COLS = 5, sel = clips; window.renderAt = () => {
    const rows = Math.ceil(sel.length / COLS), cw = W / COLS, ch = H / rows; renderer.setScissorTest(true);
    const c = makeChar(0, null, 'normal'); const mixer = c.mixer; const lab = document.createElement('canvas'); lab.width = W; lab.height = H; lab.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(lab); const lc = lab.getContext('2d'); lc.font = 'bold 22px Arial'; lc.fillStyle = '#fff'; lc.textAlign = 'center';
    const EMO = { idle: 'normal', walk: 'happy', run: 'excited', jump: 'excited', fall: 'scared', wave: 'happy', point: 'serious', cheer: 'triumph', punch: 'angry', kick: 'rage', scared: 'scared', facepalm: 'tired', sit: 'pleased', think: 'pensive', dance: 'laughing' };
    sel.forEach((clip, i) => {
      mixer.stopAllAction(); const a = mixer.clipAction(clip); a.reset().play(); if (!clip.userData.loop) { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; }
      const tt = clip.userData.loop ? clip.duration * 0.3 : clip.duration * ({ jump: 0.4, kick: 0.45, punch: 0.4 }[clip.name] || 0.6); mixer.setTime(tt);
      c.c.setFace({ name: EMO[clip.name] || 'normal', prev: 'normal', k: 1, t: 1 });
      frame(new THREE.Vector3(0, 0, 0), 0.55, 15, 2.9); cam.aspect = cw / ch; cam.updateProjectionMatrix();
      const x = (i % COLS) * cw, y = H - (Math.floor(i / COLS) + 1) * ch; renderer.setViewport(x, y, cw, ch); renderer.setScissor(x, y, cw, ch); renderer.render(scene, cam);
      lc.fillText(clip.name, x + cw / 2, H - y - 12);
    });
  };
} else {
  const names = (q.get('clip') || 'idle').split(','), emos = (q.get('emo') || 'normal').split(',');
  names.forEach((n, i) => makeChar((i - (names.length - 1) / 2) * 4.4, n, emos[i] || emos[0]));
  if (q.get('bones')) { helper = new THREE.SkeletonHelper(chars[0].c.root); helper.material.depthTest = false; helper.material.linewidth = 2; scene.add(helper); chars[0].c.body.material.forEach((m) => { m.transparent = true; m.opacity = 0.45; }); }
  const ang = VIEWS[q.get('view') || 'three'], zoom = q.get('zoom') === 'head';
  window.renderAt = (t) => {
    for (const o of chars) { if (o.act) o.mixer.setTime(t); o.c.setFace({ name: o.emo, prev: o.emo, k: 1, t }); }
    frame(new THREE.Vector3(0, 0, 0), ang, zoom ? 6 : 13 + chars.length * 4.3, zoom ? 4.7 : 2.9); cam.aspect = W / H; cam.updateProjectionMatrix();
    renderer.render(scene, cam);
  };
}
// export the bare character (no outlines) with every clip as a binary glTF; returns base64
window.exportGLB = async () => {
  const c = new R6(Object.assign({}, (await import('./r6/model.js')).RIZKY, { outline: false })); c.setFace({ name: 'happy', prev: 'happy', k: 1, t: 1 });
  c.root.traverse((o) => { if (o.material && !Array.isArray(o.material) && o.material.isShaderMaterial) o.visible = false; });
  const res = await new GLTFExporter().parseAsync(c.root, { binary: true, animations: clips, onlyVisible: true });
  let s = ''; const u = new Uint8Array(res); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s);
};
window.ready = true;
if (!navigator.webdriver) { const t0 = performance.now(); const loop = () => { renderAt((performance.now() - t0) / 1000 % 4); requestAnimationFrame(loop); }; loop(); }
