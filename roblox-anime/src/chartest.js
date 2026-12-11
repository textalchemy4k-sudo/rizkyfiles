// Character turnaround / expression test: ?emo=happy&clip=idle&view=front|three|side|back
import * as THREE from 'three';
import { Avatar, CLIPS } from './rig.js';
const q = new URLSearchParams(location.search);
const W = innerWidth, H = innerHeight, renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1c2130);
scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x405060, 1.4));
const sun = new THREE.DirectionalLight(0xfff2e0, 2.2); sun.position.set(4, 8, 6); sun.castShadow = true; scene.add(sun);
const rim = new THREE.DirectionalLight(0x9fc8ff, 1.5); rim.position.set(-5, 5, -6); scene.add(rim);
const floor = new THREE.Mesh(new THREE.CircleGeometry(8, 40), new THREE.MeshStandardMaterial({ color: 0x6b7686 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const names = (q.get('emo') || 'neutral').split(',');
const avs = names.map((n, i) => { const a = new Avatar(); a.root.position.x = (i - (names.length - 1) / 2) * 4.2; a.setEmotion(n, -5, 0.01); scene.add(a.root); return a; });
const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
const view = q.get('view') || 'three', ang = { front: 0, three: 0.55, side: 1.5708, back: Math.PI }[view];
const dist = 13 + names.length * 4.5; const zoom = q.get('zoom') === 'head'; const dd = zoom ? 7 : dist, ty = zoom ? 4.75 : 2.7; cam.position.set(Math.sin(ang) * dd, ty + 0.4, Math.cos(ang) * dd); cam.lookAt(0, ty, 0);
window.renderAt = (t) => { for (const a of avs) a.apply(CLIPS[q.get('clip') || 'idle'](t), t + 1); renderer.render(scene, cam); };
window.ready = true;
