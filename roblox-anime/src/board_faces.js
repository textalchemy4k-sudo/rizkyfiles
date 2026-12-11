// The 24 face presets (top) and the story expressions on Rizky (bottom).  board_faces.html
import * as THREE from 'three';
import { R6, RIZKY } from './r6/model.js';
import { FACE_PRESETS, SUBTLE_LIST } from './face_subtle.js';
const q = new URLSearchParams(location.search), mode = q.get('mode') || 'presets';
const items = mode === 'presets' ? Object.keys(FACE_PRESETS) : SUBTLE_LIST;
const COLS = 8, ROWS = Math.ceil(items.length / COLS), CW = 260, CH = 290, W = COLS * CW, H = ROWS * CH;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.setScissorTest(true); document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight(0xe8ecff, 0x504858, 1.3)); const d = new THREE.DirectionalLight(0xfff0e0, 2.0); d.position.set(3, 8, 8); scene.add(d);
const look = Object.assign({}, RIZKY, mode === 'presets' ? { wearCap: false, noHair: true } : {});
const label = document.createElement('canvas'); label.width = W; label.height = H; label.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(label);
window.renderAt = () => {
  const lc = label.getContext('2d'); lc.font = 'bold 20px Arial'; lc.textAlign = 'center'; lc.fillStyle = '#fff';
  items.forEach((n, i) => {
    const av = new R6(Object.assign({}, look, mode === 'presets' ? { face: { preset: n, mark: null } } : {})); scene.add(av.root);
    av.setFace({ name: mode === 'presets' ? 'neutral' : n, prev: 'neutral', k: 1, t: 1.3 });
    const hy = av.headGroup.getWorldPosition(new THREE.Vector3()).y;
    const cam = new THREE.PerspectiveCamera(30, CW / (CH - 34), 0.1, 100); cam.position.set(0.35, hy + 0.25, 5.2); cam.lookAt(0, hy + 0.05, 0);
    const cx = (i % COLS) * CW, cy = Math.floor(i / COLS) * CH;
    renderer.setViewport(cx, H - cy - CH + 34, CW, CH - 34); renderer.setScissor(cx, H - cy - CH + 34, CW, CH - 34);
    renderer.setClearColor(i % 2 ? 0x2a3142 : 0x323a4e); renderer.render(scene, cam); scene.remove(av.root);
    lc.fillText(n, cx + CW / 2, cy + CH - 8);
  });
};
window.ready = true;
