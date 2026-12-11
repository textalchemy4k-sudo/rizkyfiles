// Centre-parted layered hair worn with a headband (reference: ref/hair_ref5_headband.jpg).
// Big rounded volume with a part line and two bulges either side of it; many thin layered strands that sweep from the
// part down both sides, flicking out in tiers at eye and cheek height; curtain strands over the band to the temples;
// thin strands hanging down the middle of the face in front of the band; a long back ending in separated points at
// the neck. Each strand is wavy and tapers to a point; no two are the same. Head space: head centre = 0, top = +0.6.
import * as THREE from 'three';

export function makePartHair(L, inkMat) {
  const g = new THREE.Group();
  const cRoot = new THREE.Color(L.hairDark), cMid = new THREE.Color(L.hair), cTip = new THREE.Color(L.hairTip), cSheen = new THREE.Color(L.hairSheen || '#6a6872');
  let seed = 131; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280), rr = (a, b) => a + (b - a) * rnd();
  const fibre = (() => {
    const W = 512, c = document.createElement('canvas'); c.width = W; c.height = 16; const x = c.getContext('2d');
    x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, W, 16);
    for (let i = 0; i < 300; i++) { const v = 55 + rnd() * 200 | 0; x.fillStyle = `rgba(${v},${v},${v},0.85)`; x.fillRect(rnd() * W, 0, 0.5 + rnd() * 1.5, 16); }
    for (const e of [0, 0.5, 1]) { const gr = x.createLinearGradient((e - 0.14) * W, 0, (e + 0.14) * W, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect((e - 0.14) * W, 0, 0.28 * W, 16); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: fibre, roughness: 0.5, metalness: 0.02 });
  const ink = inkMat ? inkMat.clone() : null; if (ink) ink.uniforms = { thick: { value: 0.007 }, col: { value: new THREE.Color(0x030304) } };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), CEN = V(0, 0.2, -0.05);

  // wavy tapered ribbon strand
  const strand = (pts, w, flat = 0.24, wave = 0.02, segs = 26, radial = 8, taper = 0.8) => {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), pos = [], col = [], uv = [], idx = [], ph = rr(0, 6.28);
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, p = curve.getPointAt(u), T = curve.getTangentAt(u);
      const out = p.clone().sub(CEN); out.y *= 0.35; out.normalize();
      let B = new THREE.Vector3().crossVectors(T, out); if (B.lengthSq() < 1e-6) B.set(1, 0, 0); B.normalize();
      const N = new THREE.Vector3().crossVectors(B, T).normalize();
      p.addScaledVector(B, Math.sin(u * 7 + ph) * wave * u); // gentle wave, growing toward the tip
      const r = w * Math.pow(1 - u, taper) * (0.75 + 0.25 * Math.min(1, u * 5)) + 0.0015;
      const c = u < 0.25 ? cRoot.clone().lerp(cMid, u / 0.25) : cMid.clone().lerp(cTip, (u - 0.25) / 0.75);
      c.lerp(cSheen, Math.exp(-(((p.y - 0.9) / 0.09) ** 2)) * 0.5); // soft highlight band over the top
      for (let j = 0; j <= radial; j++) { const a = j / radial * Math.PI * 2, o = B.clone().multiplyScalar(Math.cos(a) * r).addScaledVector(N, Math.sin(a) * r * flat);
        pos.push(p.x + o.x, p.y + o.y, p.z + o.z); col.push(c.r, c.g, c.b); uv.push(j / radial, u * 1.4); }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; if (ink) m.add(new THREE.Mesh(geo, ink)); g.add(m); return m;
  };
  const wz = (z) => Math.max(0.5, Math.sqrt(Math.max(0, 1 - (z / 0.9) ** 2)));

  // dark inner volume so nothing shows between strands
  const inner = new THREE.MeshStandardMaterial({ color: L.hairDark, roughness: 0.7, side: THREE.DoubleSide });
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.42), inner); core.scale.set(0.84, 0.5, 0.8); core.position.set(0, 0.46, -0.04); g.add(core);
  const sheet = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.8, 0.95, 36, 1, true, Math.PI * 0.5, Math.PI), inner); sheet.position.set(0, 0.02, -0.04); g.add(sheet);

  // 1) top layer: from the part, up over the bulge, down the side; layered lengths (inner pass long, outer pass shorter with flicks)
  for (const pass of [0, 1]) for (const sx of [-1, 1]) for (let i = 0; i < 20; i++) {
    if (pass === 1 && i % 2) continue; // fewer, broader flicked strands in the outer layer
    const z = 0.46 - i * 0.055 + rr(-0.015, 0.015), w = wz(z), back = z < -0.25, t = pass * 0.05;
    const p = [V(sx * 0.02, 0.95 + t * 0.4, z), V(sx * (0.3 * w), 1.05 + t * 0.5, z), V(sx * (0.76 * w + t), 0.93 + t * 0.3, z * 1.02), V(sx * (1.0 * w + t), 0.6, z * 1.05)];
    let endY, flick;
    if (back) { endY = rr(-0.75, -0.45); flick = rr(0.02, 0.08); }
    else if (pass === 1) { endY = (i / 2) % 2 ? rr(0.18, 0.32) : rr(-0.12, 0.06); flick = rr(0.16, 0.3); } // the two flicked tiers
    else { endY = rr(-0.45, -0.25); flick = rr(0.04, 0.1); }
    const sxw = 1.02 * w + t + 0.04;
    if (pass === 1 && !back) p.push(V(sx * (sxw + 0.03), (0.6 + endY) / 2 + 0.03, z * 1.07), V(sx * (sxw + flick * 0.55), endY + 0.03, z * 1.08), V(sx * (sxw + flick), endY + flick * 0.3, z * 1.08)); // sweep out and up softly
    else p.push(V(sx * sxw, (0.6 + endY) / 2 + 0.02, z * 1.07), V(sx * (sxw + flick), endY, z * 1.08));
    strand(p, pass === 1 ? rr(0.18, 0.24) : rr(0.13, 0.19), 0.24, pass === 1 ? 0.008 : 0.02, 26, 8, pass === 1 && !back ? 0.6 : 0.8);
  }
  // 2) back: long strands from the crown down to the neck with separated pointed ends
  for (let i = 0; i < 22; i++) {
    const a = Math.PI + (i / 21 - 0.5) * 2.4 + rr(-0.03, 0.03), sx = Math.sin(a), sz = Math.cos(a);
    strand([V(sx * 0.12, 0.98, sz * 0.15 - 0.1), V(sx * 0.68, 0.82, sz * 0.74 - 0.04), V(sx * 0.9, 0.32, sz * 0.88), V(sx * 0.9, -0.2, sz * 0.9), V(sx * (0.9 + rr(0, 0.09)), rr(-0.62, -0.88), sz * (0.88 + rr(0, 0.05)))], rr(0.12, 0.17), 0.24, 0.025);
  }
  // 3) curtain bangs like the reference: wide clumps arcing from the part outward like "( )", leaving the headband
  //    visible in the middle of the forehead, then falling to the cheeks with pointed tips (three layers per side)
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) {
    const o = k * 0.1, tip = [-0.24, -0.12, 0.0][k];
    strand([V(sx * 0.03, 0.97, 0.42), V(sx * (0.15 + o * 0.6), 0.87, 0.66), V(sx * (0.27 + o), 0.62, 0.74 - o * 0.3), V(sx * (0.3 + o * 1.1), 0.32, 0.74 - o * 0.5),
      V(sx * (0.36 + o * 1.15), 0.02, 0.7 - o * 0.6), V(sx * (0.43 + o * 1.2), tip, 0.66 - o * 0.7)], [0.2, 0.22, 0.22][k] + rr(-0.01, 0.01), 0.26, 0.012, 30, 8, 0.7);
  }
  // 4) a few thin strands falling straight from the part in front of the band, slightly left of centre, to the nose
  for (const [x, tipY, w] of [[-0.06, -0.32, 0.06], [-0.13, -0.08, 0.05], [0.02, -0.16, 0.045]]) {
    strand([V(x * 0.3, 0.96, 0.43), V(x * 0.8, 0.8, 0.7), V(x, 0.45, 0.77), V(x * 1.1, 0.1, 0.75), V(x * 1.1, tipY, 0.72)], w, 0.3, 0.01, 28);
  }
  // 5) face-framing locks in front of the ears, long and pointed
  for (const sx of [-1, 1]) for (const k of [0, 1, 2]) {
    const x = sx * (0.6 + k * 0.08), z = 0.4 - k * 0.15;
    strand([V(x * 0.95, 0.85, z), V(x * 1.14, 0.45, z + 0.03), V(x * 1.2, 0.0, z), V(x * 1.18, -0.4 - k * 0.08, z - 0.04), V(x * (1.14 + k * 0.06), -0.62 - k * 0.1, z - 0.08)], rr(0.12, 0.15), 0.24, 0.02);
  }
  return g;
}

