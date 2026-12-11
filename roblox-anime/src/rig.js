// Blocky Roblox-style (R6) avatar with an anime face, ink outlines and Roblox-like animation.
// Units are studs: the avatar is 5 studs tall and faces +Z. Left side is +X.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Face } from './face.js';

const outlineMat = new THREE.ShaderMaterial({
  uniforms: { thick: { value: 0.035 }, col: { value: new THREE.Color(0x0b0710) } },
  vertexShader: `uniform float thick; void main(){ vec3 p = position + normal * thick; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0);} `,
  fragmentShader: `uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.0); }`,
  side: THREE.BackSide,
});

function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function fabric(c, w, h, base, n = 0.06) { // knit noise
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / 30; i++) { c.fillStyle = Math.random() < 0.5 ? `rgba(0,0,0,${n})` : `rgba(255,255,255,${n * 0.7})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
}

export const RIZKY = {
  skin: '#e7b88a', hoodie: '#2fb04c', hoodieDark: '#1c7434', hoodieLight: '#7fdc5a', sleeve: '#f4f2ee', pants: '#1d1a1c', sock: '#f6f6f2', sockStripe: '#2fb04c',
  shoe: '#2fb04c', shoeCap: '#f4f4f0', sole: '#f2f2ee', hair: '#23232a', hairDark: '#0c0c10', hairTip: '#6a6a78', pack: '#1b1b1f', chest: 'SATWAFILES', dirt: true,
};
function paw(c, x, y, s, col = '#ffffff', outline = '#1f4a0e') { // paw print, s = pad radius
  c.save(); c.translate(x, y); c.fillStyle = col; c.strokeStyle = outline; c.lineWidth = s * 0.22;
  const pads = [[-1.25, -1.2], [-0.45, -1.75], [0.45, -1.75], [1.25, -1.2]];
  c.beginPath(); c.ellipse(0, 0.15 * s, s * 1.15, s * 0.95, 0, 0, 7); c.stroke(); c.fill();
  for (const [a, b] of pads) { c.beginPath(); c.ellipse(a * s, b * s, s * 0.42, s * 0.52, a * 0.2, 0, 7); c.stroke(); c.fill(); }
  c.restore();
}
function dirt(c, w, h, n = 5, seed = 1) { // brown scuff marks like the reference
  let r = seed * 9301; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, s = 18 + rnd() * 40;
    c.strokeStyle = `rgba(70,40,20,${0.35 + rnd() * 0.3})`; c.lineCap = 'round';
    for (let k = 0; k < 9; k++) { c.lineWidth = 1 + rnd() * 3; const a = rnd() * 6.28, l = s * (0.3 + rnd() * 0.7); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.6); c.stroke(); }
    c.fillStyle = 'rgba(80,50,25,0.25)'; for (let k = 0; k < 30; k++) c.fillRect(x + (rnd() - 0.5) * s, y + (rnd() - 0.5) * s * 0.6, 2, 2);
  }
}

export class Avatar {
  constructor(look = RIZKY) {
    this.look = look; const L = look;
    this.root = new THREE.Group();      // position / facing in the world
    this.body = new THREE.Group();      // bob, lean, jump height
    this.root.add(this.body);
    const std = (color, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75, metalness: 0 }, extra));
    const part = (geo, mat, parent, pos, outline = true) => {
      const m = new THREE.Mesh(geo, mat); m.position.copy(pos); m.castShadow = true; m.receiveShadow = true; parent.add(m);
      if (outline) { const o = new THREE.Mesh(geo, outlineMat); m.add(o); }
      return m;
    };
    const rb = (w, h, d, r = 0.1) => new RoundedBoxGeometry(w, h, d, 3, r);
    const tm = (map, rough = 0.85) => std('#ffffff', { map, roughness: rough });
    const D = L.dirt;

    // ---- torso: lime hoodie over a white long-sleeve tee ----
    const front = canvasTex(512, 512, (c, w, h) => {
      fabric(c, w, h, L.hoodie);
      // raglan shoulder panels (darker) meeting at the collar, with light piping
      c.fillStyle = L.hoodieDark; c.beginPath(); c.moveTo(0, 0); c.lineTo(150, 0); c.lineTo(0, 150); c.fill(); c.beginPath(); c.moveTo(w, 0); c.lineTo(w - 150, 0); c.lineTo(w, 150); c.fill();
      c.strokeStyle = L.hoodieLight; c.lineWidth = 6; c.beginPath(); c.moveTo(150, 0); c.lineTo(0, 150); c.moveTo(w - 150, 0); c.lineTo(w, 150); c.stroke();
      c.fillStyle = '#f4f2ee'; c.beginPath(); c.moveTo(176, 0); c.lineTo(256, 64); c.lineTo(336, 0); c.fill(); // tee collar in the V
      c.strokeStyle = L.hoodieDark; c.lineWidth = 10; c.beginPath(); c.moveTo(170, 0); c.lineTo(256, 70); c.lineTo(342, 0); c.stroke();
      // kangaroo pocket (darker green) with light piping
      c.fillStyle = L.hoodieDark; c.beginPath(); c.moveTo(126, 336); c.lineTo(386, 336); c.lineTo(424, 452); c.lineTo(88, 452); c.closePath(); c.fill();
      c.strokeStyle = L.hoodieLight; c.lineWidth = 5; c.stroke();
      c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(0, 456, w, 36); for (let x = 0; x < w; x += 12) c.fillRect(x, 456, 4, 36); // ribbed hem
      c.fillStyle = '#f4f2ee'; c.fillRect(0, 492, w, 20); // tee hem peeking out
      // logo: paw, and SATWAFILES underneath
      paw(c, 256, 172, 26, '#ffffff', '#0f4a1c');
      c.font = '900 50px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round';
      c.save(); c.translate(256, 282); c.scale(0.8, 1); c.strokeStyle = '#0f4a1c'; c.lineWidth = 12; c.strokeText(L.chest, 0, 0); c.fillStyle = '#ffffff'; c.fillText(L.chest, 0, 0); c.restore();
      // drawstrings with metal tips
      c.strokeStyle = '#fbfbf8'; c.lineWidth = 10; c.lineCap = 'round';
      c.beginPath(); c.moveTo(214, 40); c.lineTo(206, 150); c.moveTo(298, 40); c.lineTo(306, 150); c.stroke();
      c.fillStyle = '#b9bcc0'; c.fillRect(198, 148, 16, 22); c.fillRect(298, 148, 16, 22);
      if (D) dirt(c, w, h, 3, 3);
    });
    const side = canvasTex(256, 512, (c, w, h) => { fabric(c, w, h, L.hoodie); c.fillStyle = '#f4f2ee'; c.fillRect(0, 490, w, 22); if (D) dirt(c, w, h, 1, 5); });
    const back = canvasTex(512, 512, (c, w, h) => { fabric(c, w, h, L.hoodie); c.fillStyle = '#f4f2ee'; c.fillRect(0, 490, w, 22); });
    this.torso = part(rb(2.06, 2, 1.04, 0.14), [tm(side), tm(side), std(L.hoodie), std(L.hoodie), tm(front), tm(back)], this.body, new THREE.Vector3(0, 3, 0));

    // hood: a thick collar around the back and sides of the neck
    const hood = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.24, 12, 24, Math.PI * 1.3), std(L.hoodie, { roughness: 0.9 }));
    hood.rotation.set(Math.PI / 2, 0, Math.PI - Math.PI * 0.15); hood.position.set(0, 4.05, -0.06); hood.scale.set(1.2, 1.0, 1.1);
    hood.add(new THREE.Mesh(hood.geometry, outlineMat)); this.body.add(hood);
    const hoodBack = part(rb(1.3, 0.55, 0.35, 0.16), std(L.hoodie, { roughness: 0.9 }), this.body, new THREE.Vector3(0, 3.9, -0.62));
    hoodBack.rotation.x = 0.3;

    // backpack with side pocket, straps with silver buckles
    const pack = part(rb(1.6, 1.75, 0.6, 0.2), std(L.pack, { roughness: 0.55 }), this.body, new THREE.Vector3(0, 3.05, -0.8));
    part(rb(1.15, 0.6, 0.22, 0.1), std('#232328', { roughness: 0.55 }), pack, new THREE.Vector3(0, -0.4, -0.34));
    for (const sx of [-1, 1]) part(rb(0.2, 0.8, 0.5, 0.08), std('#232328', { roughness: 0.55 }), pack, new THREE.Vector3(sx * 0.86, -0.35, 0));
    for (const sx of [-1, 1]) {
      part(rb(0.26, 2.04, 0.1, 0.04), std(L.pack, { roughness: 0.5 }), this.body, new THREE.Vector3(sx * 0.86, 3.12, 0.55));
      part(rb(0.34, 0.2, 0.06, 0.03), std('#c7cacd', { metalness: 0.8, roughness: 0.3 }), this.body, new THREE.Vector3(sx * 0.86, 3.4, 0.62), false);
      part(rb(0.2, 0.09, 0.07, 0.02), std('#1b1b1f'), this.body, new THREE.Vector3(sx * 0.86, 3.4, 0.65), false);
      const lap = part(rb(0.42, 0.34, 0.5, 0.14), std(L.hoodie, { roughness: 0.9 }), this.body, new THREE.Vector3(sx * 0.48, 4.02, 0.2)); lap.rotation.z = sx * 0.5; // hood edge around the neck
    }

    // ---- head ----
    this.neck = new THREE.Group(); this.neck.position.set(0, 4, 0); this.body.add(this.neck);
    this.head = part(rb(1.3, 1.25, 1.2, 0.26), std(L.skin, { roughness: 0.6 }), this.neck, new THREE.Vector3(0, 0.65, 0));
    this.face = new Face(L.face || { scratch: true });
    const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.14), new THREE.MeshStandardMaterial({ map: this.face.tex, transparent: true, roughness: 0.6, emissive: 0xffffff, emissiveMap: this.face.tex, emissiveIntensity: 0.08, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    faceMesh.position.set(0, -0.04, 0.602); this.head.add(faceMesh); this.faceMesh = faceMesh;
    this.hair = this.makeHair(); this.head.add(this.hair);

    // ---- arms: lime short sleeve, white long sleeve, blocky fist ----
    const sleeveTex = canvasTex(256, 256, (c, w, h) => { fabric(c, w, h, L.sleeve, 0.04); if (D) dirt(c, w, h, 2, 7); });
    const limeTex = canvasTex(256, 256, (c, w, h) => { fabric(c, w, h, L.hoodieDark); c.fillStyle = L.hoodieLight; c.fillRect(0, 196, w, 14); c.fillStyle = L.hoodie; c.fillRect(0, 214, w, 42); if (D) dirt(c, w, h, 1, 11); });
    const arm = (sx) => {
      const p = new THREE.Group(); p.position.set(sx * 1.52, 3.5, 0); this.body.add(p);
      part(rb(1.08, 0.82, 1.08, 0.14), tm(limeTex), p, new THREE.Vector3(0, 0.08, 0));
      part(rb(0.96, 1.05, 0.96, 0.12), tm(sleeveTex), p, new THREE.Vector3(0, -0.78, 0));
      const hand = part(rb(0.9, 0.5, 0.9, 0.18), std(L.skin, { roughness: 0.6 }), p, new THREE.Vector3(0, -1.5, 0));
      part(rb(0.5, 0.22, 0.3, 0.08), std(L.skin, { roughness: 0.6 }), hand, new THREE.Vector3(-sx * 0.12, -0.02, 0.42)); // curled fingers
      p.userData.hand = hand; return p;
    };
    this.lArm = arm(1); this.rArm = arm(-1);

    // ---- legs: cargo shorts, bare knee, striped sock, lime high-top ----
    const shortsTex = (sx) => canvasTex(256, 256, (c, w, h) => { fabric(c, w, h, L.pants, 0.07); c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 3; c.strokeRect(10, 10, w - 20, h - 20); if (D) dirt(c, w, h, 2, sx > 0 ? 13 : 17); });
    const sockTex = canvasTex(128, 128, (c, w, h) => { fabric(c, w, h, L.sock, 0.04); c.fillStyle = L.sockStripe; c.fillRect(0, 22, w, 12); c.fillRect(0, 44, w, 12); });
    const shoeTex = canvasTex(256, 256, (c, w, h) => {
      fabric(c, w, h, L.shoe, 0.05); c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 4; c.strokeRect(14, 14, w - 28, h - 28);
      paw(c, 128, 120, 18, '#ffffff', '#24480c');
    });
    const shoeFront = canvasTex(256, 256, (c, w, h) => { // laces over the tongue
      fabric(c, w, h, L.shoe, 0.05); c.fillStyle = '#f4f4f0';
      for (let i = 0; i < 4; i++) { c.save(); c.translate(128, 40 + i * 40); c.rotate(i % 2 ? 0.25 : -0.25); c.fillRect(-60, -7, 120, 14); c.restore(); }
    });
    const leg = (sx) => {
      const p = new THREE.Group(); p.position.set(sx * 0.51, 2, 0); this.body.add(p);
      const sh = part(rb(1.04, 1.05, 1.04, 0.1), tm(shortsTex(sx)), p, new THREE.Vector3(0, -0.45, 0));
      // side cargo pocket with flap and buckle
      part(rb(0.1, 0.5, 0.48, 0.03), std('#2a2629', { roughness: 0.8 }), sh, new THREE.Vector3(sx * 0.55, -0.12, 0));
      part(rb(0.12, 0.14, 0.5, 0.03), std('#151316', { roughness: 0.8 }), sh, new THREE.Vector3(sx * 0.57, 0.15, 0), false);
      part(rb(0.06, 0.1, 0.12, 0.02), std('#c7cacd', { metalness: 0.8, roughness: 0.3 }), sh, new THREE.Vector3(sx * 0.62, 0.12, 0), false);
      part(rb(0.86, 0.36, 0.86, 0.08), std(L.skin, { roughness: 0.6 }), p, new THREE.Vector3(0, -1.12, 0));
      part(rb(0.9, 0.5, 0.9, 0.08), tm(sockTex), p, new THREE.Vector3(0, -1.5, 0));
      const shoe = part(rb(1.1, 0.5, 1.28, 0.16), [tm(shoeTex), tm(shoeTex), tm(shoeFront), std(L.shoe), std(L.shoe), std(L.shoe)], p, new THREE.Vector3(0, -1.72, 0.08));
      part(rb(1.08, 0.3, 0.5, 0.12), std(L.shoeCap, { roughness: 0.5 }), shoe, new THREE.Vector3(0, -0.07, 0.42)); // white toe cap
      part(rb(1.14, 0.14, 1.34, 0.05), std(L.sole, { roughness: 0.7 }), shoe, new THREE.Vector3(0, -0.24, 0.02), false);
      return p;
    };
    this.lLeg = leg(1); this.rLeg = leg(-1);

    this.emo = { prev: 'normal', to: 'normal', t0: -10, dur: 0.18 };
    this.held = null;
  }

  makeHair() {
    // Messy layered wolf-cut (reference: ref/hair_ref.jpg). Every strand is a tapered, flattened tube that follows
    // the scalp from its root, flares outward and flicks up at the tip. Layers: long back/nape, side wings, mid layer,
    // top layer radiating from a crown swirl, a few looping cowlick strands, and long bangs over the forehead.
    const g = new THREE.Group(), L = this.look;
    const cRoot = new THREE.Color(L.hairDark), cMid = new THREE.Color(L.hair), cTip = new THREE.Color(L.hairTip);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.0 });
    const thinLine = outlineMat.clone(); thinLine.uniforms = { thick: { value: 0.012 }, col: { value: new THREE.Color(0x050507) } };
    const C = new THREE.Vector3(0, 0.3, -0.06), R = new THREE.Vector3(0.8, 0.74, 0.76);
    let seed = 21; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const onHead = (th, az, out = 0) => { const d = V(Math.sin(th) * Math.sin(az), Math.cos(th), Math.sin(th) * Math.cos(az)); return V(d.x * R.x, d.y * R.y, d.z * R.z).multiplyScalar(1 + out).add(C); };
    const strand = (pts, w, flat = 0.24, segs = 18, radial = 7) => { w *= 1.75;
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), pos = [], col = [], idx = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs, p = curve.getPointAt(u), T = curve.getTangentAt(u);
        const n0 = p.clone().sub(C).divide(R).divide(R).normalize(); // outward normal of the scalp ellipsoid
        let B = new THREE.Vector3().crossVectors(T, n0); if (B.lengthSq() < 1e-6) B.set(1, 0, 0); B.normalize();
        const N = new THREE.Vector3().crossVectors(B, T).normalize();
        const r = w * (1 - Math.pow(u, 1.6)) + 0.004, c = u < 0.4 ? cRoot.clone().lerp(cMid, u / 0.4) : cMid.clone().lerp(cTip, (u - 0.4) / 0.6);
        for (let j = 0; j <= radial; j++) { const a = j / radial * Math.PI * 2; const o = B.clone().multiplyScalar(Math.cos(a) * r).addScaledVector(N, Math.sin(a) * r * flat); pos.push(p.x + o.x, p.y + o.y, p.z + o.z); col.push(c.r, c.g, c.b); }
      }
      for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.add(new THREE.Mesh(geo, thinLine)); g.add(m); return m;
    };
    // path along the scalp from (th0, az0) to (th1, az1), lifting off by 'flare' toward the end and flicking up at the tip
    const path = (th0, az0, th1, az1, flare, flick, n = 7, puff = 0.14) => {
      const pts = [];
      for (let k = 0; k <= n; k++) {
        const s = k / n, th = th0 + (th1 - th0) * s, az = az0 + (az1 - az0) * s;
        const p = onHead(th, az, 0.05 + flare * s * s + puff * Math.sin(Math.PI * Math.min(1, s * 1.4)));
        if (s > 0.6) { const f = ((s - 0.6) / 0.4) ** 2 * flick; const out = V(Math.sin(az), 0, Math.cos(az)); p.addScaledVector(out, f * 0.6).add(V(0, f, 0)); }
        pts.push(p);
      }
      return pts;
    };
    // scalp mass so no skin shows between strands
    const capMat = new THREE.MeshStandardMaterial({ color: L.hair, roughness: 0.7 });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), capMat); cap.scale.copy(R); cap.position.copy(C); g.add(cap);
    const nape = new THREE.Mesh(new RoundedBoxGeometry(1.34, 0.9, 0.4, 3, 0.18), capMat); nape.position.set(0, 0.05, -0.48); g.add(nape);
    const front = (az) => Math.cos(az) > 0.62; // face sector
    const CROWN = [0.32, Math.PI * 0.95]; // swirl point: top, slightly back
    // 1) long back + nape layer, falling to the neck, jagged ends
    for (let i = 0; i < 22; i++) { const az = Math.PI * (0.35 + 1.3 * i / 21); if (front(az)) continue; const back = -Math.cos(az);
      strand(path(0.9, az, 2.1 + back * 0.45 + rnd() * 0.2, az + (rnd() - 0.5) * 0.2, 0.12 + rnd() * 0.08, 0.05 + (1 - back) * 0.25), 0.12 + rnd() * 0.04); }
    // 2) side wings: flare out at ear height and flick up (the wide silhouette of the reference)
    for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) { const az = sx * (Math.PI * 0.32 + i * 0.16);
      strand(path(0.6 + rnd() * 0.15, az, 1.75 + rnd() * 0.2, az + sx * 0.12, 0.3 + rnd() * 0.12, 0.28 + rnd() * 0.2), 0.13 + rnd() * 0.04); }
    // 3) mid layer all around (except the face), shorter, flicking out
    for (let i = 0; i < 20; i++) { const az = (i / 20) * Math.PI * 2 + 0.15; if (front(az)) continue;
      strand(path(0.45, az, 1.35 + rnd() * 0.2, az + (rnd() - 0.5) * 0.3, 0.2 + rnd() * 0.1, 0.18 + rnd() * 0.15), 0.14 + rnd() * 0.04); }
    // 4) top layer radiating from the crown swirl toward every side
    for (let i = 0; i < 18; i++) { const az = (i / 18) * Math.PI * 2; const th1 = front(az) ? 0.75 : 1.05 + rnd() * 0.2;
      strand(path(CROWN[0] * 0.3, CROWN[1], th1, az, 0.08 + rnd() * 0.06, front(az) ? 0.02 : 0.12), 0.15 + rnd() * 0.03, 0.3, 20); }
    // 5) cowlick: strands looping up from the crown and arching over
    const cr = onHead(CROWN[0], CROWN[1], 0.02);
    for (const [dx, dz, h] of [[0.0, 0.55, 0.26], [0.3, 0.4, 0.22], [-0.32, 0.36, 0.2], [0.18, -0.5, 0.2], [-0.2, -0.45, 0.18], [0.45, -0.1, 0.18]]) {
      strand([cr, cr.clone().add(V(dx * 0.3, h * 0.9, dz * 0.2)), cr.clone().add(V(dx * 0.8, h, dz * 0.65)), cr.clone().add(V(dx * 1.2, h * 0.5, dz * 1.05)), cr.clone().add(V(dx * 1.45, h * 0.05, dz * 1.3))], 0.1, 0.3, 16);
    }
    // 6) long bangs: over the forehead to the brows, in front of the face, parted and swept to the sides
    const bangX = [-0.5, -0.36, -0.22, -0.08, 0.06, 0.2, 0.34, 0.48];
    for (const x of bangX) {
      const az = Math.asin(Math.max(-0.95, Math.min(0.95, x / R.x))) * 0.95, sweep = x * 0.35 + (rnd() - 0.5) * 0.08;
      const top = onHead(0.25, az * 0.5, 0.02), mid = onHead(0.85, az, 0.05), low = onHead(1.25, az, 0.06);
      const tipY = 0.2 + Math.abs(x) * 0.22 + rnd() * 0.06;
      strand([top, mid, low, V(low.x + sweep * 0.5, (low.y + tipY) / 2, 0.69), V(low.x + sweep, tipY, 0.68 + rnd() * 0.05)], 0.1 + rnd() * 0.03, 0.26, 20);
    }
    // 7) side locks in front of the ears, down to the cheeks
    for (const sx of [-1, 1]) for (const k of [0, 1]) { const az = sx * (0.95 + k * 0.22), a = onHead(0.7, az, 0.03), b = onHead(1.45, az, 0.08);
      strand([a, b, V(b.x + sx * 0.05, -0.05 - k * 0.12, b.z - 0.02), V(b.x + sx * 0.16, -0.25 - k * 0.1, b.z - 0.05)], 0.13, 0.3); }
    return g;
  }

  setEmotion(name, t, dur = 0.18) { this.emo = { prev: this.emo ? this.emo.to : 'normal', to: name, t0: t, dur }; }
  emoAt(t) { const e = this.emo; return { name: e.to, prev: e.prev || 'normal', k: Math.min(1, Math.max(0, (t - e.t0) / e.dur)) }; }

  // pose: joint angles; face: {blink, lookX, lookY, talk}
  apply(p, t, faceExtra = {}) {
    this.body.position.set(p.x || 0, p.bob || 0, p.z || 0);
    this.body.rotation.set(p.lean || 0, p.twist || 0, p.roll || 0);
    this.neck.rotation.set(p.headX || 0, p.headY || 0, p.headZ || 0);
    this.lArm.rotation.set(p.lArmX || 0, p.lArmY || 0, p.lArmZ || 0);
    this.rArm.rotation.set(p.rArmX || 0, p.rArmY || 0, p.rArmZ || 0);
    this.lLeg.rotation.set(p.lLegX || 0, 0, p.lLegZ || 0);
    this.rLeg.rotation.set(p.rLegX || 0, 0, p.rLegZ || 0);
    const st = this.emoAt(t);
    Object.assign(st, { t, blink: blinkAt(t, this.blinkSeed || 0.37) }, faceExtra);
    this.face.draw(st);
  }
}

// natural blinks every ~3 s, deterministic in t
function blinkAt(t, seed) {
  const period = 3.1, k = Math.floor((t + seed * 7) / period), local = (t + seed * 7) - k * period - (0.6 + ((k * 7.13) % 1) * 1.8);
  if (local < 0 || local > 0.16) return 0; return Math.sin(local / 0.16 * Math.PI);
}

// ---- Roblox-like animation clips: each returns a pose for time t ----
const S = Math.sin;
export const CLIPS = {
  idle: (t) => ({ bob: 0.03 * S(t * 2), lArmX: 0.05 * S(t * 2), rArmX: -0.05 * S(t * 2), lArmZ: 0.06, rArmZ: -0.06, headX: 0.03 * S(t * 2 + 1) }),
  walk: (t, sp = 1) => { const ph = t * 7.5 * sp; return { bob: 0.12 * Math.abs(S(ph)), lArmX: 0.85 * S(ph), rArmX: -0.85 * S(ph), lLegX: -0.85 * S(ph), rLegX: 0.85 * S(ph), lArmZ: 0.05, rArmZ: -0.05, lean: 0.04, headX: 0.04 * S(ph * 2) }; },
  run: (t) => { const ph = t * 11; return { bob: 0.22 * Math.abs(S(ph)), lArmX: 1.2 * S(ph), rArmX: -1.2 * S(ph), lLegX: -1.1 * S(ph), rLegX: 1.1 * S(ph), lean: 0.2, lArmZ: 0.1, rArmZ: -0.1 }; },
  jump: (t, k = 1) => ({ bob: 2.2 * k, lArmX: -Math.PI * 0.95, rArmX: -Math.PI * 0.95, lArmZ: 0.15, rArmZ: -0.15, lLegX: -0.35, rLegX: 0.2 }), // Roblox jump: both arms straight up
  shock: (t) => ({ bob: 0.05 * S(t * 40), lArmX: -2.2, rArmX: -2.2, lArmZ: 0.9, rArmZ: -0.9, headX: -0.15, lean: -0.15, lLegX: 0.2, rLegX: -0.25 }),
  wave: (t) => ({ rArmX: -2.9, rArmZ: -0.3 + 0.35 * S(t * 12), lArmZ: 0.06, headZ: 0.08 }),
  point: (t) => ({ rArmX: -1.55, rArmZ: 0.1, lArmX: 0.2, lArmZ: 0.15, lean: 0.05, headX: -0.05 }),
  fistUp: (t) => ({ rArmX: -2.6, rArmZ: 0.25, lArmX: -0.6, lArmZ: 0.3, bob: 0.06 * Math.abs(S(t * 8)), headX: -0.08 }),
  angry: (t) => ({ lArmX: 0.15, rArmX: 0.15, lArmZ: 0.55, rArmZ: -0.55, lean: 0.12, headX: 0.12, bob: 0.03 * S(t * 30) }), // fists down, shaking
  umbrella: () => ({ rArmX: -1.25, rArmZ: 0.25 }),
  lookUp: () => ({ headX: -0.5 }),
};
export function mixPose(...pw) { // mixPose([poseA, w], [poseB, w]) additive weighted
  const o = {}; for (const [p, w] of pw) for (const k in p) o[k] = (o[k] || 0) + p[k] * w; return o;
}
export function lerpPose(a, b, w) { const o = {}; const ks = new Set([...Object.keys(a), ...Object.keys(b)]); for (const k of ks) o[k] = (a[k] || 0) * (1 - w) + (b[k] || 0) * w; return o; }
export const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
