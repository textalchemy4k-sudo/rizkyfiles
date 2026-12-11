// Demo episode: Rizky in a rainy neon street. window.renderAt(t) draws the frame at time t (seconds), deterministically.
// Open index.html in a browser to watch it live (?t=5 to freeze, ?shot=3 to loop one shot).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld } from './world.js';
import { Avatar, CLIPS, mixPose, lerpPose, smooth } from './rig.js';
import { SHOTS, DURATION, rizkyAt, umbrella } from './episode.js';

const q = new URLSearchParams(location.search);
const W = innerWidth, H = innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const world = buildWorld(scene);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 1500);

const rizky = new Avatar(); scene.add(rizky.root);
const umb = umbrella(); rizky.rArm.add(umb); umb.position.set(0, -1.5, 0.05);
// character key light that follows Rizky (soft, warm) + cool rim behind him
const key = new THREE.PointLight(0xffd6b0, 40, 14, 1.6); scene.add(key);
const rim = new THREE.PointLight(0x7ab8ff, 50, 14, 1.6); scene.add(rim);

// reflections: capture a cube map of the street once (without rain) for the wet road and glossy things
{
  const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }); const cc = new THREE.CubeCamera(0.5, 800, rt);
  cc.position.set(4, 3, -25); world.rainMat.visible = false; rizky.root.visible = false; cc.update(renderer, scene); rizky.root.visible = true;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromCubemap(rt.texture).texture; scene.environmentIntensity = 0.9;
}

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.85, 0.55, 0.62));
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, flash: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, flash; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*13.1)*43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.299,0.587,0.114));
      c = mix(c, c * vec3(0.88,0.95,1.12), 0.5 * (1.0 - smoothstep(0.1, 0.6, l)));  // cool shadows
      c = mix(c, c * vec3(1.08,1.0,0.92), 0.4 * smoothstep(0.5, 1.0, l));        // warm highlights
      vec2 d = vUv - 0.5; c *= 1.0 - 0.55 * dot(d * vec2(1.0, 0.75), d * vec2(1.0, 0.75)) * 2.2; // vignette
      c += (h(vUv * 900.0) - 0.5) * 0.025;  // film grain
      c += vec3(0.7,0.75,1.0) * flash * 0.35;
      gl_FragColor = vec4(c, 1.0); }`,
});
composer.addPass(grade); composer.addPass(new OutputPass());

const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
function renderAt(t) {
  // character: position, pose, face
  const r = rizkyAt(t);
  rizky.root.position.copy(r.pos); rizky.root.rotation.y = r.yaw;
  if (r.emo !== rizky._emo) { rizky.setEmotion(r.emo, r.emoT); rizky._emo = r.emo; }
  rizky.apply(r.pose, t, r.face);
  umb.visible = r.umbrella;
  key.position.copy(r.pos).add(tmpA.set(Math.sin(r.yaw) * 4 + 2, 6, Math.cos(r.yaw) * 4));
  rim.position.copy(r.pos).add(tmpA.set(-Math.sin(r.yaw) * 4 - 2, 6, -Math.cos(r.yaw) * 4));
  // camera from the shot list
  const s = SHOTS.find((x) => t >= x.a && t < x.b) || SHOTS[SHOTS.length - 1];
  const u = (t - s.a) / (s.b - s.a), e = s.ease ? s.ease(u) : (u * 0.7 + 0.3 * smooth(u)); // never still: mostly linear glide
  const c = s.cam(t, e, r);
  camera.position.copy(c.pos); camera.lookAt(c.look); camera.fov = c.fov || 40; camera.updateProjectionMatrix();
  // weather + lightning
  const fl = r.flash || 0; world.flash(fl); grade.uniforms.flash.value = fl; grade.uniforms.time.value = t;
  world.tick(t, camera, r.pos);
  composer.render();
}
window.renderAt = renderAt; window.DURATION = DURATION; window.ready = true;
if (!navigator.webdriver) { // live preview in a normal browser
  const fixed = q.get('t'), t0 = performance.now();
  const loop = () => { const t = fixed != null ? +fixed : ((performance.now() - t0) / 1000) % DURATION; renderAt(t); requestAnimationFrame(loop); };
  loop();
}
