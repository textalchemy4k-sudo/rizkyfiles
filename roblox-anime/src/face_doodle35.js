// Doodle Roblox face (house style from the user's "35 Expression Exercise" sheet, ref/expressions_ref.jpg).
// Thick rounded line eyes, tiny brows, a squiggle nose, hatch marks on the cheeks, simple line mouths,
// soft shading (blush / gloom). Drawn on a canvas every frame and put on the front of the blocky head.
// An expression switch squashes the eyes shut and open again (like a blink), so changes read clearly.
import * as THREE from 'three';

// eye codes: 'I' bar, 'L+' bar with foot to the right, 'L-' foot to the left, 'G+' / 'G-' top hook (Γ), 'T' bar with crossbar,
// 'O' open oval with pupil bar, 'o' small oval, 'n' closed ∩, 'u' closed ∪, '>' '<', '-' flat, 'i' short bar
// brow: [shape, tilt] shape 'tick' | 'arc' | 'flat' | 'tilde' | 'curl' ; tilt + = inner end down (cross), - = worried
// mouth: 'u','U','n','ns','-','--','D','DD','o','O','lens','teeth','wavy','tongue','smirk','box','squig','slant','none'
export const EMO = {
  happy:      { e: ['I', 'L+'], b: [null, ['tick', 0]], m: 'u', blush: 0.3 },
  sad:        { e: ['L-', 'I'], b: [null, ['arc', -0.3]], m: 'n', mx: 30, blush: 0.2 },
  angry:      { e: ['I', 'L+'], b: [['flat', 0.6], ['flat', 0.6]], m: 'lens', nose: 0.6, anger: 1 },
  confused:   { e: ['I', 'I'], b: [['arc', 0], ['curl', 0]], m: 'lens', mx: 12, sweat: 0.6 },
  pleased:    { e: ['n', 'n'], b: [null, ['curl', 0]], m: 'U', blush: 0.4 },
  pain:       { e: ['-', '<'], b: [['tick', -0.4], ['tick', -0.3]], m: 'slant', pale: 0.7, blushL: 0.6 },
  scared:     { e: ['O', 'O'], b: [null, ['tick', -0.4]], m: 'ns', pale: 0.9, sweat: 0.5 },
  serious:    { e: ['I', 'I'], b: [null, ['flat', 0.1]], m: 'none' },
  silly:      { e: ['I', '<'], b: [['arc', 0], null], m: 'u', mx: 10, blush: 0.6 },
  flirty:     { e: ['n', 'I'], b: [['tick', 0], ['flat', 0]], m: 'D', mx: 10, blush: 0.9 },
  nervous:    { e: ['I', 'I'], b: [['tick', -0.2], null], m: 'o', nose: 0.6, sweat: 1 },
  tired:      { e: ['T', 'T'], b: [null, null], m: '-', pale: 0.6 },
  shocked:    { e: ['O', 'O'], b: [null, ['curl', -0.2]], m: 'box', hatch: 1 },
  irritated:  { e: ['o', 'G-'], b: [null, ['tick', 0.2]], m: '-', hatch: 0.6 },
  wtf:        { e: ['O', 'O'], b: [['curl', 0], ['tilde', 0]], m: 'lens', mx: 20, gloom: 1 },
  rage:       { e: ['O', 'O'], b: [['flat', 0.7], ['flat', 0.7]], m: 'Os', pale: 0.5, anger: 1, sweat: 0.4 },
  disgusted:  { e: ['O', 'O'], b: [null, ['flat', 0.1]], m: 'lens', pale: 1, green: 0.5 },
  confident:  { e: ['u', 'u'], b: [null, ['curl', 0]], m: 'DD' },
  drunk:      { e: ['T', 'O'], b: [null, null], m: 'squig', blush: 0.8 },
  concerned:  { e: ['I', 'L+'], b: [null, ['tick', -0.3]], m: 'O' },
  curious:    { e: ['I', 'I'], b: [null, ['arc', 0]], m: 'o', my: 10 },
  pouty:      { e: ['T', 'T'], b: [null, null], m: 'ns', mx: 18, blush: 0.6 },
  sick:       { e: ['u', 'L+'], b: [null, ['tick', 0]], m: 'lens', pale: 0.8, green: 1 },
  laughing:   { e: ['>', '<'], b: [null, null], m: 'DD', blush: 0.6 },
  embarrassed:{ e: ['I', 'I'], b: [['tick', -0.2], ['flat', 0]], m: 'ns', blush: 1, pale: 0.4 },
  incredulous:{ e: ['I', 'L+'], b: [['arc', -0.2], ['curl', 0]], m: 'n' },
  bored:      { e: ['I', 'T'], b: [null, null], m: '--' },
  snooty:     { e: ['G+', 'G+'], b: [['curl', 0], null], m: 'n', mx: 8 },
  cold:       { e: ['G+', 'G+'], b: [null, null], m: '-', gloom: 0.8 },
  normal:     { e: ['i', 'i'], b: [null, null], m: '-' },
  crying:     { e: ['u', 'O'], b: [['tick', -0.3], ['flat', -0.2]], m: 'n', tears: 1, pale: 0.6 },
  devious:    { e: ['T', 'I'], b: [null, ['flat', 0.6]], m: 'smirk' },
  pensive:    { e: ['L+', 'L+'], b: [['tilde', 0], ['tilde', 0]], m: 'ns' },
  excited:    { e: ['L-', 'L+'], b: [null, ['curl', 0]], m: 'tongue' },
  triumph:    { e: ['n', 'n'], b: [null, ['curl', 0]], m: 'teeth', blush: 0.5 },
};
// older names used by earlier code
Object.assign(EMO, { neutral: EMO.normal, joy: EMO.laughing, surprised: EMO.shocked, pout: EMO.pouty, smug: EMO.devious, determined: EMO.serious, starry: EMO.excited, sleepy: EMO.tired });
export const EMO_LIST = ['happy', 'sad', 'angry', 'confused', 'pleased', 'pain', 'scared', 'serious', 'silly', 'flirty', 'nervous', 'tired', 'shocked', 'irritated', 'wtf', 'rage', 'disgusted', 'confident', 'drunk', 'concerned', 'curious', 'pouty', 'sick', 'laughing', 'embarrassed', 'incredulous', 'bored', 'snooty', 'cold', 'normal', 'crying', 'devious', 'pensive', 'excited', 'triumph'];

