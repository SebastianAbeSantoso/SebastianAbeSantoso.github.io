/**
 * Miniature Quadruped Chibi Cat (strictly non-humanoid feline companion).
 * Sculpted rounded chibi proportions perched on all four paws on the bow
 * quilted cushion, with painterly cream-and-ginger tabby coat, large glossy
 * golden-emerald eyes + dynamic slit pupils + natural blinking, cursor eye/head
 * tracking, independent ear twitches, smooth continuous curved fluffy tail,
 * woven vermilion explorer neckerchief + brass collar bell, chapter mood
 * reactions, and click-to-pet animation.
 */

import {
  createVelvetFurMaterial,
  createClothMaterial,
  createMetalMaterial,
} from './materials.js';

const THREE = window.THREE;

/**
 * Paint a warm painterly cream & ginger-tabby fur texture (512x512 sRGB).
 * Note: In Three.js SphereGeometry with rotation.y = 0, +Z (front face) maps
 * to u = 0.25 (x = 128 on a 512px canvas), v = 0 top crown, v = 0.5 equator.
 */
function createCatCoatTexture(mode = 'head') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base warm ivory-cream coat
  ctx.fillStyle = '#f6ecda';
  ctx.fillRect(0, 0, 512, 512);

  if (mode === 'head') {
    // Warm honey-ginger cap across top & back of skull
    const capGrad = ctx.createLinearGradient(0, 0, 0, 355);
    capGrad.addColorStop(0.0, '#c66f32');
    capGrad.addColorStop(0.54, '#dd8f4c');
    capGrad.addColorStop(0.84, '#e9b27a');
    capGrad.addColorStop(1.0, '#f6ecda');
    ctx.fillStyle = capGrad;
    ctx.fillRect(0, 0, 512, 355);

    // Bright cream heart-shaped lower facial mask centered on +Z (x = 128)
    const maskGrad = ctx.createRadialGradient(128, 308, 16, 128, 308, 118);
    maskGrad.addColorStop(0.0, 'rgba(252, 246, 234, 0.99)');
    maskGrad.addColorStop(0.65, 'rgba(248, 238, 218, 0.92)');
    maskGrad.addColorStop(1.0, 'rgba(248, 238, 218, 0)');
    ctx.fillStyle = maskGrad;
    ctx.fillRect(0, 175, 265, 265);

    // Classic soft ginger-tabby forehead 'M' markings above the eyes (around x = 128)
    ctx.strokeStyle = 'rgba(136, 62, 22, 0.62)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 9;
    for (const [x0, y0, x1, y1] of [
      [128, 134, 128, 194],
      [106, 144, 114, 198],
      [150, 144, 142, 198],
      [76, 224, 48, 236],
      [78, 242, 50, 254],
      [180, 224, 208, 236],
      [178, 242, 206, 254],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }

    // Soft warm peach cheek blush below outer corners of eyes
    for (const cx of [92, 164]) {
      const blush = ctx.createRadialGradient(cx, 286, 3, cx, 286, 22);
      blush.addColorStop(0, 'rgba(235, 138, 124, 0.36)');
      blush.addColorStop(1, 'rgba(235, 138, 124, 0)');
      ctx.fillStyle = blush;
      ctx.fillRect(cx - 24, 262, 48, 48);
    }
  } else {
    // Body saddle: warm honey-ginger back with tabby saddle stripes & cream chest/belly
    const backGrad = ctx.createLinearGradient(0, 0, 0, 512);
    backGrad.addColorStop(0.0, '#d58240');
    backGrad.addColorStop(0.55, '#e2a264');
    backGrad.addColorStop(0.84, '#f3e5ce');
    backGrad.addColorStop(1.0, '#f8efde');
    ctx.fillStyle = backGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Soft tabby dorsal stripes wrapping across the back
    ctx.fillStyle = 'rgba(146, 72, 26, 0.34)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(384, 78 + i * 52, 210, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft cream chest bib centered on +Z front (x = 128)
    const chestGrad = ctx.createRadialGradient(128, 260, 22, 128, 260, 128);
    chestGrad.addColorStop(0.0, 'rgba(253, 247, 236, 0.98)');
    chestGrad.addColorStop(0.68, 'rgba(248, 239, 222, 0.88)');
    chestGrad.addColorStop(1.0, 'rgba(248, 239, 222, 0)');
    ctx.fillStyle = chestGrad;
    ctx.fillRect(0, 110, 265, 300);
  }

  // Fine painterly directional fur strokes for tactile semirealistic softness
  let seed = mode === 'head' ? 9123 : 4481;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 2400; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const len = 5 + rnd() * 8;
    const bright = rnd() > 0.5;
    ctx.strokeStyle = bright ? 'rgba(255, 248, 234, 0.14)' : 'rgba(120, 66, 30, 0.10)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rnd() - 0.5) * 2.6, y + len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Paint a seamless ginger-tabby ringed coat texture with a cream tip for the
 * single continuous sculpted feline tail (v = 0 base -> v = 1 tip).
 */
function createCatTailTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm ginger gradient tapering to soft cream tail tip
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#d88542');
  g.addColorStop(0.76, '#df9654');
  g.addColorStop(0.87, '#f4e7cf');
  g.addColorStop(1.0, '#fbf3e4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);

  // Soft painterly tabby rings along the tail (blurred edges, zero harsh bands)
  for (const ry of [92, 185, 278, 362]) {
    const rg = ctx.createLinearGradient(0, ry - 26, 0, ry + 26);
    rg.addColorStop(0, 'rgba(148, 72, 26, 0)');
    rg.addColorStop(0.5, 'rgba(148, 72, 26, 0.52)');
    rg.addColorStop(1, 'rgba(148, 72, 26, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, ry - 26, 256, 52);
  }

  // Fine directional fur strokes
  let seed = 7319;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 1200; i++) {
    const x = rnd() * 256;
    const y = rnd() * 512;
    ctx.strokeStyle = rnd() > 0.5 ? 'rgba(255, 248, 232, 0.14)' : 'rgba(110, 58, 22, 0.11)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rnd() - 0.5) * 2, y + 7 + rnd() * 7);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Paint a luminous semirealistic stylized cat iris (256x256 sRGB):
 * warm golden-amber outer ring blending into clear emerald center + radial fibers + upper lid shadow.
 */
function createCatIrisTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#efe9de';
  ctx.fillRect(0, 0, 256, 256);

  const cx = 128, cy = 128;
  const rad = ctx.createRadialGradient(cx, cy, 22, cx, cy, 118);
  rad.addColorStop(0.0, '#6ed0a2');
  rad.addColorStop(0.34, '#cfa948');
  rad.addColorStop(0.76, '#da8a2c');
  rad.addColorStop(0.91, '#583012');
  rad.addColorStop(1.0, '#23140a');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 242, 188, 0.26)' : 'rgba(88, 44, 12, 0.18)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32);
    ctx.lineTo(cx + Math.cos(a) * 108, cy + Math.sin(a) * 108);
    ctx.stroke();
  }

  // Soft lower-iris luminous bounce crescent
  const bounce = ctx.createRadialGradient(cx, cy + 48, 8, cx, cy + 48, 66);
  bounce.addColorStop(0, 'rgba(255, 248, 206, 0.62)');
  bounce.addColorStop(1, 'rgba(255, 248, 206, 0)');
  ctx.fillStyle = bounce;
  ctx.beginPath();
  ctx.arc(cx, cy, 112, 0, Math.PI * 2);
  ctx.fill();

  // Subtle upper eyelid ambient occlusion
  const topSh = ctx.createLinearGradient(0, 10, 0, 120);
  topSh.addColorStop(0, 'rgba(20, 12, 16, 0.56)');
  topSh.addColorStop(1, 'rgba(20, 12, 16, 0)');
  ctx.fillStyle = topSh;
  ctx.fillRect(0, 0, 256, 125);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sculpted rounded chibi cat ear geometry (broad curved triangular shell).
 */
