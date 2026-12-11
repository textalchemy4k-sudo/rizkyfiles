// Roblox R6 character built in code: exact R6 proportions (studs), one skinned body mesh with a bone rig
// ("bendy R6": elbows, knees and a waist so limbs can bend), classic-template clothing textures, a rounded
// cylinder head with a live doodle face, and rigid accessories (hair, hood, backpack, shoes...) on bones.
// Faces +Z. Character's left = +X.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { REG, uvRect, paintShirt, paintPants, paw } from './textures.js';
import { makeHair, HAIR } from './hair.js';
import { makeCap, CAP } from './cap.js';
import { makePartHair, makeHeadband } from './hair_part.js';
import { attachAccessory } from './accessory.js';
import { BODY as P } from './body.js';
import { Face, attachTint } from '../face.js';
import { SubtleFace } from '../face_subtle.js';

export const RIZKY = {
  name: 'Rizky', skin: '#e7b88a', hoodie: '#2fb04c', hoodieDark: '#1c7434', hoodieLight: '#7fdc5a', tee: '#f4f2ee',
  pants: '#1d1a1c', sock: '#f6f6f2', sockStripe: '#2fb04c', shoe: '#2fb04c', shoeCap: '#f4f4f0', sole: '#f2f2ee',
  hair: '#141417', hairDark: '#08080a', hairTip: '#2e2e36', hairSheen: '#6a6872', cap: '#2fb04c', capDark: '#17642c', wearCap: true, headband: null, pack: '#1b1b1f', chest: 'SATWAFILES', outline: true,
};

// ---- bones: [name, parent, position relative to parent] (bind pose = R6 rest pose, arms down)
const BONES = [
  ['Root', null, [0, 0, 0]],
  ['Torso', 'Root', [0, P.legH, 0]],          // pelvis / waist (classic R6: y 2)
  ['Chest', 'Torso', [0, 1, 0]],              // world y 3
  ['Head', 'Chest', [0, 1, 0]],               // neck, world y 4
  ['RightShoulder', 'Chest', [-P.armX, 0.5, 0]],
  ['RightElbow', 'RightShoulder', [0, -0.6, 0]],
  ['RightHand', 'RightElbow', [0, -0.7, 0]],  // grip point, world y 2.2
  ['LeftShoulder', 'Chest', [P.armX, 0.5, 0]],
  ['LeftElbow', 'LeftShoulder', [0, -0.6, 0]],
  ['LeftHand', 'LeftElbow', [0, -0.7, 0]],
  ['RightHip', 'Torso', [-0.5, 0, 0]],        // world (-0.5, 2)
  ['RightKnee', 'RightHip', [0, -P.legH / 2, 0]],
  ['RightFoot', 'RightKnee', [0, -(P.legH / 2 - 0.25), 0]], // world y 0.25
  ['LeftHip', 'Torso', [0.5, 0, 0]],
  ['LeftKnee', 'LeftHip', [0, -P.legH / 2, 0]],
  ['LeftFoot', 'LeftKnee', [0, -(P.legH / 2 - 0.25), 0]],
];
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// subdivided box with bevelled edges, UVs remapped to template regions, per-vertex skin weights
function part(size, center, segs, regions, weightFn, boneIndex) {
  const [w, h, d] = size, g = new THREE.BoxGeometry(w, h, d, ...segs), r = 0.07;
  const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
  const faceKey = (n) => n.x > 0.5 ? 'left' : n.x < -0.5 ? 'right' : n.y > 0.5 ? 'top' : n.y < -0.5 ? 'bottom' : n.z > 0.5 ? 'front' : 'back';
  const skinI = [], skinW = [], hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r, n = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i); n.fromBufferAttribute(nor, i);
    // UV into the template region of this face (images are as seen from outside; v grows downward)
    const [u0, v0, uw, vh] = uvRect(regions[faceKey(n)]);
    uv.setXY(i, u0 + uv.getX(i) * uw, v0 + (1 - uv.getY(i)) * vh);
    // bevel: push toward the inner box + radius
    const q = new THREE.Vector3(Math.max(-hw, Math.min(hw, p.x)), Math.max(-hh, Math.min(hh, p.y)), Math.max(-hd, Math.min(hd, p.z)));
    const dir = p.clone().sub(q); if (dir.lengthSq() > 1e-9) { dir.normalize(); p.copy(q).addScaledVector(dir, r); nor.setXYZ(i, dir.x, dir.y, dir.z); }
    p.add(new THREE.Vector3(...center)); pos.setXYZ(i, p.x, p.y, p.z);
    const ws = weightFn(p); // [[boneName, w], ...]
    const idx = [0, 0, 0, 0], wt = [0, 0, 0, 0]; ws.slice(0, 4).forEach(([b, wv], k) => { idx[k] = boneIndex[b]; wt[k] = wv; });
    skinI.push(...idx); skinW.push(...wt);
  }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinW, 4));
  return g;
}

