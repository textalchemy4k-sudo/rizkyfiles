// Character showcase video (9:16): loads assets/rizky_r6.glb (skinned R6 + clips), swaps in the live doodle face,
// adds ink outlines, and plays: turnaround with expressions, then every action with a matching expression.
// The camera keeps moving the whole time. window.renderAt(t) is deterministic.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Face, attachTint } from './face.js';

const W = innerWidth, H = innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.22;
scene.fog = new THREE.Fog(0x141a28, 35, 75);
// studio: gradient backdrop, tiled floor with a soft spotlight pool, in-world "satwafiles" mark
const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
  fragmentShader: 'varying vec3 v; void main(){ float y = v.y; vec3 c = mix(vec3(0.16,0.2,0.3), vec3(0.06,0.08,0.13), smoothstep(-0.1, 0.6, y)); c += vec3(0.18,0.35,0.2) * pow(max(0.0, 1.0 - abs(y - 0.05) * 4.0), 3.0) * 0.35; gl_FragColor = vec4(c,1.0);} ' }));
scene.add(sky);
const tile = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#262d3c'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 20000; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`; x.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  x.strokeStyle = '#262c3a'; x.lineWidth = 6; for (let i = 0; i <= 512; i += 128) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.moveTo(0, i); x.lineTo(512, i); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 12); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ map: tile, roughness: 0.55, metalness: 0.1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const pool = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshBasicMaterial({ color: 0xbfe8c8, transparent: true, opacity: 0.06, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.01; scene.add(pool);
const mark = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.font = 'bold 80px Arial Black, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillText('satwafiles', 256, 64);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.02, 4.2); return m; })(); scene.add(mark);
const key = new THREE.SpotLight(0xffe6c8, 340, 60, 0.5, 0.65, 1.5); key.position.set(7, 16, 10); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02; key.shadow.radius = 4; scene.add(key);
const fill = new THREE.PointLight(0x9fb8ff, 25, 30, 1.6); fill.position.set(-8, 5, 8); scene.add(fill);
// contact shadow under the feet (soft dark disc that follows the character)
const contact = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })() })); contact.rotation.x = -Math.PI / 2; contact.position.y = 0.015; scene.add(contact);
const rim = new THREE.DirectionalLight(0x8fd8a8, 2.2); rim.position.set(-6, 7, -9); rim.intensity = 1.6; scene.add(rim);
const rim2 = new THREE.DirectionalLight(0x9ab8ff, 1.4); rim2.position.set(7, 4, -7); scene.add(rim2);
scene.add(new THREE.HemisphereLight(0xc8d4ff, 0x2a2430, 0.35));
const cam = new THREE.PerspectiveCamera(32, W / H, 0.1, 200);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); /* 4x MSAA: smooth edges at 1080x1920 */ composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.15, 0.4, 0.97)); composer.addPass(new OutputPass());
// label overlay (white with black outline)
const lab = document.createElement('canvas'); lab.width = W; lab.height = H; lab.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none'; document.body.appendChild(lab); const lc = lab.getContext('2d');

// timeline: [clip, seconds, emotion, label]
const SEQ = [['idle', 4.5, null, 'RIZKY'], ['walk', 2.4, 'content', 'walk'], ['run', 2.2, 'glare', 'run'], ['jump', 1.6, 'happy', 'jump'], ['fall', 1.8, 'shocked', 'fall'], ['wave', 2.0, 'happy', 'wave'], ['point', 1.8, 'smug', 'point'], ['cheer', 2.0, 'lmao', 'cheer'],
  ['punch', 1.6, 'furious', 'punch'], ['kick', 1.6, 'screaming', 'kick'], ['scared', 1.8, 'scared', 'scared'], ['facepalm', 2.0, 'unimpressed', 'facepalm'], ['sit', 2.0, 'peaceful', 'sit'], ['think', 2.0, 'concerned', 'think'], ['dance', 3.0, 'laughing', 'dance']];
const TURN_EMOS = ['blank', 'happy', 'love', 'skeptical', 'flustered', 'laughing'];
let T = 0; const seq = SEQ.map(([c, d, e, l]) => { const o = { c, a: T, b: T + d, e, l }; T += d; return o; });
window.DURATION = T;

