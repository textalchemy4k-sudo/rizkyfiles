// Action clips for the R6 rig as THREE.AnimationClips (exported into the .glb too).
// Keys are written as Euler degrees per bone: {t, BoneName: [x, y, z], pos: [x, y, z] (Torso offset from rest)}.
// Axis reminders (character faces +Z): shoulder/hip X- = swing forward, elbow X- = bend forward, knee X+ = bend back,
// LeftShoulder Z+ / RightShoulder Z- = raise sideways, Head X- = look up, Chest X+ = lean forward, Y = twist.
import * as THREE from 'three';

const D = Math.PI / 180, BONES = ['Torso', 'Chest', 'Head', 'RightShoulder', 'RightElbow', 'LeftShoulder', 'LeftElbow', 'RightHip', 'RightKnee', 'LeftHip', 'LeftKnee', 'RightFoot', 'LeftFoot', 'RightHand', 'LeftHand'];
import { BODY } from './body.js';
const REST_TORSO = [0, BODY.legH, 0];

function clip(name, keys, loop = true) {
  const dur = keys[keys.length - 1].t, tracks = [];
  for (const b of BONES) {
    if (!keys.some((k) => k[b])) continue;
    const times = [], vals = [], q = new THREE.Quaternion(), e = new THREE.Euler();
    let last = [0, 0, 0];
    for (const k of keys) { const v = k[b] || (k.hold ? last : [0, 0, 0]); last = v; e.set(v[0] * D, v[1] * D, v[2] * D, 'XYZ'); q.setFromEuler(e); times.push(k.t); vals.push(q.x, q.y, q.z, q.w); }
    tracks.push(new THREE.QuaternionKeyframeTrack(b + '.quaternion', times, vals));
  }
  if (keys.some((k) => k.pos)) {
    const times = [], vals = []; for (const k of keys) { const p = k.pos || [0, 0, 0]; times.push(k.t); vals.push(REST_TORSO[0] + p[0], REST_TORSO[1] + p[1], REST_TORSO[2] + p[2]); }
    tracks.push(new THREE.VectorKeyframeTrack('Torso.position', times, vals));
  }
  const c = new THREE.AnimationClip(name, dur, tracks); c.userData = { loop }; return c;
}
// cycle helper: f(phase 0..1) -> key; sampled n times over dur, last key == first (seamless loop)
const cycle = (name, dur, n, f) => clip(name, Array.from({ length: n + 1 }, (_, i) => Object.assign({ t: dur * i / n }, f((i % n) / n))));
const S = (p) => Math.sin(p * Math.PI * 2), C = (p) => Math.cos(p * Math.PI * 2);

