// ---- R6OUTFIT: outfits, headwear and face gear for supporting characters (bundled into rizky_r6.js) ----
// A supporting character is { "model": "r6plus", "r6": { skin, outfit: {...}, hat: {...}, hair: {...}, glasses, ... } }.
// outfit: { torso, design, accent, accent2, text, textColor, emblem, sleeve, sleeveLen: 'short'|'long'|'none',
//           arms (bare-arm colour, default skin), pants, legs: [right, left], shorts, socks, shoes, sole }
// design: plain | tie | bowtie | vest | suit | hoodie | split | argyle | stripes | emblem | text | apron | uniform
const R6OUTFIT = (() => {
  const { REG, paw } = R6TEX, TW = 585, TH = 559, SC = 2;
  const cvs = () => { const c = document.createElement('canvas'); c.width = TW * SC; c.height = TH * SC; const x = c.getContext('2d'); x.scale(SC, SC); return [c, x]; };
  const region = (x, r, fn) => { x.save(); x.beginPath(); x.rect(r[0], r[1], r[2], r[3]); x.clip(); x.translate(r[0], r[1]); fn(r[2], r[3]); x.restore(); };
  let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const knit = (x, w, h, base, a = 0.06) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h * 0.5; i++) { x.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${a * rnd()})` : `rgba(255,255,255,${a * 0.7 * rnd()})`; x.fillRect(rnd() * w, rnd() * h, 0.6, 0.6); } };
  const shadeV = (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.8, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.2)'); x.fillStyle = g; x.fillRect(0, 0, w, h); };
  function emblem(x, kind, cx, cy, s, col, line) {
    x.save(); x.translate(cx, cy); x.fillStyle = col; x.strokeStyle = line || 'rgba(0,0,0,0.5)'; x.lineWidth = s * 0.12; x.lineJoin = 'round';
    if (kind === 'paw') { x.restore(); paw(x, cx, cy, s * 0.45, col, line || '#123a0d'); return; }
    x.beginPath();
    if (kind === 'star') for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    else if (kind === 'heart') { x.moveTo(0, s * 0.8); x.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 0.6, -s * 1.1, 0, -s * 0.4); x.bezierCurveTo(s * 0.6, -s * 1.1, s * 1.4, -s * 0.2, 0, s * 0.8); }
    else if (kind === 'sun') { for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? s * 0.55 : s; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }
    else if (kind === 'bolt') { x.moveTo(s * 0.2, -s); x.lineTo(-s * 0.5, s * 0.1); x.lineTo(0, s * 0.1); x.lineTo(-s * 0.2, s); x.lineTo(s * 0.5, -s * 0.1); x.lineTo(0, -s * 0.1); }
    else if (kind === 'smile') { x.arc(0, 0, s, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#111'; x.beginPath(); x.arc(-s * 0.35, -s * 0.2, s * 0.12, 0, 7); x.arc(s * 0.35, -s * 0.2, s * 0.12, 0, 7); x.fill();
      x.strokeStyle = '#111'; x.lineWidth = s * 0.12; x.beginPath(); x.arc(0, s * 0.05, s * 0.5, 0.2, Math.PI - 0.2); x.stroke(); x.restore(); return; }
    else if (kind === 'badge') { x.arc(0, 0, s, 0, 7); }
    else { x.arc(0, 0, s, 0, 7); }
    x.closePath(); x.fill(); x.stroke(); x.restore();
  }
  function wrapText(x, txt, cx, cy, maxW, size, col, line) {
    x.font = `900 ${size}px Arial Black, Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const words = String(txt).split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } lines.push(cur);
    lines.forEach((l, i) => { const y = cy + (i - (lines.length - 1) / 2) * size * 1.05, sc = Math.min(1, maxW / x.measureText(l).width);
      x.save(); x.translate(cx, y); x.scale(sc, 1); if (line) { x.strokeStyle = line; x.lineWidth = size * 0.18; x.strokeText(l, 0, 0); } x.fillStyle = col; x.fillText(l, 0, 0); x.restore(); });
  }
  function torsoFront(x, w, h, o) {
    const T = o.torso, A = o.accent || '#ffffff', A2 = o.accent2 || '#222';
    switch (o.design) {
      case 'split': x.fillStyle = A; x.fillRect(w / 2, 0, w / 2, h); break;
      case 'tie': x.fillStyle = A; x.beginPath(); x.moveTo(46, 0); x.lineTo(64, 14); x.lineTo(82, 0); x.fill();
        x.fillStyle = A2; x.beginPath(); x.moveTo(60, 8); x.lineTo(68, 8); x.lineTo(70, 16); x.lineTo(73, 78); x.lineTo(64, 90); x.lineTo(55, 78); x.lineTo(58, 16); x.fill(); break;
      case 'bowtie': x.fillStyle = A; x.fillRect(40, 0, 48, h); x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(63, 14, 2, h);
        for (let i = 0; i < 4; i++) { x.fillStyle = '#222'; x.beginPath(); x.arc(70, 30 + i * 22, 2.2, 0, 7); x.fill(); }
        x.fillStyle = A2; x.beginPath(); x.moveTo(64, 10); x.lineTo(48, 2); x.lineTo(48, 18); x.closePath(); x.moveTo(64, 10); x.lineTo(80, 2); x.lineTo(80, 18); x.closePath(); x.fill(); break;
      case 'vest': x.fillStyle = A; x.fillRect(0, 0, w, h); x.fillStyle = T; x.beginPath(); x.moveTo(0, 0); x.lineTo(46, 0); x.lineTo(64, 40); x.lineTo(82, 0); x.lineTo(w, 0); x.lineTo(w, h); x.lineTo(0, h); x.fill();
        x.fillStyle = A2; x.beginPath(); x.moveTo(60, 4); x.lineTo(68, 4); x.lineTo(66, 36); x.lineTo(62, 36); x.fill(); break;
      case 'suit': x.fillStyle = A; x.beginPath(); x.moveTo(40, 0); x.lineTo(88, 0); x.lineTo(70, h); x.lineTo(58, h); x.fill();
        x.fillStyle = A2; x.beginPath(); x.moveTo(60, 6); x.lineTo(68, 6); x.lineTo(70, 70); x.lineTo(64, 80); x.lineTo(58, 70); x.fill();
        x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(40, 0); x.lineTo(58, 60); x.moveTo(88, 0); x.lineTo(70, 60); x.stroke(); break;
      case 'hoodie': x.fillStyle = 'rgba(0,0,0,0.18)'; x.beginPath(); x.moveTo(30, 82); x.lineTo(98, 82); x.lineTo(108, 112); x.lineTo(20, 112); x.closePath(); x.fill();
        x.strokeStyle = A; x.lineWidth = 2.5; x.beginPath(); x.moveTo(54, 0); x.lineTo(52, 40); x.moveTo(74, 0); x.lineTo(76, 40); x.stroke(); break;
      case 'argyle': for (let i = -1; i < 6; i++) for (let j = 0; j < 6; j++) { x.fillStyle = (i + j) % 2 ? A : A2; x.beginPath(); const cx = i * 26 + (j % 2) * 13, cy = j * 26; x.moveTo(cx, cy - 13); x.lineTo(cx + 13, cy); x.lineTo(cx, cy + 13); x.lineTo(cx - 13, cy); x.fill(); } break;
      case 'stripes': for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? A : T; x.fillRect(0, i * 16, w, 16); } break;
      case 'apron': x.fillStyle = A; x.fillRect(22, 34, 84, 94); x.fillRect(40, 0, 48, 36); break;
      case 'uniform': x.fillStyle = A; x.beginPath(); x.moveTo(46, 0); x.lineTo(64, 14); x.lineTo(82, 0); x.fill(); x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(63, 14, 2, h);
        for (let i = 0; i < 5; i++) { x.fillStyle = '#d9b44a'; x.beginPath(); x.arc(68, 22 + i * 20, 2.4, 0, 7); x.fill(); }
        x.fillStyle = '#d9b44a'; x.beginPath(); x.moveTo(26, 30); x.lineTo(38, 26); x.lineTo(38, 40); x.lineTo(32, 46); x.lineTo(26, 40); x.fill(); break;
    }
    if (o.emblem) emblem(x, o.emblem, 64, o.text ? 40 : 54, o.emblemSize || 18, o.emblemColor || '#ffffff', o.emblemLine);
    if (o.text) wrapText(x, o.text, 64, o.emblem ? 82 : 60, 112, o.textSize || 20, o.textColor || '#ffffff', o.textLine === undefined ? 'rgba(0,0,0,0.6)' : o.textLine);
    if (o.belt) { x.fillStyle = o.belt; x.fillRect(0, 118, w, 10); }
    shadeV(x, w, h);
  }
  function paintShirt(L) {
    const o = L.outfit, [cv, x] = cvs(); const skin = L.skin, armC = o.arms || skin, sleeveC = o.sleeve || o.torso, len = o.sleeveLen || 'short';
    x.fillStyle = skin; x.fillRect(0, 0, TW, TH);
    const T = REG.torso;
    region(x, T.front, (w, h) => { knit(x, w, h, o.torso); torsoFront(x, w, h, o); });
    region(x, T.back, (w, h) => { knit(x, w, h, o.torso); if (o.design === 'split') { x.fillStyle = o.accent; x.fillRect(0, 0, w / 2, h); } if (o.backText) wrapText(x, o.backText, 64, 50, 110, 18, '#fff', 'rgba(0,0,0,0.6)'); shadeV(x, w, h); });
    for (const k of ['left', 'right']) region(x, T[k], (w, h) => { knit(x, w, h, o.design === 'split' ? (k === 'left' ? o.torso : o.accent) : o.torso); shadeV(x, w, h); });
    region(x, T.top, (w, h) => knit(x, w, h, o.torso)); region(x, T.bottom, (w, h) => knit(x, w, h, o.torso));
    const cut = len === 'long' ? 104 : len === 'short' ? 50 : 0;
    [[REG.rightLimb, o.armR || armC, o.sleeveR || sleeveC], [REG.leftLimb, o.armL || armC, o.sleeveL || sleeveC]].forEach(([limb, ac, sc]) => {
      for (const k of ['front', 'back', 'left', 'right']) region(x, limb[k], (w, h) => {
        knit(x, w, h, ac, 0.03); if (cut) { x.save(); knit(x, w, cut, sc); x.restore(); x.fillStyle = 'rgba(0,0,0,0.15)'; x.fillRect(0, cut - 4, w, 4); }
        if (len === 'long' && o.cuff) { x.fillStyle = o.cuff; x.fillRect(0, cut - 8, w, 8); }
        if (ac !== skin && cut < 104) { x.fillStyle = skin; x.fillRect(0, 106, w, 22); }   // bare coloured arm (classic body colours): hands stay skin
        if (cut >= 104) { x.fillStyle = o.gloves || skin; x.fillRect(0, 106, w, 22); }
      });
      region(x, limb.top, (w, h) => knit(x, w, h, cut ? sc : ac)); region(x, limb.bottom, (w, h) => { x.fillStyle = cut >= 104 ? (o.gloves || skin) : skin; x.fillRect(0, 0, w, h); });
    });
    return finish(cv);
  }
  function paintPants(L) {
    const o = L.outfit, [cv, x] = cvs(); const legs = o.legs || [o.pants || '#2a2f3a', o.pants || '#2a2f3a'];
    x.fillStyle = L.skin; x.fillRect(0, 0, TW, TH);
    [[REG.rightLimb, legs[0]], [REG.leftLimb, legs[1]]].forEach(([limb, c]) => {
      for (const k of ['front', 'back', 'left', 'right']) region(x, limb[k], (w, h) => {
        knit(x, w, h, c, 0.07); const g = x.createLinearGradient(0, 0, 0, 14); g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, 14);
        if (o.shorts) { x.fillStyle = L.skin; x.fillRect(0, 64, w, 64); }
        if (o.socks) { x.fillStyle = o.socks; x.fillRect(0, 96, w, 32); }
        if (o.stripe) { x.fillStyle = o.stripe; x.fillRect((k === 'left') === (limb === REG.leftLimb) ? w - 8 : 0, 0, k === 'front' || k === 'back' ? 0 : 6, o.shorts ? 64 : h); }
      });
      region(x, limb.top, (w, h) => knit(x, w, h, c)); region(x, limb.bottom, (w, h) => { x.fillStyle = o.socks || c; x.fillRect(0, 0, w, h); });
    });
    return finish(cv);
  }
  function finish(cv) { const map = new THREE.CanvasTexture(cv); map.encoding = THREE.sRGBEncoding; map.anisotropy = 8; map.flipY = false; return { map, normal: null }; }

  // ---- headwear, all in head space (head centre 0, top +0.6, radius 0.6) ----
  function makeHeadwear(h, L, mats) {
    const g = new THREE.Group(), M = (c, ex) => mats(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, ex || {})));
    const c = h.color || '#c0392b', c2 = h.color2 || '#1b1b1b', put = (geo, mat, p, r, s) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); if (r) m.rotation.set(...r); if (s) m.scale.set(...s); m.castShadow = true; g.add(m); return m; };
    const dome = (sx, sy, sz, y, mat, frac = 0.5) => put(new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI * frac), mat, [0, y, -0.02], null, [sx, sy, sz]);
    switch (h.type) {
      case 'cap': { const capL = Object.assign({}, L, { cap: c, capDark: h.color2 || shade(c, -0.25), capLogo: h.logo || 'none', capText: h.text }); const cap = R6CAP.makeCap(capL, null); if (h.back) cap.rotation.y = Math.PI; g.add(cap); break; }
      case 'beanie': dome(0.7, 0.62, 0.72, 0.3, M(c, { roughness: 0.95 })); put(new THREE.TorusGeometry(0.66, 0.09, 10, 40), M(c2 || c, { roughness: 0.95 }), [0, 0.32, -0.02], [Math.PI / 2, 0, 0], [1.02, 1.04, 1]);
        if (h.pom !== false) put(new THREE.SphereGeometry(0.16, 14, 10), M(h.pomColor || '#f4f4f4', { roughness: 1 }), [0, 0.95, -0.02]); break;
      case 'tophat': put(new THREE.CylinderGeometry(0.5, 0.52, 0.9, 32), M(c, { roughness: 0.5 }), [0, 1.0, 0]); put(new THREE.CylinderGeometry(0.85, 0.85, 0.05, 40), M(c, { roughness: 0.5 }), [0, 0.57, 0]);
        put(new THREE.CylinderGeometry(0.525, 0.53, 0.16, 32), M(c2, { roughness: 0.6 }), [0, 0.65, 0]); break;
      case 'fedora': put(new THREE.CylinderGeometry(0.5, 0.58, 0.48, 32), M(c, { roughness: 0.7 }), [0, 0.82, 0]); put(new THREE.CylinderGeometry(0.98, 0.98, 0.04, 48), M(c, { roughness: 0.7 }), [0, 0.6, 0], [-0.08, 0, 0], [1, 1, 0.9]);
        put(new THREE.CylinderGeometry(0.585, 0.59, 0.12, 32), M(c2, { roughness: 0.6 }), [0, 0.65, 0]); break;
      case 'flatcap': dome(0.72, 0.3, 0.82, 0.46, M(c, { roughness: 0.9 })); put(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 32, 1, false, -1.2, 2.4), M(c, { roughness: 0.9 }), [0, 0.46, 0.5], [0.12, 0, 0], [1.1, 1, 0.8]); break;
      case 'police': dome(0.7, 0.32, 0.72, 0.48, M(c, { roughness: 0.6 })); put(new THREE.CylinderGeometry(0.74, 0.7, 0.24, 36), M(c, { roughness: 0.6 }), [0, 0.5, 0]);
        put(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 32, 1, false, -1.3, 2.6), M('#111', { roughness: 0.3 }), [0, 0.42, 0.45], [0.25, 0, 0]);
        put(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 6), M('#d9b44a', { metalness: 0.8, roughness: 0.3 }), [0, 0.62, 0.71], [Math.PI / 2, 0, 0]); break;
      case 'beret': dome(0.78, 0.32, 0.78, 0.5, M(c, { roughness: 0.95 })); g.children[g.children.length - 1].rotation.z = -0.18; break;
      case 'ushanka': dome(0.72, 0.6, 0.74, 0.32, M(c, { roughness: 0.95 })); const fur = M(h.color2 || '#7a5a3a', { roughness: 1 });
        put(new THREE.TorusGeometry(0.7, 0.13, 10, 40), fur, [0, 0.36, -0.02], [Math.PI / 2, 0, 0]);
        for (const sx of [-1, 1]) put(new THREE.BoxGeometry(0.16, 0.6, 0.5), fur, [sx * 0.68, 0.05, 0]); break;
      case 'bunny': dome(0.7, 0.58, 0.72, 0.32, M(c, { roughness: 0.9 })); for (const sx of [-1, 1]) { put(new THREE.SphereGeometry(0.16, 14, 10), M(c, { roughness: 0.9 }), [sx * 0.25, 1.15, -0.05], [0, 0, sx * -0.15], [1, 3.2, 0.6]);
          put(new THREE.SphereGeometry(0.09, 10, 8), M(h.color2 || '#f3a1b5'), [sx * 0.25, 1.15, 0.04], [0, 0, sx * -0.15], [1, 3, 0.3]); } break;
      case 'catears': dome(0.7, 0.58, 0.72, 0.32, M(c, { roughness: 0.9 })); for (const sx of [-1, 1]) put(new THREE.ConeGeometry(0.2, 0.36, 4), M(c), [sx * 0.38, 0.95, 0], [0, Math.PI / 4, sx * -0.35]);
        if (h.star) put(new THREE.OctahedronGeometry(0.14), M(h.star, { emissive: h.star, emissiveIntensity: 0.3 }), [0.3, 0.8, 0.45]); break;
      case 'dino': dome(0.74, 0.7, 0.78, 0.25, M(c, { roughness: 0.7 }), 0.62); for (let i = 0; i < 6; i++) { const a = -0.4 + i * 0.42; put(new THREE.ConeGeometry(0.12, 0.32, 4), M(h.color2 || '#e8e0c0'), [0, 0.25 + Math.cos(a) * 0.7, Math.sin(a) * 0.78 - 0.02], [a, 0, 0]); } break;
      case 'hood': dome(0.82, 0.85, 0.84, 0.05, M(c, { roughness: 0.9, side: THREE.DoubleSide }), 0.62); put(new THREE.TorusGeometry(0.6, 0.08, 10, 30, Math.PI * 1.2), M(shade(c, -0.2)), [0, -0.05, 0.55], [0, 0, -Math.PI * 0.1], [1, 1.3, 0.6]); break;
      case 'crown': { const gold = M(c || '#e9c44a', { metalness: 0.8, roughness: 0.3 }); put(new THREE.CylinderGeometry(0.64, 0.62, 0.3, 32, 1, true), gold, [0, 0.72, 0]);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; put(new THREE.ConeGeometry(0.1, 0.28, 4), gold, [Math.sin(a) * 0.62, 1.0, Math.cos(a) * 0.62]); put(new THREE.SphereGeometry(0.05, 8, 6), M(h.gem || '#d6334a', { roughness: 0.2 }), [Math.sin(a) * 0.65, 0.72, Math.cos(a) * 0.65]); } break; }
      case 'bow': for (const sx of [-1, 1]) put(new THREE.SphereGeometry(0.22, 14, 10), M(c), [sx * 0.2, 0.75, 0.1], [0, 0, sx * 0.4], [1.2, 0.8, 0.5]); put(new THREE.SphereGeometry(0.09, 10, 8), M(c), [0, 0.75, 0.15]); break;
      case 'sprout': put(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), M('#3c8a3a'), [0, 0.75, 0]); for (const sx of [-1, 1]) put(new THREE.SphereGeometry(0.12, 10, 8), M('#5cc24a'), [sx * 0.12, 0.92, 0], [0, 0, sx * 0.6], [1.3, 0.5, 0.7]); break;
      case 'headphones': put(new THREE.TorusGeometry(0.68, 0.05, 8, 30, Math.PI), M(c2), [0, 0.05, 0], [0, 0, 0]); for (const sx of [-1, 1]) put(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 20), M(c), [sx * 0.68, 0.02, 0], [0, 0, Math.PI / 2]); break;
    }
    if (h.antlers) { const br = M(h.antlers === true ? '#7a5634' : h.antlers, { roughness: 0.8 }); for (const sx of [-1, 1]) {
      const base = h.type === 'tophat' ? 1.1 : 0.85; put(new THREE.CylinderGeometry(0.04, 0.05, 0.6, 6), br, [sx * 0.35, base + 0.25, 0], [0, 0, sx * -0.4]);
      for (let k = 0; k < 3; k++) put(new THREE.CylinderGeometry(0.03, 0.035, 0.28, 6), br, [sx * (0.42 + k * 0.08), base + 0.3 + k * 0.14, 0], [0, 0, sx * (0.6 - k * 0.5)]); } }
    if (h.headphones) { put(new THREE.TorusGeometry(0.7, 0.05, 8, 30, Math.PI), M('#222'), [0, 0.05, 0]); for (const sx of [-1, 1]) put(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 20), M(h.headphones), [sx * 0.7, 0.02, 0], [0, 0, Math.PI / 2]); }
    return g;
  }
  function makeGlasses(kind, color, mats) {
    const g = new THREE.Group(), M = mats(new THREE.MeshStandardMaterial({ color: kind === 'sunglasses' ? '#0d0d10' : (color || '#1a1a1a'), roughness: 0.25, metalness: 0.3 }));
    if (kind === 'sunglasses') { for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.05), M); l.position.set(sx * 0.22, 0.06, 0.63); g.add(l); } const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.04), M); b.position.set(0, 0.12, 0.64); g.add(b); }
    else { for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 20), M); r.position.set(sx * 0.21, 0.04, 0.64); g.add(r); } const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.03), M); b.position.set(0, 0.06, 0.64); g.add(b); }
    for (const sx of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.5), M); arm.position.set(sx * 0.55, 0.08, 0.4); g.add(arm); }
    return g;
  }
  function shade(hex, k) { const c = new THREE.Color(hex); return '#' + c.offsetHSL(0, 0, k * 0.5).getHexString(); }
  return { paintShirt, paintPants, makeHeadwear, makeGlasses };
})();