const S = 512, INK = '#141012', LW = 15;
export class Face {
  constructor(opts = {}) {
    this.o = Object.assign({ ink: INK, scratch: true }, opts);
    this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = S;
    this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
  }
  // st: { name, prev, k (0..1 switch progress), blink 0..1, t, talk 0..1, lookX -1..1, lookY }
  draw(st) {
    const c = this.ctx; c.clearRect(0, 0, S, S);
    const k = st.k ?? 1, useNew = k >= 0.5, E = EMO[useNew ? st.name : st.prev] || EMO.normal;
    const squash = Math.min(1 - (st.blink || 0), k < 1 ? Math.abs(k - 0.5) * 2 : 1); // eyes close at the switch
    const t = st.t || 0, lx = (st.lookX || 0) * 16, ly = (st.lookY || 0) * 12;
    c.lineCap = 'round'; c.lineJoin = 'round';
    // shading layers first
    if (E.gloom) { const g = c.createLinearGradient(0, 30, 0, 300); g.addColorStop(0, `rgba(70,80,120,${0.75 * E.gloom})`); g.addColorStop(1, 'rgba(70,80,120,0)'); c.fillStyle = g; c.fillRect(30, 30, 452, 280); }
    if (E.pale) blob(c, [[256 - 150, 345], [256 + 150, 345]], 70, 44, E.green ? `rgba(110,160,90,${0.45 * E.pale})` : `rgba(120,130,170,${0.45 * E.pale})`);
    if (E.blush) blob(c, [[256 - 145, 350], [256 + 145, 350]], 64, 36, `rgba(255,105,125,${0.55 * E.blush})`);
    if (E.blushL) blob(c, [[256 - 110, 290]], 70, 50, `rgba(150,150,170,${0.5 * E.blushL})`);
    if (E.nose) blob(c, [[256, 335]], 46, 30, `rgba(150,150,165,${0.5 * E.nose})`);
    // cheek hatch marks (always, like the sheet) and the squiggle nose
    c.strokeStyle = 'rgba(40,30,34,0.45)'; c.lineWidth = 5;
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 256 + sx * (150 + i * 16), y = 340 + i * 4; c.beginPath(); c.moveTo(x - 14, y + 6); c.lineTo(x + 12, y - 6); c.stroke(); }
    c.strokeStyle = 'rgba(40,30,34,0.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(244, 328); c.quadraticCurveTo(262, 320, 258, 336); c.quadraticCurveTo(252, 346, 270, 346); c.stroke();
    if (E.hatch) { c.strokeStyle = `rgba(60,60,80,${0.5 * E.hatch})`; c.lineWidth = 4; for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) { const x = 256 + sx * (110 + i * 14); c.beginPath(); c.moveTo(x, 310); c.lineTo(x, 370); c.stroke(); } }
    if (this.o.scratch) { c.strokeStyle = 'rgba(90,45,25,0.6)'; for (const [x1, y1, x2, y2, w] of [[92, 400, 124, 382, 5], [88, 418, 124, 400, 4]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } }
    // eyes + brows
    c.strokeStyle = this.o.ink; c.fillStyle = this.o.ink;
    for (const [i, sx] of [[0, -1], [1, 1]]) {
      const x = 256 + sx * 74 + lx, y = 262 + ly;
      eye(c, E.e[i], x, y, sx, squash, t);
      if (E.b[i]) brow(c, E.b[i], x, y - 78, sx);
    }
    // mouth (talk opens it)
    const talk = (st.talk || 0) * (0.5 + 0.5 * Math.sin(t * 24));
    mouth(c, talk > 0.35 ? 'D' : E.m, 256 + (E.mx || 0), 410 + (E.my || 0), t);
    if (E.tears) tears(c, E.tears, t);
    if (E.sweat) sweat(c, E.sweat, t);
    if (E.anger) anger(c, E.anger, t);
    this.tex.needsUpdate = true;
  }
}

