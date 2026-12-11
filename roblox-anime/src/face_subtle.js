// Subtle face set (house style since 2026-12-11, inspired by the look of the creator's reference sheet of realistic
// Roblox UGC faces, ref/faces_ref_subtle.jpg — original drawings, not copies): fine linework, small almond eyes with lash
// lines and coloured irises, natural brows, a soft nose shadow, small lips, light blush.
// Two layers: a per-character IDENTITY (iris colour, eye shape, lashes, brows, lips, fang, scar, bags, freckles) and an
// EXPRESSION (eye opening, lids, brows, mouth, extras). Same API as face.js Face: draw(st) with
// { name, prev, k, blink, t, talk, lookX }, .tex, .tint. Head tints: furious/sick/scared/void/creepy.
import * as THREE from 'three';

const S = 512, INK = '#1d1416';
export const IDENTITY_DEFAULT = { iris: '#3b2618', eye: 'almond', lashes: false, lashColor: null, shadow: null, blind: null, brow: 'natural', browColor: '#2a1d18', browW: 1, lips: null, fang: null, fangs: 1, scar: false, bags: false, freckles: false, blush: 0.15, mark: null, rest: 'neutral' };

// The 24 faces of the creator's reference sheet (ref/faces_ref_subtle.jpg; the creator has permission to use them), as
// presets: id = the face's fixed features, rest = the expression it shows when the scene asks for neutral/talk.
export const FACE_PRESETS = {
  crazy_scientist:    { id: { iris: '#2a1e1a', brow: 'thick' }, rest: 'crazy' },
  shoujo_eyes:        { id: { iris: '#5a3a2a', eye: 'doe', lashes: true, brow: 'thin', lips: '#c98a8a', blush: 0.35 }, rest: 'neutral' },
  mister_blue:        { id: { iris: '#3f78cf', brow: 'thick', blush: 0.3 }, rest: 'neutral' },
  gold_fang:          { id: { iris: '#2a1e1a', brow: 'thick', fang: 'gold', fangs: 1 }, rest: 'fangsmirk' },
  silly_smile:        { id: { iris: '#2a1e1a' }, rest: 'silly' },
  sleepy:             { id: { lashes: true, blush: 0.3 }, rest: 'sleepy' },
  holding_breath:     { id: { blush: 0.5 }, rest: 'breath' },
  sweet_wink:         { id: { iris: '#4a2e22', eye: 'doe', lashes: true, brow: 'thin', lips: '#d08a90', blush: 0.4 }, rest: 'wink' },
  mister_deadpan:     { id: { iris: '#2a1e1a', blush: 0.25 }, rest: 'deadpan' },
  androgynous:        { id: { iris: '#3a2a22', lashes: true, brow: 'thin', lips: '#b98282', blush: 0.25 }, rest: 'deadpan' },
  malice:             { id: { iris: '#c0182a', eye: 'doe', lashes: true, shadow: '#6a1020', brow: 'thin', lips: '#3a0a12', blush: 0.35 }, rest: 'neutral' },
  white_doe_eyes:     { id: { iris: '#dfe7ea', eye: 'doe', lashes: true, brow: 'thin', browColor: '#a99a8a', blush: 0.3 }, rest: 'neutral' },
  sleek_stare:        { id: { iris: '#2a1e1a', eye: 'narrow' }, rest: 'deadpan' },
  blind_eye:          { id: { iris: '#2a1e1a', blind: 'L', brow: 'thick', scar: true }, rest: 'grumpy' },
  sick_tired:         { id: { iris: '#4a86d0', bags: true, blush: 0.2 }, rest: 'tired' },
  tired_void:         { id: {}, rest: 'void' },
  old_wolf:           { id: { iris: '#3a2a1a', brow: 'thick', scar: true, fang: 'white', fangs: 1, bags: true, blush: 0.2 }, rest: 'grumpy' },
  bad_day:            { id: { iris: '#2a1e1a', blush: 0.35 }, rest: 'badday' },
  classy_woman:       { id: { iris: '#4a86d0', eye: 'doe', lashes: true, brow: 'arched', lips: '#b8323c', blush: 0.25 }, rest: 'smile' },
  fang:               { id: { iris: '#2a1e1a', brow: 'thick', fang: 'white', fangs: 2 }, rest: 'fanggrin' },
  fantasy_elf_albino: { id: { iris: '#bfd2dc', lashes: true, lashColor: '#e9e4dc', brow: 'thin', browColor: '#ece6dc', blush: 0.35 }, rest: 'neutral' },
  neutral_gaze:       { id: { iris: '#2a1e1a', brow: 'thick', browW: 1.2 }, rest: 'neutral' },
  grumpy_pants:       { id: { iris: '#2a1e1a', brow: 'thick', browW: 1.4 }, rest: 'grumpy' },
  questioning:        { id: { iris: '#2a1e1a', brow: 'thick' }, rest: 'questioning' },
};

