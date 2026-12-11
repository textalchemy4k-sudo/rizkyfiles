// Anime chibi face set (house style from the user's 40-face sheet, ref/expressions_ref2.jpg).
// Curved thin brows, lashed lids, big glossy eyes or simple lines/arcs, pink hatched blush, open pink mouths,
// tears, sweat, anger veins, music notes, and whole-head tints (red rage, dark creepy, blue fear, green sick, void).
// Drawn on a canvas every frame on the front of the head; head tints go on a shell around the head (attachTint).
// Switching expression squashes the eyes like a blink. The older 35-doodle style is in face_doodle35.js.
import * as THREE from 'three';

// eye codes: dot | glossy | sparkle | teary | open | creepy | arcUp (^) | arcDown (lashed ∪) | line | half | side | gt | lt | heart | wince
// brows: worried | angry | raised | flat | soft | none (or [left, right])
// mouth: smile | flat | frown | o | O | open | big | grit | sharp | cat | wavy | blep | puff | smirk | wobble | scream | grin
export const EMO = {
  worried:     { e: ['dot', 'dot'], b: 'worried', m: 'frown', wrinkle: 1 },
  content:     { e: ['arcDown', 'arcDown'], b: 'soft', m: 'smile', blush: 0.7 },
  furious:     { e: ['line', 'line'], b: 'angry', m: 'grit', tint: ['#e0262a', 'top', 0.9], vein: 1 },
  kissy:       { e: ['half', 'half'], b: 'raised', m: 'cat' },
  singing:     { e: ['wince', 'wince'], b: 'soft', m: 'scream', notes: 1 },
  creepy:      { e: ['creepy', 'creepy'], b: 'none', m: 'sharp', tint: ['#2a120c', 'top', 1] },
  unimpressed: { e: ['line', 'line'], b: 'flat', m: 'o' },
  flustered:   { e: ['dot', 'dot'], b: 'worried', m: 'open', blush: 1, hatch: 1, wrinkle: 0.6 },
  awkward:     { e: ['half', 'half'], b: 'worried', m: 'open', blush: 0.6 },
  calm:        { e: ['arcDown', 'arcDown'], b: 'soft', m: 'none', blush: 0.6 },
  laughing:    { e: ['gt', 'lt'], b: 'none', m: 'big', tears: 0.4 },
  happy:       { e: ['arcUp', 'arcUp'], b: 'soft', m: 'open', blush: 0.8 },
  annoyed:     { e: ['side', 'side'], b: 'flat', m: 'o' },
  love:        { e: ['heart', 'heart'], b: 'worried', m: 'wavy', blush: 1 },
  pleading:    { e: ['sparkle', 'sparkle'], b: 'none', m: 'o', blush: 0.7 },
  pfft:        { e: ['arcUp', 'arcUp'], b: 'soft', m: 'puff', blush: 0.3 },
  shocked:     { e: ['open', 'open'], b: 'raised', m: 'O', wrinkle: 0.5 },
  void:        { e: ['dot', 'dot'], b: 'none', m: 'none', tint: ['#050505', 'all', 1], cross: 1 },
  smug:        { e: ['half', 'side'], b: ['raised', 'flat'], m: 'smirk', blush: 0.6 },
  concerned:   { e: ['dot', 'dot'], b: 'worried', m: 'o', wrinkle: 0.8 },
  sad:         { e: ['half', 'half'], b: 'worried', m: 'frown', tears: 1 },
  blep:        { e: ['line', 'line'], b: 'flat', m: 'blep' },
  sobbing:     { e: ['arcDown', 'arcDown'], b: 'worried', m: 'scream', streams: 1, wrinkle: 0.8 },
  shy:         { e: ['arcDown', 'arcDown'], b: 'worried', m: 'smile', blush: 1, hatch: 1 },
  screaming:   { e: ['wince', 'wince'], b: 'angry', m: 'scream', tint: ['#e8576a', 'top', 0.7] },
  teasing:     { e: ['arcUp', 'arcUp'], b: 'none', m: 'blep', blush: 0.3 },
  irritated:   { e: ['arcUp', 'arcUp'], b: 'soft', m: 'grin', vein: 1 },
  skeptical:   { e: ['side', 'half'], b: ['angry', 'raised'], m: 'blep' },
  peaceful:    { e: ['arcDown', 'arcDown'], b: 'soft', m: 'smile' },
  teary:       { e: ['teary', 'teary'], b: 'worried', m: 'frown', blush: 0.7 },
  bored:       { e: ['line', 'line'], b: 'flat', m: 'flat' },
  happycry:    { e: ['arcUp', 'arcUp'], b: 'worried', m: 'open', streams: 1 },
  suspicious:  { e: ['line', 'line'], b: 'angry', m: 'frown' },
  lmao:        { e: ['gt', 'lt'], b: 'angry', m: 'big', streams: 0.7, tears: 0.6 },
  glare:       { e: ['half', 'half'], b: 'angry', m: 'frown', shadow: 0.6 },
  blank:       { e: ['dot', 'dot'], b: 'none', m: 'smile' },
  evil:        { e: ['half', 'half'], b: 'angry', m: 'sharp', shadow: 0.8 },
  judging:     { e: ['line', 'half'], b: ['flat', 'raised'], m: 'frown' },
  scared:      { e: ['dot', 'dot'], b: 'worried', m: 'wobble', tint: ['#5aa8ff', 'top', 0.85], sweat: 1 },
  sick:        { e: ['line', 'line'], b: 'worried', m: 'wobble', tint: ['#3fae4a', 'all', 0.75] },
};
// expressions from the creator's Roblox UGC face sheet (ref/faces_ref_subtle.jpg), drawn in this anime style; the
// character's own face (eyes, marks, colours) stays — only eyes/brows/mouth change. fang: 'white' | 'gold', drool: 1
Object.assign(EMO, {
  crazy_scientist:    { e: ['open', 'glossy'], b: ['raised', 'angry'], m: 'grit', wrinkle: 0.3 },
  shoujo_eyes:        { e: ['sparkle', 'sparkle'], b: 'soft', m: 'smile', blush: 0.6 },
  mister_blue:        { e: ['glossy', 'glossy'], b: 'flat', m: 'flat', blush: 0.3 },
  gold_fang:          { e: ['half', 'half'], b: 'angry', m: 'smirk', fang: 'gold' },
  silly_smile:        { e: ['line', 'line'], b: 'soft', m: 'grin', blush: 0.3 },
  sleepy:             { e: ['arcDown', 'arcDown'], b: 'soft', m: 'flat', drool: 1, blush: 0.3 },
  holding_breath:     { e: ['gt', 'lt'], b: 'worried', m: 'puff', blush: 1, sweat: 0.6 },
  sweet_wink:         { e: ['glossy', 'arcUp'], b: 'soft', m: 'smile', blush: 0.7 },
  mister_deadpan:     { e: ['half', 'half'], b: 'flat', m: 'flat' },
  androgynous:        { e: ['half', 'half'], b: 'soft', m: 'smile', blush: 0.3 },
  malice:             { e: ['half', 'half'], b: 'angry', m: 'smirk', shadow: 0.7, blush: 0.3 },
  white_doe_eyes:     { e: ['open', 'open'], b: 'raised', m: 'o' },
  sleek_stare:        { e: ['line', 'line'], b: 'flat', m: 'flat' },
  blind_eye:          { e: ['open', 'half'], b: ['angry', 'angry'], m: 'frown' },
  sick_tired:         { e: ['half', 'half'], b: 'worried', m: 'flat', wrinkle: 0.4, pale: 0.5 },
  tired_void:         EMO.void,
  old_wolf:           { e: ['half', 'half'], b: 'angry', m: 'frown', fang: 'white', wrinkle: 0.6 },
  bad_day:            { e: ['half', 'half'], b: 'worried', m: 'frown', blush: 0.3 },
  classy_woman:       { e: ['glossy', 'glossy'], b: 'raised', m: 'smile', blush: 0.4 },
  fang:               { e: ['half', 'half'], b: 'angry', m: 'grin', fang: 'white' },
  fantasy_elf_albino: { e: ['glossy', 'glossy'], b: 'soft', m: 'flat', blush: 0.3 },
  neutral_gaze:       { e: ['dot', 'dot'], b: 'flat', m: 'flat' },
  grumpy_pants:       { e: ['dot', 'dot'], b: ['angry', 'angry'], m: 'frown' },
  questioning:        { e: ['dot', 'dot'], b: ['flat', 'raised'], m: 'flat' },
});
export const SHEET_LIST = ['crazy_scientist', 'shoujo_eyes', 'mister_blue', 'gold_fang', 'silly_smile', 'sleepy', 'holding_breath', 'sweet_wink', 'mister_deadpan', 'androgynous', 'malice', 'white_doe_eyes', 'sleek_stare', 'blind_eye', 'sick_tired', 'tired_void', 'old_wolf', 'bad_day', 'classy_woman', 'fang', 'fantasy_elf_albino', 'neutral_gaze', 'grumpy_pants', 'questioning'];
export const EMO_LIST = Object.keys(EMO).filter((k) => !SHEET_LIST.includes(k)).concat(SHEET_LIST);
// names used by earlier scenes
Object.assign(EMO, {
  normal: EMO.blank, neutral: EMO.calm, joy: EMO.laughing, surprised: EMO.shocked, angry: EMO.furious, rage: EMO.screaming,
  pout: EMO.annoyed, determined: EMO.glare, starry: EMO.pleading, nervous: EMO.awkward, sleepy: EMO.content, excited: EMO.happy,
  triumph: EMO.lmao, tired: EMO.unimpressed, pleased: EMO.content, serious: EMO.judging, pensive: EMO.concerned,
  confused: EMO.skeptical, devious: EMO.evil, crying: EMO.sobbing, embarrassed: EMO.shy, disgusted: EMO.sick,
});

