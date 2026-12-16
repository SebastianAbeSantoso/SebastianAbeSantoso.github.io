/**
 * Living lake wildlife & botanical atmosphere:
 * - Perching butterfly (MengTo perching-butterfly: cruises, lands on bow, startles on hover)
 * - Distant procedural wagtails (adapted from animate-procedural-birds)
 * - Instanced drifting petals/leaves (3d-falling-leaves: coupled tumble & lateral slip)
 * - Weathered lake pilings & bobbing water-lily lotus pads
 * - Warm rising fireflies awakening at golden hour / night
 */

import { createWoodMaterial } from './materials.js';

const THREE = window.THREE;

/**
 * Articulated 3D Swallowtail Butterfly that cruises around the skiff,
 * settles onto the port bow gunwale, and takes off when disturbed.
 */
function createPerchingButterfly(scene, boatGroup) {
  const bfly = new THREE.Group();
  bfly.name = 'perching-butterfly';

  const bodyMat = new THREE.MeshStandardMaterial({ color: '#221c19', roughness: 0.75 });
  const thorax = new THREE.Mesh(new THREE.CapsuleGeometry(0.004, 0.022, 4, 8), bodyMat);
  thorax.rotation.x = Math.PI / 2;
  bfly.add(thorax);

  // Hand-painted golden-ivory swallowtail wing canvas texture
  const wc = document.createElement('canvas');
  wc.width = 128; wc.height = 128;
  const ctx = wc.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  const g = ctx.createRadialGradient(24, 60, 6, 62, 60, 74);
  g.addColorStop(0, '#fff4d2');
  g.addColorStop(0.55, '#eab554');
  g.addColorStop(0.82, '#8b4320');
  g.addColorStop(1, '#231814');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(8, 64);
  ctx.bezierCurveTo(28, 14, 108, 10, 118, 44);
  ctx.bezierCurveTo(124, 68, 92, 82, 74, 82);
  ctx.bezierCurveTo(96, 98, 78, 122, 52, 116);
  ctx.bezierCurveTo(28, 110, 14, 88, 8, 64);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 248, 224, 0.72)';
  for (const [x, y, r] of [[86, 36, 5], [98, 52, 4], [64, 100, 4]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  const wingTex = new THREE.CanvasTexture(wc);
  wingTex.colorSpace = THREE.SRGBColorSpace;
  const wingMat = new THREE.MeshStandardMaterial({
    map: wingTex,
    transparent: true,
    alphaTest: 0.2,
    side: THREE.DoubleSide,
    roughness: 0.62,
  });

  const wings = [];
  for (const side of [-1, 1]) {
    const wp = new THREE.Group();
    const wGeo = new THREE.PlaneGeometry(0.055, 0.068);
    wGeo.rotateX(-Math.PI / 2);
    wGeo.translate(side * 0.028, 0, 0);
    if (side < 0) {
      const uv = wGeo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    }
    const wMesh = new THREE.Mesh(wGeo, wingMat);
    wp.add(wMesh);
    bfly.add(wp);
    wings.push({ pivot: wp, side });
  }

  scene.add(bfly);

  // Perch anchor in boat-local space (port bow gunwale beside the cat!)
  const perchLocal = new THREE.Vector3(-0.34, 0.565, 1.54);
  const perchWorld = new THREE.Vector3();
  const prevPos = new THREE.Vector3();
  let state = 'perched'; // 'perched' | 'cruise'
  let timer = 5.5;
  let orbitAng = 0;

  function startle() {
    if (state === 'perched') {
      state = 'cruise';
      timer = 6.5;
    }
  }

  function update(time, dt, reducedMotion = false) {
    boatGroup.updateWorldMatrix(true, false);
    perchWorld.copy(perchLocal).applyMatrix4(boatGroup.matrixWorld);

    if (reducedMotion) {
      bfly.position.copy(perchWorld);
      bfly.rotation.set(0, 0.8, 0);
      wings[0].pivot.rotation.z = -0.35;
      wings[1].pivot.rotation.z = 0.35;
      return;
    }

    timer -= dt;
    if (timer <= 0) {
      state = state === 'perched' ? 'cruise' : 'perched';
      timer = state === 'perched' ? 7.0 : 8.5;
    }

    prevPos.copy(bfly.position);
    let targetPos;
    let flapFreq;
    let flapAmp;

    if (state === 'perched') {
      targetPos = perchWorld;
      flapFreq = 1.6;
      flapAmp = 0.22;
    } else {
      orbitAng += dt * 0.72;
      targetPos = new THREE.Vector3(
        Math.cos(orbitAng) * 1.45 - 0.15,
        0.95 + Math.sin(orbitAng * 2.1) * 0.28,
        Math.sin(orbitAng) * 1.65 + 0.65
      );
      flapFreq = 15.0;
      flapAmp = 0.92;
    }

    bfly.position.lerp(targetPos, 1 - Math.exp(-dt * (state === 'perched' ? 3.5 : 2.2)));
    const dx = bfly.position.x - prevPos.x;
    const dz = bfly.position.z - prevPos.z;
    if (Math.hypot(dx, dz) > 0.0005 && state === 'cruise') {
      const targetYaw = Math.atan2(dx, dz);
      bfly.rotation.y += (targetYaw - bfly.rotation.y) * (1 - Math.exp(-dt * 5.0));
      bfly.rotation.z = THREE.MathUtils.clamp(-dx * 4.5, -0.45, 0.45);
    } else {
      bfly.rotation.z *= Math.exp(-dt * 4);
    }

    const flap = Math.sin(time * flapFreq) * flapAmp + (state === 'perched' ? 0.55 : 0.15);
    wings[0].pivot.rotation.z = -flap;
    wings[1].pivot.rotation.z = flap;
  }

  return { group: bfly, startle, update };
}

/**
 * Distant circling lake birds (compact stylized wagtail silhouettes).
 */
function createDistantBirds(scene) {
  const mat = new THREE.MeshStandardMaterial({ color: '#272c36', roughness: 0.8, side: THREE.DoubleSide });
  const birds = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat);
    body.scale.set(0.65, 0.55, 2.2);
    g.add(body);
    const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.09), mat);
    wL.geometry.rotateX(-Math.PI / 2);
    wL.geometry.translate(-0.16, 0, 0);
    const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.09), mat);
    wR.geometry.rotateX(-Math.PI / 2);
    wR.geometry.translate(0.16, 0, 0);
    g.add(wL, wR);
    scene.add(g);
    birds.push({
      group: g, wL, wR,
      radius: 16 + i * 5.5,
      height: 5.5 + i * 1.9,
      speed: 0.14 + i * 0.022,
      phase: i * 1.85,
    });
  }

  function update(time, reducedMotion = false) {
    const t = reducedMotion ? 1.5 : time;
    for (const b of birds) {
      const a = t * b.speed + b.phase;
      const x = Math.cos(a) * b.radius - 4;
      const z = Math.sin(a) * b.radius * 0.72 - 14;
      const y = b.height + Math.sin(a * 2.0) * 0.6;
      b.group.position.set(x, y, z);
      b.group.rotation.y = Math.atan2(-Math.sin(a) * b.radius, Math.cos(a) * b.radius * 0.72);
      const flap = Math.sin(t * 7.5 + b.phase * 3) * 0.52;
      b.wL.rotation.z = -flap;
      b.wR.rotation.z = flap;
    }
  }
  return { update };
}