// expression params: open (0 closed .. 1.2 wide), lid (upper-lid droop 0..1), smile (eye smile 0..1), brow (+ angry, - worried),
// raise (brows up), browL/browR overrides, wink ('L'|'R'), look, mouth (see mouth()), mw (width), mo (open), extras
export const SUBTLE = {
  neutral:    { open: 1, mouth: 'line' },
  deadpan:    { open: 0.8, lid: 0.45, brow: 0.05, mouth: 'flat' },
  blank:      { open: 1, mouth: 'line', mw: 0.8 },
  smile:      { open: 0.95, smile: 0.25, mouth: 'smile', blush: 0.25 },
  happy:      { open: 0.85, smile: 0.5, raise: 0.1, mouth: 'grin', blush: 0.35 },
  grin:       { open: 0.6, smile: 0.6, brow: 0.15, mouth: 'teeth', mw: 1.3, blush: 0.2 },
  laugh:      { open: 0, closedUp: true, raise: 0.15, mouth: 'open', mo: 1, blush: 0.45 },
  smirk:      { open: 0.75, lid: 0.3, brow: 0.1, browR: -0.25, mouth: 'smirk' },
  wink:       { open: 1, wink: 'R', mouth: 'smile', blush: 0.35, lashes: true },
  sleepy:     { open: 0, closedDown: true, brow: -0.05, mouth: 'drool', blush: 0.2 },
  tired:      { open: 0.55, lid: 0.6, brow: -0.1, mouth: 'flat', bags: true },
  sad:        { open: 0.8, lid: 0.25, brow: -0.6, mouth: 'frown', mw: 0.8 },
  badday:     { open: 0.85, lid: 0.15, brow: -0.7, mouth: 'frown', mw: 1.0, bags: true },
  cry:        { open: 0.6, lid: 0.2, brow: -0.7, mouth: 'wobble', tears: 1, blush: 0.3 },
  sob:        { open: 0, closedDown: true, brow: -0.8, mouth: 'open', mo: 0.8, streams: 1, blush: 0.4 },
  angry:      { open: 0.85, lid: 0.25, brow: 0.7, mouth: 'frown', mw: 0.9 },
  grumpy:     { open: 0.8, lid: 0.35, brow: 0.9, mouth: 'frown', mw: 1.1, heavy: true },
  furious:    { open: 1, brow: 1, mouth: 'shout', mo: 0.8, tint: ['#e0262a', 'top', 0.7], vein: 1 },
  shocked:    { open: 1.25, raise: 0.5, pupil: 0.6, mouth: 'o', mo: 0.9 },
  surprised:  { open: 1.15, raise: 0.35, mouth: 'o', mo: 0.5 },
  scared:     { open: 1.2, raise: 0.3, brow: -0.6, pupil: 0.5, mouth: 'wobble', sweat: 1, tint: ['#5aa8ff', 'top', 0.55] },
  nervous:    { open: 0.95, brow: -0.45, look: 0.6, mouth: 'wobble', mw: 0.8, sweat: 1, blush: 0.3 },
  breath:     { open: 0, squeeze: true, brow: -0.3, mouth: 'puff', blush: 0.9 },
  disgusted:  { open: 0.7, lid: 0.3, brow: 0.4, browR: -0.2, mouth: 'grimace', tint: ['#3fae4a', 'bottom', 0.35] },
  questioning:{ open: 0.95, brow: 0.2, browR: -0.5, look: 0.4, mouth: 'flat', mw: 0.7 },
  thinking:   { open: 0.85, lid: 0.2, brow: 0.1, browL: -0.3, look: -0.7, lookY: -0.6, mouth: 'side' },
  embarrassed:{ open: 0.8, brow: -0.4, look: -0.5, mouth: 'wobble', mw: 0.7, blush: 1 },
  love:       { open: 0.9, smile: 0.4, raise: 0.1, mouth: 'smile', blush: 0.9, hearts: true },
  evil:       { open: 0.7, lid: 0.35, brow: 0.8, mouth: 'evil', mw: 1.2, shadow: 0.7 },
  sick:       { open: 0.6, lid: 0.5, brow: -0.4, mouth: 'wobble', bags: true, tint: ['#3fae4a', 'all', 0.4] },
  crazy:      { open: 1.05, browR: -0.6, browL: 0.2, raise: 0.15, mouth: 'teeth', mw: 1.35 },
  fangsmirk:  { open: 0.75, lid: 0.3, brow: 0.6, mouth: 'smirk', mw: 1.2 },
  fanggrin:   { open: 0.8, lid: 0.2, brow: 0.7, mouth: 'grin', mw: 1.25 },
  silly:      { open: 0.35, lid: 0.2, brow: 0.3, mouth: 'smile', mw: 1.45, blush: 0.15 },
  void:       { void: true },
  creepy:     { open: 1.3, pupil: 0.3, mouth: 'evil', mw: 1.4, shadow: 1, tint: ['#2a120c', 'top', 0.85] },
};
export const SUBTLE_LIST = Object.keys(SUBTLE);
// names from the engine and from the 40-face anime set
export const SUBTLE_ALIAS = {
  talk: 'neutral', laughing: 'laugh', lol: 'laugh', lmao: 'laugh', shock: 'shocked', excited: 'happy', proud: 'smirk', smug: 'smirk',
  determined: 'angry', glare: 'angry', confused: 'questioning', skeptical: 'questioning', suspicious: 'questioning', judging: 'deadpan',
  unimpressed: 'deadpan', bored: 'deadpan', calm: 'neutral', content: 'smile', peaceful: 'smile', pleased: 'smile', closed: 'sleepy',
  worried: 'nervous', awkward: 'nervous', concerned: 'sad', pleading: 'sad', teary: 'cry', sobbing: 'sob', happycry: 'laugh', shy: 'embarrassed',
  flustered: 'embarrassed', cringe: 'nervous', disgust: 'disgusted', panic: 'scared', screaming: 'furious', dizzy: 'tired', teasing: 'wink',
  kissy: 'smirk', singing: 'laugh', pfft: 'breath', annoyed: 'grumpy', irritated: 'grumpy', hopeful: 'smile', sleepy: 'sleepy', love: 'love',
  serious: 'deadpan', normal: 'neutral', pain: 'breath', rage: 'furious', silly: 'grin', drunk: 'tired', pouty: 'grumpy', incredulous: 'questioning',
  snooty: 'smirk', cold: 'deadpan', devious: 'evil', pensive: 'thinking', triumph: 'grin', curious: 'questioning', crying: 'cry', confident: 'smirk',
};
// the 24 faces of the reference sheet as EXPRESSIONS only (the character keeps its own face: eyes, colours, marks)
Object.assign(SUBTLE_ALIAS, { crazy_scientist: 'crazy', shoujo_eyes: 'neutral', mister_blue: 'neutral', gold_fang: 'fangsmirk', silly_smile: 'silly',
  holding_breath: 'breath', sweet_wink: 'wink', mister_deadpan: 'deadpan', androgynous: 'deadpan', malice: 'evil', white_doe_eyes: 'surprised',
  sleek_stare: 'deadpan', blind_eye: 'grumpy', sick_tired: 'tired', tired_void: 'void', old_wolf: 'grumpy', bad_day: 'badday', classy_woman: 'smile',
  fang: 'fanggrin', fantasy_elf_albino: 'neutral', neutral_gaze: 'neutral', grumpy_pants: 'grumpy', questioning: 'questioning' });
