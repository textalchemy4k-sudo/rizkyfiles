// Expression board: all 35 doodle expressions on Rizky's head, labelled.
import * as THREE from 'three';
import { Avatar } from './rig.js';
import { EMO_LIST } from './face.js';
const COLS = 7, ROWS = 5, CW = 300, CH = 330, W = COLS * CW, H = ROWS * CH;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.setScissorTest(true); document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight(0xffffff, 0x556070, 1.7)); const d = new THREE.DirectionalLight(0xfff0e0, 1.8); d.position.set(3, 5, 8); scene.add(d);
const av = new Avatar(); scene.add(av.root);
const cam = new THREE.PerspectiveCamera(30, CW / (CH - 40), 0.1, 100); cam.position.set(0.3, 4.95, 5.3); cam.lookAt(0, 4.8, 0);
const label = document.createElement('canvas'); label.width = W; label.height = H; label.style.cssText = 'position:absolute;left:0;top:0'; document.body.appendChild(label);
window.renderAt = () => {
  const lc = label.getContext('2d'); lc.font = 'bold 26px Arial'; lc.textAlign = 'center'; lc.fillStyle = '#fff';
  EMO_LIST.forEach((n, i) => {
    const cx = (i % COLS) * CW, cy = Math.floor(i / COLS) * CH;
    av.setEmotion(n, -10); av.apply({}, 1.3);
    renderer.setViewport(cx, H - cy - CH + 40, CW, CH - 40); renderer.setScissor(cx, H - cy - CH + 40, CW, CH - 40);
    renderer.setClearColor(i % 2 ? 0x2a3142 : 0x323a4e); renderer.render(scene, cam);
    lc.fillText(n, cx + CW / 2, cy + CH - 10);
  });
};
window.ready = true;