/**
 * Instanced tumbling leaves/blossoms (MengTo 3d-falling-leaves: coupled tumble + lateral slip).
 */
function createDriftingLeaves(scene) {
  const count = 48;
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, -0.045);
  leafShape.quadraticCurveTo(0.036, -0.01, 0, 0.05);
  leafShape.quadraticCurveTo(-0.036, -0.01, 0, -0.045);
  const geo = new THREE.ShapeGeometry(leafShape, 6);
  const mat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.75,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const palette = [
    new THREE.Color('#f4d2cc'), // pale blossom
    new THREE.Color('#e3a76a'), // warm golden leaf
    new THREE.Color('#c85a3a'), // vermilion autumn maple
    new THREE.Color('#86a478'), // sage willow leaf
  ];

  let sd = 6173;
  const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const seeds = [];
  for (let i = 0; i < count; i++) {
    mesh.setColorAt(i, palette[i % palette.length]);
    seeds.push({
      x0: (rnd() - 0.5) * 14,
      y0: 1.5 + rnd() * 6.5,
      z0: (rnd() - 0.5) * 14,
      phase: rnd() * Math.PI * 2,
      omega: 1.4 + rnd() * 1.6,
      slip: 0.45 + rnd() * 0.55,
      fall: 0.22 + rnd() * 0.24,
      scale: 0.7 + rnd() * 0.65,
    });
  }
  mesh.instanceColor.needsUpdate = true;
  scene.add(mesh);

  const dummy = new THREE.Object3D();
  function update(time, wind = 0.55, reducedMotion = false) {
    const t = reducedMotion ? 2.0 : time;
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const yCycle = ((s.y0 - t * s.fall) % 6.8 + 6.8) % 6.8 + 0.15;
      const angle = s.phase + s.omega * t;
      const sideSlip = -(s.slip / s.omega) * Math.cos(angle);
      const x = ((s.x0 + sideSlip + t * 0.18 * wind + 7) % 14 + 14) % 14 - 7;
      const z = ((s.z0 + Math.sin(t * 0.35 + s.phase) * 0.6 + 7) % 14 + 14) % 14 - 7;
      dummy.position.set(x, yCycle, z);
      dummy.rotation.set(angle, s.phase + t * 0.6, Math.cos(angle * 0.7) * 0.8);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  return { mesh, update };
}