let tintUpd, char, mixer, actions = {}, face, faceState = { prev: 'normal', name: 'normal', t0: -1 };
new GLTFLoader().load('assets/rizky_r6.glb', (g) => {
  char = g.scene; scene.add(char);
  char.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  key.target = char;
  // live doodle face on the Face mesh
  face = new Face({ scratch: true }); const fm = char.getObjectByName('Face'); fm.receiveShadow = true; fm.material = new THREE.MeshStandardMaterial({ map: face.tex, transparent: true, roughness: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  // ink outlines (inverted hull, skinning-aware for the body)
  const ink = (thick, skinned) => { const m = new THREE.MeshBasicMaterial({ color: 0x0b0710, side: THREE.BackSide }); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${thick.toFixed(3)};`); }; return m; };
  const add = []; char.traverse((o) => { if (!o.isMesh || o === fm || o.material.transparent) return; const hair = /Hair/.test(o.parent?.name || '') || /Hair/.test(o.name);
    const th = o.isSkinnedMesh ? 0.035 : hair ? 0.012 : 0.022; const m = ink(th);
    const ol = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, m) : new THREE.Mesh(o.geometry, m); if (o.isSkinnedMesh) ol.bind(o.skeleton, o.bindMatrix); ol.frustumCulled = false; add.push([o, ol]); });
  for (const [o, ol] of add) { if (o.isSkinnedMesh) { o.parent.add(ol); ol.position.copy(o.position); ol.quaternion.copy(o.quaternion); } else o.add(ol); }
  tintUpd = attachTint(char.getObjectByName('HeadGroup'));
  mixer = new THREE.AnimationMixer(char); for (const c of g.animations) actions[c.name] = mixer.clipAction(c);
  window.ready = true;
});

const ease = (x) => x * x * (3 - 2 * x);
window.renderAt = (t) => {
  const s = seq.find((x) => t >= x.a && t < x.b) || seq[seq.length - 1], lt = t - s.a, prev = seq[seq.indexOf(s) - 1];
  // animation: crossfade from the previous clip over 0.25 s
  for (const a of Object.values(actions)) { a.stop(); }
  const cur = actions[s.c]; cur.reset().play(); cur.weight = 1;
  const loopT = (a, tt) => { const d = a.getClip().duration; return a.getClip().name.match(/jump|point|punch|kick|facepalm|sit/) ? Math.min(tt, d - 1e-3) : tt % d; };
  cur.time = loopT(cur, lt);
  if (prev && lt < 0.25) { const pa = actions[prev.c]; pa.reset().play(); pa.time = loopT(pa, prev.b - prev.a); pa.weight = 1 - lt / 0.25; cur.weight = lt / 0.25; }
  mixer.update(0);
  // facing: turntable during the intro, then 3/4 toward camera with a slow drift
  char.rotation.y = s.c === 'idle' && !prev ? ease(Math.min(1, lt / 4.2)) * Math.PI * 2 : 0;
  // face: cycle expressions during the turnaround, else the action's emotion
  let name, prevName, t0;
  if (s.e) { name = s.e; t0 = s.a; prevName = prev ? (prev.e || TURN_EMOS[TURN_EMOS.length - 1]) : 'normal'; }
  else { const i = Math.min(TURN_EMOS.length - 1, Math.floor(lt / 0.75)); name = TURN_EMOS[i]; prevName = TURN_EMOS[Math.max(0, i - 1)]; t0 = s.a + i * 0.75; }
  face.draw({ name, prev: prevName, k: t0 === 0 ? 1 : Math.min(1, (t - t0) / 0.18), t }); tintUpd(face);
  // camera: slow orbit + gentle push, height follows jumps
  const torso = char.getObjectByName('Torso'); const ty = Math.max(2.9, torso.position.y + 0.9);
  const ang = 0.45 + Math.sin(t * 0.21) * 0.35 + (s.c === 'idle' && !prev ? 0 : 0.0), dist = s.c === 'idle' && !prev ? 18 - lt * 0.5 : 17 + Math.sin(lt * 0.8) * 0.8;
  cam.position.set(Math.sin(ang) * dist, ty + 1.2, Math.cos(ang) * dist); cam.lookAt(0, ty, 0);
  const tp = new THREE.Vector3(); torso.getWorldPosition(tp); contact.position.x = tp.x; contact.position.z = tp.z; const hgt = Math.max(0, tp.y - 2); contact.scale.setScalar(1 + hgt * 0.15); contact.material.opacity = 1 / (1 + hgt * 0.8);
  composer.render();
  // label
  lc.clearRect(0, 0, W, H); const fs = Math.round(W * (s.l === 'RIZKY' ? 0.11 : 0.075)); lc.font = `900 ${fs}px Arial Black, Arial`; lc.textAlign = 'center'; lc.lineJoin = 'round';
  const a = Math.min(1, lt / 0.2, (s.b - t) / 0.2); lc.globalAlpha = a; lc.lineWidth = fs * 0.16; lc.strokeStyle = '#000'; lc.fillStyle = '#fff';
  const y = s.l === 'RIZKY' ? H * 0.14 : H * 0.88; lc.strokeText(s.l, W / 2, y); lc.fillText(s.l, W / 2, y); lc.globalAlpha = 1;
};
