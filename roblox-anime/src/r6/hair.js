// Hair accessory matching ref/hair_ref4.jpg (a messy "manipulator" style Roblox UGC hair):
// a rounded black mass covered in many thin, sharp, slightly curved wisps that stick out in every direction,
// longer and drooping at the sides/back, plus a few long thin strands that hang over the forehead and face
// (one long lock down to the cheek) with skin showing between them. Nothing is uniform: every wisp has its own
// length, width, curve and twist, so the silhouette is ragged and alive rather than a stiff shell.
// Geometry is authored in head space (head centre = 0, head top = +0.6); the accessory hangs on HairAttachment.
// Alternates: hair_centerpart.js, hair_spiky.js.
import * as THREE from 'three';

export function makeHair(L, inkMat) {
  const g = new THREE.Group();
  const cRoot = new THREE.Color(L.hairDark), cMid = new THREE.Color(L.hair), cTip = new THREE.Color(L.hairTip);
  let seed = 77; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280), rr = (a, b) => a + (b - a) * rnd();
  const fibre = (() => {
    const W = 256, c = document.createElement('canvas'); c.width = W; c.height = 16; const x = c.getContext('2d');
    x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, W, 16);
    for (let i = 0; i < 140; i++) { const v = 70 + rnd() * 185 | 0; x.fillStyle = `rgba(${v},${v},${v},0.8)`; x.fillRect(rnd() * W, 0, 0.6 + rnd() * 1.6, 16); }
    for (const e of [0, 0.5, 1]) { const gr = x.createLinearGradient((e - 0.15) * W, 0, (e + 0.15) * W, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect((e - 0.15) * W, 0, 0.3 * W, 16); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: fibre, roughness: 0.5, metalness: 0.02 });
  const ink = inkMat ? inkMat.clone() : null; if (ink) ink.uniforms = { thick: { value: 0.008 }, col: { value: new THREE.Color(0x030304) } };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), C = V(0, 0.42, -0.04), R = V(0.72, 0.52, 0.74);

  // one wisp: tapered flattened ribbon along a curve, sharp tip
  const wisp = (pts, w, flat = 0.38, segs = 16, radial = 7) => {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), pos = [], col = [], uv = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, p = curve.getPointAt(u), T = curve.getTangentAt(u);
      const out = p.clone().sub(C).normalize();
      let B = new THREE.Vector3().crossVectors(T, out); if (B.lengthSq() < 1e-6) B.set(1, 0, 0); B.normalize();
      const N = new THREE.Vector3().crossVectors(B, T).normalize();
      const r = w * Math.pow(1 - u, 1.15) * (0.8 + 0.2 * Math.min(1, u * 6)) + 0.0015;
      const c = u < 0.3 ? cRoot.clone().lerp(cMid, u / 0.3) : cMid.clone().lerp(cTip, (u - 0.3) / 0.7);
      for (let j = 0; j <= radial; j++) { const a = j / radial * Math.PI * 2, o = B.clone().multiplyScalar(Math.cos(a) * r).addScaledVector(N, Math.sin(a) * r * flat);
        pos.push(p.x + o.x, p.y + o.y, p.z + o.z); col.push(c.r, c.g, c.b); uv.push(j / radial, u); }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; if (ink) m.add(new THREE.Mesh(geo, ink)); g.add(m); return m;
  };
  const surf = (th, az) => { const n = V(Math.sin(th) * Math.sin(az), Math.cos(th), Math.sin(th) * Math.cos(az)); const td = V(Math.cos(th) * Math.sin(az) * R.x, -Math.sin(th) * R.y, Math.cos(th) * Math.cos(az) * R.z).normalize(); return { p: V(n.x * R.x, n.y * R.y, n.z * R.z).add(C), n, td }; };
  // a wisp growing from the mass: start a little inside, go out along dir, bend by 'bend' (gravity/curl), random twist
  const grow = (th, az, dir, len, w, bend) => {
    const { p } = surf(th, az), d = dir.clone().normalize(), side = new THREE.Vector3().crossVectors(d, V(0, 1, 0)).normalize().multiplyScalar(rr(-0.08, 0.08));
    const p0 = p.clone().addScaledVector(d, -0.08);
    wisp([p0, p0.clone().addScaledVector(d, len * 0.4).add(side), p0.clone().addScaledVector(d, len * 0.75).addScaledVector(bend, 0.5).addScaledVector(side, 1.5), p0.clone().addScaledVector(d, len).addScaledVector(bend, 1).addScaledVector(side, 2)], w);
  };
  const faceSide = (az) => Math.cos(az) > 0.55;

  // inner mass (dark), so the head never shows through the top and back
  const inner = new THREE.MeshStandardMaterial({ color: L.hairDark, roughness: 0.65 });
  const mass = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), inner); mass.scale.set(R.x * 0.94, R.y * 0.9, R.z * 0.94); mass.position.copy(C); g.add(mass);
  const backM = new THREE.Mesh(new THREE.CylinderGeometry(R.x * 0.94, 0.66, 0.72, 28, 1, true, Math.PI * 0.55, Math.PI * 0.9), new THREE.MeshStandardMaterial({ color: L.hairDark, roughness: 0.65, side: THREE.DoubleSide })); backM.position.set(0, 0.24, -0.04); g.add(backM);

  // 1) crown + top: short-to-medium sharp wisps pointing up/out, swept a little back (the spiky top silhouette)
  for (let i = 0; i < 58; i++) {
    const th = rr(0.05, 0.9), az = rr(0, Math.PI * 2), { n, td } = surf(th, az);
    const dir = td.clone().multiplyScalar(rr(0.8, 1.15)).addScaledVector(n, rr(0.3, 0.6)).add(V(0, rr(0.0, 0.15), 0));
    grow(th, az, dir, rr(0.26, 0.44), rr(0.11, 0.17), n.clone().multiplyScalar(rr(0.06, 0.14)).add(V(0, rr(0.02, 0.1), 0)));
  }
  // 2) sides + back: longer wisps pointing out and drooping, tips flicking out (the ragged wide outline)
  for (let i = 0; i < 52; i++) {
    const th = rr(0.8, 1.55), az = rr(0, Math.PI * 2); if (faceSide(az)) { i--; continue; }
    const { n, td } = surf(th, az), dir = td.clone().multiplyScalar(rr(0.8, 1.2)).addScaledVector(n, rr(0.35, 0.6));
    grow(th, az, dir, rr(0.34, 0.6), rr(0.12, 0.18), n.clone().multiplyScalar(rr(0.08, 0.18)).add(V(0, rr(0.0, 0.12), 0)));
  }
  // 3) lower fringe at the nape and over the ears: hangs down to the jaw, a few strands
  for (let i = 0; i < 30; i++) {
    const az = Math.PI + rr(-1.9, 1.9), x = Math.sin(az) * 0.7, z = Math.cos(az) * 0.66 - 0.04, len = rr(0.35, 0.6);
    const p0 = V(x, rr(0.05, 0.3), z), out = V(Math.sin(az), 0, Math.cos(az));
    wisp([p0, p0.clone().add(V(0, -len * 0.4, 0)).addScaledVector(out, 0.06), p0.clone().add(V(0, -len * 0.8, 0)).addScaledVector(out, 0.12), p0.clone().add(V(rr(-0.05, 0.05), -len, 0)).addScaledVector(out, rr(0.1, 0.22))], rr(0.11, 0.16));
  }
  // 4) front: spikes overhanging the forehead (pointing forward/down), leaving gaps so skin shows between
  for (let i = 0; i < 16; i++) {
    const az = rr(-1.0, 1.0), th = rr(0.35, 0.75), { n } = surf(th, az);
    grow(th, az, n.clone().add(V(0, rr(-0.9, -0.4), 0.3)), rr(0.28, 0.46), rr(0.1, 0.15), V(0, -0.06, 0.06));
  }
  // 4b) hairline: short spikes right along the forehead edge, pointing down/forward
  for (let i = 0; i < 14; i++) { const x = rr(-0.62, 0.62), z = Math.sqrt(Math.max(0.02, 0.7 * 0.7 - x * x)) * 0.98, p0 = V(x, rr(0.58, 0.7), z - 0.06);
    wisp([p0, p0.clone().add(V(rr(-0.05, 0.05), -0.1, 0.08)), p0.clone().add(V(rr(-0.08, 0.08), rr(-0.22, -0.14), 0.12))], rr(0.1, 0.14), 0.35, 10); }
  // 5) long thin strands hanging over the face: one long lock to the cheek (his left), shorter ones to the brows
  const strand = (x0, tipX, tipY, w) => wisp([V(x0, 0.86, 0.32), V(x0 + (tipX - x0) * 0.2, 0.62, 0.66), V(x0 + (tipX - x0) * 0.6, (0.4 + tipY) / 2, 0.7), V(tipX, tipY, 0.66)], w, 0.4, 22);
  strand(0.04, 0.22, -0.32, 0.07);   // the long lock down to the cheek
  strand(-0.12, -0.2, 0.18, 0.06);
  strand(0.2, 0.36, 0.08, 0.065);
  strand(-0.3, -0.42, 0.02, 0.07);
  strand(-0.02, -0.04, 0.26, 0.05);
  // side locks in front of the ears, thin, to the jaw
  for (const sx of [-1, 1]) { const x = sx * 0.62; wisp([V(x * 0.95, 0.62, 0.32), V(x * 1.08, 0.25, 0.36), V(x * 1.1, -0.12, 0.32), V(x * 1.04, -0.42, 0.26)], 0.08, 0.4, 18); }
  return g;
}

// Roblox-style accessory: hangs on HairAttachment (top of the head); geometry is authored from the head centre.
export const HAIR = { name: 'Hair', attachment: 'HairAttachment', offset: [0, -0.6, 0], build: (L) => makeHair(L) };