/**
 * Weathered wooden lake mooring pilings & bobbing water-lily lotus pads.
 */
function createLakePilingsAndLotus(scene) {
  const pilingWood = createWoodMaterial({ species: 'kuri', axis: 1, finish: 'raw', ringFreq: 12, waterlineDarken: true });
  const pilingCoords = [
    [-5.8, -4.6, 1.35],
    [-6.3, -4.2, 0.95],
    [-5.4, -5.0, 1.15],
    [6.4,  -6.2, 1.40],
    [6.9,  -5.8, 0.92],
    [-7.8,  2.8, 1.05],
  ];
  for (const [x, z, h] of pilingCoords) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, h + 0.6, 12), pilingWood);
    post.position.set(x, h * 0.5 - 0.3, z);
    post.rotation.set((x % 0.15) * 0.3, 0, (z % 0.12) * 0.3);
    post.castShadow = true;
    post.receiveShadow = true;
    scene.add(post);
  }

  // Bobbing lotus lily pads + occasional pale pink-cream blooms
  const padMat = new THREE.MeshStandardMaterial({ color: '#396147', roughness: 0.72, side: THREE.DoubleSide });
  const petalMat = new THREE.MeshStandardMaterial({ color: '#f7d8dc', roughness: 0.62, side: THREE.DoubleSide });
  const padGeo = new THREE.CircleGeometry(0.24, 18, 0.18, Math.PI * 1.88);
  padGeo.rotateX(-Math.PI / 2);

  const pads = [];
  const padSpecs = [
    [-2.4, 2.3, 1.1, true],  [-2.9, 1.8, 0.8, false], [-2.1, 1.6, 0.7, false],
    [-3.6, -1.8, 1.2, true], [-3.1, -2.3, 0.85, false],[-4.1, -1.4, 0.75, false],
    [1.9,  3.2, 1.05, true], [2.4,  2.8, 0.75, false], [1.4,  3.6, 0.8, false],
    [-1.2, -4.1, 1.15, true],[-1.8, -3.7, 0.78, false],[4.9,  2.1, 1.0, false],
  ];

  padSpecs.forEach(([x, z, sc, hasBloom], idx) => {
    const g = new THREE.Group();
    g.position.set(x, 0.01, z);
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.scale.setScalar(sc);
    pad.rotation.y = idx * 1.2;
    pad.receiveShadow = true;
    g.add(pad);

    if (hasBloom) {
      const bloom = new THREE.Group();
      bloom.position.y = 0.02;
      for (let p = 0; p < 7; p++) {
        const a = (p / 7) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.085, 5), petalMat);
        pet.position.set(Math.cos(a) * 0.032, 0.025, Math.sin(a) * 0.032);
        pet.rotation.set(Math.sin(a) * 0.72, 0, -Math.cos(a) * 0.72);
        bloom.add(pet);
      }
      g.add(bloom);
    }

    scene.add(g);
    pads.push({ group: g, x, z, phase: idx });
  });

  function update(time, water, reducedMotion = false) {
    const t = reducedMotion ? 2.4 : time;
    for (const p of pads) {
      p.group.position.y = water.heightAt(p.x, p.z, t) + 0.012;
    }
  }
  return { update };
}