export const subtleName = (e) => (SUBTLE[e] ? e : SUBTLE_ALIAS[e] || 'neutral');
const RESTING = new Set(['neutral', 'talk', 'calm', 'normal', 'blank']);

const EX = 74, EY = 258;
export class SubtleFace {
  constructor(id = {}) { // id: identity fields, or { preset: 'mister_blue', ...overrides }
    const pre = id.preset && FACE_PRESETS[id.preset];
    this.id = Object.assign({}, IDENTITY_DEFAULT, pre ? pre.id : {}, pre ? { rest: pre.rest } : {}, id); this.skinShade = this.id.skin || '#e7b88a';
    this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = S * 2; this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 16; this.tint = null;
  }
  draw(st) {
    const c = this.ctx, I = this.id; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, S, S); c.lineCap = 'round'; c.lineJoin = 'round';
    const k = st.k ?? 1, raw = k >= 0.5 ? st.name : st.prev, name = subtleName(RESTING.has(raw) && I.rest ? I.rest : raw), E = SUBTLE[name];
    const sq = Math.min(1 - (st.blink || 0), k < 1 ? Math.abs(k - 0.5) * 2 : 1), t = st.t || 0;
    this.tint = E.tint || (E.void ? ['#050505', 'all', 1] : null);
    if (E.void) { this.drawVoid(c); this.tex.needsUpdate = true; return; }
    if (E.shadow) { const g = c.createLinearGradient(0, 120, 0, 300); g.addColorStop(0, `rgba(25,8,20,${0.55 * E.shadow})`); g.addColorStop(1, 'rgba(25,8,20,0)'); c.fillStyle = g; c.fillRect(0, 100, S, 220); }
    c.save(); c.translate(256, 300); c.scale(1.32, 1.32); c.translate(-256, -300); // features read at story-reel distance
    // skin details: blush, freckles, eye bags, nose shadow, scar
    const blush = Math.max(I.blush || 0, E.blush || 0);
    if (blush) for (const sx of [-1, 1]) { const x = 256 + sx * 112, y = 318, g = c.createRadialGradient(x, y, 2, x, y, 46); g.addColorStop(0, `rgba(235,110,120,${0.45 * blush})`); g.addColorStop(1, 'rgba(235,110,120,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 52, 30, 0, 0, 7); c.fill(); }
    if (I.freckles) { c.fillStyle = 'rgba(120,70,40,0.45)'; for (const sx of [-1, 1]) for (const [dx, dy] of [[0, 0], [14, 6], [-10, 8], [6, 16], [22, -4]]) { c.beginPath(); c.arc(256 + sx * (96 + dx), 306 + dy, 2.6, 0, 7); c.fill(); } }
    if (I.bags || E.bags) for (const sx of [-1, 1]) { c.strokeStyle = 'rgba(80,50,60,0.35)'; c.lineWidth = 3; c.beginPath(); c.arc(256 + sx * EX, EY + 8, 28, Math.PI * 0.25, Math.PI * 0.75); c.stroke(); }
    { const g = c.createRadialGradient(262, 318, 2, 262, 318, 26); g.addColorStop(0, 'rgba(120,60,50,0.22)'); g.addColorStop(1, 'rgba(120,60,50,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(262, 318, 26, 16, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(90,45,40,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(252, 326); c.quadraticCurveTo(260, 332, 270, 326); c.stroke(); }
    if (I.scar) { c.strokeStyle = 'rgba(150,60,60,0.7)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(166, 200); c.lineTo(214, 300); c.stroke(); c.beginPath(); c.moveTo(326, 210); c.lineTo(352, 250); c.stroke(); }
    if (I.mark === 'scratch') { c.strokeStyle = 'rgba(110,55,30,0.55)'; c.lineWidth = 4; for (const [a, b, d, e] of [[96, 360, 124, 344], [94, 376, 122, 360]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } }
    // eyes + brows
    for (const [sx, side] of [[-1, 'R'], [1, 'L']]) {
      const x = 256 + sx * EX, wink = E.wink === side;
      this.eye(c, x, EY, sx, E, wink ? 0 : sq, t, st, wink);
      const bv = side === 'R' ? (E.browR ?? E.brow ?? 0) : (E.browL ?? E.brow ?? 0);
      this.brow(c, x, EY - 62 - (E.raise || 0) * 26, sx, bv, E.heavy);
    }
    const talk = (st.talk || 0) * (0.5 + 0.5 * Math.sin(t * 24));
    this.mouth(c, 256, 372, talk > 0.35 && !['open', 'o', 'shout'].includes(E.mouth) ? 'open' : E.mouth, E, talk);
    if (I.fang && !['open', 'o', 'shout', 'puff'].includes(E.mouth)) { c.fillStyle = I.fang === 'gold' ? '#e2b33c' : '#ffffff'; c.strokeStyle = INK; c.lineWidth = 2;
      for (const sx of (I.fangs === 1 ? [1] : [-1, 1])) { c.beginPath(); c.moveTo(256 + sx * 22, 372); c.lineTo(256 + sx * 14, 372); c.lineTo(256 + sx * 18, 386); c.closePath(); c.fill(); c.stroke(); } }
    if (E.tears) this.tears(c, t); if (E.streams) this.streams(c, t); if (E.sweat) this.sweat(c, t); if (E.vein) this.vein(c, t); if (E.hearts) this.hearts(c, t);
    c.restore();
    this.tex.needsUpdate = true;
  }
  eye(c, x, y, sx, E, sq, t, st, wink) {
    const I = this.id, shape = I.eye, W = shape === 'narrow' ? 30 : shape === 'doe' ? 30 : 28, Hh = (shape === 'doe' ? 17 : shape === 'round' ? 18 : shape === 'narrow' ? 10 : 13) * (E.open ?? 1) * sq;
    const lid = E.lid || 0, lx = ((E.look || 0) + (st.lookX || 0)) * 9, ly = (E.lookY || 0) * 5;
    c.strokeStyle = INK; c.fillStyle = INK;
    if (E.closedUp || (E.squeeze && sx)) { c.lineWidth = 5; c.beginPath(); if (E.squeeze) { c.moveTo(x - sx * 22, y - 10); c.lineTo(x + sx * 18, y); c.lineTo(x - sx * 22, y + 10); } else c.arc(x, y + 12, 24, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); return; }
    if (E.closedDown || Hh < 2.5 || wink) { c.lineWidth = 5; c.beginPath(); c.arc(x, y - 10, 24, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); if (I.lashes || E.lashes) { c.lineWidth = 3; c.beginPath(); c.moveTo(x + sx * 22, y + 3); c.lineTo(x + sx * 30, y + 8); c.stroke(); } return; }
    // almond sclera, iris with highlight, then the lids
    c.save(); c.beginPath(); c.moveTo(x - W, y); c.quadraticCurveTo(x, y - Hh * 2.0, x + W, y); c.quadraticCurveTo(x, y + Hh * 1.6, x - W, y); c.closePath();
    if (I.shadow) { c.save(); const g = c.createRadialGradient(x, y - 4, 4, x, y - 4, W * 1.5); g.addColorStop(0, I.shadow); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 0.6; c.fillStyle = g; c.fillRect(x - W * 1.6, y - W * 1.4, W * 3.2, W * 2.2); c.restore(); }
    c.fillStyle = '#fbfaf7'; c.fill(); c.clip();
    const ir = Math.min(14, Hh * 1.3 + 4) * (E.pupil ? 0.75 + E.pupil * 0.25 : 1);
    const blind = I.blind && ((I.blind === 'L') === (sx > 0));
    c.fillStyle = blind ? '#e9eef0' : (E.tintEye || I.iris); c.beginPath(); c.arc(x + lx, y + ly - 1, ir, 0, 7); c.fill();
    if (!blind) { c.fillStyle = '#0d0a0a'; c.beginPath(); c.arc(x + lx, y + ly - 1, ir * (E.pupil ? 0.35 : 0.5), 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(x + lx - ir * 0.35, y + ly - ir * 0.4, ir * 0.25, 0, 7); c.fill();
    if (lid) { c.fillStyle = 'rgba(200,150,120,0.0)'; }
    if (lid > 0) { c.fillStyle = this.skinShade || '#d9a57a'; c.globalAlpha = 1; c.fillRect(x - W - 2, y - Hh * 2.1, W * 2 + 4, Hh * 2.1 * lid + Hh * 0.2); }
    c.restore();
    // upper lash line (thicker, with flick), crease and lower line
    c.strokeStyle = I.lashColor || INK; c.lineWidth = I.lashes ? 7 : 6; c.beginPath(); const ty = y - Hh * 2.0 * (1 - lid * 0.85);
    c.moveTo(x - W, y); c.quadraticCurveTo(x, ty, x + W, y); c.stroke();
    if (I.lashes) { c.lineWidth = 3; for (let i = 0; i < 3; i++) { const ex = x + sx * (W - 2 - i * 7); c.beginPath(); c.moveTo(ex, y - 2 - i * 2.5); c.lineTo(ex + sx * 7, y - 9 - i * 3); c.stroke(); } }
    c.lineWidth = 2; c.strokeStyle = 'rgba(40,25,25,0.55)'; c.beginPath(); c.moveTo(x - W * 0.7, y + Hh * 0.9); c.quadraticCurveTo(x, y + Hh * 1.45, x + W * 0.7, y + Hh * 0.9); c.stroke();
    c.lineWidth = 2; c.strokeStyle = 'rgba(60,35,35,0.35)'; c.beginPath(); c.moveTo(x - W * 0.7, ty - 9); c.quadraticCurveTo(x, ty - 16, x + W * 0.8, ty - 5); c.stroke();
    if (E.smile) { c.lineWidth = 3; c.strokeStyle = 'rgba(40,25,25,0.6)'; c.beginPath(); c.arc(x, y + Hh * 2.4, W * 0.8, Math.PI * 1.25, Math.PI * 1.75); c.stroke(); }
  }
  brow(c, x, y, sx, b, heavy) {
    const I = this.id, w = (heavy ? 13 : I.brow === 'thick' ? 12 : I.brow === 'thin' ? 6 : 9) * (I.browW || 1);
    c.strokeStyle = I.browColor || INK; c.lineWidth = w; c.lineCap = 'round';
    const inner = x - sx * 30, outer = x + sx * 32, arch = I.brow === 'arched' ? 12 : 6;
    c.beginPath(); c.moveTo(inner, y + b * 16); c.quadraticCurveTo(x, y - arch - Math.max(0, -b) * 6, outer, y - b * 4 + 4); c.stroke();
    if (heavy || b > 0.6) { c.lineWidth = 2.5; c.strokeStyle = 'rgba(60,35,35,0.4)'; c.beginPath(); c.moveTo(256 - sx * 8, y + 8); c.lineTo(256 - sx * 4, y + 22); c.stroke(); }
  }
  mouth(c, x, y, m, E, talk) {
    const I = this.id, w = 26 * (E.mw || 1), lip = I.lips;
    c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'round';
    const lowerLip = () => { c.strokeStyle = lip ? lip : 'rgba(120,60,55,0.35)'; c.lineWidth = lip ? 4 : 2.5; c.beginPath(); c.moveTo(x - w * 0.45, y + 9); c.quadraticCurveTo(x, y + 14, x + w * 0.45, y + 9); c.stroke(); c.strokeStyle = INK; };
    const open = (path, teeth) => { c.fillStyle = '#4a1d22'; path(); c.fill(); if (teeth) { c.save(); path(); c.clip(); c.fillStyle = '#f6f2ea'; c.fillRect(x - w * 1.4, y - 20, w * 2.8, 10); c.restore(); }
      c.save(); path(); c.clip(); c.fillStyle = '#d6767e'; c.beginPath(); c.ellipse(x, y + 18, w * 0.6, 9, 0, 0, 7); c.fill(); c.restore(); c.lineWidth = lip ? 5 : 4; c.strokeStyle = lip || INK; path(); c.stroke(); c.strokeStyle = INK; };
    switch (m) {
      case 'line': c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + 3, x + w, y); c.stroke(); lowerLip(); break;
      case 'flat': c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - w * 1.1, y + 1); c.lineTo(x + w * 1.1, y + 1); c.stroke(); lowerLip(); break;
      case 'smile': c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - w * 1.1, y - 5); c.quadraticCurveTo(x, y + 12, x + w * 1.1, y - 5); c.stroke(); lowerLip(); break;
      case 'grin': open(() => { c.beginPath(); c.moveTo(x - w * 1.2, y - 6); c.quadraticCurveTo(x, y + 2, x + w * 1.2, y - 6); c.quadraticCurveTo(x, y + 26, x - w * 1.2, y - 6); c.closePath(); }, true); break;
      case 'teeth': c.fillStyle = '#f6f2ea'; c.beginPath(); c.moveTo(x - w * 1.3, y - 8); c.quadraticCurveTo(x, y + 2, x + w * 1.3, y - 8); c.quadraticCurveTo(x, y + 20, x - w * 1.3, y - 8); c.closePath(); c.fill();
        c.lineWidth = 4; c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(x - w * 1.2, y - 3); c.quadraticCurveTo(x, y + 5, x + w * 1.2, y - 3); c.stroke(); break;
      case 'open': open(() => { c.beginPath(); c.moveTo(x - w, y - 6); c.quadraticCurveTo(x, y - 10, x + w, y - 6); c.quadraticCurveTo(x + w * 0.8, y + 18 + 14 * (E.mo || 0.6), x, y + 20 + 14 * (E.mo || 0.6)); c.quadraticCurveTo(x - w * 0.8, y + 18 + 14 * (E.mo || 0.6), x - w, y - 6); c.closePath(); }, true); break;
      case 'o': open(() => { c.beginPath(); c.ellipse(x, y + 6, 11 + 5 * (E.mo || 0.5), 13 + 9 * (E.mo || 0.5), 0, 0, 7); }); break;
      case 'shout': open(() => { c.beginPath(); c.moveTo(x - w * 1.2, y - 8); c.lineTo(x + w * 1.2, y - 8); c.quadraticCurveTo(x + w, y + 30, x, y + 30); c.quadraticCurveTo(x - w, y + 30, x - w * 1.2, y - 8); c.closePath(); }, true); break;
      case 'frown': c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - w, y + 8); c.quadraticCurveTo(x, y - 8, x + w, y + 8); c.stroke(); break;
      case 'smirk': c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - w, y + 2); c.quadraticCurveTo(x + w * 0.3, y + 6, x + w * 1.1, y - 8); c.stroke(); lowerLip(); break;
      case 'side': c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - w * 0.4, y + 2); c.lineTo(x + w * 0.9, y - 3); c.stroke(); break;
      case 'wobble': c.lineWidth = 4; c.beginPath(); c.moveTo(x - w, y + 4); for (let i = 1; i <= 6; i++) c.lineTo(x - w + i * w / 3, y + 4 + (i % 2 ? -5 : 2)); c.stroke(); break;
      case 'pout': c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - w * 0.5, y + 4); c.quadraticCurveTo(x, y - 6, x + w * 0.5, y + 4); c.stroke(); break;
      case 'puff': c.fillStyle = 'rgba(240,130,140,0.5)'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(x + sx * 46, y - 6, 22, 18, 0, 0, 7); c.fill(); }
        c.lineWidth = 4; c.beginPath(); c.moveTo(x - 14, y + 2); c.lineTo(x - 6, y - 4); c.lineTo(x + 2, y + 2); c.lineTo(x + 10, y - 4); c.lineTo(x + 16, y + 2); c.stroke(); break;
      case 'drool': c.lineWidth = 4; c.beginPath(); c.moveTo(x - w * 0.8, y + 2); c.quadraticCurveTo(x, y + 6, x + w * 0.8, y + 2); c.stroke();
        c.fillStyle = 'rgba(150,210,255,0.8)'; c.beginPath(); c.ellipse(x + w * 0.7, y + 16, 4, 9, 0, 0, 7); c.fill(); break;
      case 'grimace': c.fillStyle = '#f6f2ea'; c.beginPath(); c.moveTo(x - w * 1.1, y + 4); c.lineTo(x + w * 1.1, y - 4); c.lineTo(x + w * 1.0, y + 10); c.lineTo(x - w * 1.0, y + 16); c.closePath(); c.fill(); c.lineWidth = 4; c.stroke();
        c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 9, y - i * 0.8 - 1); c.lineTo(x + i * 9, y + 12 - i * 0.8); c.stroke(); } break;
      case 'evil': c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - w * 1.2, y - 10); c.quadraticCurveTo(x, y + 14, x + w * 1.2, y - 10); c.stroke(); c.fillStyle = '#fff';
        for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(x + sx * w * 0.6, y + 2); c.lineTo(x + sx * w * 0.35, y + 4); c.lineTo(x + sx * w * 0.5, y + 14); c.fill(); } break;
    }
  }
  tears(c, t) { for (const sx of [-1, 1]) { const d = ((t * 0.8) + (sx > 0 ? 0.5 : 0)) % 1, x = 256 + sx * (EX + 16), y = EY + 18 + d * 80; c.fillStyle = 'rgba(130,200,255,0.85)'; c.beginPath(); c.moveTo(x, y - 12); c.quadraticCurveTo(x + 8, y + 4, x, y + 8); c.quadraticCurveTo(x - 8, y + 4, x, y - 12); c.fill(); } }
  streams(c, t) { for (const sx of [-1, 1]) { const x = 256 + sx * (EX + 4); c.strokeStyle = 'rgba(110,190,255,0.75)'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, EY + 12); c.quadraticCurveTo(x + sx * 4 + Math.sin(t * 8) * 2, EY + 110, x + sx * 2, S); c.stroke(); } }
  sweat(c, t) { c.save(); c.translate(400, 190 + (t * 20) % 12); c.fillStyle = '#cde9ff'; c.strokeStyle = '#4a86b8'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -24); c.bezierCurveTo(14, -4, 16, 16, 0, 17); c.bezierCurveTo(-16, 16, -14, -4, 0, -24); c.fill(); c.stroke(); c.restore(); }
  vein(c, t) { const s = 1 + 0.12 * Math.sin(t * 16); c.save(); c.translate(360, 150); c.scale(s * 0.8, s * 0.8); c.strokeStyle = '#d8202a'; c.lineWidth = 7; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(6, -6); c.quadraticCurveTo(12, -20, 24, -9); c.stroke(); } c.restore(); }
  hearts(c, t) { for (const [x, y, s] of [[392, 170, 1], [420, 140, 0.7]]) { c.save(); c.translate(x, y + Math.sin(t * 4 + x) * 4); c.scale(s, s); c.fillStyle = '#ff6a8e'; c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-22, -2, -12, -20, 0, -8); c.bezierCurveTo(12, -20, 22, -2, 0, 12); c.fill(); c.restore(); } }
  drawVoid(c) { c.fillStyle = '#060606'; c.fillRect(0, 0, S, S); c.strokeStyle = '#bdb6b0'; c.lineWidth = 5; c.beginPath(); c.moveTo(316, 262); c.quadraticCurveTo(340, 252, 366, 262); c.stroke(); c.fillStyle = '#d8d2cc'; c.beginPath(); c.ellipse(340, 262, 13, 4, 0, 0, 7); c.fill(); }
}
