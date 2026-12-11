// Silky centre-parted layered hair (reference: ref/hair_ref3.jpg): a part line on top, strands sweeping from the
// part down both sides, curtain bangs that arc over the forehead to the temples, one loose lock down the face,
// flicked-out layers at the sides, and a long back that ends in points around the neck.
// Every strand is a flat tapered ribbon with UVs and a fine "hair fibre" streak texture. Units: studs, origin = head centre
// (head = rounded cylinder, radius 0.6, from y -0.6 to 0.6). Alternate spiky style: hair_spiky.js.
import * as THREE from 'three';

export function makeHair(L, inkMat) {
  const g = new THREE.Group();
  const cRoot = new THREE.Color(L.hairDark), cMid = new THREE.Color(L.hair), cTip = new THREE.Color(L.hairTip);
  let seed = 41; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const fibre = (() => { // fine lengthwise streaks: u = across the ribbon, v = along it
    const c = document.createElement('canvas'); c.width = 256; c.height = 8; const x = c.getContext('2d');
    x.fillStyle = '#a0a0a0'; x.fillRect(0, 0, 256, 8);
    for (let i = 0; i < 110; i++) { const u = rnd() * 256, w = 0.6 + rnd() * 1.8, v = 70 + rnd() * 185 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(u, 0, w, 8); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: fibre, roughness: 0.36, metalness: 0.06 });
  const ink = inkMat ? inkMat.clone() : null; if (ink) ink.uniforms = { thick: { value: 0.01 }, col: { value: new THREE.Color(0x040405) } };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), CEN = V(0, 0.05, -0.05);

  // tapered flat ribbon along a smooth curve; its flat side faces away from the head centre
  const strand = (pts, w, flat = 0.24, segs = 24, radial = 8) => {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), pos = [], col = [], uv = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, p = curve.getPointAt(u), T = curve.getTangentAt(u);
      const out = p.clone().sub(CEN); out.y *= 0.4; out.normalize();
      let B = new THREE.Vector3().crossVectors(T, out); if (B.lengthSq() < 1e-6) B.set(1, 0, 0); B.normalize();
      const N = new THREE.Vector3().crossVectors(B, T).normalize();
      const r = w * (1 - Math.pow(u, 2.4)) * (0.7 + 0.3 * Math.min(1, u * 4)) + 0.003;
      const c = u < 0.3 ? cRoot.clone().lerp(cMid, u / 0.3) : cMid.clone().lerp(cTip, (u - 0.3) / 0.7);
      for (let j = 0; j <= radial; j++) { const a = j / radial * Math.PI * 2, o = B.clone().multiplyScalar(Math.cos(a) * r).addScaledVector(N, Math.sin(a) * r * flat);
        pos.push(p.x + o.x, p.y + o.y, p.z + o.z); col.push(c.r, c.g, c.b); uv.push(j / radial, u * 2); }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; if (ink) m.add(new THREE.Mesh(geo, ink)); g.add(m); return m;
  };
  // cross-section of the hair volume at depth z: s = 0 at the part (top centre), s = 1 at the side, t = height above the head
  const dome = (sx, z, s, t) => {
    const half = Math.sqrt(Math.max(0.08, 1 - (z / 0.72) ** 2)), a = s * Math.PI / 2;
    return V(sx * (0.02 + Math.sin(a) * (0.62 + t) * Math.max(0.55, half)), 0.36 + Math.cos(a) * (0.28 + t) * Math.max(0.45, half), z);
  };
  // scalp mass + back sheet so no skin shows between strands
  const capM = new THREE.MeshStandardMaterial({ color: L.hairDark, roughness: 0.6, side: THREE.DoubleSide });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), capM); cap.scale.set(0.67, 0.34, 0.68); cap.position.set(0, 0.36, -0.02); g.add(cap);
  const backSheet = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.68, 0.98, 28, 1, true, Math.PI * 0.6, Math.PI * 0.8), capM); backSheet.position.set(0, -0.1, -0.02); g.add(backSheet);

  // 1) top layer: from the part over the dome and down the sides; layered lengths, every other one flicks out
  for (const sx of [-1, 1]) for (let i = 0; i < 12; i++) {
    const z = 0.36 - i * 0.095, t = 0.12 + rnd() * 0.04, isBack = z < -0.15;
    const pts = [dome(sx, z, 0.0, t), dome(sx, z, 0.35, t + 0.02), dome(sx, z, 0.7, t + 0.04), dome(sx, z, 1.0, t + 0.06)];
    const p3 = pts[3], side = Math.abs(p3.x);
    const endY = isBack ? -0.55 - rnd() * 0.12 : (i % 2 ? -0.05 : -0.3) + rnd() * 0.08;
    pts.push(V(sx * (side + 0.03), (p3.y + endY) / 2, z * (isBack ? 1.04 : 1)), V(sx * (side + 0.08 + rnd() * 0.05), endY, z * (isBack ? 1.08 : 1)));
    if (!isBack && i % 2) pts.push(V(sx * (side + 0.14), endY + 0.06, z)); // softly flicked tip
    strand(pts, 0.13 + rnd() * 0.03);
  }
  // 1b) outer layer: fuller volume, layered lengths ending in points down the sides
  for (const sx of [-1, 1]) for (let i = 0; i < 9; i++) {
    const z = 0.3 - i * 0.11, t = 0.2 + rnd() * 0.05, pts = [dome(sx, z, 0.05, t), dome(sx, z, 0.4, t + 0.03), dome(sx, z, 0.75, t + 0.05), dome(sx, z, 1.0, t + 0.04)];
    const p3 = pts[3], endY = (z < -0.2 ? -0.35 : -0.05) - rnd() * 0.3;
    pts.push(V(p3.x + sx * 0.02, (p3.y + endY) / 2, z), V(p3.x + sx * (0.06 + rnd() * 0.08), endY, z - 0.02));
    strand(pts, 0.15 + rnd() * 0.03);
  }
  // 2) back: long strands from the crown down to the neck, pointed ends
  for (let i = 0; i < 13; i++) {
    const a = Math.PI + (i / 12 - 0.5) * 2.1, sx = Math.sin(a), sz = Math.cos(a);
    strand([V(sx * 0.18, 0.72, sz * 0.22 - 0.03), V(sx * 0.66, 0.42, sz * 0.74), V(sx * 0.78, -0.1, sz * 0.8), V(sx * (0.8 + rnd() * 0.08), -0.55 - rnd() * 0.25, sz * 0.8)], 0.16 + rnd() * 0.03);
  }
  // 3) curtain bangs: arcs from the part over the forehead out to the temples, several layers per side
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) {
    const sp = 0.08 + k * 0.1, drop = k * 0.06;
    strand([V(sx * 0.03, 0.76, 0.3), V(sx * (0.06 + sp * 0.3), 0.64, 0.6), V(sx * (0.16 + sp * 0.5), 0.44 - drop, 0.69), V(sx * (0.38 + sp * 0.4), 0.22 - drop, 0.62), V(sx * (0.56 + sp * 0.25), -0.02 - drop * 1.5, 0.48)], 0.12 + rnd() * 0.02);
  }
  // 4) loose lock down the middle of the face (slightly to his right)
  strand([V(-0.02, 0.76, 0.32), V(-0.05, 0.56, 0.66), V(-0.09, 0.3, 0.71), V(-0.08, 0.04, 0.7), V(-0.04, -0.16, 0.69)], 0.07);
  // 5) face-framing locks in front of the ears, long and pointed
  for (const sx of [-1, 1]) for (const k of [0, 1]) {
    const x = sx * (0.55 + k * 0.08), z = 0.3 - k * 0.14;
    strand([V(x * 0.95, 0.56, z), V(x * 1.1, 0.22, z + 0.02), V(x * 1.14, -0.18, z - 0.02), V(x * (1.14 + k * 0.1), -0.5 - k * 0.08, z - 0.06)], 0.12);
  }
  // 6) side wings: short outer layer flicking out at cheek height
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
    const z = 0.18 - i * 0.17;
    const a = dome(sx, z, 0.5, 0.24), b = dome(sx, z, 0.9, 0.28);
    strand([a, b, V(b.x + sx * 0.04, b.y - 0.28, z), V(b.x + sx * (0.1 + rnd() * 0.04), b.y - 0.46 + rnd() * 0.06, z - 0.03), V(b.x + sx * (0.17 + rnd() * 0.05), b.y - 0.5 + rnd() * 0.06, z - 0.05)], 0.17 + rnd() * 0.03);
  }
  return g;
}
