// Hair accessory, built to match ref/hair_ref3.jpg like a Roblox UGC hair mesh:
// a big centre-parted volume that rises well above the head (two bulges either side of the part), curtain bangs
// sweeping out to the temples, thin strands hanging down the middle of the face, two tiers of layered "wings"
// flicking out at temple and cheek height, face-framing locks, and a long back ending in separated points.
// Strands are wide flat clumps with a fibre texture (darker clump edges = layer separation) and a sheen band.
// Geometry is authored in head space (head centre = 0, head top = +0.6); as an accessory it hangs on HairAttachment.
// Alternate styles: hair_spiky.js.
import * as THREE from 'three';

export function makeHair(L, inkMat) {
  const g = new THREE.Group();
  const cRoot = new THREE.Color(L.hairDark), cMid = new THREE.Color(L.hair), cTip = new THREE.Color(L.hairTip), cSheen = new THREE.Color(L.hairSheen || '#77737f');
  let seed = 53; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const fibre = (() => { // u = around the clump (0/0.5 = its edges), v = along it
    const W = 512, Hh = 64, c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d');
    x.fillStyle = '#9c9c9c'; x.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 260; i++) { const u = rnd() * W, w = 0.6 + rnd() * 2.2, v = 60 + rnd() * 195 | 0; x.fillStyle = `rgba(${v},${v},${v},0.85)`; x.fillRect(u, 0, w, Hh); }
    for (const e of [0, 0.5, 1]) { const g2 = x.createLinearGradient((e - 0.12) * W, 0, (e + 0.12) * W, 0); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(0.5, 'rgba(0,0,0,0.55)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect((e - 0.12) * W, 0, 0.24 * W, Hh); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: fibre, roughness: 0.55, metalness: 0.0 });
  const ink = inkMat ? inkMat.clone() : null; if (ink) ink.uniforms = { thick: { value: 0.009 }, col: { value: new THREE.Color(0x050506) } };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), CEN = V(0, 0.15, -0.05);

  // a clump: tapered, flattened ribbon along a smooth curve, flat side facing away from the head
  const clump = (pts, w, flat = 0.2, segs = 26, radial = 10) => {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), pos = [], col = [], uv = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, p = curve.getPointAt(u), T = curve.getTangentAt(u);
      const out = p.clone().sub(CEN); out.y *= 0.35; out.normalize();
      let B = new THREE.Vector3().crossVectors(T, out); if (B.lengthSq() < 1e-6) B.set(1, 0, 0); B.normalize();
      const N = new THREE.Vector3().crossVectors(B, T).normalize();
      const r = w * Math.pow(1 - u, 0.65) * (0.75 + 0.25 * Math.min(1, u * 5)) + 0.002; // long taper to a point
      const c = u < 0.25 ? cRoot.clone().lerp(cMid, u / 0.25) : cMid.clone().lerp(cTip, (u - 0.25) / 0.75);
      c.lerp(cSheen, Math.exp(-(((p.y - 0.82) / 0.1) ** 2)) * 0.55); // highlight band over the top
      for (let j = 0; j <= radial; j++) { const a = j / radial * Math.PI * 2, o = B.clone().multiplyScalar(Math.cos(a) * r).addScaledVector(N, Math.sin(a) * r * flat);
        pos.push(p.x + o.x, p.y + o.y, p.z + o.z); col.push(c.r, c.g, c.b); uv.push(j / radial, u * 1.5); }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; if (ink) m.add(new THREE.Mesh(geo, ink)); g.add(m); return m;
  };
  const wz = (z) => Math.max(0.45, Math.sqrt(Math.max(0, 1 - (z / 0.86) ** 2))); // section width at depth z

  // inner mass: dark scalp volume + back sheet, so nothing shows through between clumps
  const inner = new THREE.MeshStandardMaterial({ color: L.hairDark, roughness: 0.7, side: THREE.DoubleSide });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), inner); cap.scale.set(0.74, 0.5, 0.76); cap.position.set(0, 0.42, -0.04); g.add(cap);
  const sheet = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.78, 0.95, 32, 1, true, Math.PI * 0.55, Math.PI * 0.9), inner); sheet.position.set(0, 0.02, -0.04); g.add(sheet);

  // 1) back: long clumps from the crown down past the neck, separated pointed ends
  for (let i = 0; i < 15; i++) {
    const a = Math.PI + (i / 14 - 0.5) * 2.3, sx = Math.sin(a), sz = Math.cos(a), len = (i % 2 ? -0.55 : -0.8) - rnd() * 0.25;
    clump([V(sx * 0.15, 0.92, sz * 0.18 - 0.1), V(sx * 0.58, 0.72, sz * 0.66 - 0.05), V(sx * 0.84, 0.25, sz * 0.84), V(sx * 0.86, -0.25, sz * 0.86), V(sx * (0.84 + rnd() * 0.08), len, sz * (0.84 + rnd() * 0.06))], 0.2 + rnd() * 0.04);
  }
  // 2) top layer from the part: up over the bulge, out and down the sides; two tiers of flicks, back ones long
  for (const sx of [-1, 1]) for (let i = 0; i < 13; i++) {
    const z = 0.42 - i * 0.085, w = wz(z), back = z < -0.2, tier = i % 3;
    const p = [V(sx * 0.03, 0.9, z), V(sx * 0.22 * w, 1.0, z), V(sx * 0.6 * w + sx * 0.05, 0.86, z * 1.02), V(sx * 0.9 * w + sx * 0.05, 0.52, z * 1.05)];
    if (back) p.push(V(sx * 0.92, 0.0, z * 1.08), V(sx * (0.9 + rnd() * 0.08), -0.5 - rnd() * 0.25, z * 1.1));
    else if (tier === 0) p.push(V(sx * (0.98 * w + 0.08), 0.3, z), V(sx * (1.08 * w + 0.1), 0.36 + rnd() * 0.05, z)); // upper wing flick
    else if (tier === 1) p.push(V(sx * (0.98 * w + 0.08), 0.1, z), V(sx * (1.02 * w + 0.1), -0.1, z), V(sx * (1.1 * w + 0.12), -0.04 + rnd() * 0.05, z)); // lower wing flick
    else p.push(V(sx * (0.98 * w + 0.06), 0.05, z), V(sx * (1.0 * w + 0.08), -0.3 - rnd() * 0.15, z));
    clump(p, 0.26 + rnd() * 0.05);
  }
  // 3) curtain bangs: from the part over the forehead, sweeping out to the temples and cheeks
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) {
    const s = k * 0.12;
    clump([V(sx * 0.04, 0.9, 0.42), V(sx * (0.1 + s * 0.3), 0.74, 0.7), V(sx * (0.28 + s * 0.45), 0.46 - s * 0.3, 0.76), V(sx * (0.56 + s * 0.3), 0.12 - s * 0.4, 0.68), V(sx * (0.76 + s * 0.15), -0.22 - s * 0.5, 0.5)], 0.17 + rnd() * 0.03);
  }
  // 4) thin strands hanging straight down the middle of the face (between the eyes)
  for (const [x, len, w] of [[-0.05, -0.34, 0.07], [0.05, -0.2, 0.06], [-0.12, -0.05, 0.05]]) {
    clump([V(x * 0.4, 0.9, 0.42), V(x, 0.7, 0.72), V(x * 1.3, 0.3, 0.76), V(x * 1.4, 0.0, 0.74), V(x * 1.3, len, 0.72)], w, 0.3);
  }
  // 5) face-framing locks in front of the ears, long and pointed
  for (const sx of [-1, 1]) for (const k of [0, 1]) {
    const x = sx * (0.6 + k * 0.1), z = 0.36 - k * 0.16;
    clump([V(x * 0.9, 0.8, z), V(x * 1.12, 0.4, z + 0.04), V(x * 1.18, -0.05, z), V(x * 1.16, -0.45 - k * 0.1, z - 0.04), V(x * (1.12 + k * 0.08), -0.68 - k * 0.1, z - 0.08)], 0.16);
  }
  return g;
}

// the accessory (Roblox style): hangs on HairAttachment (top of the head); geometry is authored from the head centre.
export const HAIR = { name: 'Hair', attachment: 'HairAttachment', offset: [0, -0.6, 0], build: (L) => makeHair(L) };
