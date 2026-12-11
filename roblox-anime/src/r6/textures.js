// Clothing textures in the classic Roblox R6 template layout (585 x 559), painted in code at 2x.
// Shirt template -> torso + arms, pants template -> legs. Any real Roblox shirt/pants template PNG can be
// dropped in instead (loadTemplate). Each texture also gets a normal map derived from its painted relief.
import * as THREE from 'three';

export const TW = 585, TH = 559, SC = 4; // painted at 4x the Roblox template (2340 x 2236) for Full HD close-ups
// regions [x, y, w, h] in template pixels. Sides are named from the character's point of view.
export const REG = {
  torso: { front: [231, 74, 128, 128], back: [427, 74, 128, 128], right: [165, 74, 64, 128], left: [361, 74, 64, 128], top: [231, 8, 128, 64], bottom: [231, 204, 128, 64] },
  rightLimb: { top: [217, 289, 64, 64], bottom: [217, 485, 64, 64], front: [217, 355, 64, 128], left: [151, 355, 64, 128], back: [85, 355, 64, 128], right: [19, 355, 64, 128] },
  leftLimb: { top: [308, 289, 64, 64], bottom: [308, 485, 64, 64], front: [308, 355, 64, 128], left: [374, 355, 64, 128], back: [440, 355, 64, 128], right: [506, 355, 64, 128] },
};