const S = 512, INK = '#16101a', EY = 268, EX = 84;
export class Face {
  constructor(opts = {}) {
    this.o = Object.assign({ scratch: true }, opts);
    this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = S * 2; this.ctx = this.canvas.getContext('2d'); // 1024 px face (Full HD)
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 16;
    this.tint = null; // set by draw: [color, mode, amount] or null, read by attachTint
  }
  // st: { name, prev, k (0..1 switch progress), blink 0..1, t, talk 0..1, lookX -1..1 }
  draw(st) {
    const c = this.ctx; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, S, S); c.lineCap = 'round'; c.lineJoin = 'round';
    const k = st.k ?? 1, E = EMO[k >= 0.5 ? st.name : st.prev] || EMO.blank;
    const sq = Math.min(1 - (st.blink || 0), k < 1 ? Math.abs(k - 0.5) * 2 : 1), t = st.t || 0, lx = (st.lookX || 0) * 14;
    this.tint = E.tint || null;
    if (E.cross) { this.drawVoid(c, t); this.tex.needsUpdate = true; return; }
    c.save(); c.translate(256, 300); c.scale(1.16, 1.16); c.translate(-256, -300); // bigger features
    if (E.shadow) { const g = c.createLinearGradient(0, 80, 0, 260); g.addColorStop(0, `rgba(30,10,40,${0.6 * E.shadow})`); g.addColorStop(1, 'rgba(30,10,40,0)'); c.fillStyle = g; c.fillRect(0, 60, S, 220); }
    if (E.blush) this.blush(c, E.blush, E.hatch);
    if (this.o.scratch) { c.strokeStyle = 'rgba(110,55,30,0.55)'; c.lineWidth = 4; for (const [a, b, d, e] of [[92, 392, 124, 376], [90, 408, 122, 392]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } }
    if (E.wrinkle) { c.strokeStyle = `rgba(22,16,26,${0.7 * E.wrinkle})`; c.lineWidth = 5; for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(256 + sx * 34, 160 + i * 16, 18 - i * 4, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); } }
    const br = Array.isArray(E.b) ? E.b : [E.b, E.b];
    for (const [i, sx] of [[0, -1], [1, 1]]) {
      const x = 256 + sx * EX + lx, y = EY;
      this.eye(c, E.e[i], x, y, sx, sq, t); this.brow(c, br[i], 256 + sx * EX, y - 84, sx);
    }
    const talk = (st.talk || 0) * (0.5 + 0.5 * Math.sin(t * 24));
    this.mouth(c, talk > 0.35 ? 'open' : E.m, 256, 388, t);
    if (E.fang) { c.fillStyle = E.fang === 'gold' ? '#e2b33c' : '#ffffff'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(270, 392); c.lineTo(286, 392); c.lineTo(279, 414); c.closePath(); c.fill(); c.stroke(); }
    if (E.drool) { c.fillStyle = 'rgba(150,210,255,0.85)'; c.strokeStyle = '#4a86b8'; c.lineWidth = 3; c.beginPath(); c.ellipse(284, 412, 7, 13, 0, 0, 7); c.fill(); c.stroke(); }
    if (E.tears) this.tears(c, E.tears, t);
    if (E.streams) this.streams(c, E.streams, t);
    if (E.sweat) this.sweat(c, E.sweat, t);
    if (E.vein) this.vein(c, E.vein, t);
    if (E.notes) this.notes(c, t);
    c.restore();
    this.tex.needsUpdate = true;
  }
  line(c, w, pts) { c.strokeStyle = INK; c.lineWidth = w; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? c.quadraticCurveTo(...p) : c.lineTo(...p); c.stroke(); }
  eye(c, code, x, y, sx, sq, t) {
    const h = Math.max(0.05, sq);
    if (h < 0.2 && !['arcUp', 'arcDown', 'line', 'gt', 'lt', 'wince'].includes(code)) { this.line(c, 9, [[x - 26, y + 4], [x, y + 12, x + 26, y + 4]]); return; }
    const glossy = (rx, ry, hl = 1) => { // big dark eye with highlights
      c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, rx, ry * h, 0, 0, 7); c.fill();
      const g = c.createLinearGradient(0, y - ry * h, 0, y + ry * h); g.addColorStop(0, 'rgba(60,40,80,0)'); g.addColorStop(1, 'rgba(110,80,140,0.6)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y + 4, rx * 0.8, ry * h * 0.8, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - rx * 0.35, y - ry * h * 0.4, rx * 0.32 * hl, ry * h * 0.28 * hl, -0.3, 0, 7); c.fill();
      c.beginPath(); c.arc(x + rx * 0.35, y + ry * h * 0.35, rx * 0.14 * hl, 0, 7); c.fill();
    };
    switch (code) {
      case 'dot': c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, 10, 22 * h, 0, 0, 7); c.fill(); break;
      case 'glossy': glossy(26, 36); break;
      case 'sparkle': glossy(34, 40, 1.2); c.fillStyle = '#fff'; this.star(c, x + 14, y - 22 * h, 6, 2.5); this.line(c, 8, [[x - 40, y - 34], [x, y - 50, x + 40, y - 34]]); break;
      case 'teary': glossy(32, 38, 1.1); c.fillStyle = 'rgba(120,200,255,0.55)'; c.beginPath(); c.ellipse(x, y + 22 * h, 30, 14, 0, 0, 7); c.fill(); this.line(c, 7, [[x - 38, y - 32], [x, y - 48, x + 38, y - 32]]); break;
      case 'open': c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.ellipse(x, y, 30, 36 * h, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(x, y + 4, 8, 0, 7); c.fill(); break;
      case 'creepy': c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 12; c.beginPath(); c.arc(x, y - 6, 52 * Math.max(0.4, h), 0, 7); c.fill(); c.stroke(); c.fillStyle = '#000'; c.beginPath(); c.arc(x + sx * -4 + Math.sin(t * 9) * 2, y - 4, 13, 0, 7); c.fill(); break;
      case 'arcUp': this.line(c, 10, [[x - 30, y + 10], [x, y - 30, x + 30, y + 10]]); break;
      case 'arcDown': this.line(c, 10, [[x - 32, y - 4], [x, y + 22, x + 32, y - 4]]); this.line(c, 6, [[x + sx * 30, y - 2], [x + sx * 44, y - 12]]); this.line(c, 5, [[x + sx * 22, y + 6], [x + sx * 32, y + 18]]); break;
      case 'line': this.line(c, 10, [[x - 32, y], [x + 32, y]]); this.line(c, 6, [[x + sx * 30, y], [x + sx * 42, y - 10]]); this.line(c, 5, [[x - 12, y + 14], [x + 12, y + 14]]); break;
      case 'half': { this.line(c, 10, [[x - 34, y - 10], [x + 34, y - 10]]); this.line(c, 6, [[x + sx * 32, y - 10], [x + sx * 44, y - 20]]);
        c.save(); c.beginPath(); c.rect(x - 40, y - 10, 80, 60); c.clip(); c.fillStyle = INK; c.beginPath(); c.ellipse(x, y - 4, 14, 28 * h, 0, 0, 7); c.fill(); c.restore(); break; }
      case 'side': { this.line(c, 10, [[x - 34, y - 8], [x + 34, y - 8]]); c.save(); c.beginPath(); c.rect(x - 40, y - 8, 80, 60); c.clip(); c.fillStyle = INK; c.beginPath(); c.ellipse(x + 16, y, 12, 22 * h, 0, 0, 7); c.fill(); c.restore(); break; }
      case 'gt': this.line(c, 10, [[x - 26, y - 22], [x + 22, y], [x - 26, y + 22]]); break;
      case 'lt': this.line(c, 10, [[x + 26, y - 22], [x - 22, y], [x + 26, y + 22]]); break;
      case 'wince': this.line(c, 9, sx < 0 ? [[x - 28, y - 18], [x + 24, y - 2], [x - 22, y + 12]] : [[x + 28, y - 18], [x - 24, y - 2], [x + 22, y + 12]]); break;
      case 'heart': { const s = 1 + 0.08 * Math.sin(t * 10); c.save(); c.translate(x, y); c.scale(s, s * Math.max(0.3, h)); c.fillStyle = '#ff5c8a'; c.strokeStyle = INK; c.lineWidth = 6;
        c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(-46, -4, -28, -40, 0, -18); c.bezierCurveTo(28, -40, 46, -4, 0, 26); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-14, -14, 5, 0, 7); c.fill(); c.restore(); break; }
    }
  }
  brow(c, b, x, y, sx) {
    switch (b) {
      case 'worried': this.line(c, 7, [[x + sx * 34, y + 8], [x - sx * 6, y + 4, x - sx * 26, y - 14]]); break;
      case 'angry': this.line(c, 10, [[x + sx * 34, y - 14], [x, y - 6, x - sx * 28, y + 12]]); break;
      case 'raised': this.line(c, 7, [[x - 30, y - 4], [x, y - 30, x + 30, y - 4]]); break;
      case 'flat': this.line(c, 8, [[x - 28, y], [x + 28, y]]); break;
      case 'soft': this.line(c, 6, [[x - 26, y + 2], [x, y - 12, x + 26, y + 2]]); break;
    }
  }
  mouth(c, m, x, y, t) {
    const pinkOpen = (path, tongue = true) => { c.fillStyle = '#7a1e34'; path(); c.fill(); if (tongue) { c.save(); path(); c.clip(); c.fillStyle = '#ff8fa6'; c.beginPath(); c.ellipse(x, y + 30, 30, 18, 0, 0, 7); c.fill(); c.restore(); } c.strokeStyle = INK; c.lineWidth = 8; path(); c.stroke(); };
    switch (m) {
      case 'smile': this.line(c, 8, [[x - 22, y - 4], [x, y + 14, x + 22, y - 4]]); break;
      case 'flat': this.line(c, 8, [[x - 26, y], [x + 26, y]]); break;
      case 'frown': this.line(c, 8, [[x - 22, y + 8], [x, y - 10, x + 22, y + 8]]); break;
      case 'o': c.fillStyle = '#ffb3c2'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.ellipse(x, y + 4, 11, 13, 0, 0, 7); c.fill(); c.stroke(); break;
      case 'O': pinkOpen(() => { c.beginPath(); c.ellipse(x, y + 14, 20, 32, 0, 0, 7); }); break;
      case 'open': pinkOpen(() => { c.beginPath(); c.moveTo(x - 30, y - 6); c.quadraticCurveTo(x, y - 12, x + 30, y - 6); c.quadraticCurveTo(x + 24, y + 34, x, y + 36); c.quadraticCurveTo(x - 24, y + 34, x - 30, y - 6); c.closePath(); }); break;
      case 'big': pinkOpen(() => { c.beginPath(); c.moveTo(x - 50, y - 16); c.quadraticCurveTo(x, y - 24, x + 50, y - 16); c.quadraticCurveTo(x + 40, y + 56, x, y + 58); c.quadraticCurveTo(x - 40, y + 56, x - 50, y - 16); c.closePath(); }); break;
      case 'scream': pinkOpen(() => { c.beginPath(); c.ellipse(x, y + 22, 40, 50, 0, 0, 7); }); break;
      case 'grit': pinkOpen(() => { c.beginPath(); c.moveTo(x - 40, y - 6); c.lineTo(x + 40, y - 6); c.quadraticCurveTo(x + 34, y + 34, x, y + 34); c.quadraticCurveTo(x - 34, y + 34, x - 40, y - 6); c.closePath(); });
        c.fillStyle = '#fff'; c.fillRect(x - 34, y - 3, 68, 10); this.line(c, 4, [[x - 34, y + 7], [x + 34, y + 7]]); break;
      case 'sharp': c.fillStyle = '#1a0606'; c.beginPath(); c.moveTo(x - 60, y - 10); c.quadraticCurveTo(x, y + 60, x + 60, y - 10); c.quadraticCurveTo(x, y + 10, x - 60, y - 10); c.fill(); c.fillStyle = '#fff';
        for (let i = 0; i < 9; i++) { const u = -1 + i / 4, px = x + u * 48, py = y + 2 + (1 - u * u) * 14; c.beginPath(); c.moveTo(px - 6, py - 4); c.lineTo(px + 6, py - 4); c.lineTo(px, py + 12); c.fill(); }
        c.strokeStyle = '#000'; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 60, y - 10); c.quadraticCurveTo(x, y + 60, x + 60, y - 10); c.stroke(); break;
      case 'cat': this.line(c, 7, [[x - 4, y - 12], [x + 14, y - 6, x - 2, y + 2], [x + 16, y + 8, x - 2, y + 16]]); break;
      case 'wavy': this.line(c, 7, [[x - 30, y], [x - 20, y - 10], [x - 10, y + 4], [x, y - 10], [x + 10, y + 4], [x + 20, y - 10], [x + 30, y]]); break;
      case 'blep': this.line(c, 7, [[x - 22, y], [x, y + 8, x + 22, y]]); c.fillStyle = '#ff8fa6'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 2, y + 3); c.quadraticCurveTo(x + 4, y + 28, x + 16, y + 20); c.quadraticCurveTo(x + 22, y + 10, x + 16, y + 2); c.fill(); c.stroke(); break;
      case 'puff': this.line(c, 7, [[x - 10, y], [x + 4, y - 6, x + 18, y + 2]]); c.fillStyle = 'rgba(255,150,170,0.6)'; c.beginPath(); c.ellipse(x + 30, y - 4, 16, 14, 0, 0, 7); c.fill();
        c.fillStyle = INK; for (let i = 0; i < 6; i++) { const a = -0.6 + i * 0.22; c.beginPath(); c.arc(x + 52 + Math.cos(a) * (10 + (t * 30 + i * 7) % 18), y - 6 + Math.sin(a) * 14, 3, 0, 7); c.fill(); } break;
      case 'smirk': this.line(c, 7, [[x - 24, y + 4], [x + 8, y + 10, x + 26, y - 8]]); break;
      case 'wobble': c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 34, y + 6);
        for (let i = 1; i <= 8; i++) c.lineTo(x - 34 + i * 8.5, y + 6 + (i % 2 ? -10 : 0)); for (let i = 7; i >= 0; i--) c.lineTo(x - 34 + i * 8.5, y + 18 + (i % 2 ? 0 : 6)); c.closePath(); c.fill(); c.stroke(); break;
      case 'grin': pinkOpen(() => { c.beginPath(); c.moveTo(x - 40, y - 8); c.quadraticCurveTo(x, y - 2, x + 40, y - 8); c.quadraticCurveTo(x, y + 44, x - 40, y - 8); c.closePath(); }, false); break;
    }
  }
  blush(c, a, hatch) {
    for (const sx of [-1, 1]) {
      const x = 256 + sx * 130, y = 330; c.fillStyle = `rgba(255,120,150,${0.55 * a})`; c.beginPath(); c.ellipse(x, y, 46, 22, 0, 0, 7); c.fill();
      c.strokeStyle = `rgba(255,255,255,${0.8 * a})`; c.lineWidth = 4; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * 16 - 8, y + 10); c.lineTo(x + i * 16 + 8, y - 10); c.stroke(); }
    }
    if (hatch) { c.strokeStyle = `rgba(240,80,120,${0.8 * hatch})`; c.lineWidth = 5; for (let i = 0; i < 7; i++) { const x = 196 + i * 20; c.beginPath(); c.moveTo(x - 8, 316); c.lineTo(x + 8, 296); c.stroke(); } }
  }
  tears(c, a, t) { const d = (t * 0.9) % 1; c.fillStyle = `rgba(90,180,255,${a})`; c.strokeStyle = '#2a6fb0'; c.lineWidth = 4; const x = 256 - EX - 18, y = EY + 34 + d * 70; c.beginPath(); c.moveTo(x, y - 16); c.quadraticCurveTo(x + 12, y + 2, x, y + 8); c.quadraticCurveTo(x - 12, y + 2, x, y - 16); c.fill(); c.stroke(); }
  streams(c, a, t) { for (const sx of [-1, 1]) { const x = 256 + sx * (EX + 6); c.strokeStyle = `rgba(100,190,255,${0.9 * a})`; c.lineWidth = 12; c.beginPath(); c.moveTo(x, EY + 20); c.quadraticCurveTo(x + sx * 6 + Math.sin(t * 8) * 3, EY + 120, x + sx * 2, S); c.stroke(); } }
  sweat(c, a, t) { c.save(); c.globalAlpha = a; c.translate(412, 196 + (t * 20) % 14); c.fillStyle = '#bfe6ff'; c.strokeStyle = '#2b6a9e'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -34); c.bezierCurveTo(20, -4, 22, 22, 0, 24); c.bezierCurveTo(-22, 22, -20, -4, 0, -34); c.fill(); c.stroke(); c.restore(); }
  vein(c, a, t) { const s = 1 + 0.15 * Math.sin(t * 16); c.save(); c.translate(372, 136); c.scale(s, s); c.strokeStyle = '#e0202a'; c.lineWidth = 8; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(6, -6); c.quadraticCurveTo(12, -22, 26, -10); c.stroke(); } c.restore(); }
  notes(c, t) { c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 5; for (let i = 0; i < 2; i++) { const x = 420 + i * 30, y = 150 - i * 40 + Math.sin(t * 5 + i) * 8; c.beginPath(); c.ellipse(x, y, 10, 7, -0.4, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + 9, y); c.lineTo(x + 9, y - 36); c.lineTo(x + 22, y - 28); c.stroke(); } }
  star(c, x, y, R, r) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
  drawVoid(c, t) { // dead / void: black face with a glowing red cross
    c.fillStyle = '#000'; c.fillRect(0, 0, S, S); const p = 0.8 + 0.2 * Math.sin(t * 6);
    const g = c.createRadialGradient(256, 250, 2, 256, 250, 120); g.addColorStop(0, `rgba(255,90,60,${p})`); g.addColorStop(1, 'rgba(255,40,20,0)'); c.fillStyle = g; c.fillRect(0, 0, S, S);
    c.strokeStyle = `rgba(255,200,170,${p})`; c.lineWidth = 3; c.beginPath(); c.moveTo(256, 120); c.lineTo(256, 390); c.moveTo(150, 250); c.lineTo(362, 250); c.stroke();
    c.fillStyle = '#000'; for (let i = 0; i < 40; i++) { const x = i * 13, h = 30 + ((i * 37) % 50); c.fillRect(x, S - h, 8, h); }
  }
}
function star(c, x, y, R, r) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }

// whole-head colour (rage red, creepy dark, fear blue, sick green, void black): a shell slightly larger than the head
// whose alpha follows a vertical gradient. Call update(face) every frame after face.draw().
export function attachTint(headGroup, R = 0.6, H = 0.6) {
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 128; const x = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.006, R + 0.006, H * 2 - 0.05, 40, 1, false), mat); shell.name = 'TintShell'; shell.visible = false; shell.userData.noExport = true; headGroup.add(shell);
  let last = '';
  return (face) => {
    const t = face.tint, key = t ? t.join() : ''; shell.visible = !!t; if (!t || key === last) return; last = key;
    const [col, mode, a] = t; x.clearRect(0, 0, 4, 128); const g = x.createLinearGradient(0, 0, 0, 128); const c = new THREE.Color(col), rgb = `${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0}`;
    if (mode === 'all') { g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},${a * 0.85})`); } else { g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.55, `rgba(${rgb},${a * 0.35})`); g.addColorStop(1, `rgba(${rgb},0)`); }
    x.fillStyle = g; x.fillRect(0, 0, 4, 128); tex.needsUpdate = true;
  };
}