function createCatEarGeometry(inner = false) {
  const geo = new THREE.ConeGeometry(inner ? 0.039 : 0.056, inner ? 0.068 : 0.092, 18, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Clamp normalized height strictly to [0, 1] so Math.pow never produces NaN at the base vertices!
    const t = Math.max(0, Math.min(1, (y + (inner ? 0.034 : 0.046)) / (inner ? 0.068 : 0.092)));
    z *= 0.54;
    if (z > 0 && !inner) z *= 0.62;
    const tipRound = t > 0.76 ? 1 - (t - 0.76) * 1.1 : 1;
    y *= 0.94 + 0.06 * tipRound;
    z -= Math.pow(t, 1.8) * 0.011;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Build a single continuous, softly tapered fluffy feline tail mesh whose vertices
 * are updated smoothly along a 3D Catmull-Rom spline every frame (zero bead seams!).
 */
function createSmoothTail(material) {
  const lengthSegs = 22;
  const radialSegs = 12;
  const vertCount = (lengthSegs + 1) * (radialSegs + 1) + 1; // +1 rounded tip vertex
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  for (let i = 0; i <= lengthSegs; i++) {
    const v = i / lengthSegs;
    for (let j = 0; j <= radialSegs; j++) {
      const idx = i * (radialSegs + 1) + j;
      uvs[idx * 2] = j / radialSegs;
      uvs[idx * 2 + 1] = 1 - v; // top of canvas (base) -> bottom (cream tip)
    }
  }
  // Tip cap UV
  const tipVert = (lengthSegs + 1) * (radialSegs + 1);
  uvs[tipVert * 2] = 0.5;
  uvs[tipVert * 2 + 1] = 0.0;

  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = a + 1;
      const c = (i + 1) * (radialSegs + 1) + j;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const lastRing = lengthSegs * (radialSegs + 1);
  for (let j = 0; j < radialSegs; j++) {
    indices.push(lastRing + j, tipVert, lastRing + j + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  // Scratch vectors to avoid per-frame GC allocations
  const pts = Array.from({ length: 6 }, () => new THREE.Vector3());
  const curve = new THREE.CatmullRomCurve3(pts);
  const center = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const upRef = new THREE.Vector3(0, 1, 0);

  function updateSpine(time, boatRoll, boatPitch, wagSpeed, wagAmp, drowsy) {
    // Cozy feline S-curve sweeping backward and gently curving starboard-up
    const rollComp = -boatRoll * 0.24;
    const pitchComp = -boatPitch * 0.14;
    const sway1 = Math.sin(time * wagSpeed) * wagAmp;
    const sway2 = Math.sin(time * wagSpeed - 0.9) * wagAmp * 1.45;
    const sway3 = Math.sin(time * wagSpeed - 1.8) * wagAmp * 1.9;
    const lift = 1 - drowsy * 0.42;

    pts[0].set(0.0, 0.072, -0.145);
    pts[1].set(0.025 + sway1 * 0.18 + rollComp * 0.2, 0.082 + pitchComp * 0.2, -0.215);
    pts[2].set(0.078 + sway1 * 0.55 + rollComp * 0.5, 0.118 + 0.03 * lift, -0.270);
    pts[3].set(0.112 + sway2 * 0.85 + rollComp * 0.8, 0.178 + 0.04 * lift, -0.282);
    pts[4].set(0.105 + sway3 * 1.05 + rollComp * 0.9, 0.238 + 0.04 * lift, -0.258);
    pts[5].set(0.088 + sway3 * 1.18 + rollComp * 0.95, 0.278 + 0.045 * lift, -0.228);

    const posAttr = geo.attributes.position;
    for (let i = 0; i <= lengthSegs; i++) {
      const u = i / lengthSegs;
      curve.getPoint(u, center);
      curve.getTangent(u, tangent).normalize();

      // Stable frame along tail
      if (Math.abs(tangent.dot(upRef)) > 0.92) {
        normal.set(1, 0, 0).cross(tangent).normalize();
      } else {
        normal.copy(upRef).cross(tangent).normalize();
      }
      binormal.copy(tangent).cross(normal).normalize();

      // Fluffy feline tail thickness: sturdy base, gently fuller mid-fluff, soft rounded tip
      const tipTaper = u > 0.88 ? Math.cos(((u - 0.88) / 0.12) * Math.PI * 0.48) : 1.0;
      const radius = (0.029 - u * 0.005 + Math.sin(u * Math.PI) * 0.005) * tipTaper;

      for (let j = 0; j <= radialSegs; j++) {
        const ang = (j / radialSegs) * Math.PI * 2;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const idx = i * (radialSegs + 1) + j;
        posAttr.setXYZ(
          idx,
          center.x + (normal.x * ca + binormal.x * sa) * radius,
          center.y + (normal.y * ca + binormal.y * sa) * radius,
          center.z + (normal.z * ca + binormal.z * sa) * radius
        );
      }
    }

    // Rounded end cap right past the final spline point
    curve.getPoint(1, center);
    curve.getTangent(1, tangent).normalize();
    posAttr.setXYZ(
      tipVert,
      center.x + tangent.x * 0.011,
      center.y + tangent.y * 0.011,
      center.z + tangent.z * 0.011
    );

    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
  }

  // Initialize once so bounding sphere & normals are valid immediately
  updateSpine(0, 0, 0, 1.7, 0.032, 0);
  return { mesh, updateSpine };
}

export function createChibiCat(parent, anchorPos) {
  const root = new THREE.Group();
  root.name = 'chibi-cat';
  root.position.copy(anchorPos);
  // Facing gracefully port-forward toward the establishing Hero & Dossier close-up cameras
  root.rotation.y = -0.36;
  parent.add(root);

  // Materials
  const headFurMat = createVelvetFurMaterial({
    map: createCatCoatTexture('head'),
    color: '#ffffff',
    sheenColor: '#fff5e2',
    rimColor: '#ffe0ba',
    roughness: 0.86,
  });
  const bodyFurMat = createVelvetFurMaterial({
    map: createCatCoatTexture('body'),
    color: '#ffffff',
    sheenColor: '#fff2db',
    rimColor: '#ffdcb2',
    roughness: 0.87,
  });
  const tailFurMat = createVelvetFurMaterial({
    map: createCatTailTexture(),
    color: '#ffffff',
    sheenColor: '#fff2db',
    rimColor: '#ffdfb8',
    roughness: 0.87,
  });
  const creamFurMat = createVelvetFurMaterial({
    color: '#f6ecda',
    sheenColor: '#ffffff',
    rimColor: '#ffe8c8',
    roughness: 0.88,
  });
  const gingerFurMat = createVelvetFurMaterial({
    color: '#da8a48',
    sheenColor: '#ffe0ba',
    rimColor: '#ffd096',
    roughness: 0.86,
  });
  const innerEarMat = createVelvetFurMaterial({
    color: '#eba99e',
    sheenColor: '#ffdcd4',
    rimColor: '#ffd4ca',
    roughness: 0.90,
  });
  const noseMat = new THREE.MeshPhysicalMaterial({
    color: '#e27f7a',
    roughness: 0.30,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
  });
  const scarfMat = createClothMaterial({
    color: '#b83828', // Vermilion explorer neckerchief
    roughness: 0.86,
    sheen: 0.65,
    repeat: 7,
  });
  const bellMat = createMetalMaterial('brass', 'polished');
  const darkInkMat = new THREE.MeshStandardMaterial({ color: '#2b1c17', roughness: 0.52 });
  const irisTex = createCatIrisTexture();
  const irisMat = new THREE.MeshStandardMaterial({ map: irisTex, roughness: 0.20, metalness: 0.0 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: '#110d0f' });
  const corneaMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.025,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ior: 1.48,
    transparent: true,
    opacity: 0.22,
  });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  // Soft grounded contact shadow disc directly on the indigo bow cushion
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128; shadowCanvas.height = 128;
  const sctx = shadowCanvas.getContext('2d');
  const sg = sctx.createRadialGradient(64, 64, 12, 64, 64, 60);
  sg.addColorStop(0, 'rgba(10, 14, 22, 0.58)');
  sg.addColorStop(0.65, 'rgba(10, 14, 22, 0.26)');
  sg.addColorStop(1, 'rgba(10, 14, 22, 0)');
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.48),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, 0.004, -0.01);
  root.add(contactShadow);

  // =========================================================================
  // 1. QUADRUPED SEATED CAT BODY (Strictly Non-Humanoid, rotation.y = 0!)
  // =========================================================================
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Plump quadruped feline torso: elongated along +Z/-Z, rounded hindquarters at -Z
  const torsoGeo = new THREE.SphereGeometry(0.132, 34, 26);
  const tPos = torsoGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    let x = tPos.getX(i), y = tPos.getY(i), z = tPos.getZ(i);
    z *= 1.28; // True quadruped length along Z!
    x *= 0.88 + (z < 0 ? Math.min(0.16, -z * 0.85) : -z * 0.25);
    y *= 0.88;
    if (y < -0.062) y = -0.062 + (y + 0.062) * 0.30; // Softly seated on cushion
    if (y > 0) y += Math.cos(z * 5.8) * 0.009;
    tPos.setXYZ(i, x, y, z);
  }
  torsoGeo.computeVertexNormals();
  const torso = new THREE.Mesh(torsoGeo, bodyFurMat);
  torso.position.set(0, 0.112, -0.018);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  // Soft fluffy cream chest ruff nestled under chin/scarf
  const chestFluff = new THREE.Mesh(new THREE.SphereGeometry(0.068, 20, 16), creamFurMat);
  chestFluff.scale.set(1.02, 0.90, 0.72);
  chestFluff.position.set(0, 0.126, 0.105);
  chestFluff.castShadow = true;
  bodyGroup.add(chestFluff);

  // Folded quadruped haunches + tucked hind paws (left & right)
  for (const side of [-1, 1]) {
    const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.080, 20, 16), gingerFurMat);
    haunch.scale.set(0.76, 0.86, 1.18);
    haunch.position.set(side * 0.084, 0.080, -0.072);
    haunch.rotation.y = side * -0.16;
    haunch.castShadow = true;
    haunch.receiveShadow = true;
    bodyGroup.add(haunch);

    const hindPaw = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), creamFurMat);
    hindPaw.scale.set(0.95, 0.60, 1.30);
    hindPaw.position.set(side * 0.086, 0.022, 0.008);
    hindPaw.castShadow = true;
    bodyGroup.add(hindPaw);
  }

  // Seamless Capsule front quadruped legs + marshmallow paws (zero cylinder cap seams!)
  const frontPaws = [];
  for (const side of [-1, 1]) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.050, 0.108, 0.095);
    bodyGroup.add(legPivot);

    // Smooth rounded upper shoulder blend into chest
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 12), creamFurMat);
    shoulder.scale.set(0.95, 1.08, 0.95);
    shoulder.position.set(0, -0.004, -0.002);
    legPivot.add(shoulder);

    // Seamless rounded capsule foreleg
    const foreLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.056, 10, 16), creamFurMat);
    foreLeg.position.set(0, -0.048, 0.010);
    foreLeg.rotation.x = 0.16;
    foreLeg.castShadow = true;
    foreLeg.receiveShadow = true;
    legPivot.add(foreLeg);

    // Plump marshmallow front paw grounded firmly on the bow cushion
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 12), creamFurMat);
    paw.scale.set(0.98, 0.62, 1.24);
    paw.position.set(0, -0.086, 0.028);
    paw.castShadow = true;
    legPivot.add(paw);

    // Subtle dark toe-crease lines
    for (const tx of [-0.0095, 0.0095]) {
      const toe = new THREE.Mesh(new THREE.BoxGeometry(0.0028, 0.007, 0.013), darkInkMat);
      toe.position.set(tx, -0.090, 0.062);
      legPivot.add(toe);
    }

    frontPaws.push(legPivot);
  }

  // =========================================================================
  // 2. WOVEN VERMILION EXPLORER NECKERCHIEF + BRASS COLLAR BELL
  // =========================================================================
  const scarfGroup = new THREE.Group();
  scarfGroup.position.set(0, 0.178, 0.066);
  bodyGroup.add(scarfGroup);

  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.017, 12, 28), scarfMat);
  scarfRing.rotation.x = Math.PI / 2 + 0.20;
  scarfRing.castShadow = true;
  scarfGroup.add(scarfRing);

  const scarfKnot = new THREE.Mesh(new THREE.SphereGeometry(0.019, 14, 12), scarfMat);
  scarfKnot.scale.set(1.15, 0.88, 0.80);
  scarfKnot.position.set(0.018, -0.018, 0.078);
  scarfGroup.add(scarfKnot);

  // Two neat small cloth tails draped cleanly downward over the chest (zero cheek clipping!)
  const scarfTails = [];
  for (let i = 0; i < 2; i++) {
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0.018 + (i === 0 ? -0.009 : 0.012), -0.024, 0.079);
    const tailGeo = new THREE.PlaneGeometry(0.026, 0.064, 3, 5);
    tailGeo.translate(0, -0.032, 0);
    const tailMesh = new THREE.Mesh(tailGeo, scarfMat);
    tailMesh.rotation.set(-0.18, (i === 0 ? -0.18 : 0.22), (i === 0 ? -0.14 : 0.16));
    tailPivot.add(tailMesh);
    scarfGroup.add(tailPivot);
    scarfTails.push(tailPivot);
  }

  // Polished brass collar bell gleaming cleanly at throat center
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.016, 16, 14), bellMat);
  bell.position.set(-0.008, -0.036, 0.086);
  bell.castShadow = true;
  scarfGroup.add(bell);
  const bellSlit = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.0038, 0.005), darkInkMat);
  bellSlit.position.set(-0.008, -0.044, 0.100);
  scarfGroup.add(bellSlit);

  // =========================================================================
  // 3. SCULPTED CHIBI CAT HEAD (True Wide-Cheeked Chibi, rotation.y = 0!)
  // =========================================================================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.248, 0.082);
  bodyGroup.add(headGroup);

  // Wide-cheeked oblate chibi cranium (+Z front, +X/-X soft plush cheeks!)
  const headGeo = new THREE.SphereGeometry(0.130, 38, 30);
  const hPos = headGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    let x = hPos.getX(i), y = hPos.getY(i), z = hPos.getZ(i);
    // Wider plush lower cheeks along X, slightly softer front-to-back along Z
    x *= 1.15 + (y < 0 ? Math.min(0.09, -y * 0.65) : -y * 0.20);
    y *= 0.89;
    z *= 0.93;
    // Gentle orbital socket dimple so large glossy chibi eyes nestle naturally
    if (z > 0.055 && Math.abs(x) > 0.022 && Math.abs(x) < 0.085 && y > -0.012 && y < 0.048) {
      z -= 0.007;
    }
    hPos.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();
  const headMesh = new THREE.Mesh(headGeo, headFurMat);
  // IMPORTANT: rotation.y = 0 keeps wide cheeks on X, flat face on +Z, and u=0.25 tabby mask dead-center!
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // Subtle blended cheek fluff tufts (tucked softly into the lower cheek silhouette)
  for (const side of [-1, 1]) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.032, 10), creamFurMat);
    tuft.position.set(side * 0.146, -0.030, 0.008);
    tuft.rotation.set(0.05, 0, side * -1.48);
    headGroup.add(tuft);
  }

  // Expressive Muzzle: soft cream whisker pads + coral nose + cute dark 'w' smile!
  // Note: front of skull at y = -0.020 is z ≈ 0.118, so pads sit gently proud and nose/mouth shine clearly!
  for (const side of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), creamFurMat);
    pad.scale.set(1.10, 0.82, 0.68);
    pad.position.set(side * 0.020, -0.024, 0.116);
    headGroup.add(pad);
  }
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.019, 14, 10), creamFurMat);
  chin.scale.set(1.12, 0.68, 0.68);
  chin.position.set(0, -0.042, 0.110);
  headGroup.add(chin);

  // Cute inverted-triangle glossy coral-pink nose proud of the muzzle
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 16, 14), noseMat);
  nose.scale.set(1.28, 0.82, 0.78);
  nose.position.set(0, -0.009, 0.132);
  headGroup.add(nose);

  // Crisp delicate feline 'w' smile cleanly in front of whisker pads
  const philtrum = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.012, 6), darkInkMat);
  philtrum.position.set(0, -0.020, 0.133);
  headGroup.add(philtrum);

  for (const side of [-1, 1]) {
    const mCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.025, 0.133),
      new THREE.Vector3(side * 0.011, -0.034, 0.132),
      new THREE.Vector3(side * 0.024, -0.027, 0.126),
    ]);
    const mouth = new THREE.Mesh(new THREE.TubeGeometry(mCurve, 10, 0.0024, 6, false), darkInkMat);
    headGroup.add(mouth);
  }

  // Delicate, fine softly-curved whiskers (3 per cheek)
  const whiskerMat = new THREE.MeshStandardMaterial({
    color: '#efe7d8',
    roughness: 0.7,
    transparent: true,
    opacity: 0.82,
  });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const yOff = -0.017 - i * 0.0085;
      const wCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.046, yOff, 0.114),
        new THREE.Vector3(side * 0.110, yOff + (1 - i) * 0.006, 0.096),
        new THREE.Vector3(side * 0.168, yOff + (1 - i) * 0.009 - 0.010, 0.068),
      ]);
      const whisker = new THREE.Mesh(new THREE.TubeGeometry(wCurve, 8, 0.0010, 4, false), whiskerMat);
      headGroup.add(whisker);
    }
  }

  // Articulated Feline Ears (Left & Right)
  const ears = [];
  for (const side of [-1, 1]) {
    const earPivot = new THREE.Group();
    earPivot.position.set(side * 0.088, 0.084, 0.002);
    earPivot.rotation.set(0.12, side * 0.18, side * -0.34);
    headGroup.add(earPivot);

    const outerEar = new THREE.Mesh(createCatEarGeometry(false), gingerFurMat);
    outerEar.position.y = 0.043;
    outerEar.castShadow = true;
    earPivot.add(outerEar);

    const innerEar = new THREE.Mesh(createCatEarGeometry(true), innerEarMat);
    innerEar.position.set(0, 0.039, 0.012);
    earPivot.add(innerEar);

    ears.push({ pivot: earPivot, baseZ: side * -0.34, baseX: 0.12, side });
  }

  // Large, Expressive, Forward-Facing Layered Chibi Eyes (Left & Right)
  const eyes = [];
  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.048, 0.014, 0.104);
    eyeGroup.rotation.y = side * 0.15; // Forward-facing & adorable!
    headGroup.add(eyeGroup);

    // Soft curved upper lash rim framing the big round chibi eye
    const lashCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.028, 0.012, 0.015),
      new THREE.Vector3(-0.016, 0.028, 0.017),
      new THREE.Vector3(0, 0.034, 0.018),
      new THREE.Vector3(0.016, 0.028, 0.017),
      new THREE.Vector3(0.028, 0.012, 0.015),
    ]);
    const lash = new THREE.Mesh(new THREE.TubeGeometry(lashCurve, 16, 0.0018, 6, false), darkInkMat);
    eyeGroup.add(lash);

    // Luminous golden-emerald iris dome
    const irisMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.034, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
      irisMat
    );
    irisMesh.rotation.x = Math.PI / 2;
    irisMesh.scale.set(1.0, 1.04, 0.62);
    eyeGroup.add(irisMesh);

    // Dynamic vertical feline pupil (dilates rounder at night!)
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 12), pupilMat);
    pupil.scale.set(0.60, 1.12, 0.34);
    pupil.position.set(0, 0, 0.019);
    eyeGroup.add(pupil);

    // Glossy clearcoat cornea dome
    const cornea = new THREE.Mesh(new THREE.SphereGeometry(0.0355, 22, 18), corneaMat);
    cornea.scale.set(1.0, 1.04, 0.65);
    eyeGroup.add(cornea);

    // Crisp dual specular catchlights
    const catchBig = new THREE.Mesh(new THREE.SphereGeometry(0.0076, 10, 8), catchlightMat);
    catchBig.position.set(-0.010, 0.011, 0.0235);
    eyeGroup.add(catchBig);

    const catchSmall = new THREE.Mesh(new THREE.SphereGeometry(0.0036, 8, 6), catchlightMat);
    catchSmall.position.set(0.011, -0.009, 0.0235);
    eyeGroup.add(catchSmall);

    // Animated upper eyelid cap (hidden when wide awake; sweeps down smoothly during blink/drowsy/pet)
    const upperLid = new THREE.Mesh(
      new THREE.SphereGeometry(0.0365, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
      gingerFurMat
    );
    upperLid.scale.set(1.01, 1.03, 0.66);
    upperLid.rotation.x = -1.45;
    upperLid.visible = false;
    eyeGroup.add(upperLid);

    // Happy squint arc '^' shown during click-to-pet purr
    const squintCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.027, -0.004, 0.026),
      new THREE.Vector3(0, 0.014, 0.029),
      new THREE.Vector3(0.027, -0.004, 0.026),
    ]);
    const squintArc = new THREE.Mesh(new THREE.TubeGeometry(squintCurve, 10, 0.0042, 6, false), darkInkMat);
    squintArc.visible = false;
    eyeGroup.add(squintArc);

    eyes.push({ eyeGroup, pupil, upperLid, squintArc, side });
  }

  // =========================================================================
  // 4. SINGLE SMOOTH CONTINUOUS TAPERED FLUFFY TAIL (Zero Bead Seams!)
  // =========================================================================
  const smoothTail = createSmoothTail(tailFurMat);
  bodyGroup.add(smoothTail.mesh);

  // Mark every cat mesh for click-to-pet raycasting
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.interactiveType = 'cat';
      obj.userData.interactiveLabel = 'Pet Chibi Cat';
    }
  });

  // Animation state
  let nextBlink = 2.8;
  let blinkElapsed = 1.0;
  let petTimer = 0;
  let headYaw = 0;
  let headPitch = 0;
  let curMoodDrowsy = 0;

  function pet() {
    petTimer = 2.2;
  }

  function update(time, dt, {
    pointerNDC = { x: 0, y: 0 },
    boatRoll = 0,
    boatPitch = 0,
    chapterProgress = 0,
    isNight = false,
    reducedMotion = false,
  } = {}) {
    const t = reducedMotion ? 1.5 : time;
    if (petTimer > 0) petTimer = Math.max(0, petTimer - dt);

    // Subtle cozy breathing motion on torso
    const breathe = Math.sin(t * 2.35);
    torso.scale.set(1 + breathe * 0.016, 1 + breathe * 0.022, 1 + breathe * 0.012);

    // Drowsiness increases smoothly near Moonlit Night chapter
    const targetDrowsy = isNight && petTimer <= 0 ? 0.52 : 0.0;
    curMoodDrowsy += (targetDrowsy - curMoodDrowsy) * (1 - Math.exp(-dt * 2.5));

    // Head tracking toward pointer + gentle chapter curiosity
    const chapterTurn =
      chapterProgress > 0.45 && chapterProgress < 0.72 ? 0.25 :
      chapterProgress >= 0.72 && chapterProgress < 0.88 ? -0.22 :
      0.0;
    const targetYaw = THREE.MathUtils.clamp(pointerNDC.x * 0.40 + chapterTurn, -0.56, 0.56);
    const targetPitch = THREE.MathUtils.clamp(
      -pointerNDC.y * 0.18 + (petTimer > 0 ? -0.14 : curMoodDrowsy * 0.15),
      -0.28,
      0.26
    );

    const headDamp = reducedMotion ? 1.0 : 1 - Math.exp(-dt * 5.2);
    headYaw += (targetYaw - headYaw) * headDamp;
    headPitch += (targetPitch - headPitch) * headDamp;

    const petRoll = petTimer > 0 ? Math.sin(t * 9.0) * 0.11 : 0;
    headGroup.rotation.set(headPitch + Math.sin(t * 1.1) * 0.022, headYaw, petRoll - boatRoll * 0.42);
    headGroup.position.y = 0.248 + breathe * 0.004 - curMoodDrowsy * 0.012;

    // Natural asymmetric blinking + pet happy squint
    if (!reducedMotion) {
      blinkElapsed += dt;
      if (time >= nextBlink) {
        blinkElapsed = 0;
        nextBlink = time + 3.0 + ((Math.sin(time * 17.3) * 0.5 + 0.5) * 3.4);
      }
    }
    const blinkAmount = blinkElapsed < 0.18 ? Math.sin((blinkElapsed / 0.18) * Math.PI) : 0;
    const isHappy = petTimer > 0;
    const lidClosed = Math.max(blinkAmount, curMoodDrowsy * 0.55, isHappy ? 1.0 : 0);

    // Pupil dilates wider at twilight/night, slimmer at bright noon
    const pupilW = isNight ? 0.90 : 0.58;
    for (const e of eyes) {
      e.upperLid.visible = lidClosed > 0.04;
      e.upperLid.rotation.x = THREE.MathUtils.lerp(-1.45, 0.20, lidClosed);
      e.squintArc.visible = isHappy;
      e.pupil.scale.x = pupilW;
      e.pupil.position.x = THREE.MathUtils.clamp(pointerNDC.x * 0.0055, -0.006, 0.006);
      e.pupil.position.y = THREE.MathUtils.clamp(pointerNDC.y * 0.0045, -0.005, 0.005);
    }

    // Independent ear twitches & perk on pet
    for (const ear of ears) {
      const twitchPhase = Math.sin(t * 0.95 + ear.side * 2.1);
      const twitch = twitchPhase > 0.96 && !reducedMotion ? Math.sin(t * 28.0) * 0.18 : 0;
      const perk = isHappy ? 0.14 : -curMoodDrowsy * 0.10;
      ear.pivot.rotation.z = ear.baseZ + ear.side * (twitch - perk);
      ear.pivot.rotation.x = ear.baseX + (isHappy ? -0.08 : 0);
    }

    // Continuous smooth tail wave balancing against boat sway + happy wag when petted
    const wagSpeed = isHappy ? 7.2 : 1.75;
    const wagAmp = isHappy ? 0.068 : 0.028;
    smoothTail.updateSpine(t, boatRoll, boatPitch, wagSpeed, wagAmp, curMoodDrowsy);

    // Cute right-paw pat during happy pet
    if (frontPaws[1]) {
      frontPaws[1].rotation.x = isHappy ? -Math.abs(Math.sin(t * 8.0)) * 0.34 : 0;
    }

    // Gentle fluttering vermilion neckerchief tails over chest
    scarfTails.forEach((tp, idx) => {
      tp.rotation.x = -0.05 + Math.sin(t * 3.1 + idx * 1.4) * 0.07;
      tp.rotation.z = (idx === 0 ? -0.04 : 0.04) + Math.cos(t * 2.4 + idx) * 0.06;
    });
  }

  return { group: root, headGroup, pet, update };
}
