/**
 * 6-chapter scroll camera choreography (MengTo scroll-3d-scene-tour):
 * - Blended centripetal CatmullRomCurve3 + Hermite interpolation (exact landings, curved arcs)
 * - Continuous scroll-driven 5-mood time-of-day mapping
 * - Subtle pointer parallax (damped spherical micro-orbit)
 * - Instant Free Orbit handoff with strict waterline floor clamping
 * - 2.8s skippable Ink-Sketch-to-Lake arrival choreography
 */

const THREE = window.THREE;

export const SCROLL_KEYFRAMES = [
  // 01 · Establishing Hero — port-bow 3/4 view placing the full wooden skiff, chibi cat & stern lantern unobstructed on the right half
  {
    name: 'hero',
    label: 'Opening Drift',
    pos: new THREE.Vector3(-2.45, 1.58, 4.35),
    target: new THREE.Vector3(-0.72, 0.56, -0.10),
    fov: 38,
  },
  // 02 · Operator & Chibi Cat — intimate port-bow close-up (cat framed cleanly left-of-center, Dossier card on right)
  {
    name: 'dossier',
    label: 'Dossier & Craft',
    pos: new THREE.Vector3(-1.12, 0.96, 2.42),
    target: new THREE.Vector3(0.36, 0.62, 1.38),
    fov: 40,
  },
  // 03 · Project Vault — Golden Hour view of 4 Game Cartridges & AI Astrolabe
  {
    name: 'projects',
    label: 'Project Vault',
    pos: new THREE.Vector3(-2.15, 1.38, -0.05),
    target: new THREE.Vector3(0.10, 0.36, -0.54),
    fov: 42,
  },
  // 04 · Archival Ledger — Twilight view over 3D Dossier Book & Brass Compass
  {
    name: 'credentials',
    label: 'Credentials',
    pos: new THREE.Vector3(1.48, 1.42, 0.96),
    target: new THREE.Vector3(-0.18, 0.38, 0.16),
    fov: 41,
  },
  // 05 · The Grand Exhibition — Twilight Drizzle sweeping arc showing all 4 floating frames cleanly right of the card
  {
    name: 'exhibition',
    label: 'Exhibition',
    pos: new THREE.Vector3(-3.65, 1.72, -0.45),
    target: new THREE.Vector3(2.95, 0.64, -3.85),
    fov: 45,
  },
  // 06 · Lantern Harbor — Moonlit Night elevated panorama with fireflies, stern lantern & moonlit lake
  {
    name: 'connect',
    label: 'Connect',
    pos: new THREE.Vector3(-3.45, 1.98, 2.95),
    target: new THREE.Vector3(0.15, 0.65, -0.55),
    fov: 38,
  },
];

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function sstep(x) { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); }

/**
 * Continuous scroll progress -> [moodA, moodB, blendT]
 */
export function getScrollMoodBlend(p) {
  const cp = clamp(p, 0, 1);
  if (cp <= 0.20) return ['morning', 'noon', sstep(cp / 0.20)];
  if (cp <= 0.40) return ['noon', 'golden', sstep((cp - 0.20) / 0.20)];
  if (cp <= 0.60) return ['golden', 'twilight', sstep((cp - 0.40) / 0.20) * 0.52];
  if (cp <= 0.80) return ['golden', 'twilight', lerp(0.52, 1.0, sstep((cp - 0.60) / 0.20))];
  return ['twilight', 'night', sstep((cp - 0.80) / 0.20)];
}