/**
 * Rising golden fireflies that glow warmly during Golden Hour, Twilight & Night.
 */
function createFireflies(scene) {
  const count = 84;
  const pos = new Float32Array(count * 3);
  let sd = 9301;
  const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const meta = [];
  for (let i = 0; i < count; i++) {
    const x = (rnd() - 0.5) * 14;
    const y = 0.25 + rnd() * 2.8;
    const z = (rnd() - 0.5) * 14;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    meta.push({ x, y, z, phase: rnd() * Math.PI * 2, spd: 0.4 + rnd() * 0.7 });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

  const fc = document.createElement('canvas');
  fc.width = 64; fc.height = 64;
  const fctx = fc.getContext('2d');
  const fg = fctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  fg.addColorStop(0, 'rgba(255, 240, 175, 1)');
  fg.addColorStop(0.4, 'rgba(255, 185, 76, 0.65)');
  fg.addColorStop(1, 'rgba(255, 160, 40, 0)');
  fctx.fillStyle = fg;
  fctx.fillRect(0, 0, 64, 64);

  const mat = new THREE.PointsMaterial({
    map: new THREE.CanvasTexture(fc),
    size: 0.14,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  function update(time, amount, reducedMotion = false) {
    mat.opacity = amount * (reducedMotion ? 0.85 : (0.72 + 0.28 * Math.sin(time * 2.4)));
    points.visible = amount > 0.02;
    if (!points.visible || reducedMotion) return;
    const attr = geo.attributes.position;
    for (let i = 0; i < count; i++) {
      const m = meta[i];
      attr.setXYZ(
        i,
        m.x + Math.sin(time * m.spd + m.phase) * 0.45,
        m.y + Math.sin(time * m.spd * 0.8 + m.phase * 1.7) * 0.28,
        m.z + Math.cos(time * m.spd * 0.9 + m.phase) * 0.45
      );
    }
    attr.needsUpdate = true;
  }
  return { update };
}

/**
 * Fine diagonal 3D rain streaks that appear smoothly during Twilight Drizzle.
 */
function createRainStreaks(scene) {
  const count = 260;
  const pos = new Float32Array(count * 6);
  let sd = 5147;
  const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const drops = [];
  for (let i = 0; i < count; i++) {
    const x = (rnd() - 0.5) * 14;
    const y = rnd() * 7.0;
    const z = (rnd() - 0.5) * 14;
    const len = 0.24 + rnd() * 0.22;
    const spd = 6.2 + rnd() * 3.0;
    drops.push({ x, y, z, len, spd });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({
    color: '#c4d4ea',
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(geo, mat);
  lines.visible = false;
  lines.frustumCulled = false;
  scene.add(lines);

  function update(time, rainAmount, wind = 0.8, reducedMotion = false) {
    lines.visible = rainAmount > 0.04;
    if (!lines.visible) return;
    mat.opacity = Math.min(0.42, rainAmount * 0.44);
    const t = reducedMotion ? 1.5 : time;
    const attr = geo.attributes.position;
    const slantX = 0.08 * wind;
    for (let i = 0; i < count; i++) {
      const d = drops[i];
      const y = ((d.y - t * d.spd) % 7.0 + 7.0) % 7.0 + 0.05;
      const x = ((d.x - t * wind * 0.7 + 7) % 14 + 14) % 14 - 7;
      const z = d.z;
      const base = i * 2;
      attr.setXYZ(base, x, y, z);
      attr.setXYZ(base + 1, x + slantX, y + d.len, z);
    }
    attr.needsUpdate = true;
  }
  return { update };
}

export function createWildlife(scene, boatGroup) {
  const butterfly = createPerchingButterfly(scene, boatGroup);
  const birds = createDistantBirds(scene);
  const leaves = createDriftingLeaves(scene);
  const lotus = createLakePilingsAndLotus(scene);
  const fireflies = createFireflies(scene);
  const rainStreaks = createRainStreaks(scene);

  return {
    butterfly,
    update(time, dt, water, skyState, reducedMotion = false) {
      butterfly.update(time, dt, reducedMotion);
      birds.update(time, reducedMotion);
      leaves.update(time, skyState.wind, reducedMotion);
      lotus.update(time, water, reducedMotion);
      fireflies.update(time, skyState.fireflies, reducedMotion);
      rainStreaks.update(time, skyState.rain, skyState.wind, reducedMotion);
    },
  };
}
