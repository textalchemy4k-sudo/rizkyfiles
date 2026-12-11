// Demo episode "Hujan Malam" (~12.5 s, no voice yet): Rizky walks home in the rain with a clear umbrella,
// enjoys the rain, gets startled by lightning, jumps, pouts at the sky, then pumps his fist.
import * as THREE from 'three';
import { CLIPS, mixPose, lerpPose, smooth } from './rig.js';

export const DURATION = 12.5;
const X = 11.8, Y = 0.42, SPEED = 4, STOP = 6.4;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const win = (t, a, b, f = 0.25) => clamp01((t - a) / f) * clamp01((b - t) / f); // 0..1 window with soft edges

export function rizkyAt(t) {
  // position: walk toward -Z, ease to a stop
  const walkT = t < STOP ? t : STOP + (1 - Math.exp(-(t - STOP) * 3)) / 3;
  const pos = new THREE.Vector3(X, Y, 4 - walkT * SPEED);
  const walking = 1 - smooth((t - STOP + 0.2) / 0.5);
  let pose = lerpPose(CLIPS.idle(t), CLIPS.walk(t), walking);
  // umbrella arm (right) while not jumping
  const jumpW = win(t, 6.95, 7.75, 0.12);
  const umbW = 1 - jumpW;
  pose.rArmX = pose.rArmX * (1 - umbW) + CLIPS.umbrella().rArmX * umbW; pose.rArmZ = (pose.rArmZ || 0) * (1 - umbW) + CLIPS.umbrella().rArmZ * umbW;
  // looks up at the rain 3.7..5.4
  pose.headX = (pose.headX || 0) + CLIPS.lookUp().headX * win(t, 3.7, 5.4, 0.35);
  // lightning at 6.9: jump with arms up (Roblox jump), then shocked shaking
  if (t > 6.9) {
    const k = clamp01((t - 6.95) / 0.8), hop = Math.sin(Math.PI * k) * 2.0;
    pose = lerpPose(pose, mixPose([CLIPS.jump(t), 1]), jumpW); pose.bob = (pose.bob || 0) + hop;
    pose = lerpPose(pose, CLIPS.shock(t), win(t, 7.7, 9.0, 0.2));
    pose = lerpPose(pose, CLIPS.angry(t), win(t, 9.0, 10.3, 0.2));
    const fist = smooth((t - 10.3) / 0.35); pose = lerpPose(pose, CLIPS.fistUp(t), fist);
  }
  const emo = t < 3.9 ? ['neutral', 0] : t < 5.4 ? ['joy', 3.9] : t < 6.95 ? ['happy', 5.4] : t < 8.2 ? ['shocked', 6.95] : t < 9.0 ? ['nervous', 8.2] : t < 10.3 ? ['pout', 9.0] : t < 11.2 ? ['determined', 10.3] : ['starry', 11.2];
  const flash = t > 6.85 && t < 7.4 ? (t < 6.98 ? 1 : t < 7.08 ? 0.25 : t < 7.16 ? 0.8 : Math.max(0, 0.8 - (t - 7.16) * 3.5)) : 0;
  return { pos, yaw: Math.PI, pose, emo: emo[0], emoT: emo[1], face: { lookY: t < 3.9 ? 0 : t < 5.4 ? -1 : 0, talk: 0 }, umbrella: true, flash, head: pos.y + 4.65 + (pose.bob || 0) };
}

// camera shots: cam(t, e, r) -> {pos, look, fov}; e = eased 0..1 progress. Every shot keeps moving (no still frames).
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, e) => a.clone().lerp(b, e);
export const SHOTS = [
  { a: 0, b: 3.4, cam: (t, e, r) => ({ pos: lerpV(V(r.pos.x - 9, 13, r.pos.z - 26), V(r.pos.x - 6, 4.6, r.pos.z - 11), e), look: V(r.pos.x - 0.5, 3.6 + (1 - e) * 1.5, r.pos.z), fov: 42 }) },
  { a: 3.4, b: 6.6, cam: (t, e, r) => ({ pos: lerpV(V(r.pos.x - 7.5, 2.6, r.pos.z - 2.5), V(r.pos.x - 5.8, 2.4, r.pos.z - 4.6), e), look: V(r.pos.x, 4.9, r.pos.z - 0.6), fov: 40 }) },
  { a: 6.6, b: 9.0, cam: (t, e, r) => ({ pos: lerpV(V(r.pos.x - 3.2, 2.2, r.pos.z - 10), V(r.pos.x - 2.4, 2.6, r.pos.z - 7.6), e), look: V(r.pos.x, r.head - 1.4, r.pos.z), fov: 40 }) },
  { a: 9.0, b: 12.5, cam: (t, e, r) => ({ pos: lerpV(V(r.pos.x - 1.1, r.head + 0.1, r.pos.z - 4.3), V(r.pos.x - 2.6, r.head - 0.6, r.pos.z - 7.6), e), look: V(r.pos.x, r.head - 0.25 - e * 0.9, r.pos.z), fov: 34 }) },
];

// clear umbrella (anime classic): transparent canopy with ribs, shaft and J handle. Origin = in the hand.
export function umbrella() {
  const g = new THREE.Group(); g.rotation.x = 0.95; // shaft points up and slightly back over the head
  const metal = new THREE.MeshStandardMaterial({ color: 0xd8dade, metalness: 0.9, roughness: 0.25 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 8), metal); shaft.position.y = 1.5; g.add(shaft);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 8, 16, Math.PI), new THREE.MeshStandardMaterial({ color: 0x1b1b20, roughness: 0.4 })); handle.position.set(0.28, -0.2, 0); handle.rotation.z = Math.PI; g.add(handle);
  const can = new THREE.Mesh(new THREE.SphereGeometry(3.1, 32, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), new THREE.MeshPhysicalMaterial({ color: 0xdfefff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.5 }));
  can.position.y = 0.4; can.scale.y = 0.75; g.add(can);
  const rimLine = new THREE.Mesh(new THREE.TorusGeometry(3.1 * Math.sin(Math.PI * 0.42), 0.03, 6, 48), new THREE.MeshStandardMaterial({ color: 0xeef6ff, roughness: 0.3 }));
  rimLine.rotation.x = Math.PI / 2; rimLine.position.y = 0.4 + 3.1 * Math.cos(Math.PI * 0.42) * 0.75; g.add(rimLine);
  for (let i = 0; i < 8; i++) { // ribs following the canopy
    const pts = []; for (let k = 0; k <= 10; k++) { const th = (k / 10) * Math.PI * 0.42, a = i / 8 * Math.PI * 2; pts.push(new THREE.Vector3(Math.sin(th) * Math.cos(a) * 3.1, 0.4 + Math.cos(th) * 3.1 * 0.75, Math.sin(th) * Math.sin(a) * 3.1)); }
    const rib = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.025, 4), metal); g.add(rib);
  }
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.4, 8), metal); top.position.y = 0.4 + 3.1 * 0.75 + 0.15; g.add(top);
  g.traverse((m) => { if (m.isMesh) m.castShadow = false; });
  g.position.y = 0; const pivot = new THREE.Group(); pivot.add(g); pivot.position.set(0, 0, 0);
  // the umbrella hangs from the hand group: its shaft starts at the fist
  g.position.set(0, 0, 0);
  return pivot;
}