export function createCameraController(camera, domElement) {
  const posCurve = new THREE.CatmullRomCurve3(
    SCROLL_KEYFRAMES.map((k) => k.pos),
    false,
    'centripetal',
    0.45
  );
  const tgtCurve = new THREE.CatmullRomCurve3(
    SCROLL_KEYFRAMES.map((k) => k.target),
    false,
    'centripetal',
    0.45
  );

  // Overhead starting crane pose for the 2.8s ink-sketch-to-lake arrival
  const introStartPos = new THREE.Vector3(0.4, 7.6, 4.4);
  const introStartTarget = new THREE.Vector3(0.0, 0.4, 0.2);

  let mode = 'scroll'; // 'scroll' | 'orbit'
  const curPos = SCROLL_KEYFRAMES[0].pos.clone();
  const curTgt = SCROLL_KEYFRAMES[0].target.clone();
  let curFov = SCROLL_KEYFRAMES[0].fov;

  // Free Orbit spherical coordinates
  const orbitTarget = new THREE.Vector3(0.05, 0.55, 0.15);
  let orbitTheta = 0.72;
  let orbitPhi = 1.24;
  let orbitRadius = 4.95;
  let goalTheta = orbitTheta;
  let goalPhi = orbitPhi;
  let goalRadius = orbitRadius;
  let orbitDragging = false;
  let lastX = 0, lastY = 0;

  // Scratch vectors
  const _goalPos = new THREE.Vector3();
  const _goalTgt = new THREE.Vector3();
  const _linPos = new THREE.Vector3();
  const _linTgt = new THREE.Vector3();
  const _off = new THREE.Vector3();
  const _sph = new THREE.Spherical();

  function sampleScrollPose(p, outPos, outTgt) {
    const cp = clamp(p, 0, 1);
    const segCount = SCROLL_KEYFRAMES.length - 1;
    const scaled = cp * segCount;
    const i0 = Math.min(segCount - 1, Math.floor(scaled));
    const i1 = Math.min(segCount, i0 + 1);
    const lt = scaled - i0;
    const st = sstep(lt);

    const curvePos = posCurve.getPoint(cp);
    _linPos.lerpVectors(SCROLL_KEYFRAMES[i0].pos, SCROLL_KEYFRAMES[i1].pos, st);
    const curveTgt = tgtCurve.getPoint(cp);
    _linTgt.lerpVectors(SCROLL_KEYFRAMES[i0].target, SCROLL_KEYFRAMES[i1].target, st);

    const arcW = Math.sin(lt * Math.PI) * 0.62;
    outPos.lerpVectors(_linPos, curvePos, arcW);
    outTgt.lerpVectors(_linTgt, curveTgt, arcW);
    return lerp(SCROLL_KEYFRAMES[i0].fov, SCROLL_KEYFRAMES[i1].fov, st);
  }

  function setMode(nextMode) {
    if (nextMode === mode) return;
    mode = nextMode;
    if (mode === 'orbit') {
      // Seed orbit smoothly from exact current camera position!
      orbitTarget.set(0.05, 0.55, 0.15);
      _off.copy(curPos).sub(orbitTarget);
      _sph.setFromVector3(_off);
      orbitRadius = goalRadius = clamp(_sph.radius, 1.6, 9.2);
      orbitPhi = goalPhi = clamp(_sph.phi, 0.28, Math.PI * 0.47);
      orbitTheta = goalTheta = _sph.theta;
    }
  }

  // Pointer & wheel handlers for Free Orbit mode
  domElement.addEventListener('pointerdown', (e) => {
    if (mode !== 'orbit' || e.button !== 0) return;
    orbitDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    domElement.setPointerCapture(e.pointerId);
  });

  domElement.addEventListener('pointermove', (e) => {
    if (!orbitDragging || mode !== 'orbit') return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    goalTheta -= dx * 0.0062;
    goalPhi = clamp(goalPhi - dy * 0.0052, 0.26, Math.PI * 0.475);
  });

  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    domElement.addEventListener(ev, () => { orbitDragging = false; });
  }

  domElement.addEventListener('wheel', (e) => {
    if (mode !== 'orbit') return;
    e.preventDefault();
    goalRadius = clamp(goalRadius * Math.exp(e.deltaY * 0.001), 1.5, 9.6);
  }, { passive: false });

  function update(dt, {
    scrollProgress = 0,
    pointerNDC = { x: 0, y: 0 },
    introProgress = 1, // 0..1 during 2.8s ink arrival
    inspectActive = false,
    reducedMotion = false,
    snap = false,
  } = {}) {
    const damp = (snap || reducedMotion) ? 1.0 : (1 - Math.exp(-dt * 6.4));

    if (mode === 'orbit') {
      orbitTheta += (goalTheta - orbitTheta) * damp;
      orbitPhi += (goalPhi - orbitPhi) * damp;
      orbitRadius += (goalRadius - orbitRadius) * damp;

      _sph.set(orbitRadius, orbitPhi, orbitTheta);
      _goalPos.setFromSpherical(_sph).add(orbitTarget);
      _goalPos.y = Math.max(0.38, _goalPos.y); // Never dip below waterline
      curPos.lerp(_goalPos, damp);
      curTgt.lerp(orbitTarget, damp);
      curFov += (40 - curFov) * damp;
    } else {
      const targetFov = sampleScrollPose(scrollProgress, _goalPos, _goalTgt);

      // Blend from overhead arrival crane pose if intro is running
      if (introProgress < 1 && !reducedMotion) {
        const ie = 1 - Math.pow(1 - introProgress, 3.2);
        _goalPos.lerpVectors(introStartPos, _goalPos, ie);
        _goalTgt.lerpVectors(introStartTarget, _goalTgt, ie);
      }

      // Freeze hover parallax while inspecting a 3D prop (3d-orbit-inspect-demo rule 1!)
      if (!inspectActive && !reducedMotion && introProgress >= 0.99) {
        _off.copy(_goalPos).sub(_goalTgt);
        _sph.setFromVector3(_off);
        _sph.theta += pointerNDC.x * 0.085;
        _sph.phi = clamp(_sph.phi - pointerNDC.y * 0.042, 0.26, Math.PI * 0.475);
        _goalPos.setFromSpherical(_sph).add(_goalTgt);
      }

      // Responsive portrait adjustment so full boat stays framed on narrow phones
      const portraitPull = camera.aspect < 0.85 ? (0.85 - camera.aspect) * 1.45 : 0;
      if (portraitPull > 0) {
        _off.copy(_goalPos).sub(_goalTgt).multiplyScalar(1 + portraitPull);
        _goalPos.copy(_goalTgt).add(_off);
      }

      _goalPos.y = Math.max(0.40, _goalPos.y);
      curPos.lerp(_goalPos, damp);
      curTgt.lerp(_goalTgt, damp);
      curFov += (targetFov - curFov) * damp;
    }

    camera.position.copy(curPos);
    camera.lookAt(curTgt);
    if (Math.abs(camera.fov - curFov) > 0.01) {
      camera.fov = curFov;
      camera.updateProjectionMatrix();
    }
  }

  return {
    getMode: () => mode,
    setMode,
    update,
    nudgeOrbit: (dTheta, dPhi, dRad = 0) => {
      goalTheta += dTheta;
      goalPhi = clamp(goalPhi + dPhi, 0.26, Math.PI * 0.475);
      goalRadius = clamp(goalRadius + dRad, 1.5, 9.6);
    },
  };
}