// White cloth headband around the forehead (worn under the hair), with fibre streaks, soft folds and a small knot at the back.
export function makeHeadband(L, inkMat) {
  const g = new THREE.Group(), cv = document.createElement('canvas'); cv.width = 1024; cv.height = 128; const x = cv.getContext('2d');
  x.fillStyle = L.headband || '#f2f2f2'; x.fillRect(0, 0, 1024, 128);
  for (let i = 0; i < 260; i++) { const y = Math.random() * 128, v = 150 + Math.random() * 90 | 0; x.fillStyle = `rgba(${v},${v},${v},0.55)`; x.fillRect(0, y, 1024, 0.6 + Math.random() * 1.6); } // woven streaks across
  for (let i = 0; i < 12; i++) { const u = Math.random() * 1024, gr = x.createLinearGradient(u - 30, 0, u + 30, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(u - 30, 0, 60, 128); } // folds
  x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(0, 0, 1024, 6); x.fillRect(0, 122, 1024, 6); // hemmed edges
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  const geo = new THREE.CylinderGeometry(0.62, 0.632, 0.26, 64, 1, true); const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const a = Math.atan2(pos.getX(i), pos.getZ(i)), r = 1 + 0.012 * Math.sin(a * 9); pos.setX(i, pos.getX(i) * r); pos.setZ(i, pos.getZ(i) * r); } // slight folds in the cloth
  geo.computeVertexNormals();
  const band = new THREE.Mesh(geo, mat); band.position.set(0, 0.36, 0); band.rotation.x = -0.06; g.add(band);
  if (inkMat) { const m = inkMat.clone(); m.uniforms = { thick: { value: 0.012 }, col: { value: new THREE.Color(0x07050a) } }; band.add(new THREE.Mesh(geo, m)); }
  // knot + two short tails at the back
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 10), mat); knot.scale.set(1.3, 0.9, 0.7); knot.position.set(0, 0.35, -0.66); g.add(knot);
  for (const sx of [-1, 1]) { const tail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.02), mat); tail.position.set(sx * 0.07, 0.2, -0.68); tail.rotation.set(0.15, 0, sx * 0.3); g.add(tail); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
