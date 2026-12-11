// Hair accessory v2 ("manipulator"-style Roblox UGC hair, ref/hair_ref4.jpg): a big rounded cloud of black hair
// made of densely overlapping flame-shaped clumps — wide at the root, curving along the head and tapering to a sharp
// tip that lifts out at the top and droops at the sides — chunky bangs to the brows with a V gap, a few long thin
// strands over the face, and sides that cover the ears to the jaw.
// opts.underCap = true builds only what shows below a cap (sides, back, fringe under the brim).
// Geometry is authored in head space (head centre = 0, head top = +0.6); the accessory hangs on HairAttachment.
// Alternates: hair_wispy.js, hair_centerpart.js, hair_spiky.js.
import * as THREE from 'three';

export function makeHair(L, inkMat, opts = {}) {
  const underCap = !!opts.underCap, g = new THREE.Group();
  const cRoot = new THREE.Color(L.hairDark), cMid = new THREE.Color(L.hair), cTip = new THREE.Color(L.hairTip);
  let seed = 91; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280), rr = (a, b) => a + (b - a) * rnd();
  const fibre = (() => { // strand grooves along each clump, darker clump edges
    const W = 256, c = document.createElement('canvas'); c.width = W; c.height = 16; const x = c.getContext('2d');
    x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, W, 16);
    for (let i = 0; i < 160; i++) { const v = 60 + rnd() * 195 | 0; x.fillStyle = `rgba(${v},${v},${v},0.8)`; x.fillRect(rnd() * W, 0, 0.6 + rnd() * 1.8, 16); }
    for (const e of [0, 0.5, 1]) { const gr = x.createLinearGradient((e - 0.15) * W, 0, (e + 0.15) * W, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect((e - 0.15) * W, 0, 0.3 * W, 16); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: fibre, roughness: 0.55, metalness: 0.02 });
  const ink = inkMat ? inkMat.clone() : null; if (ink) ink.uniforms = { thick: { value: 0.008 }, col: { value: new THREE.Color(0x030304) } };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const C = V(0, 0.4, -0.05), R = underCap ? V(0.72, 0.52, 0.74) : V(0.8, 0.6, 0.82);

  // flame clump: flattened ribbon, full width near the root, curving to a sharp tip
  const clump = (pts, w, flat = 0.3, segs = 18, radial = 8) => {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), pos = [], col = [], uv = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, p = curve.getPointAt(u), T = curve.getTangentAt(u);
      const out = p.clone().sub(C).normalize();
      let B = new THREE.Vector3().crossVectors(T, out); if (B.lengthSq() < 1e-6) B.set(1, 0, 0); B.normalize();
      const N = new THREE.Vector3().crossVectors(B, T).normalize();
      const r = w * (u < 0.35 ? 1 : Math.pow(1 - (u - 0.35) / 0.65, 1.1)) * (0.7 + 0.3 * Math.min(1, u * 6)) + 0.0015;
      const c = u < 0.35 ? cRoot.clone().lerp(cMid, u / 0.35) : cMid.clone().lerp(cTip, (u - 0.35) / 0.65);
      for (let j = 0; j <= radial; j++) { const a = j / radial * Math.PI * 2, o = B.clone().multiplyScalar(Math.cos(a) * r).addScaledVector(N, Math.sin(a) * r * flat);
        pos.push(p.x + o.x, p.y + o.y, p.z + o.z); col.push(c.r, c.g, c.b); uv.push(j / radial, u); }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; if (ink) m.add(new THREE.Mesh(geo, ink)); g.add(m); return m;
  };
  const surf = (th, az, lift = 0) => {
    const n = V(Math.sin(th) * Math.sin(az), Math.cos(th), Math.sin(th) * Math.cos(az));
    const p = V(n.x * R.x, n.y * R.y, n.z * R.z).multiplyScalar(1 + lift).add(C);
    const nn = V(n.x / R.x, n.y / R.y, n.z / R.z).normalize();
    const td = V(Math.cos(th) * Math.sin(az) * R.x, -Math.sin(th) * R.y, Math.cos(th) * Math.cos(az) * R.z).normalize();
    return { p, n: nn, td };
  };
  const lay = (th, az, len, w, lift, drop = 0, twist = 0) => {
    const { p, n, td } = surf(th, az, -0.04), side = new THREE.Vector3().crossVectors(td, n).normalize().multiplyScalar(twist);
    clump([p, p.clone().addScaledVector(td, len * 0.35).addScaledVector(n, 0.05).addScaledVector(side, 0.3),
      p.clone().addScaledVector(td, len * 0.7).addScaledVector(n, 0.07 + lift * 0.4).addScaledVector(side, 0.7).add(V(0, -drop * 0.4, 0)),
      p.clone().addScaledVector(td, len).addScaledVector(n, 0.06 + lift).addScaledVector(side, 1).add(V(0, -drop, 0))], w);
  };
  const front = (az) => Math.cos(az) > 0.62;

  if (underCap) { // hair tucked under a cap (cap rim ≈ y 0.32, radius ≈ 0.78): falls along the head, nothing sticks out sideways
    const inner = new THREE.MeshStandardMaterial({ color: L.hairDark, roughness: 0.7, side: THREE.DoubleSide });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.66, 0.5, 40, 1, true, Math.PI * 0.27, Math.PI * 1.46), inner); band.position.set(0, 0.12, -0.02); g.add(band); // no gap under the rim
    const ring = (r, y, az) => V(Math.sin(az) * r, y, Math.cos(az) * r * 1.02 - 0.02);
    const fall = (az, rTop, yEnd, w, flick) => clump([ring(rTop - 0.04, 0.4, az), ring(rTop, 0.22, az), ring(rTop + 0.01, (0.22 + yEnd) / 2 + 0.02, az + rr(-0.03, 0.03)), ring(rTop + flick, yEnd, az + rr(-0.06, 0.06))], w, 0.3, 16);
    // inner long layer (back and sides), then a shorter outer layer on top of it
    for (let i = 0; i < 26; i++) { const az = Math.PI + (i / 25 - 0.5) * 3.9 + rr(-0.04, 0.04), back = Math.abs(Math.cos(az)) > 0.5 && Math.cos(az) < 0;
      fall(az, 0.72, back ? rr(-0.42, -0.3) : rr(-0.22, -0.1), rr(0.2, 0.26), rr(0.06, 0.12)); }
    for (let i = 0; i < 20; i++) { const az = Math.PI + (i / 19 - 0.5) * 3.7 + rr(-0.05, 0.05);
      fall(az, 0.76, rr(-0.12, 0.05), rr(0.18, 0.24), rr(0.04, 0.09)); }
    // sideburns in front of the ears
    for (const sx of [-1, 1]) for (const k of [0, 1]) { const az = sx * (0.9 + k * 0.16);
      clump([ring(0.68, 0.38, az), ring(0.71, 0.18, az), ring(0.72, -0.02, az + sx * 0.02), ring(0.74, -0.2 + k * 0.06, az + sx * 0.04)], 0.13, 0.3, 14); }
    // bangs from under the brim, tips at the brows, a small gap in the middle
    for (const [x, sweep, tipY, w] of [[-0.44, -0.05, 0.12, 0.15], [-0.3, -0.06, 0.06, 0.17], [-0.15, -0.04, 0.02, 0.16], [0.06, 0.05, 0.05, 0.15], [0.2, 0.06, 0.0, 0.17], [0.35, 0.06, 0.07, 0.16], [0.48, 0.05, 0.13, 0.14]]) {
      const z0 = Math.sqrt(Math.max(0.05, 0.62 * 0.62 - x * x));
      clump([V(x * 0.95, 0.4, z0 - 0.04), V(x, 0.27, z0 + 0.06), V(x + sweep * 0.5, (0.27 + tipY) / 2, z0 + 0.08), V(x + sweep, tipY + rr(-0.02, 0.02), z0 + 0.07)], w, 0.3, 14);
    }
    clump([V(0.1, 0.38, 0.6), V(0.14, 0.24, 0.69), V(0.2, 0.0, 0.7), V(0.25, -0.26, 0.67)], 0.07, 0.4, 18); // one long lock to the cheek
    return g;
  }

  // inner volume (dark), open at the face
  const inner = new THREE.MeshStandardMaterial({ color: L.hairDark, roughness: 0.7, side: THREE.DoubleSide });
  if (!underCap) { const core = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.5), inner); core.scale.set(R.x * 0.95, R.y * 0.95, R.z * 0.95); core.position.copy(C); g.add(core); }
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(R.x * 0.95, 0.66, 0.75, 32, 1, true, Math.PI * 0.42, Math.PI * 1.16), inner); skirt.position.set(0, C.y - 0.37, C.z); g.add(skirt);

  // 1) dense layered clumps over the cloud (under a cap only the lower rings, which stick out below it)
  const rings = underCap ? [[1.62, 24], [1.82, 26]] : [[0.12, 7], [0.38, 13], [0.62, 18], [0.86, 22], [1.1, 24], [1.34, 24]];
  rings.forEach(([th, n], ri) => { for (let i = 0; i < n; i++) {
    const az = (i / n) * Math.PI * 2 + ri * 0.37 + rr(-0.1, 0.1); if ((th > 0.5) && front(az)) continue;
    const upper = th < 0.9;
    lay(th + rr(-0.06, 0.06), az, rr(0.3, 0.48) + (underCap ? 0.0 : ri * 0.03 + 0.12), rr(0.17, 0.26), upper ? rr(0.12, 0.3) : (underCap ? rr(0.0, 0.06) : rr(0.05, 0.16)), upper ? 0 : (underCap ? rr(0.12, 0.28) : rr(0.05, 0.2)), rr(-0.08, 0.08));
  } });
  // 2) outer jagged points on the silhouette (under a cap: flicking out below the cap edge)
  for (let i = 0; i < (underCap ? 22 : 34); i++) {
    const az = rr(0, Math.PI * 2), th = underCap ? rr(1.65, 1.95) : rr(0.5, 1.15); if (front(az)) { i--; continue; }
    const { p, n } = surf(th, az, 0.05), d = n.clone().add(V(0, th < 0.8 ? rr(0.1, 0.4) : (underCap ? rr(-1.0, -0.5) : rr(-0.45, 0.05)), 0)).normalize(), L0 = rr(0.2, 0.34);
    clump([p, p.clone().addScaledVector(d, L0 * 0.5), p.clone().addScaledVector(d, L0).add(V(rr(-0.04, 0.04), rr(-0.03, 0.05), 0))], rr(0.1, 0.15));
  }
  // 3) sides and back: long clumps over the ears and nape, down to the jaw
  for (let i = 0; i < 26; i++) {
    const az = Math.PI + (i / 25 - 0.5) * 4.2 + rr(-0.05, 0.05), out = V(Math.sin(az), 0, Math.cos(az));
    const top = surf(underCap ? 1.72 : 1.25, az, -0.02).p, y1 = rr(-0.25, -0.45) + (Math.abs(Math.cos(az)) < 0.4 ? 0.08 : 0);
    clump([top, top.clone().add(V(0, -0.25, 0)).addScaledVector(out, 0.05), V(top.x * 1.02, (top.y + y1) / 2, top.z * 1.02), V(top.x * 1.05 + out.x * rr(0.02, 0.1), y1, top.z * 1.05 + out.z * rr(0.02, 0.1))], rr(0.15, 0.22));
  }
  // 4) chunky bangs over the forehead to the brows, V gap in the middle (under a cap they start under the brim)
  for (const [az, len, w] of [[-0.9, 0.5, 0.22], [-0.66, 0.56, 0.24], [-0.42, 0.62, 0.24], [-0.2, 0.55, 0.2], [0.22, 0.58, 0.2], [0.44, 0.64, 0.24], [0.68, 0.56, 0.24], [0.92, 0.5, 0.22]]) {
    const a = underCap ? surf(1.5, az * 0.9, -0.12).p : surf(0.45, az * 0.6, -0.03).p, b = surf(underCap ? 1.72 : 0.95, az, 0.0).p;
    const tipY = (underCap ? 0.24 : 0.36) - len * (underCap ? 0.3 : 0.45) + rr(-0.03, 0.03);
    const tip = V(b.x + Math.sign(az) * 0.05, tipY, Math.max(0.64, Math.sqrt(Math.max(0, 0.42 - b.x * b.x)) + 0.06));
    clump([a, b, V((b.x + tip.x) / 2, (b.y + tipY) / 2 + 0.03, (b.z + tip.z) / 2 + 0.02), tip], w, 0.3, 20);
  }
  // 5) long thin strands over the face
  const strand = (x0, tipX, tipY, w) => clump([V(x0 * 0.5, underCap ? 0.6 : 0.95, underCap ? 0.6 : 0.3), V(x0, underCap ? 0.42 : 0.72, 0.72), V((x0 + tipX) / 2, (0.4 + tipY) / 2, 0.72), V(tipX, tipY, 0.68)], w, 0.4, 22);
  strand(0.08, 0.24, -0.3, 0.075);
  if (!underCap) { strand(-0.06, -0.12, 0.1, 0.06); strand(0.3, 0.42, 0.0, 0.065); }
  return g;
}

// Roblox-style accessory: hangs on HairAttachment (top of the head); geometry is authored from the head centre.
export const HAIR = { name: 'Hair', attachment: 'HairAttachment', offset: [0, -0.6, 0], build: (L) => makeHair(L) };
