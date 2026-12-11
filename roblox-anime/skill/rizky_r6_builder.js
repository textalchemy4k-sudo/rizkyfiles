// ---- makeCharR6: the satwafiles main character (Rizky) for the story-reels engine ----
// Same rig contract as the engine's makeChar (root, body, legs[2], arms[2], headPivot, legLen, armLen, headY,
// face(expr, blink, o), setLook(op, ghost)), so every pose, walk, sit and held prop in the engine works unchanged.
// Look: R6 proportions tuned for the main character (BODY), classic-template hoodie/shorts textures, cylinder head
// scaled up, green paw cap on top with black hair tucked under it, hood ring, backpack, green high-tops, and the
// 40-face anime expression set (engine face names are mapped onto it).
window.makeCharR6 = function makeCharR6(cfg0, env) {
  const { THREE, scene, roundedBoxGeo } = env;
  const sup = !!(cfg0.r6 && cfg0.r6.outfit);   // a supporting character: its own outfit/hat/hair instead of Rizky's design
  const L = Object.assign({}, R6_LOOK, sup ? { wearCap: false, backpack: false, scratch: false } : { backpack: true, scratch: true }, cfg0.r6 || {}), P = Object.assign({}, R6_BODY, sup ? { head: 1.2, armW: 0.92, armX: 1.47, legH: 2.1 } : {}, cfg0.body || {});
  if (sup && L.hair && typeof L.hair === 'object') { const hc = new THREE.Color(L.hair.color || '#222'); L.hairStyle = L.hair.style || 'tuck'; L.hair = '#' + hc.getHexString(); L.hairDark = '#' + hc.clone().multiplyScalar(0.45).getHexString(); L.hairTip = '#' + hc.clone().lerp(new THREE.Color('#ffffff'), 0.18).getHexString(); }
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); scene.add(root);
  const allMats = [], meshes = [];
  const keep = (m) => { allMats.push(m); return m; };
  const std = (color, extra) => keep(new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6, metalness: 0 }, extra || {})));
  const legLen = P.legH, torsoH = 2, shoulderY = legLen + torsoH, armLen = 2, d = legLen - 2;
  const add = (parent, mesh, pos, rot) => { mesh.position.set(...pos); if (rot) mesh.rotation.set(...rot); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); meshes.push(mesh); return mesh; };
  const rb = (w, h, dd, r) => roundedBoxGeo(w, h, dd, r != null ? r : Math.min(0.12, Math.min(w, h, dd) * 0.2));

  // ---- clothing textures (classic Roblox template layout) and template-mapped body blocks ----
  const shirt = sup ? R6OUTFIT.paintShirt(L) : R6TEX.paintShirt(L), pants = sup ? R6OUTFIT.paintPants(L) : R6TEX.paintPants(L);
  const fabric = (t) => keep(new THREE.MeshStandardMaterial(Object.assign({ map: t.map, roughness: 0.85 }, t.normal ? { normalMap: t.normal, normalScale: new THREE.Vector2(0.8, 0.8) } : {})));
  const O = L.outfit || {}, shoeC = sup ? (O.shoes || '#26262c') : L.shoe, toeC = sup ? (O.toe || O.sole || '#f2f2f2') : L.shoeCap, soleC = sup ? (O.sole || '#f2f2f2') : L.sole;
  const shirtM = fabric(shirt), pantsM = fabric(pants);
  const block = (size, regions, mat) => { // bevelled box whose faces use the template regions
    const [w, h, dd] = size, g = new THREE.BoxGeometry(w, h, dd, 3, 8, 3), r = 0.07, pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
    const key = (n) => n.x > 0.5 ? 'left' : n.x < -0.5 ? 'right' : n.y > 0.5 ? 'top' : n.y < -0.5 ? 'bottom' : n.z > 0.5 ? 'front' : 'back';
    const hw = w / 2 - r, hh = h / 2 - r, hd = dd / 2 - r, n = new THREE.Vector3(), p = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i); n.fromBufferAttribute(nor, i);
      const [u0, v0, uw, vh] = R6TEX.uvRect(regions[key(n)]); uv.setXY(i, u0 + uv.getX(i) * uw, v0 + (1 - uv.getY(i)) * vh);
      const q = new THREE.Vector3(Math.max(-hw, Math.min(hw, p.x)), Math.max(-hh, Math.min(hh, p.y)), Math.max(-hd, Math.min(hd, p.z)));
      const dir = p.clone().sub(q); if (dir.lengthSq() > 1e-9) { dir.normalize(); p.copy(q).addScaledVector(dir, r); nor.setXYZ(i, dir.x, dir.y, dir.z); }
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    return new THREE.Mesh(g, mat);
  };
  // legs: pivot at the hip; shorts/knee/sock come from the pants template; sneakers are their own parts
  const legs = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * 0.5, legLen, 0); body.add(p);
    add(p, block([P.legW, legLen, P.legW], s < 0 ? R6TEX.REG.rightLimb : R6TEX.REG.leftLimb, pantsM), [0, -legLen / 2, 0]);
    if (!sup || O.cargo) { add(p, new THREE.Mesh(rb(0.08, 0.5, 0.52, 0.03), std('#26222a', { roughness: 0.85 })), [s * (P.legW / 2 + 0.04), -0.62 * legLen / 2, 0]);   // cargo pocket
    add(p, new THREE.Mesh(rb(0.1, 0.14, 0.56, 0.03), std('#131216', { roughness: 0.85 })), [s * (P.legW / 2 + 0.07), -0.34 * legLen / 2, 0]); }  // pocket flap
    const f = new THREE.Group(); f.position.set(0, -legLen + 0.25, 0); p.add(f);
    add(f, new THREE.Mesh(rb(1.08, 0.46, 1.22, 0.16), std(shoeC, { roughness: 0.55 })), [0, -0.02, 0.08]);
    add(f, new THREE.Mesh(rb(1.06, 0.26, 0.48, 0.12), std(toeC, { roughness: 0.45 })), [0, -0.1, 0.5]);
    add(f, new THREE.Mesh(rb(1.14, 0.14, 1.32, 0.06), std(soleC, { roughness: 0.75 })), [0, -0.27, 0.08]);
    if (!sup || O.hightops) { add(f, new THREE.Mesh(rb(1.08, 0.14, 1.08, 0.06), std(shoeC, { roughness: 0.55 })), [0, 0.24, -0.02]);
    add(f, new THREE.Mesh(rb(0.46, 0.34, 0.1, 0.04), std(shoeC, { roughness: 0.6 })), [0, 0.22, 0.52], [-0.35, 0, 0]); }
    for (let i = 0; i < 3; i++) add(f, new THREE.Mesh(rb(0.56, 0.06, 0.1, 0.03), std('#ffffff', { roughness: 0.7 })), [0, 0.18 - i * 0.09, 0.58 + i * 0.04], [-0.4, 0, 0]);
    return p;
  });
  // torso (hoodie front with paw + SATWAFILES), hood ring round the neck
  add(body, block([2, torsoH, 1], R6TEX.REG.torso, shirtM), [0, legLen + torsoH / 2, 0]);
  const hoodie = !sup || O.design === 'hoodie';
  if (hoodie) add(body, new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.15, 14, 40, Math.PI * 1.3), std(sup ? O.torso : L.hoodie, { roughness: 0.9 })), [0, shoulderY, -0.06], [-Math.PI / 2 + 0.35, 0, -Math.PI * 0.15]).scale.set(1.12, 1, 1);
  if (hoodie) add(body, new THREE.Mesh(rb(1.32, 0.55, 0.36, 0.15), std(sup ? O.torso : L.hoodieDark, { roughness: 0.9 })), [0, shoulderY - 0.1, -0.64], [0.3, 0, 0]);
  // drawstrings with metal tips
  const metal = std('#c3c6cb', { metalness: 0.85, roughness: 0.3 });
  if (!sup) for (const sx of [-1, 1]) { add(body, new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 6), std('#f8f8f4', { roughness: 0.8 })), [sx * 0.2, shoulderY - 0.32, 0.54]);
    add(body, new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.12, 8), metal), [sx * 0.2, shoulderY - 0.62, 0.54]); }
  // arms: pivot at the shoulder
  const arms = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * P.armX, shoulderY, 0); body.add(p); // engine convention: arm pivot at the top of the arm
    add(p, block([P.armW, armLen, P.armW], s < 0 ? R6TEX.REG.rightLimb : R6TEX.REG.leftLimb, shirtM), [0, -armLen / 2, 0]);
    return p;
  });
  // backpack with straps and buckles
  if (L.backpack) { const packC = typeof L.backpack === 'string' ? L.backpack : L.pack;
  const pack = add(body, new THREE.Mesh(rb(1.6, 1.75, 0.6, 0.2), std(packC, { roughness: 0.6 })), [0, legLen + torsoH / 2 + 0.05, -0.82]);
  const pm = std('#25252b', { roughness: 0.6 });
  add(pack, new THREE.Mesh(rb(1.15, 0.65, 0.24, 0.1), pm), [0, -0.4, -0.36]);
  for (const sx of [-1, 1]) add(pack, new THREE.Mesh(rb(0.2, 0.8, 0.5, 0.08), pm), [sx * 0.86, -0.35, 0]);
  for (const sx of [-1, 1]) {
    add(body, new THREE.Mesh(rb(0.26, 2.0, 0.1, 0.04), std(packC, { roughness: 0.5 })), [sx * 0.84, legLen + torsoH / 2 + 0.1, 0.55]);
    add(body, new THREE.Mesh(rb(0.36, 0.2, 0.07, 0.03), metal), [sx * 0.84, legLen + torsoH / 2 + 0.38, 0.62]);
    add(body, new THREE.Mesh(rb(0.28, 0.1, 1.12, 0.04), std(packC, { roughness: 0.5 })), [sx * 0.84, shoulderY + 0.03, 0]);
  } }
  // ---- head: classic cylinder head (scaled), anime face decal, cap + hair under it ----
  const headPivot = new THREE.Group(); headPivot.position.set(0, shoulderY, 0); body.add(headPivot);
  const hg = new THREE.Group(); hg.position.set(0, 0.6 * P.head, 0); hg.scale.setScalar(P.head); headPivot.add(hg);
  const pts = [new THREE.Vector2(0, -0.6)]; const R = 0.6, e = 0.24;
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * Math.PI / 2; pts.push(new THREE.Vector2(R - e + Math.cos(a) * e, -0.6 + e + Math.sin(a) * e)); }
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; pts.push(new THREE.Vector2(R - e + Math.cos(a) * e, 0.6 - e + Math.sin(a) * e)); }
  pts.push(new THREE.Vector2(0, 0.6));
  add(hg, new THREE.Mesh(new THREE.LatheGeometry(pts, 40), std(L.skin, { roughness: 0.5, emissive: '#5a2414', emissiveIntensity: 0.12 })), [0, 0, 0]);
  add(hg, new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.3, 16), std(L.skin)), [0, -0.62, 0]);
  const anime = L.faceStyle !== 'subtle';   // house style: the character's own anime face; expressions from the anime sheet + the UGC sheet
  const face = anime ? new R6FACE.Face({ scratch: !!L.scratch }) : new R6SUBTLE.SubtleFace(Object.assign({ skin: L.skin }, sup ? {} : { mark: 'scratch', iris: '#3b2618' }, L.face || {}));
  const faceMat = keep(new THREE.MeshStandardMaterial({ map: face.tex, transparent: true, roughness: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  const faceMesh = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.004, R + 0.004, 1.0, 32, 1, true, -1.0, 2.0), faceMat); faceMesh.position.y = -0.04; faceMesh.receiveShadow = true; hg.add(faceMesh);
  const tint = R6FACE.attachTint(hg);
  const collect = (o) => o.traverse((m) => { if (m.isMesh) { m.castShadow = true; meshes.push(m); (Array.isArray(m.material) ? m.material : [m.material]).forEach((mm) => allMats.push(mm)); } });
  if (!sup && L.wearCap !== false) { const cap = R6CAP.makeCap(L, null); hg.add(cap); collect(cap); }
  if (sup && L.hat) { const hw = R6OUTFIT.makeHeadwear(L.hat, L, keep); hg.add(hw); collect(hw); }
  if (L.glasses) { const gl = R6OUTFIT.makeGlasses(L.glasses, L.glassesColor, keep); hg.add(gl); collect(gl); }
  const hairStyle = sup ? (L.hairStyle || 'none') : 'tuck';
  if (hairStyle !== 'none') { const hair = R6HAIR.makeHair(L, null, { underCap: hairStyle === 'tuck' }); hg.add(hair); collect(hair); }
  hg.traverse((m) => { if (m.isMesh && m.material && m.material.map && m.material.map.isCanvasTexture) m.material.map.encoding = THREE.sRGBEncoding; });

  const headY = shoulderY + 0.6 * P.head;
  const k = { cfg: cfg0, root, body, legs, arms, headPivot, coat: null, lantern: null, legLen, armLen, headY, expr: null, opacity: 1, ghost: false, r6: true,
    face(expr, blink, o) { o = o || {}; const name = anime ? R6FACE.fromEngine(expr) : expr, talk = o.m != null ? Math.min(1, 0.25 + o.m * 0.25) : 0;
      const key = name + (blink ? '|b' : '') + '|' + (o.gx || 0) + '|' + talk; if (key === this.expr) return; this.expr = key;
      face.draw({ name, prev: name, k: 1, blink: blink ? 1 : 0, t: 0, talk: talk > 0.45 ? 1 : 0, lookX: o.gx || 0 }); tint(face); },
    setLook(op, ghost) { root.visible = op > 0.01; if (op === this.opacity && ghost === this.ghost) return; this.opacity = op; this.ghost = ghost;
      allMats.forEach((m) => { m.transparent = op < 0.999 || m === faceMat; m.opacity = op; if (m.emissive && m !== faceMat) m.emissive.set(ghost ? '#6fa8ff' : '#000000'); });
      meshes.forEach((m) => (m.castShadow = op > 0.6)); } };
  k.face('neutral'); root.visible = false;
  return k;
};