export function makeClips() {
  return [
    cycle('idle', 3, 12, (p) => ({ Chest: [-2 * S(p), 0, 0], Head: [2 * S(p + 0.2), 4 * S(p * 0.5 + 0.1), 0], RightShoulder: [3 * S(p), 0, -4], LeftShoulder: [-3 * S(p), 0, 4], RightElbow: [-6, 0, 0], LeftElbow: [-6, 0, 0], pos: [0, 0.02 * S(p), 0] })),
    cycle('walk', 0.9, 8, (p) => ({
      RightHip: [-38 * S(p), 0, 0], LeftHip: [38 * S(p), 0, 0], RightKnee: [Math.max(0, 45 * S(p + 0.35)), 0, 0], LeftKnee: [Math.max(0, -45 * S(p + 0.35)), 0, 0],
      RightShoulder: [38 * S(p), 0, -3], LeftShoulder: [-38 * S(p), 0, 3], RightElbow: [-18 - 12 * Math.max(0, -S(p)), 0, 0], LeftElbow: [-18 - 12 * Math.max(0, S(p)), 0, 0],
      Chest: [4, 6 * S(p), 0], Head: [-2, -5 * S(p), 0], pos: [0, 0.14 * Math.abs(C(p)) - 0.07, 0] })),
    cycle('run', 0.55, 8, (p) => ({
      RightHip: [-60 * S(p), 0, 0], LeftHip: [60 * S(p), 0, 0], RightKnee: [20 + Math.max(0, 85 * S(p + 0.3)), 0, 0], LeftKnee: [20 + Math.max(0, -85 * S(p + 0.3)), 0, 0],
      RightShoulder: [65 * S(p), 0, -6], LeftShoulder: [-65 * S(p), 0, 6], RightElbow: [-80, 0, 0], LeftElbow: [-80, 0, 0],
      Chest: [16, 10 * S(p), 0], Head: [-12, -8 * S(p), 0], pos: [0, 0.3 * Math.abs(C(p)) - 0.2, 0] })),
    clip('jump', [ // crouch, launch with the classic Roblox arms-up pose, land
      { t: 0, pos: [0, 0, 0] },
      { t: 0.18, Chest: [18, 0, 0], RightHip: [-40, 0, 0], LeftHip: [-40, 0, 0], RightKnee: [70, 0, 0], LeftKnee: [70, 0, 0], RightShoulder: [30, 0, -10], LeftShoulder: [30, 0, 10], pos: [0, -0.55, 0.1] },
      { t: 0.45, Chest: [-6, 0, 0], Head: [-10, 0, 0], RightShoulder: [-170, 0, -8], LeftShoulder: [-170, 0, 8], RightHip: [-25, 0, 0], LeftHip: [12, 0, 0], RightKnee: [40, 0, 0], LeftKnee: [10, 0, 0], pos: [0, 2.6, 0] },
      { t: 0.75, Chest: [0, 0, 0], RightShoulder: [-160, 0, -20], LeftShoulder: [-160, 0, 20], RightHip: [-15, 0, 0], LeftHip: [-5, 0, 0], RightKnee: [15, 0, 0], LeftKnee: [20, 0, 0], pos: [0, 1.4, 0] },
      { t: 0.95, Chest: [14, 0, 0], RightHip: [-35, 0, 0], LeftHip: [-35, 0, 0], RightKnee: [60, 0, 0], LeftKnee: [60, 0, 0], RightShoulder: [10, 0, -30], LeftShoulder: [10, 0, 30], pos: [0, -0.45, 0.08] },
      { t: 1.25, pos: [0, 0, 0] },
    ], false),
    cycle('fall', 0.6, 6, (p) => ({ RightShoulder: [-150 + 15 * S(p), 0, -40], LeftShoulder: [-150 - 15 * S(p), 0, 40], RightElbow: [-20, 0, 0], LeftElbow: [-20, 0, 0], RightHip: [-20 + 15 * S(p), 0, 0], LeftHip: [10 - 15 * S(p), 0, 0], RightKnee: [30, 0, 0], LeftKnee: [20, 0, 0], Head: [-15, 0, 0], Chest: [-8, 0, 0] })),
    cycle('wave', 1.0, 8, (p) => ({ RightShoulder: [-10, 0, -160], RightElbow: [0, 0, 25 * S(p)], Head: [0, -8, 6], Chest: [0, -6, 3], LeftShoulder: [0, 0, 4], pos: [0, 0.02 * S(p * 2), 0] })),
    clip('point', [{ t: 0 }, { t: 0.25, RightShoulder: [-88, 18, 0], RightElbow: [-5, 0, 0], Chest: [2, -12, 0], Head: [0, -10, 0], LeftShoulder: [8, 0, 6], hold: 1 }, { t: 1.4, RightShoulder: [-90, 18, 0], RightElbow: [-5, 0, 0], Chest: [2, -12, 0], Head: [0, -10, 0], LeftShoulder: [8, 0, 6] }], false),
    cycle('cheer', 0.7, 8, (p) => ({ RightShoulder: [-165 + 12 * S(p), 0, -20], LeftShoulder: [-165 + 12 * S(p), 0, 20], RightElbow: [-15, 0, 0], LeftElbow: [-15, 0, 0], Head: [-12, 0, 0], Chest: [-6, 0, 0], RightKnee: [Math.max(0, 25 * S(p)), 0, 0], LeftKnee: [Math.max(0, 25 * S(p)), 0, 0], RightHip: [-Math.max(0, 12 * S(p)), 0, 0], LeftHip: [-Math.max(0, 12 * S(p)), 0, 0], pos: [0, 0.35 * Math.max(0, -S(p)) - 0.12 * Math.max(0, S(p)), 0] })),
    clip('punch', [ // right jab from a guard
      { t: 0, RightShoulder: [-60, 0, 10], RightElbow: [-100, 0, 0], LeftShoulder: [-60, 0, -10], LeftElbow: [-100, 0, 0], Chest: [8, 0, 0] },
      { t: 0.15, RightShoulder: [-40, 0, 15], RightElbow: [-120, 0, 0], LeftShoulder: [-60, 0, -10], LeftElbow: [-100, 0, 0], Chest: [6, 25, 0] },
      { t: 0.25, RightShoulder: [-92, -10, 0], RightElbow: [-2, 0, 0], LeftShoulder: [-45, 0, -10], LeftElbow: [-110, 0, 0], Chest: [12, -32, 0], RightHip: [-15, 0, 0], LeftHip: [20, 0, 0], pos: [0, -0.1, 0.25] },
      { t: 0.45, RightShoulder: [-90, -10, 0], RightElbow: [-5, 0, 0], LeftShoulder: [-45, 0, -10], LeftElbow: [-110, 0, 0], Chest: [12, -30, 0], RightHip: [-15, 0, 0], LeftHip: [20, 0, 0], pos: [0, -0.1, 0.25] },
      { t: 0.8, RightShoulder: [-60, 0, 10], RightElbow: [-100, 0, 0], LeftShoulder: [-60, 0, -10], LeftElbow: [-100, 0, 0], Chest: [8, 0, 0] },
    ], false),
    clip('kick', [
      { t: 0, RightShoulder: [-40, 0, -15], LeftShoulder: [-40, 0, 15], RightElbow: [-80, 0, 0], LeftElbow: [-80, 0, 0] },
      { t: 0.2, RightHip: [-70, 0, 0], RightKnee: [100, 0, 0], Chest: [-10, 0, 0], RightShoulder: [-30, 0, -40], LeftShoulder: [-30, 0, 40], LeftKnee: [15, 0, 0] },
      { t: 0.32, RightHip: [-95, 0, 0], RightKnee: [0, 0, 0], Chest: [-22, 0, 0], RightShoulder: [10, 0, -60], LeftShoulder: [10, 0, 60], LeftKnee: [10, 0, 0], pos: [0, -0.1, -0.2] },
      { t: 0.55, RightHip: [-90, 0, 0], RightKnee: [5, 0, 0], Chest: [-20, 0, 0], RightShoulder: [10, 0, -60], LeftShoulder: [10, 0, 60], LeftKnee: [10, 0, 0], pos: [0, -0.1, -0.2] },
      { t: 0.9, RightShoulder: [-40, 0, -15], LeftShoulder: [-40, 0, 15], RightElbow: [-80, 0, 0], LeftElbow: [-80, 0, 0] },
    ], false),
    cycle('scared', 0.25, 4, (p) => ({ RightShoulder: [-115, 0, 25], LeftShoulder: [-115, 0, -25], RightElbow: [-95, 0, 0], LeftElbow: [-95, 0, 0], Chest: [18, 0, 2 * S(p)], Head: [12, 0, 0], RightHip: [-25, 0, 0], LeftHip: [-25, 0, 0], RightKnee: [45, 0, 0], LeftKnee: [45, 0, 0], pos: [0.03 * S(p), -0.42, 0.05] })),
    clip('facepalm', [{ t: 0 }, { t: 0.35, RightShoulder: [-120, 0, 30], RightElbow: [-105, 0, 0], Head: [18, 8, 0], Chest: [10, 0, 0], hold: 1 }, { t: 1.6, RightShoulder: [-120, 0, 30], RightElbow: [-105, 0, 0], Head: [22, 4, 0], Chest: [12, 0, 0] }], false),
    clip('sit', [{ t: 0 }, { t: 0.5, RightHip: [-90, 0, 0], LeftHip: [-90, 0, 0], RightKnee: [90, 0, 0], LeftKnee: [90, 0, 0], RightShoulder: [-30, 0, -5], LeftShoulder: [-30, 0, 5], RightElbow: [-40, 0, 0], LeftElbow: [-40, 0, 0], pos: [0, -1.0, -0.05], hold: 1 }, { t: 1.2, RightHip: [-90, 0, 0], LeftHip: [-90, 0, 0], RightKnee: [90, 0, 0], LeftKnee: [90, 0, 0], RightShoulder: [-30, 0, -5], LeftShoulder: [-30, 0, 5], RightElbow: [-40, 0, 0], LeftElbow: [-40, 0, 0], pos: [0, -1.0, -0.05] }], false),
    cycle('think', 2, 8, (p) => ({ RightShoulder: [-75, 0, 25], RightElbow: [-120, 0, 0], LeftShoulder: [-35, 0, -30], LeftElbow: [-95, 0, 0], Head: [-8, -12, 8 + 3 * S(p)], Chest: [0, -6, 0] })),
    cycle('dance', 1.0, 16, (p) => ({ // simple emote: side steps with arm pumps
      Torso: [0, 15 * S(p), 0], Chest: [0, -12 * S(p), 8 * S(p * 2)], Head: [6 * S(p * 2), 0, -6 * S(p * 2)],
      RightShoulder: [-90 - 50 * S(p * 2), 0, -30], LeftShoulder: [-90 + 50 * S(p * 2), 0, 30], RightElbow: [-60, 0, 0], LeftElbow: [-60, 0, 0],
      RightHip: [-20 * Math.max(0, S(p)), 0, 0], LeftHip: [-20 * Math.max(0, -S(p)), 0, 0], RightKnee: [40 * Math.max(0, S(p)), 0, 0], LeftKnee: [40 * Math.max(0, -S(p)), 0, 0],
      pos: [0.3 * S(p), 0.08 * Math.abs(S(p * 2)) - 0.1, 0] })),
  ];
}
