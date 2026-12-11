// Rainy night city street, built procedurally. Units: studs (avatar = 5 studs).
// Street runs along Z; road x in [-10,10], sidewalks to |x| = 16, shop fronts from |x| = 16 on.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

let seed = 12345; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = (a) => a[Math.floor(rnd() * a.length)];
function ctex(w, h, draw, srgb = true) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function noise(c, w, h, n, a) { for (let i = 0; i < n; i++) { const v = rnd() < 0.5 ? 0 : 255; c.fillStyle = `rgba(${v},${v},${v},${a * rnd()})`; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } }

export function buildWorld(scene, opts = {}) {
  const W = { lights: [], neon: [], update: [] };
  scene.fog = new THREE.FogExp2(0x0d1226, 0.0085);
  scene.background = new THREE.Color(0x0a0e1e);

  // ---- sky dome: dark navy with a violet city glow at the horizon ----
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { flash: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
    fragmentShader: `varying vec3 vP; uniform float flash;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){ float y = max(vP.y, 0.0);
        vec3 top = vec3(0.02,0.03,0.08), mid = vec3(0.10,0.07,0.20), hor = vec3(0.32,0.16,0.34);
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.18, y)); c = mix(c, top, smoothstep(0.15, 0.6, y));
        vec2 uv = vP.xz / (vP.y + 0.25) * 2.0; float cl = n(uv*1.5)*0.6 + n(uv*4.0)*0.3 + n(uv*9.0)*0.1;
        c += vec3(0.16,0.10,0.22) * smoothstep(0.45, 0.85, cl) * smoothstep(0.02, 0.25, y) * 0.8; // underlit clouds
        c += vec3(0.6,0.65,0.9) * flash * (0.4 + cl);
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  scene.add(sky); W.sky = sky;

  // ---- road: wet asphalt with lane lines, puddles (low roughness) ----
  const roadCol = ctex(1024, 1024, (c, w, h) => {
    c.fillStyle = '#1d1e22'; c.fillRect(0, 0, w, h); noise(c, w, h, 90000, 0.18);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(0,0,0,${0.15 * rnd()})`; c.beginPath(); c.ellipse(rnd() * w, rnd() * h, 30 + rnd() * 120, 10 + rnd() * 60, rnd() * 3, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(10,10,10,0.6)'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { c.beginPath(); let x = rnd() * w, y = rnd() * h; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 80; y += (rnd() - 0.5) * 80; c.lineTo(x, y); } c.stroke(); }
  });
  const roadRough = ctex(1024, 1024, (c, w, h) => {
    c.fillStyle = '#b4b4b4'; c.fillRect(0, 0, w, h); noise(c, w, h, 40000, 0.25);
    for (let i = 0; i < 26; i++) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); const x = rnd() * w, y = rnd() * h, r = 40 + rnd() * 140;
      c.save(); c.translate(x, y); c.scale(r, r * (0.4 + rnd() * 0.5)); g.addColorStop(0, '#060606'); g.addColorStop(0.7, '#101010'); g.addColorStop(1, 'rgba(180,180,180,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); }
  }, false);
  const L0 = -260, L1 = 120, LEN = L1 - L0;
  const roadMat = new THREE.MeshStandardMaterial({ map: roadCol, roughnessMap: roadRough, roughness: 1, metalness: 0.0, envMapIntensity: 1.6 });
  for (const t of [roadCol, roadRough]) t.repeat.set(1, LEN / 20);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(20, LEN), roadMat); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, (L0 + L1) / 2); road.receiveShadow = true; scene.add(road);
  // lane markings (dashed centre, solid edges), slightly worn
  const lineMat = new THREE.MeshStandardMaterial({ color: 0xd8d4c0, roughness: 0.4, envMapIntensity: 1.2 });
  for (let z = L0; z < L1; z += 9) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 4.5), lineMat); d.rotation.x = -Math.PI / 2; d.position.set(0, 0.012, z); d.receiveShadow = true; scene.add(d); }
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(0.25, LEN), lineMat); e.rotation.x = -Math.PI / 2; e.position.set(sx * 9.3, 0.012, (L0 + L1) / 2); scene.add(e); }
  // zebra crossing near the action
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 5), lineMat); b.rotation.x = -Math.PI / 2; b.position.set(-8 + i * 2, 0.013, -38); scene.add(b); }

  // ---- sidewalks with curbs, tiles ----
  const tile = ctex(512, 512, (c, w, h) => {
    c.fillStyle = '#3a3b40'; c.fillRect(0, 0, w, h); noise(c, w, h, 30000, 0.15);
    c.strokeStyle = '#1e1f23'; c.lineWidth = 4; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); }
  });
  tile.repeat.set(6 / 8, LEN / 8);
  const walkMat = new THREE.MeshStandardMaterial({ map: tile, roughness: 0.35, envMapIntensity: 1.2 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x55565c, roughness: 0.5 });
  for (const sx of [-1, 1]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(6, 0.4, LEN), [curbMat, curbMat, walkMat, curbMat, curbMat, curbMat]); s.position.set(sx * 13, 0.2, (L0 + L1) / 2); s.receiveShadow = true; s.castShadow = true; scene.add(s);
  }

  // ---- buildings: facades with window grids, lit at random ----
  const facade = (variant) => {
    const base = ['#2c2a33', '#3a2b2a', '#24303a', '#33302b'][variant];
    const col = ctex(512, 512, (c, w, h) => {
      c.fillStyle = base; c.fillRect(0, 0, w, h); noise(c, w, h, 30000, 0.12);
      for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, i * 64 + 58, w, 6); } // floor ledges
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = '#0c0e14'; c.fillRect(j * 64 + 14, i * 64 + 12, 36, 40); c.fillStyle = '#5a5a60'; c.fillRect(j * 64 + 12, i * 64 + 52, 40, 4); }
      for (let i = 0; i < 6; i++) { const x = rnd() * w; const g = c.createLinearGradient(x, 0, x + 6, 0); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x, 0, 4, h); } // rain streaks
    });
    const em = ctex(512, 512, (c, w, h) => {
      c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const r = rnd(); if (r > 0.42) continue;
        c.fillStyle = r < 0.22 ? pick(['#ffc874', '#ffb35c', '#ffd9a0']) : r < 0.34 ? pick(['#8fd0ff', '#b8e0ff']) : pick(['#ff7ab8', '#9effc8']);
        c.globalAlpha = 0.5 + rnd() * 0.5; c.fillRect(j * 64 + 14, i * 64 + 12, 36, 40);
        if (rnd() < 0.5) { c.globalAlpha = 0.6; c.fillStyle = '#000'; c.fillRect(j * 64 + 14 + rnd() * 18, i * 64 + 12, 18, 40); } // curtain
        c.globalAlpha = 1; }
    });
    return { col, em };
  };
  const facades = [0, 1, 2, 3].map(facade);
  const signTex = (text, color, font = 'bold 120px Arial Black, Arial') => ctex(1024, 256, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = color; c.shadowBlur = 30; c.fillStyle = color; c.fillText(text, w / 2, h / 2); c.shadowBlur = 0; c.fillStyle = '#fff'; c.globalAlpha = 0.6; c.fillText(text, w / 2, h / 2);
  });
  const signs = [['KOPI 24 JAM', '#ff4fa3'], ['MIE AYAM', '#ffcf3a'], ['WARNET', '#38e8ff'], ['APOTEK', '#5bff8a'], ['satwafiles', '#a6ff3a'], ['LAUNDRY', '#9a7bff'], ['BAKSO', '#ff6a3a'], ['GAME CENTER', '#3affd8']];
  let si = 0;
  const shop = (sx, z, len) => { // ground floor shop front: glass, awning, neon sign
    const g = new THREE.Group(); g.position.set(sx * 16, 0, z); scene.add(g);
    const inside = new THREE.Color(pick([0xffd8a0, 0xbfe6ff, 0xffffff, 0xffb7d6]));
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(len - 2, 6), new THREE.MeshStandardMaterial({ color: 0x111, emissive: inside, emissiveIntensity: 0.55, roughness: 0.1, metalness: 0.2 }));
    glass.position.set(-sx * 0.05, 3.6, 0); glass.rotation.y = -sx * Math.PI / 2; g.add(glass);
    // window mullions
    for (let k = -1; k <= 1; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.4, 0.3), new THREE.MeshStandardMaterial({ color: 0x18181c, roughness: 0.4 })); m.position.set(-sx * 0.15, 3.6, k * (len - 2) / 3); g.add(m); }
    if (rnd() < 0.5) { // awning
      const stripes = ctex(256, 64, (c, w, h) => { const a = pick(['#c8323c', '#2a6fd6', '#2f9e55', '#d6a12a']); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#e8e2d8' : a; c.fillRect(i * 32, 0, 32, h); } });
      stripes.repeat.set(len / 8, 1);
      const aw = new THREE.Mesh(new THREE.PlaneGeometry(len - 1, 3.2), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.5, side: THREE.DoubleSide }));
      aw.position.set(-sx * 1.5, 7.6, 0); aw.rotation.set(0, -sx * Math.PI / 2, 0); aw.rotateX(-1.0); g.add(aw);
    }
    const [txt, colr] = signs[si++ % signs.length];
    const st = signTex(txt, colr); st.wrapS = st.wrapT = THREE.ClampToEdgeWrapping;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(len - 2, 10), 2.5), new THREE.MeshBasicMaterial({ map: st, color: 0xffffff, toneMapped: false, fog: true }));
    sign.position.set(-sx * 0.2, 10.4, 0); sign.rotation.y = -sx * Math.PI / 2; g.add(sign);
    W.neon.push({ mesh: sign, color: new THREE.Color(colr), x: sx * 15.8, z, phase: rnd() * 10, flicker: rnd() < 0.25 });
    // fake wet reflection streak of the sign on the sidewalk + road
    const streak = new THREE.Mesh(new THREE.PlaneGeometry(4, 22), new THREE.MeshBasicMaterial({ map: streakTex, color: new THREE.Color(colr), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    streak.rotation.x = -Math.PI / 2; streak.position.set(-sx * 4, 0.43, 0); g.add(streak);
    W.neon[W.neon.length - 1].streak = streak;
    return g;
  };
  const streakTex = ctex(64, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, h / 2); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.scale(1, 1); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore(); noise(c, w, h, 800, 0.4); });
  streakTex.wrapS = streakTex.wrapT = THREE.ClampToEdgeWrapping;

  for (const sx of [-1, 1]) {
    let z = L1;
    while (z > L0) {
      const len = 12 + Math.floor(rnd() * 3) * 4, hgt = 24 + Math.floor(rnd() * 12) * 5, dep = 24, f = pick(facades);
      const col = f.col.clone(), em = f.em.clone(); col.needsUpdate = em.needsUpdate = true;
      col.repeat.set(len / 32, hgt / 40); em.repeat.set(len / 32, hgt / 40); col.offset.set(rnd(), rnd()); em.offset.copy(col.offset);
      const fm = new THREE.MeshStandardMaterial({ map: col, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 1.3, roughness: 0.8 });
      const top = new THREE.MeshStandardMaterial({ color: 0x1a1a20, roughness: 0.9 });
      const side = sx > 0 ? [top, fm, top, top, fm, fm] : [fm, top, top, top, fm, fm];
      const b = new THREE.Mesh(new THREE.BoxGeometry(dep, hgt, len - 0.3), side);
      b.position.set(sx * (16 + dep / 2), hgt / 2 + 12, z - len / 2); scene.add(b);
      // ground floor block (darker) holding the shop
      const gf = new THREE.Mesh(new THREE.BoxGeometry(dep, 12, len - 0.3), new THREE.MeshStandardMaterial({ color: 0x24242a, roughness: 0.85 }));
      gf.position.set(sx * (16.3 + dep / 2), 6, z - len / 2); gf.receiveShadow = true; scene.add(gf);
      shop(sx, z - len / 2, len);
      // rooftop parapet, water tank, AC units on the facade
      const par = new THREE.Mesh(new THREE.BoxGeometry(dep + 0.6, 1, len), top); par.position.set(b.position.x, hgt + 12.5, b.position.z); scene.add(par);
      for (let k = 0; k < 3; k++) if (rnd() < 0.6) {
        const ac = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 2), new THREE.MeshStandardMaterial({ color: 0x9a9ca0, roughness: 0.5, metalness: 0.3 }));
        ac.position.set(sx * 15.6, 14 + rnd() * (hgt - 6), z - 2 - rnd() * (len - 4)); scene.add(ac);
      }
      z -= len;
    }
  }

  // distant skyline at the end of the street
  for (let i = 0; i < 40; i++) {
    const f = pick(facades), w = 20 + rnd() * 40, h = 60 + rnd() * 180, col = f.col.clone(), em = f.em.clone(); col.needsUpdate = em.needsUpdate = true;
    col.repeat.set(w / 32, h / 40); em.repeat.copy(col.repeat);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshStandardMaterial({ map: col, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 1.1, roughness: 0.9 }));
    m.position.set((rnd() - 0.5) * 360, h / 2, L0 - 40 - rnd() * 240); scene.add(m);
    if (rnd() < 0.3) { const bl = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2020, toneMapped: false })); bl.position.set(m.position.x, h + 1, m.position.z); scene.add(bl); W.update.push((t) => { bl.visible = Math.sin(t * 3 + i) > 0; }); }
  }

  // ---- street lamps with real lights near the action, emissive elsewhere ----
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.4, metalness: 0.6 });
  const lampHead = new THREE.MeshBasicMaterial({ color: 0xffe2b0, toneMapped: false });
  const lampZ = []; for (let z = 90; z > L0; z -= 28) lampZ.push(z);
  lampZ.forEach((z, i) => {
    const sx = i % 2 ? 1 : -1, x = sx * 11;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 16, 8), poleMat); pole.position.set(x, 8, z); pole.castShadow = true; scene.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(4, 0.3, 0.3), poleMat); arm.position.set(x - sx * 2, 15.8, z); scene.add(arm);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 0.9), lampHead); head.position.set(x - sx * 3.6, 15.6, z); scene.add(head);
    // light pool + cone glow
    const pool = new THREE.Mesh(new THREE.CircleGeometry(7, 32), new THREE.MeshBasicMaterial({ map: poolTex, color: 0xffc98a, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })); pool.rotation.x = -Math.PI / 2; pool.position.set(x - sx * 3.6, 0.03, z); scene.add(pool);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(5, 15, 24, 1, true), new THREE.MeshBasicMaterial({ map: coneTex, color: 0xffd9a0, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); cone.position.set(x - sx * 3.6, 8, z); scene.add(cone);
    if (z < 40 && z > -110) { const sp = new THREE.SpotLight(0xffc98a, 900, 40, 0.85, 0.6, 1.6); sp.position.set(x - sx * 3.6, 15.4, z); sp.target.position.set(x - sx * 3.6, 0, z); scene.add(sp, sp.target); W.lights.push(sp); if (W.lights.length <= 2) { sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0005; } }
  });
  // coloured neon fill lights near the action (cheap: few point lights)
  for (const n of W.neon) if (n.z < 30 && n.z > -90) { const p = new THREE.PointLight(n.color, 140, 26, 1.8); p.position.set(n.x - Math.sign(n.x) * 3, 9, n.z); scene.add(p); n.light = p; }

  // ---- street dressing ----
  const prop = (geo, color, x, y, z, extra = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.5 }, extra))); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  // vending machine (glowing), trash bags, hydrant, bins, traffic light, parked car, power lines
  const vend = prop(new RoundedBoxGeometry(2.4, 5.5, 2, 2, 0.15), 0xd0d4da, 14.2, 3.15, -36, { metalness: 0.3 });
  const vfront = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.4), new THREE.MeshBasicMaterial({ map: ctex(128, 256, (c, w, h) => { c.fillStyle = '#cfefff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.fillStyle = pick(['#e33', '#38f', '#3c6', '#fb2', '#f6a']); c.fillRect(10 + j * 38, 14 + i * 58, 26, 40); } }), toneMapped: false })); vfront.position.set(-1.21, 0.6, 0); vfront.rotation.y = -Math.PI / 2; vend.add(vfront);
  const vl = new THREE.PointLight(0xbfe8ff, 60, 12, 2); vl.position.set(12.5, 4, -36); scene.add(vl);
  for (let i = 0; i < 6; i++) prop(new THREE.SphereGeometry(0.8 + rnd() * 0.4, 10, 8), 0x101014, -14.5 + rnd() * 1.4, 0.9, -12 - i * 0.9 - rnd(), { roughness: 0.25, metalness: 0.1 }).scale.set(1, 0.85, 1);
  prop(new THREE.CylinderGeometry(0.4, 0.5, 1.8, 10), 0xc8282a, 11.2, 1.3, -48, { roughness: 0.4 });
  prop(new RoundedBoxGeometry(1.6, 2.2, 1.6, 2, 0.2), 0x2c6e3a, -14.6, 1.5, 6);
  // traffic light over the crossing
  const tpole = prop(new THREE.CylinderGeometry(0.25, 0.3, 14, 8), 0x2a2c30, -10.8, 7, -34, { metalness: 0.6 });
  prop(new THREE.BoxGeometry(9, 0.4, 0.4), 0x2a2c30, -6.5, 13.6, -34, { metalness: 0.6 });
  const tbox = prop(new THREE.BoxGeometry(1.2, 3.4, 1.1), 0x1c1c20, -3.5, 12.2, -34);
  const tl = [0xff2a2a, 0xffb020, 0x2aff6a].map((c, i) => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); b.position.set(0, 1 - i * 1.05, 0.56); tbox.add(b); return b; });
  W.update.push((t) => { const ph = Math.floor(t / 4) % 3; tl.forEach((b, i) => b.material.color.setHex(i === [0, 2, 1][ph] ? [0xff2a2a, 0xffb020, 0x2aff6a][i] : 0x202020)); });
  // parked car: rounded blocky body, glossy, with lit tail lights
  const car = new THREE.Group(); car.position.set(-7, 0, -60); scene.add(car);
  const paint = new THREE.MeshStandardMaterial({ color: 0x2b4d8a, roughness: 0.15, metalness: 0.7, envMapIntensity: 1.5 });
  const cb = new THREE.Mesh(new RoundedBoxGeometry(4.6, 1.8, 10, 3, 0.5), paint); cb.position.y = 1.6; cb.castShadow = true; car.add(cb);
  const cab = new THREE.Mesh(new RoundedBoxGeometry(4.2, 1.6, 5.4, 3, 0.5), new THREE.MeshStandardMaterial({ color: 0x0a0d14, roughness: 0.05, metalness: 0.9, envMapIntensity: 2 })); cab.position.set(0, 3.1, -0.4); car.add(cab);
  for (const [x, z] of [[-2.1, 3.3], [2.1, 3.3], [-2.1, -3.3], [2.1, -3.3]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.7, 18), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 })); w.rotation.z = Math.PI / 2; w.position.set(x, 0.9, z); car.add(w); }
  for (const sx of [-1, 1]) { const tlm = new THREE.Mesh(new THREE.BoxGeometry(1, 0.35, 0.1), new THREE.MeshBasicMaterial({ color: 0xff2a3a, toneMapped: false })); tlm.position.set(sx * 1.6, 2.0, -5.02); car.add(tlm); const hl = new THREE.Mesh(new THREE.BoxGeometry(1, 0.35, 0.1), new THREE.MeshBasicMaterial({ color: 0xfff0d0, toneMapped: false })); hl.position.set(sx * 1.6, 2.0, 5.02); car.add(hl); }
  // in-world watermark: stencil on the road near the crossing
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.75), new THREE.MeshStandardMaterial({ map: ctex(512, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = 'bold 84px Arial Black, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(230,230,220,0.55)'; c.fillText('satwafiles', w / 2, h / 2); noise(c, w, h, 3000, 0.5); }), transparent: true, roughness: 0.4, depthWrite: false }));
  mark.rotation.x = -Math.PI / 2; mark.rotation.z = Math.PI; mark.position.set(4.6, 0.015, -30); scene.add(mark);
  // power lines between buildings
  const wireMat = new THREE.LineBasicMaterial({ color: 0x050507 });
  for (let k = 0; k < 10; k++) { const z = 60 - k * 30, pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(new THREE.Vector3(-16 + 32 * u, 26 - Math.sin(u * Math.PI) * 3 + k % 3, z + (k % 2) * 4)); } scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat)); }

  // ---- rain: streaks computed in the vertex shader around the camera (deterministic in time) ----
  const N = opts.rain ?? 14000, base = new THREE.PlaneGeometry(1, 1); base.translate(0, 0.5, 0);
  const rg = new THREE.InstancedBufferGeometry(); rg.index = base.index; rg.attributes.position = base.attributes.position; rg.attributes.uv = base.attributes.uv;
  const off = new Float32Array(N * 4); for (let i = 0; i < N; i++) { off[i * 4] = rnd(); off[i * 4 + 1] = rnd(); off[i * 4 + 2] = rnd(); off[i * 4 + 3] = rnd(); }
  rg.setAttribute('seed', new THREE.InstancedBufferAttribute(off, 4)); rg.instanceCount = N;
  const rainMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, cam: { value: new THREE.Vector3() }, box: { value: new THREE.Vector3(70, 40, 70) }, bright: { value: 1 } },
    vertexShader: `attribute vec4 seed; uniform float time; uniform vec3 cam, box; varying float vA; varying vec2 vUv;
      void main(){ vec3 p = (seed.xyz - 0.5) * box; float sp = 55.0 + seed.w * 25.0;
        p.y = mod(seed.y * box.y - time * sp, box.y) - 2.0;
        p.x = mod(p.x - cam.x + box.x*0.5, box.x) - box.x*0.5 + cam.x; p.z = mod(p.z - cam.z + box.z*0.5, box.z) - box.z*0.5 + cam.z;
        vec3 dir = normalize(vec3(0.08, -1.0, 0.03)); vec3 view = normalize(p - cameraPosition); vec3 right = normalize(cross(dir, view));
        float len = 1.6 + seed.w * 1.4; vec3 wp = p + right * (position.x * 0.045) - dir * (position.y * len);
        vA = smoothstep(90.0, 4.0, distance(p, cameraPosition)) * (0.35 + 0.65 * seed.w); vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`,
    fragmentShader: `varying float vA; varying vec2 vUv; uniform float bright; void main(){ float a = vA * (1.0 - abs(vUv.x - 0.5) * 2.0) * smoothstep(0.0, 0.3, vUv.y); gl_FragColor = vec4(vec3(0.75,0.82,1.0) * bright, a * 0.55); }`,
  });
  const rain = new THREE.Mesh(rg, rainMat); rain.frustumCulled = false; scene.add(rain); W.rainMat = rainMat;

  // splashes / ripples on the ground near the camera target
  const NS = 1600, sg = new THREE.InstancedBufferGeometry(), sp0 = new THREE.PlaneGeometry(1, 1); sp0.rotateX(-Math.PI / 2);
  sg.index = sp0.index; sg.attributes.position = sp0.attributes.position; sg.attributes.uv = sp0.attributes.uv;
  const so = new Float32Array(NS * 3); for (let i = 0; i < NS; i++) { so[i * 3] = rnd(); so[i * 3 + 1] = rnd(); so[i * 3 + 2] = rnd(); }
  sg.setAttribute('seed', new THREE.InstancedBufferAttribute(so, 3)); sg.instanceCount = NS;
  const splashMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, center: { value: new THREE.Vector3() } },
    vertexShader: `attribute vec3 seed; uniform float time; uniform vec3 center; varying vec2 vUv; varying float vK;
      void main(){ float k = fract(time * (1.4 + seed.z) + seed.z * 7.0); float cyc = floor(time * (1.4 + seed.z) + seed.z * 7.0);
        vec2 r = fract(seed.xy + cyc * vec2(0.618, 0.382)) - 0.5; vec3 p = vec3(center.x + r.x * 50.0, 0.0, center.z + r.y * 50.0);
        p.y = abs(p.x) > 10.0 && abs(p.x) < 16.0 ? 0.42 : 0.03; float s = 0.15 + k * 0.9; vK = k; vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * vec4(p + position * s, 1.0); }`,
    fragmentShader: `varying vec2 vUv; varying float vK; void main(){ float d = length(vUv - 0.5) * 2.0; float ring = smoothstep(0.75, 0.9, d) * (1.0 - smoothstep(0.9, 1.0, d)); gl_FragColor = vec4(vec3(0.8,0.85,1.0), ring * (1.0 - vK) * 0.5); }`,
  });
  const splash = new THREE.Mesh(sg, splashMat); splash.frustumCulled = false; scene.add(splash); W.splashMat = splashMat;

  // lights: moonlight from behind (rim), cool hemisphere fill
  const hemi = new THREE.HemisphereLight(0x5a6aa8, 0x1a1420, 0.55); scene.add(hemi); W.hemi = hemi;
  const moon = new THREE.DirectionalLight(0x8fb0ff, 0.9); moon.position.set(-30, 60, -80); scene.add(moon); W.moon = moon;

  W.tick = (t, camera, focus) => {
    rainMat.uniforms.time.value = t; rainMat.uniforms.cam.value.copy(camera.position);
    splashMat.uniforms.time.value = t; splashMat.uniforms.center.value.copy(focus || camera.position);
    for (const n of W.neon) { // flickering signs
      let k = 1; if (n.flicker) { const f = Math.sin(t * 13 + n.phase) + Math.sin(t * 31 + n.phase * 2); k = f > 1.4 ? 0.15 : 1; }
      n.mesh.material.color.setScalar(k); if (n.streak) n.streak.material.opacity = 0.55 * k; if (n.light) n.light.intensity = 140 * k;
    }
    for (const u of W.update) u(t);
  };
  W.flash = (k) => { sky.material.uniforms.flash.value = k; hemi.intensity = 0.55 + k * 4; moon.intensity = 0.9 + k * 6; rainMat.uniforms.bright.value = 1 + k * 2; };
  return W;
}
const poolTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv); })();
const coneTex = (() => { const cv = document.createElement('canvas'); cv.width = 16; cv.height = 128; const c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 16, 128); return new THREE.CanvasTexture(cv); })();