function blob(c, pts, rx, ry, col) { for (const [x, y] of pts) { const g = c.createRadialGradient(x, y, 2, x, y, rx); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); } }
function line(c, pts, w = LW) { c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }

function eye(c, code, x, y, sx, sq, t) {
  const h = 84 * Math.max(0.06, sq), top = y - h / 2, bot = y + h / 2;
  if (sq < 0.15 && !'nu<>-'.includes(code[0])) { line(c, [[x - 18, y], [x + 18, y]]); return; } // closed during blink
  switch (code) {
    case 'I': line(c, [[x, top], [x, bot]], 22); break;
    case 'i': line(c, [[x, y - h * 0.32], [x, y + h * 0.32]], 22); break;
    case 'L+': case 'L-': { const d = code[1] === '+' ? 1 : -1; line(c, [[x, top], [x, bot], [x + d * 26, bot]], 20); break; }
    case 'G+': case 'G-': { const d = code[1] === '+' ? 1 : -1; line(c, [[x + d * 26, top], [x, top], [x, bot]], 20); break; }
    case 'T': line(c, [[x - 26, top], [x + 26, top]], 16); line(c, [[x, top], [x, bot]], 20); break;
    case 'O': { c.lineWidth = 11; c.beginPath(); c.ellipse(x, y, 30, h * 0.55, 0, 0, 7); c.stroke(); line(c, [[x, y - h * 0.28], [x, y + h * 0.28]], 13); break; }
    case 'o': { c.lineWidth = 10; c.beginPath(); c.ellipse(x, y + 6, 22, h * 0.4, 0, 0, 7); c.stroke(); line(c, [[x, y - h * 0.15], [x, y + h * 0.25]], 10); break; }
    case 'n': c.lineWidth = 15; c.beginPath(); c.arc(x, y + 14, 26, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); break;
    case 'u': c.lineWidth = 15; c.beginPath(); c.arc(x, y - 16, 26, Math.PI * 0.1, Math.PI * 0.9); c.stroke(); break;
    case '>': line(c, [[x - 24, y - 24], [x + 22, y], [x - 24, y + 24]], 15); break;
    case '<': line(c, [[x + 24, y - 24], [x - 22, y], [x + 24, y + 24]], 15); break;
    case '-': line(c, [[x - 26, y + 4], [x + 26, y - 4]], 15); break;
  }
}
function brow(c, [shape, tilt], x, y, sx) {
  const a = (tilt || 0) * 24; // inner end goes down by a
  c.lineWidth = 9;
  switch (shape) {
    case 'tick': line(c, [[x - sx * 14, y + a * 0.5], [x + sx * 14, y - a * 0.5 - 4]], 9); break;
    case 'flat': line(c, [[x - sx * 26, y + a], [x + sx * 26, y - a]], 10); break;
    case 'arc': c.beginPath(); c.arc(x, y + 22 + a * 0.3, 24, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); break;
    case 'curl': c.beginPath(); c.arc(x + 4, y + 8, 14, Math.PI * 1.05, Math.PI * 2.1); c.stroke(); break;
    case 'tilde': c.beginPath(); c.moveTo(x - 22, y + 4); c.quadraticCurveTo(x - 10, y - 10, x, y); c.quadraticCurveTo(x + 10, y + 10, x + 22, y - 4); c.stroke(); break;
  }
}
function mouth(c, m, x, y, t) {
  c.lineWidth = 11;
  const fillOpen = () => { c.save(); c.fillStyle = '#ffffff'; c.fill(); c.restore(); c.stroke(); };
  switch (m) {
    case 'u': c.beginPath(); c.arc(x, y - 22, 26, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); break;
    case 'U': c.beginPath(); c.arc(x, y - 40, 50, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); break;
    case 'n': c.beginPath(); c.arc(x, y + 30, 30, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); break;
    case 'ns': c.beginPath(); c.arc(x, y + 20, 18, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); break;
    case '-': line(c, [[x - 20, y], [x + 20, y]], 10); break;
    case '--': line(c, [[x - 36, y], [x + 36, y]], 10); break;
    case 'slant': line(c, [[x - 50, y + 14], [x + 40, y - 12]], 11); break;
    case 'D': c.beginPath(); c.moveTo(x - 32, y - 8); c.quadraticCurveTo(x + 6, y - 14, x + 32, y - 12); c.quadraticCurveTo(x + 24, y + 30, x - 4, y + 28); c.quadraticCurveTo(x - 30, y + 22, x - 32, y - 8); c.closePath(); fillOpen(); break;
    case 'DD': c.beginPath(); c.moveTo(x - 46, y - 14); c.lineTo(x + 46, y - 14); c.quadraticCurveTo(x + 44, y + 44, x, y + 44); c.quadraticCurveTo(x - 44, y + 44, x - 46, y - 14); c.closePath(); fillOpen(); break;
    case 'o': c.beginPath(); c.ellipse(x, y + 4, 12, 15, 0, 0, 7); c.stroke(); break;
    case 'O': c.beginPath(); c.ellipse(x, y + 4, 22, 18, 0, 0, 7); fillOpen(); break;
    case 'Os': c.beginPath(); c.ellipse(x, y, 20, 12, 0, 0, 7); fillOpen(); break;
    case 'lens': c.beginPath(); c.moveTo(x - 36, y); c.quadraticCurveTo(x, y - 22, x + 36, y - 6); c.quadraticCurveTo(x + 4, y + 18, x - 36, y); c.closePath(); fillOpen(); break;
    case 'teeth': c.beginPath(); c.moveTo(x - 40, y - 10); c.lineTo(x + 40, y - 10); c.quadraticCurveTo(x + 36, y + 34, x, y + 34); c.quadraticCurveTo(x - 36, y + 34, x - 40, y - 10); c.closePath(); fillOpen(); line(c, [[x - 32, y + 6], [x + 32, y + 6]], 6); break;
    case 'box': c.beginPath(); c.moveTo(x - 26, y - 16); c.lineTo(x + 26, y - 16); c.lineTo(x + 24, y + 26); c.lineTo(x - 24, y + 26); c.closePath(); fillOpen(); break;
    case 'wavy': line(c, [[x - 36, y], [x - 24, y - 8], [x - 12, y + 6], [x, y - 8], [x + 12, y + 6], [x + 24, y - 8], [x + 36, y]], 9); break;
    case 'squig': c.beginPath(); c.moveTo(x - 36, y); c.quadraticCurveTo(x - 18, y - 16, x, y); c.quadraticCurveTo(x + 18, y + 16, x + 36, y - 4); c.stroke(); break;
    case 'tongue': c.beginPath(); c.moveTo(x - 30, y - 10); c.quadraticCurveTo(x, y + 44, x + 30, y - 10); c.closePath(); fillOpen(); c.beginPath(); c.moveTo(x - 12, y + 8); c.quadraticCurveTo(x, y + 30, x + 12, y + 8); c.lineWidth = 7; c.stroke(); break;
    case 'smirk': line(c, [[x - 30, y + 4], [x + 22, y + 2], [x + 34, y - 10]], 10); break;
    case 'none': break;
  }
}
function tears(c, a, t) {
  for (const sx of [-1, 1]) {
    const x = 256 + sx * 74; c.strokeStyle = `rgba(90,170,235,${0.85 * a})`; c.lineWidth = 9;
    c.beginPath(); c.moveTo(x + sx * 10, 300); c.quadraticCurveTo(x + sx * 4, 370, x + sx * 14 + Math.sin(t * 7) * 3, 470); c.stroke();
    const d = ((t * 1.3 + (sx > 0 ? 0.5 : 0)) % 1); c.fillStyle = `rgba(110,190,245,${a * (1 - d)})`; c.beginPath(); c.ellipse(x + sx * 14, 305 + d * 170, 8, 11, 0, 0, 7); c.fill();
  }
  c.strokeStyle = INK;
}
function sweat(c, a, t) {
  const x = 112, y = 200 + ((t * 25) % 18);
  c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(-0.15); c.fillStyle = '#bfe6ff'; c.strokeStyle = '#2b6a9e'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(0, -40); c.bezierCurveTo(22, -6, 24, 24, 0, 26); c.bezierCurveTo(-24, 24, -22, -6, 0, -40); c.fill(); c.stroke(); c.restore();
}
function anger(c, a, t) {
  const s = 1 + 0.12 * Math.sin(t * 18); c.save(); c.globalAlpha = a; c.translate(118, 395); c.scale(s * 0.8, s * 0.8); c.strokeStyle = '#d8202a'; c.lineWidth = 9;
  for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(8, -8); c.quadraticCurveTo(14, -24, 30, -12); c.stroke(); }
  c.restore(); c.strokeStyle = INK;
}