function outlineFor(mesh, thick) { // inverted hull that follows skinning
  const m = new THREE.MeshBasicMaterial({ color: 0x0b0710, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${thick.toFixed(3)};`); };
  const o = mesh.isSkinnedMesh ? new THREE.SkinnedMesh(mesh.geometry, m) : new THREE.Mesh(mesh.geometry, m);
  if (mesh.isSkinnedMesh) o.bind(mesh.skeleton, mesh.bindMatrix);
  o.userData.noExport = true; o.frustumCulled = false; return o;
}
const inkFor = (thick) => new THREE.ShaderMaterial({
  uniforms: { thick: { value: thick }, col: { value: new THREE.Color(0x0b0710) } },
  vertexShader: 'uniform float thick; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * thick, 1.0); }',
  fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col, 1.0); }', side: THREE.BackSide,
});

export class R6 {
  constructor(L = RIZKY) {
    this.look = L;
    this.root = new THREE.Group(); this.root.name = L.name;
    // ---- skeleton ----
    this.bones = {}; const list = [];
    for (const [name, parent, p] of BONES) { const b = new THREE.Bone(); b.name = name; b.position.set(...p); (parent ? this.bones[parent] : this.root).add(b); this.bones[name] = b; list.push(b); }
    const bi = Object.fromEntries(list.map((b, i) => [b.name, i]));
    this.root.updateMatrixWorld(true);
    // ---- body mesh ----
    const shirt = paintShirt(L), pants = paintPants(L); this.textures = { shirt, pants };
    const fabric = (t) => new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normal, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.88, metalness: 0 });
    const d = P.legH - 2; // everything above the legs moves up by this
    const torsoW = (p) => { const c = sstep(2.55 + d, 3.45 + d, p.y); return [['Chest', c], ['Torso', 1 - c]]; };
    const armW = (side) => (p) => { const lo = 1 - sstep(2.65 + d, 3.15 + d, p.y); return [[side + 'Elbow', lo], [side + 'Shoulder', 1 - lo]]; };
    const legW = (side) => (p) => { const lo = 1 - sstep(P.legH / 2 - 0.25, P.legH / 2 + 0.25, p.y); return [[side + 'Knee', lo], [side + 'Hip', 1 - lo]]; };
    const geos = [
      part([2, 2, 1], [0, 3 + d, 0], [6, 10, 3], REG.torso, torsoW, bi),
      part([P.armW, 2, P.armW], [-P.armX, 3 + d, 0], [3, 16, 3], REG.rightLimb, armW('Right'), bi),
      part([P.armW, 2, P.armW], [P.armX, 3 + d, 0], [3, 16, 3], REG.leftLimb, armW('Left'), bi),
      part([P.legW, P.legH, P.legW], [-0.5, P.legH / 2, 0], [3, 16, 3], REG.rightLimb, legW('Right'), bi),
      part([P.legW, P.legH, P.legW], [0.5, P.legH / 2, 0], [3, 16, 3], REG.leftLimb, legW('Left'), bi),
    ];
    // groups: torso + arms use the shirt, legs use the pants
    const merged = mergeGeometries(geos, true);
    merged.groups.forEach((gr, i) => { gr.materialIndex = i < 3 ? 0 : 1; });
    this.body = new THREE.SkinnedMesh(merged, [fabric(shirt), fabric(pants)]); this.body.name = 'Body';
    this.body.castShadow = this.body.receiveShadow = true; this.body.frustumCulled = false;
    this.root.add(this.body); this.body.bind(new THREE.Skeleton(list));
    if (L.outline) this.root.add(outlineFor(this.body, 0.035));
    this.buildHead(); this.buildAccessories();
  }

  std(color, extra = {}) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7 }, extra)); }
  add(bone, mesh, pos, rot, ink = 0.03) {
    mesh.position.set(...pos); if (rot) mesh.rotation.set(...rot); mesh.castShadow = mesh.receiveShadow = true;
    if (ink && this.look.outline) { const o = new THREE.Mesh(mesh.geometry, inkFor(ink)); o.userData.noExport = true; mesh.add(o); }
    this.bones[bone].add(mesh); return mesh;
  }

  buildHead() {
    const L = this.look, h = new THREE.Group(); h.name = 'HeadGroup'; h.position.set(0, 0.6 * P.head, 0); h.scale.setScalar(P.head); this.bones.Head.add(h); this.headGroup = h;
    // classic Roblox head: a cylinder with rounded top and bottom edges (radius 0.6, height 1.2)
    const R = 0.6, H = 0.6, e = 0.24, pts = [new THREE.Vector2(0, -H)];
    for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * Math.PI / 2; pts.push(new THREE.Vector2(R - e + Math.cos(a) * e, -H + e + Math.sin(a) * e)); }
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; pts.push(new THREE.Vector2(R - e + Math.cos(a) * e, H - e + Math.sin(a) * e)); }
    pts.push(new THREE.Vector2(0, H));
    const head = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), this.std(L.skin, { roughness: 0.5, emissive: '#5a2414', emissiveIntensity: 0.12 })); // faint warm glow = cheap skin subsurface head.name = 'Head';
    head.castShadow = head.receiveShadow = true; h.add(head);
    if (L.outline) { const o = new THREE.Mesh(head.geometry, inkFor(0.03)); o.userData.noExport = true; head.add(o); }
    // face decal wrapped on the front of the cylinder
    // house face style: Rizky's own anime face + the 40 anime expressions + the UGC sheet expressions (face.js); 'subtle' = face_subtle.js
    this.face = L.faceStyle !== 'subtle' ? new Face({ scratch: true }) : new SubtleFace(Object.assign({ skin: L.skin, mark: 'scratch', iris: '#3b2618' }, L.face || {}));
    const fm = new THREE.MeshStandardMaterial({ map: this.face.tex, transparent: true, roughness: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const face = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.004, R + 0.004, 1.0, 32, 1, true, -1.0, 2.0), fm); face.name = 'Face'; face.position.y = -0.04; h.add(face);
    // neck (skin) so the head never floats when it turns
    this.updateTint = attachTint(h);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.3, 16), this.std(L.skin)); neck.position.y = -0.62; h.add(neck);
    // Roblox-style accessories: hair on HairAttachment (only the part below the cap when a cap is worn), cap on HatAttachment
    const ink = (t) => (L.outline ? inkFor(t) : null);
    if (L.noHair) {} else if (L.wearCap) this.hair = attachAccessory(this, Object.assign({}, HAIR, { build: (look) => makeHair(look, ink(0.03), { underCap: true }) }));
    else this.hair = attachAccessory(this, Object.assign({}, HAIR, { build: (look) => makePartHair(look, ink(0.03)) })); // centre-part hair (ref/hair_ref5_headband.jpg)
    if (L.headband && !L.wearCap) this.headband = attachAccessory(this, { name: 'Headband', attachment: 'HairAttachment', offset: [0, -0.6, 0], build: (look) => makeHeadband(look, ink(0.03)) });
    if (L.wearCap) this.cap = attachAccessory(this, Object.assign({}, CAP, { build: (look) => makeCap(look, look.outline ? inkFor(0.03) : null) }));
  }

  buildAccessories() {
    const L = this.look, rb = (w, hh, d, r = 0.08, s = 3) => new RoundedBoxGeometry(w, hh, d, s, r);
    const fab = (c) => this.std(c, { roughness: 0.9 }), metal = this.std('#c3c6cb', { metalness: 0.85, roughness: 0.3 });
    // hood rolled around the back of the neck
    const hood = this.add('Chest', new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.15, 14, 40, Math.PI * 1.3), fab(L.hoodie)), [0, 1.0, -0.06], [-Math.PI / 2 + 0.35, 0, -Math.PI * 0.15]); hood.scale.set(1.12, 1.0, 1.0); // hood round the back and sides of the neck; its front ends dip into the chest
    this.add('Chest', new THREE.Mesh(rb(1.32, 0.55, 0.36, 0.15), fab(L.hoodieDark)), [0, 0.9, -0.64], [0.3, 0, 0]);
    // 3D drawstrings with metal aglets
    for (const sx of [-1, 1]) {
      const cord = this.add('Chest', new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 6), this.std('#f8f8f4', { roughness: 0.8 })), [sx * 0.2, 0.68, 0.54], null, 0.012);
      this.add('Chest', new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.12, 8), metal), [sx * 0.2, 0.38, 0.54], null, 0.01);
    }
    // backpack: body, front pocket, side pockets, zip pulls, straps with buckles
    const pack = this.add('Chest', new THREE.Mesh(rb(1.6, 1.75, 0.6, 0.2), this.std(L.pack, { roughness: 0.6 })), [0, 0.05, -0.82]); pack.name = 'Backpack';
    const pm = this.std('#25252b', { roughness: 0.6 });
    const pocket = new THREE.Mesh(rb(1.15, 0.65, 0.24, 0.1), pm); pocket.position.set(0, -0.4, -0.36); pack.add(pocket);
    for (const sx of [-1, 1]) { const sp = new THREE.Mesh(rb(0.2, 0.8, 0.5, 0.08), pm); sp.position.set(sx * 0.86, -0.35, 0); pack.add(sp); }
    for (const x of [-0.25, 0.25]) { const z = new THREE.Mesh(rb(0.06, 0.18, 0.04, 0.02), metal); z.position.set(x, -0.1, -0.5); pack.add(z); }
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 6, 16, Math.PI), pm); loop.position.set(0, 0.88, 0); pack.add(loop);
    for (const sx of [-1, 1]) {
      this.add('Chest', new THREE.Mesh(rb(0.26, 2.0, 0.1, 0.04), this.std(L.pack, { roughness: 0.5 })), [sx * 0.84, 0.1, 0.55], null, 0.02);
      this.add('Chest', new THREE.Mesh(rb(0.36, 0.2, 0.07, 0.03), metal), [sx * 0.84, 0.38, 0.62], null, 0.012);
      this.add('Chest', new THREE.Mesh(rb(0.28, 0.1, 1.12, 0.04), this.std(L.pack, { roughness: 0.5 })), [sx * 0.84, 1.03, 0.0], null, 0.02); // strap lying over the shoulder
    }
    // cargo pocket flaps with some depth on the outer thigh
    for (const [side, sx] of [['Right', -1], ['Left', 1]]) {
      this.add(side + 'Hip', new THREE.Mesh(rb(0.08, 0.5, 0.52, 0.03), this.std('#26222a', { roughness: 0.85 })), [sx * (P.legW / 2 + 0.04), -0.62 * P.legH / 2, 0], null, 0.015);
      this.add(side + 'Hip', new THREE.Mesh(rb(0.1, 0.14, 0.56, 0.03), this.std('#131216', { roughness: 0.85 })), [sx * (P.legW / 2 + 0.07), -0.34 * P.legH / 2, 0], null, 0.015);
    }
    // high-top sneakers on the foot bones
    const pawTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); paw(x, 64, 70, 15, '#ffffff', '#123f12'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    for (const [side] of [['Right'], ['Left']]) {
      const f = side + 'Foot';
      const upper = this.add(f, new THREE.Mesh(rb(1.08, 0.46, 1.22, 0.16), this.std(L.shoe, { roughness: 0.55 })), [0, -0.02, 0.08]); upper.name = side + 'Shoe';
      this.add(f, new THREE.Mesh(rb(1.06, 0.26, 0.48, 0.12), this.std(L.shoeCap, { roughness: 0.45 })), [0, -0.1, 0.5], null, 0.02);           // toe cap
      this.add(f, new THREE.Mesh(rb(1.14, 0.14, 1.32, 0.06), this.std(L.sole, { roughness: 0.75 })), [0, -0.27, 0.08], null, 0.02);             // sole
      this.add(f, new THREE.Mesh(rb(1.12, 0.05, 1.3, 0.02), this.std('#9aa09a', { roughness: 0.9 })), [0, -0.33, 0.08], null, 0);              // tread
      this.add(f, new THREE.Mesh(rb(1.08, 0.14, 1.08, 0.06), this.std(L.shoe, { roughness: 0.55 })), [0, 0.24, -0.02], null, 0.02);            // ankle collar
      this.add(f, new THREE.Mesh(rb(0.46, 0.34, 0.1, 0.04), this.std(L.shoe, { roughness: 0.6 })), [0, 0.22, 0.52], [-0.35, 0, 0], 0.015);       // tongue
      for (let i = 0; i < 3; i++) this.add(f, new THREE.Mesh(rb(0.56, 0.06, 0.1, 0.03), this.std('#ffffff', { roughness: 0.7 })), [0, 0.18 - i * 0.09, 0.58 + i * 0.04], [-0.4, 0, 0], 0.008); // laces
      for (const sx of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), new THREE.MeshStandardMaterial({ map: pawTex, transparent: true, roughness: 0.6 })); d.position.set(sx * 0.545, 0.0, -0.05); d.rotation.y = sx * Math.PI / 2; this.bones[f].add(d); }
    }
  }

  // pose by name -> euler (radians); used for quick posing outside clips
  setPose(p) { for (const [k, v] of Object.entries(p)) if (this.bones[k]) this.bones[k].rotation.set(...v); }
  setFace(st) { this.face.draw(st); this.updateTint(this.face); }
}