let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function canvas() { const c = document.createElement('canvas'); c.width = TW * SC; c.height = TH * SC; const x = c.getContext('2d'); x.scale(SC, SC); return [c, x]; }
// draw into a region with local coords (0..w, 0..h)
function region(x, r, fn) { x.save(); x.beginPath(); x.rect(r[0], r[1], r[2], r[3]); x.clip(); x.translate(r[0], r[1]); fn(r[2], r[3]); x.restore(); }
function knit(x, w, h, base, a = 0.07) {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h * 0.6; i++) { x.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${a * rnd()})` : `rgba(255,255,255,${a * 0.7 * rnd()})`; x.fillRect(rnd() * w, rnd() * h, 0.6, 0.6); }
  x.strokeStyle = 'rgba(0,0,0,0.035)'; x.lineWidth = 0.4; for (let yy = 0; yy < h; yy += 1.5) { x.beginPath(); x.moveTo(0, yy); x.lineTo(w, yy); x.stroke(); } // weave rows
}
function stitch(x, pts, col = 'rgba(255,255,255,0.35)') { x.save(); x.setLineDash([1.6, 1.2]); x.strokeStyle = col; x.lineWidth = 0.6; x.beginPath(); x.moveTo(...pts[0]); for (const p of pts.slice(1)) x.lineTo(...p); x.stroke(); x.restore(); }
function seam(x, pts, w = 1) { x.strokeStyle = 'rgba(0,0,0,0.3)'; x.lineWidth = w; x.beginPath(); x.moveTo(...pts[0]); for (const p of pts.slice(1)) x.lineTo(...p); x.stroke(); }
function dirt(x, w, h, n) {
  for (let i = 0; i < n; i++) { const cx = rnd() * w, cy = rnd() * h, s = 4 + rnd() * 10;
    for (let k = 0; k < 8; k++) { x.strokeStyle = `rgba(80,48,24,${0.2 + rnd() * 0.3})`; x.lineWidth = 0.3 + rnd() * 0.7; const a = rnd() * 6.28, l = s * (0.3 + rnd() * 0.7); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l * 0.6); x.stroke(); }
    x.fillStyle = 'rgba(90,60,30,0.12)'; x.beginPath(); x.ellipse(cx, cy, s * 0.6, s * 0.35, rnd() * 3, 0, 7); x.fill(); }
}
// soft baked occlusion: darker toward the bottom hem and the side edges of a torso face
function shade(x, w, h) {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0.0)'); g.addColorStop(0.75, 'rgba(0,0,0,0.04)'); g.addColorStop(1, 'rgba(0,0,0,0.2)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const s = x.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(0,0,0,0.12)'); s.addColorStop(0.12, 'rgba(0,0,0,0)'); s.addColorStop(0.88, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,0.12)'); x.fillStyle = s; x.fillRect(0, 0, w, h);
}
export function paw(x, cx, cy, s, fill = '#fff', line = '#0f4a1c') {
  x.save(); x.translate(cx, cy); x.fillStyle = fill; x.strokeStyle = line; x.lineWidth = s * 0.25; x.lineJoin = 'round';
  x.beginPath(); x.ellipse(0, s * 0.2, s * 1.1, s * 0.92, 0, 0, 7); x.stroke(); x.fill();
  for (const [a, b] of [[-1.25, -1.15], [-0.45, -1.7], [0.45, -1.7], [1.25, -1.15]]) { x.beginPath(); x.ellipse(a * s, b * s, s * 0.4, s * 0.5, a * 0.2, 0, 7); x.stroke(); x.fill(); }
  x.restore();
}

export function paintShirt(L) {
  const [cv, x] = canvas();
  x.fillStyle = L.skin; x.fillRect(0, 0, TW, TH);
  const T = REG.torso;
  // ---- torso front: colour-blocked hoodie ----
  region(x, T.front, (w, h) => {
    knit(x, w, h, L.hoodie);
    x.fillStyle = L.hoodieDark; x.beginPath(); x.moveTo(0, 0); x.lineTo(34, 0); x.lineTo(0, 34); x.fill(); x.beginPath(); x.moveTo(w, 0); x.lineTo(w - 34, 0); x.lineTo(w, 34); x.fill(); // raglan
    x.strokeStyle = L.hoodieLight; x.lineWidth = 1.6; x.beginPath(); x.moveTo(34, 0); x.lineTo(0, 34); x.moveTo(w - 34, 0); x.lineTo(w, 34); x.stroke();
    x.fillStyle = L.tee; x.beginPath(); x.moveTo(44, 0); x.lineTo(64, 15); x.lineTo(84, 0); x.fill();                  // tee in the V neck
    x.strokeStyle = L.hoodieDark; x.lineWidth = 2.6; x.beginPath(); x.moveTo(42, 0); x.lineTo(64, 17); x.lineTo(86, 0); x.stroke(); // hood edge
    // kangaroo pocket
    x.fillStyle = L.hoodieDark; x.beginPath(); x.moveTo(30, 82); x.lineTo(98, 82); x.lineTo(108, 112); x.lineTo(20, 112); x.closePath(); x.fill();
    stitch(x, [[32, 84], [96, 84], [105, 110], [23, 110], [32, 84]]); seam(x, [[30, 82], [20, 112]], 0.8); seam(x, [[98, 82], [108, 112]], 0.8);
    // ribbed hem + tee showing below
    x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(0, 113, w, 9); for (let i = 0; i < w; i += 3) x.fillRect(i, 113, 1, 9);
    x.fillStyle = L.tee; x.fillRect(0, 122, w, 6);
    // logo: paw and SATWAFILES under it
    paw(x, 64, 41, 6.6);
    x.font = '900 13px Arial Black, Arial, sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round';
    x.save(); x.translate(64, 70); x.scale(0.82, 1); x.strokeStyle = '#0f4a1c'; x.lineWidth = 3.2; x.strokeText(L.chest, 0, 0); x.fillStyle = '#fff'; x.fillText(L.chest, 0, 0); x.restore();
    dirt(x, w, h, 3); seam(x, [[0, 0.5], [w, 0.5]]);
    shade(x, w, h);
  });
  region(x, T.back, (w, h) => {
    knit(x, w, h, L.hoodie);
    x.fillStyle = L.hoodieDark; x.beginPath(); x.moveTo(0, 0); x.lineTo(34, 0); x.lineTo(0, 34); x.fill(); x.beginPath(); x.moveTo(w, 0); x.lineTo(w - 34, 0); x.lineTo(w, 34); x.fill();
    // hood lying on the back
    x.fillStyle = L.hoodieDark; x.beginPath(); x.moveTo(24, 0); x.quadraticCurveTo(64, 70, 104, 0); x.fill(); x.strokeStyle = L.hoodieLight; x.lineWidth = 1.4; x.stroke();
    x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(0, 113, w, 9); for (let i = 0; i < w; i += 3) x.fillRect(i, 113, 1, 9);
    x.fillStyle = L.tee; x.fillRect(0, 122, w, 6);
    x.font = 'bold 7px Arial'; x.textAlign = 'center'; x.fillStyle = 'rgba(255,255,255,0.7)'; x.fillText('satwafiles', 64, 100); dirt(x, w, h, 2);
  });
  for (const k of ['left', 'right']) region(x, T[k], (w, h) => {
    knit(x, w, h, L.hoodie); x.fillStyle = L.hoodieDark; x.fillRect(w * 0.35, 0, w * 0.3, 113); seam(x, [[w * 0.35, 0], [w * 0.35, 113]], 0.7); seam(x, [[w * 0.65, 0], [w * 0.65, 113]], 0.7);
    x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(0, 113, w, 9); x.fillStyle = L.tee; x.fillRect(0, 122, w, 6);
  });
  for (const k of ['back', 'left', 'right']) region(x, T[k], (w, h) => shade(x, w, h));
  region(x, T.top, (w, h) => { knit(x, w, h, L.hoodieDark); x.fillStyle = L.skin; x.beginPath(); x.ellipse(w / 2, h / 2, 26, 18, 0, 0, 7); x.fill(); });
  region(x, T.bottom, (w, h) => knit(x, w, h, L.tee));
  // ---- arms: dark green short sleeve with light stripe, white long sleeve, cuff, skin hand ----
  for (const limb of [REG.rightLimb, REG.leftLimb]) {
    for (const k of ['front', 'back', 'left', 'right']) region(x, limb[k], (w, h) => {
      knit(x, w, h, L.hoodieDark); x.fillStyle = L.hoodieLight; x.fillRect(0, 40, w, 4); x.fillStyle = L.hoodie; x.fillRect(0, 44, w, 8); // sleeve hem band
      stitch(x, [[0, 50], [w, 50]]);
      x.save(); x.translate(0, 52); knit(x, w, 50, L.tee, 0.05); x.restore();                                          // long sleeve
      x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0, 96, w, 6); for (let i = 0; i < w; i += 3) x.fillRect(i, 96, 1, 6); // ribbed cuff
      x.fillStyle = L.skin; x.fillRect(0, 102, w, 26); x.fillStyle = 'rgba(0,0,0,0.06)'; x.fillRect(0, 102, w, 2);       // hand
      if (k === 'front') { x.strokeStyle = 'rgba(120,70,40,0.35)'; x.lineWidth = 0.8; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(i * 16, 116); x.lineTo(i * 16, 128); x.stroke(); } } // knuckle creases
      x.save(); x.translate(0, 52); dirt(x, w, 44, 1); x.restore();
      const g1 = x.createLinearGradient(0, 52, 0, 66); g1.addColorStop(0, 'rgba(0,0,0,0.32)'); g1.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g1; x.fillRect(0, 52, w, 14);
      const g2 = x.createLinearGradient(0, 102, 0, 110); g2.addColorStop(0, 'rgba(0,0,0,0.22)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(0, 102, w, 8);
    });
    region(x, limb.top, (w, h) => knit(x, w, h, L.hoodieDark));
    region(x, limb.bottom, (w, h) => { x.fillStyle = L.skin; x.fillRect(0, 0, w, h); });
  }
  return finish(cv);
}

export function paintPants(L) {
  const [cv, x] = canvas();
  x.fillStyle = L.skin; x.fillRect(0, 0, TW, TH);
  const T = REG.torso;
  for (const k of Object.keys(T)) region(x, T[k], (w, h) => { knit(x, w, h, L.pants, 0.08); x.fillStyle = '#222'; x.fillRect(0, 104, w, 8); });
  for (const [limb, sx] of [[REG.rightLimb, -1], [REG.leftLimb, 1]]) {
    for (const k of ['front', 'back', 'left', 'right']) region(x, limb[k], (w, h) => {
      // shorts (0..64), knee skin (64..84), sock (84..128) — the shoe accessory covers the bottom
      knit(x, w, 64, L.pants, 0.09); seam(x, [[0, 63.5], [w, 63.5]], 1.2); stitch(x, [[0, 61], [w, 61]], 'rgba(255,255,255,0.18)');
      const outer = (sx < 0 && k === 'right') || (sx > 0 && k === 'left');
      if (outer) { // cargo pocket with flap and press stud
        x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(12, 22, 40, 32); seam(x, [[12, 22], [12, 54], [52, 54], [52, 22]], 0.8); stitch(x, [[14, 24], [14, 52], [50, 52], [50, 24]], 'rgba(255,255,255,0.2)');
        x.fillStyle = '#121214'; x.fillRect(10, 16, 44, 10); x.fillStyle = '#b8bcc2'; x.beginPath(); x.arc(32, 22, 2.2, 0, 7); x.fill();
      }
      if (k === 'front') seam(x, [[sx < 0 ? w - 1 : 1, 0], [sx < 0 ? w - 1 : 1, 30]], 0.8); // fly seam at the inside edge
      x.save(); dirt(x, w, 60, 2); x.restore();
      const gt = x.createLinearGradient(0, 0, 0, 14); gt.addColorStop(0, 'rgba(0,0,0,0.45)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gt; x.fillRect(0, 0, w, 14);
      x.fillStyle = L.skin; x.fillRect(0, 64, w, 20);
      const gk = x.createLinearGradient(0, 64, 0, 72); gk.addColorStop(0, 'rgba(60,30,20,0.35)'); gk.addColorStop(1, 'rgba(60,30,20,0)'); x.fillStyle = gk; x.fillRect(0, 64, w, 8);
      x.save(); x.translate(0, 84); knit(x, w, 44, L.sock, 0.04); x.fillStyle = L.sockStripe; x.fillRect(0, 6, w, 4); x.fillRect(0, 13, w, 4);
      x.fillStyle = 'rgba(0,0,0,0.06)'; for (let i = 0; i < w; i += 3) x.fillRect(i, 0, 1, 44); x.restore();
    });
    region(x, limb.top, (w, h) => knit(x, w, h, L.pants));
    region(x, limb.bottom, (w, h) => { x.fillStyle = L.sock; x.fillRect(0, 0, w, h); });
  }
  return finish(cv);
}

// normal map from the painted relief (Sobel on luminance) so seams, prints and knit catch the light
function finish(cv) {
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 16; map.flipY = false;
  const w = cv.width, h = cv.height, src = cv.getContext('2d').getImageData(0, 0, w, h).data;
  const n = document.createElement('canvas'); n.width = w; n.height = h; const nx = n.getContext('2d'), out = nx.createImageData(w, h);
  const L = (i, j) => { i = Math.min(w - 1, Math.max(0, i)); j = Math.min(h - 1, Math.max(0, j)); const k = (j * w + i) * 4; return (src[k] * 0.3 + src[k + 1] * 0.59 + src[k + 2] * 0.11) / 255; };
  const S = 2.2;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = (L(i + 1, j - 1) + 2 * L(i + 1, j) + L(i + 1, j + 1)) - (L(i - 1, j - 1) + 2 * L(i - 1, j) + L(i - 1, j + 1));
    const dy = (L(i - 1, j + 1) + 2 * L(i, j + 1) + L(i + 1, j + 1)) - (L(i - 1, j - 1) + 2 * L(i, j - 1) + L(i + 1, j - 1));
    let X = -dx * S, Y = dy * S, Z = 1; const l = Math.hypot(X, Y, Z); const k = (j * w + i) * 4;
    out.data[k] = (X / l * 0.5 + 0.5) * 255; out.data[k + 1] = (Y / l * 0.5 + 0.5) * 255; out.data[k + 2] = (Z / l * 0.5 + 0.5) * 255; out.data[k + 3] = 255;
  }
  nx.putImageData(out, 0, 0);
  const normal = new THREE.CanvasTexture(n); normal.flipY = false; normal.anisotropy = 8;
  return { map, normal, canvas: cv };
}

// UV rect (0..1, flipY false: v grows downward like the image) for a template region
export function uvRect(r) { return [r[0] / TW, r[1] / TH, r[2] / TW, r[3] / TH]; }
