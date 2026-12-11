// Baseball cap accessory (Roblox HatAttachment), like the main character of the user's cast sheet:
// six-panel crown with seams and stitching, a white paw logo on the front, top button, curved brim with a
// darker underside, and the adjustable strap opening at the back. Geometry in head space (head top = +0.6).
import * as THREE from 'three';
import { paw } from './textures.js';

export function makeCap(L, inkMat) {
  const g = new THREE.Group(), col = L.cap || L.hoodie, dark = L.capDark || L.hoodieDark;
  const ink = (geo, t) => { if (!inkMat) return null; const m = inkMat.clone(); m.uniforms = { thick: { value: t }, col: { value: new THREE.Color(0x07050a) } }; return new THREE.Mesh(geo, m); };
  // crown texture: panels + seams + stitches + logo. Sphere UV: u = 0.25 faces +Z (front), v = 1 at the top.
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const x = cv.getContext('2d');
  x.fillStyle = col; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 9000; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.04)'; x.fillRect(Math.random() * 1024, Math.random() * 512, 2, 2); }
  for (let k = 0; k < 6; k++) { const u = ((0.25 + 1 / 12 + k / 6) % 1) * 1024; // seams between panels (front seam split around the logo)
    x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 4; x.beginPath(); x.moveTo(u, 0); x.lineTo(u, 512); x.stroke();
    x.setLineDash([8, 6]); x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 2; for (const d of [-9, 9]) { x.beginPath(); x.moveTo(u + d, 30); x.lineTo(u + d, 512); x.stroke(); } x.setLineDash([]); }
  x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 470, 1024, 42); // sweatband shadow at the rim
  // back opening: an arch above the strap (u = 0.75 faces the back)
  x.fillStyle = dark; x.beginPath(); x.ellipse(768, 512, 70, 92, 0, Math.PI, 0); x.fill(); x.strokeStyle = 'rgba(255,255,255,0.35)'; x.setLineDash([8, 6]); x.lineWidth = 2; x.beginPath(); x.ellipse(768, 512, 82, 104, 0, Math.PI, 0); x.stroke(); x.setLineDash([]);
  if (!L.capLogo || L.capLogo === 'paw') paw(x, 256, 360, 50, '#ffffff', '#0d3a16'); // logo on the front panel (supporting caps: 'none' or capText)
  else if (L.capText) { x.font = '900 70px Arial Black, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 10; x.strokeText(L.capText, 256, 360); x.fillStyle = L.capTextColor || '#ffffff'; x.fillText(L.capText, 256, 360); } // logo on the front panel
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const crownGeo = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const crown = new THREE.Mesh(crownGeo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }));
  crown.scale.set(0.78, 0.56, 0.8); crown.position.set(0, 0.32, -0.02); g.add(crown);
  const o1 = ink(crownGeo, 0.03); if (o1) crown.add(o1);
  // inner lining so the open bottom never shows the sky through the cap
  const lining = new THREE.Mesh(crownGeo, new THREE.MeshStandardMaterial({ color: dark, side: THREE.BackSide, roughness: 0.9 })); lining.scale.copy(crown.scale).multiplyScalar(0.985); lining.position.copy(crown.position); g.add(lining);
  // top button
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })); btn.scale.y = 0.55; btn.position.set(0, 0.88, -0.02); g.add(btn);
  // brim: a curved surface in front (edges bend down), thick via two layers
  const brimGeo = (() => {
    const nA = 28, nR = 8, pos = [], uv = [], idx = [], a0 = -1.15, a1 = 1.15, r0 = 0.74, r1 = 1.14;
    for (let i = 0; i <= nA; i++) for (let j = 0; j <= nR; j++) {
      const a = a0 + (a1 - a0) * i / nA, r = r0 + (r1 - r0) * j / nR, e = Math.sin(a) ** 2;
      const rz = r * (1 - 0.32 * e); // narrower toward the sides
      pos.push(Math.sin(a) * rz * 0.95, -0.09 * e * (r - r0) / (r1 - r0) * 1.6 - 0.05 * (r - r0), Math.cos(a) * rz); uv.push(i / nA, j / nR);
    }
    for (let i = 0; i < nA; i++) for (let j = 0; j < nR; j++) { const a = i * (nR + 1) + j, b = a + nR + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
  })();
  const brimTop = new THREE.Mesh(brimGeo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, side: THREE.FrontSide }));
  const brimBot = new THREE.Mesh(brimGeo, new THREE.MeshStandardMaterial({ color: dark, roughness: 0.85, side: THREE.BackSide }));
  for (const b of [brimTop, brimBot]) { b.position.set(0, 0.33, 0.02); b.rotation.x = 0.1; g.add(b); }
  brimBot.position.y -= 0.035;
  // brim edge (thickness + ink) and stitch rows
  const edgePts = []; for (let i = 0; i <= 40; i++) { const a = -1.15 + 2.3 * i / 40, e = Math.sin(a) ** 2, rz = 1.14 * (1 - 0.32 * e); edgePts.push(new THREE.Vector3(Math.sin(a) * rz * 0.95, -0.09 * e * 1.6 - 0.05 * 0.4, Math.cos(a) * rz)); }
  const edge = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edgePts), 60, 0.022, 6), new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 }));
  edge.position.copy(brimTop.position).add(new THREE.Vector3(0, -0.018, 0)); edge.rotation.x = 0.1; g.add(edge);
  const eo = ink(edge.geometry, 0.012); if (eo) edge.add(eo);
  // back strap opening + strap
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.03), new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 })); strap.position.set(0, 0.36, -0.8); g.add(strap);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.035), new THREE.MeshStandardMaterial({ color: '#c3c6cb', metalness: 0.85, roughness: 0.3 })); buckle.position.set(0.06, 0.36, -0.805); g.add(buckle);
  // worn level so the rim meets the hair evenly all round
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export const CAP = { name: 'Cap', attachment: 'HatAttachment', offset: [0, -0.6, 0], build: (L) => makeCap(L) };
