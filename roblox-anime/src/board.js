// Expression board on the R6 head: every face of the 40-face set, labelled.  board.html
import * as THREE from 'three';
import { R6 } from './r6/model.js';
import { EMO_LIST } from './face.js';
const COLS = 8, ROWS = Math.ceil(EMO_LIST.length / COLS), CW = 260, CH = 290, W = COLS * CW, H = ROWS * CH;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.setScissorTest(true); renderer.shadowMap.enabled = true; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x504858, 1.2)); const d = new THREE.DirectionalLight(0xfff0e0, 2.2); d.position.set(3, 8, 8); d.castShadow = true; scene.add(d);
const rim = new THREE.DirectionalLight(0x9cc4ff, 1.4); rim.position.set(-5, 6, -6); scene.add(rim);
const av = new R6(); scene.add(av.root);
const cam = new THREE.PerspectiveCamera(30, CW / (CH - 36), 0.1, 100); cam.position.set(0.45, 4.8, 4.2); cam.lookAt(0, 4.62, 0);
const label = document.createElement('canvas'); label.width = W; label.height = H; label.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(label);
window.renderAt = () => {
  const lc = label.getContext('2d'); lc.font = 'bold 24px Arial'; lc.textAlign = 'center'; lc.fillStyle = '#fff';
  EMO_LIST.forEach((n, i) => {
    const cx = (i % COLS) * CW, cy = Math.floor(i / COLS) * CH;
    av.setFace({ name: n, prev: n, k: 1, t: 1.3 });
    renderer.setViewport(cx, H - cy - CH + 36, CW, CH - 36); renderer.setScissor(cx, H - cy - CH + 36, CW, CH - 36);
    renderer.setClearColor(i % 2 ? 0x2a3142 : 0x323a4e); renderer.render(scene, cam);
    lc.fillText(n, cx + CW / 2, cy + CH - 8);
  });
};
window.ready = true;
