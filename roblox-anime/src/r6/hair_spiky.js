// Spiky anime hair accessory (reference: ref/hair_ref2.jpg): chunky, pointed, flattened locks laid in rings
// around a scalp ellipsoid — swept down at the nape, out at the sides, up and out on top, a messy crown,
// and heavy pointed bangs that hang over the forehead to the eyes. Attached to the head (HeadGroup), units = studs.
// Vertex colours run dark at the root to a soft grey sheen at the tip.
import * as THREE from 'three';

export function makeSpikyHair(L, inkMat) {
  const g = new THREE.Group();
  const cRoot = new THREE.Color(L.hairDark), cMid = new THREE.Color(L.hair), cTip = new THREE.Color(L.hairTip);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.05 });
  const ink = inkMat ? inkMat.clone() : null; if (ink) ink.uniforms = { thick: { value: 0.014 }, col: { value: new THREE.Color(0x050507) } };
  const C = new THREE.Vector3(0, 0.2, -0.04), R = new THREE.Vector3(0.7, 0.56, 0.69);
  let seed = 31; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
  const cache = {};
  const spikeGeo = (curl) => { // flattened pointed lock, bent toward local +Z (its "outward" side)
    const k = curl.toFixed(2); if (cache[k]) return cache[k];
    const geo = new THREE.ConeGeometry(1, 1, 7, 8); geo.translate(0, 0.5, 0);
    const pos = geo.attributes.position, col = [];
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i), f = 1 + 0.25 * Math.sin(Math.min(1, y / 0.45) * Math.PI); // a bit fuller near the root
      pos.setXYZ(i, pos.getX(i) * f, y, pos.getZ(i) * f * 0.42 + curl * y * y);
      const c = y < 0.35 ? cRoot.clone().lerp(cMid, y / 0.35) : cMid.clone().lerp(cTip, (y - 0.35) / 0.65); col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); return (cache[k] = geo);
  };
  const spike = (pos, dir, out, len, wid, curl = 0.12) => {
    const m = new THREE.Mesh(spikeGeo(curl), mat); m.position.copy(pos);
    const d = dir.clone().normalize(), q = new THREE.Quaternion().setFromUnitVectors(UP, d); m.quaternion.copy(q);
    const zA = V(0, 0, 1).applyQuaternion(q), o = out.clone().sub(d.clone().multiplyScalar(out.dot(d))); if (o.lengthSq() > 1e-6) { o.normalize(); m.rotateY(Math.atan2(new THREE.Vector3().crossVectors(zA, o).dot(d), zA.dot(o))); }
    m.scale.set(wid, len, wid); m.castShadow = true; if (ink) m.add(new THREE.Mesh(m.geometry, ink)); g.add(m); return m;
  };
  const surf = (th, az, lift = 0) => { // point, outward normal, downward tangent on the scalp (az = 0 faces +Z)
    const n = V(Math.sin(th) * Math.sin(az), Math.cos(th), Math.sin(th) * Math.cos(az));
    const p = V(n.x * R.x, n.y * R.y, n.z * R.z).multiplyScalar(1 + lift).add(C);
    const nn = V(n.x / R.x, n.y / R.y, n.z / R.z).normalize();
    const td = V(Math.cos(th) * Math.sin(az) * R.x, -Math.sin(th) * R.y, Math.cos(th) * Math.cos(az) * R.z).normalize();
    return { p, n: nn, td };
  };
  const front = (az, w = 0.62) => Math.cos(az) > Math.cos(w * Math.PI / 2 + 0.25);
  // scalp mass
  const capMat = new THREE.MeshStandardMaterial({ color: L.hairDark, roughness: 0.6 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), capMat); cap.scale.copy(R); cap.position.copy(C); g.add(cap);
  const nape = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), capMat); nape.scale.set(0.66, 0.42, 0.3); nape.position.set(0, -0.02, -0.46); g.add(nape);
  // 1) nape + back: chunks pointing down and a little out
  for (let i = 0; i < 9; i++) { const az = Math.PI + (i / 8 - 0.5) * 2.4, s = surf(1.45 + rnd() * 0.15, az);
    spike(s.p.addScaledVector(s.n, -0.06), s.td.clone().addScaledVector(s.n, 0.25 + rnd() * 0.15), s.n, 0.55 + rnd() * 0.15, 0.3 + rnd() * 0.06, 0.1); }
  // 2) sides: chunks over the ears, pointing down/out, tips flicking out
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const az = sx * (1.05 + i * 0.22), s = surf(1.2 + rnd() * 0.1, az);
    spike(s.p.addScaledVector(s.n, -0.05), s.td.clone().addScaledVector(s.n, 0.45 + rnd() * 0.2), s.n, 0.55 + rnd() * 0.15, 0.3, 0.16); }
  // 3) mid ring: outward spikes all around except the face
  for (let i = 0; i < 16; i++) { const az = (i / 16) * Math.PI * 2 + 0.1; if (front(az)) continue; const s = surf(0.9 + rnd() * 0.12, az);
    spike(s.p.addScaledVector(s.n, -0.08), s.td.clone().multiplyScalar(1.2).add(s.n.clone().multiplyScalar(0.55)), s.n.clone().add(UP), 0.48 + rnd() * 0.16, 0.32 + rnd() * 0.06, 0.14); }
  // 4) upper ring: spikes up and out (the messy, rounded spiky silhouette)
  for (let i = 0; i < 14; i++) { const az = (i / 14) * Math.PI * 2 + 0.25, s = surf(0.55 + rnd() * 0.1, az);
    const dir = s.n.clone().add(V(0, 0.1 + rnd() * 0.2, 0)).addScaledVector(s.td, 0.15 + rnd() * 0.3);
    spike(s.p.addScaledVector(s.n, -0.08), dir, front(az) ? V(0, 0, 1) : s.n, 0.36 + rnd() * 0.18, 0.3 + rnd() * 0.06, 0.1); }
  // 5) crown: a few spikes standing up and leaning back
  for (let i = 0; i < 6; i++) { const az = Math.PI * 0.6 + (i / 5) * Math.PI * 0.8 + (rnd() - 0.5) * 0.3, s = surf(0.22, az);
    spike(s.p.addScaledVector(s.n, -0.06), UP.clone().addScaledVector(s.n, 0.9).add(V(0, 0, -0.35)), V(0, 0, -1), 0.3 + rnd() * 0.14, 0.26, 0.06); }
  // 6) bangs: heavy pointed chunks from the hairline over the forehead, tips around the eyes; one between the eyes
  const bangs = [[-0.5, 0.42, -0.35], [-0.34, 0.5, -0.22], [-0.17, 0.56, -0.12], [0.0, 0.66, 0.0], [0.17, 0.54, 0.1], [0.34, 0.5, 0.22], [0.5, 0.42, 0.35]];
  for (const [x, len, lean] of bangs) {
    const bx = x * 1.1, bz = 0.55 - Math.abs(x) * 0.25; // base just above the front edge of the head, outside the cylinder
    spike(V(bx, 0.7 + rnd() * 0.1, bz - rnd() * 0.06), V(lean + (rnd() - 0.5) * 0.08, -1, 0.22), V(0, 0.2, 1), len + 0.16 + rnd() * 0.06, 0.27 + rnd() * 0.04, 0.05);
  }
  // fill behind the bangs so no skin shows above them
  for (let i = 0; i < 5; i++) { const x = -0.4 + i * 0.2, az = Math.asin(x / R.x), s = surf(0.5, az, 0.02); spike(V(x * 1.1, 0.82 + rnd() * 0.06, 0.36), V(x * 0.4, -1, 0.45), V(0, 0.3, 1), 0.6, 0.36, 0.08); }
  // 7) side locks in front of the ears, down to the cheeks
  for (const sx of [-1, 1]) { const s = surf(0.95, sx * 0.98, 0.02); spike(s.p, V(sx * 0.18, -1, 0.12), V(sx, 0.2, 0.4), 0.62, 0.26, 0.08); }
  return g;
}
