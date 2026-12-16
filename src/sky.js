/**
 * Procedural 5-mood sky dome, layered misty mountains, stars, volumetric sun shafts,
 * and pre-warmed PMREM studio/sky environment maps (zero frame stalls on scroll).
 * Follows MengTo's 3d-sky-background, 3d-sky-rays, and scroll-3d-scene-tour.
 */

const THREE = window.THREE;

export const MOOD_ORDER = ['morning', 'noon', 'golden', 'twilight', 'night'];

export const MOODS = {
  morning: {
    label: 'Morning Mist',
    zenith: new THREE.Color('#7090a8'),
    mid: new THREE.Color('#bccad1'),
    horizon: new THREE.Color('#e9e3d4'),
    fog: new THREE.Color('#dcdad0'),
    fogDensity: 0.0072,
    sunDir: new THREE.Vector3(-0.62, 0.30, -0.72).normalize(),
    sunColor: new THREE.Color('#fff0d6'),
    sunIntensity: 2.3,
    hemiSky: new THREE.Color('#cfe0ec'),
    hemiGround: new THREE.Color('#5c584e'),
    hemiIntensity: 0.95,
    fillColor: new THREE.Color('#a8c5db'),
    fillIntensity: 0.65,
    waterBody: new THREE.Color('#193b42'),
    waterSky: new THREE.Color('#dbd9cf'),
    sunGlitter: new THREE.Color('#ffe8c4'),
    sunGlitterPower: 1.25,
    lanternIntensity: 0.45,
    lanternEmissive: 0.35,
    starsOpacity: 0.0,
    moonOpacity: 0.0,
    shaftOpacity: 0.22,
    rain: 0.0,
    wind: 0.55,
    fireflies: 0.0,
    exposure: 1.02,
    envIntensity: 0.78,
    mtnNear: new THREE.Color('#475c64'),
    mtnMid: new THREE.Color('#778c93'),
    mtnFar: new THREE.Color('#aeb9bc'),
    themeDark: false,
  },
  noon: {
    label: 'Sunlit Noon',
    zenith: new THREE.Color('#3b73a8'),
    mid: new THREE.Color('#8cb5d3'),
    horizon: new THREE.Color('#dce8ef'),
    fog: new THREE.Color('#d2e0e8'),
    fogDensity: 0.0046,
    sunDir: new THREE.Vector3(-0.34, 0.78, -0.52).normalize(),
    sunColor: new THREE.Color('#fff9ee'),
    sunIntensity: 3.1,
    hemiSky: new THREE.Color('#c6e0f5'),
    hemiGround: new THREE.Color('#645b4a'),
    hemiIntensity: 1.08,
    fillColor: new THREE.Color('#9bc2e0'),
    fillIntensity: 0.72,
    waterBody: new THREE.Color('#143e4c'),
    waterSky: new THREE.Color('#a9cbe0'),
    sunGlitter: new THREE.Color('#ffffff'),
    sunGlitterPower: 1.7,
    lanternIntensity: 0.15,
    lanternEmissive: 0.15,
    starsOpacity: 0.0,
    moonOpacity: 0.0,
    shaftOpacity: 0.08,
    rain: 0.0,
    wind: 0.62,
    fireflies: 0.0,
    exposure: 1.06,
    envIntensity: 0.88,
    mtnNear: new THREE.Color('#355359'),
    mtnMid: new THREE.Color('#668795'),
    mtnFar: new THREE.Color('#9eb6c4'),
    themeDark: false,
  },
  golden: {
    label: 'Golden Hour',
    zenith: new THREE.Color('#334263'),
    mid: new THREE.Color('#9c6b63'),
    horizon: new THREE.Color('#f4b46c'),
    fog: new THREE.Color('#d99e68'),
    fogDensity: 0.0062,
    sunDir: new THREE.Vector3(-0.78, 0.16, -0.60).normalize(),
    sunColor: new THREE.Color('#ffbe73'),
    sunIntensity: 3.25,
    hemiSky: new THREE.Color('#f0be8c'),
    hemiGround: new THREE.Color('#422e25'),
    hemiIntensity: 0.85,
    fillColor: new THREE.Color('#7e94be'),
    fillIntensity: 0.55,
    waterBody: new THREE.Color('#1c2a36'),
    waterSky: new THREE.Color('#e0a672'),
    sunGlitter: new THREE.Color('#ffca7d'),
    sunGlitterPower: 2.8,
    lanternIntensity: 1.35,
    lanternEmissive: 0.95,
    starsOpacity: 0.0,
    moonOpacity: 0.0,
    shaftOpacity: 0.42,
    rain: 0.0,
    wind: 0.58,
    fireflies: 0.25,
    exposure: 1.04,
    envIntensity: 0.74,
    mtnNear: new THREE.Color('#3b3136'),
    mtnMid: new THREE.Color('#705355'),
    mtnFar: new THREE.Color('#b68167'),
    themeDark: true,
  },
  twilight: {
    label: 'Twilight Drizzle',
    zenith: new THREE.Color('#131b31'),
    mid: new THREE.Color('#323756'),
    horizon: new THREE.Color('#72586f'),
    fog: new THREE.Color('#3d3a52'),
    fogDensity: 0.0076,
    sunDir: new THREE.Vector3(-0.74, 0.06, -0.67).normalize(),
    sunColor: new THREE.Color('#d490a6'),
    sunIntensity: 0.95,
    hemiSky: new THREE.Color('#606a94'),
    hemiGround: new THREE.Color('#1e1d26'),
    hemiIntensity: 0.62,
    fillColor: new THREE.Color('#5b73a3'),
    fillIntensity: 0.50,
    waterBody: new THREE.Color('#0f1c29'),
    waterSky: new THREE.Color('#494763'),
    sunGlitter: new THREE.Color('#f0a8a0'),
    sunGlitterPower: 0.85,
    lanternIntensity: 3.2,
    lanternEmissive: 1.85,
    starsOpacity: 0.38,
    moonOpacity: 0.45,
    shaftOpacity: 0.0,
    rain: 0.92,
    wind: 0.82,
    fireflies: 0.55,
    exposure: 0.98,
    envIntensity: 0.52,
    mtnNear: new THREE.Color('#1c2030'),
    mtnMid: new THREE.Color('#2c3047'),
    mtnFar: new THREE.Color('#4b455e'),
    themeDark: true,
  },
  night: {
    label: 'Moonlit Night',
    zenith: new THREE.Color('#060c18'),
    mid: new THREE.Color('#101d32'),
    horizon: new THREE.Color('#1d3048'),
    fog: new THREE.Color('#132236'),
    fogDensity: 0.0066,
    sunDir: new THREE.Vector3(0.46, 0.34, -0.82).normalize(), // Moon position
    sunColor: new THREE.Color('#a8c8f0'),
    sunIntensity: 1.05,
    hemiSky: new THREE.Color('#3d5880'),
    hemiGround: new THREE.Color('#13161e'),
    hemiIntensity: 0.55,
    fillColor: new THREE.Color('#4e74a8'),
    fillIntensity: 0.42,
    waterBody: new THREE.Color('#081320'),
    waterSky: new THREE.Color('#1d324b'),
    sunGlitter: new THREE.Color('#bdd6f6'),
    sunGlitterPower: 1.08,
    lanternIntensity: 4.4,
    lanternEmissive: 2.35,
    starsOpacity: 0.95,
    moonOpacity: 1.0,
    shaftOpacity: 0.0,
    rain: 0.0,
    wind: 0.42,
    fireflies: 1.0,
    exposure: 0.96,
    envIntensity: 0.46,
    mtnNear: new THREE.Color('#0b1320'),
    mtnMid: new THREE.Color('#132033'),
    mtnFar: new THREE.Color('#1d3048'),
    themeDark: true,
  },
};

function lerp(a, b, t) { return a + (b - a) * t; }

/**
 * Build a rich HDR room+sky PMREM environment so brass/gold/water surfaces
 * have crisp window-card specular reflections rather than muddy grey blur.
 */
function buildMoodPMREM(renderer, mood) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = mood.zenith.clone().multiplyScalar(0.55);

  // Upper sky dome gradient card
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 16, 12),
    new THREE.MeshBasicMaterial({
      color: mood.horizon.clone().lerp(mood.mid, 0.45),
      side: THREE.BackSide,
      toneMapped: false,
    })
  );
  envScene.add(dome);

  // Dark lower water bounce hemisphere
  const lower = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshBasicMaterial({
      color: mood.waterBody.clone().multiplyScalar(1.4),
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  lower.rotation.x = Math.PI / 2;
  lower.position.y = -6;
  envScene.add(lower);

  // Bright HDR sun/moon reflection card (critical for 3d-metal-material crisp glints)
  const sunCard = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 5.5),
    new THREE.MeshBasicMaterial({
      color: mood.sunColor.clone().multiplyScalar(mood.starsOpacity > 0.5 ? 2.4 : 3.8),
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  sunCard.position.copy(mood.sunDir).multiplyScalar(14);
  sunCard.lookAt(0, 0, 0);
  envScene.add(sunCard);

  // Cool atmospheric side fill card
  const coolCard = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 5),
    new THREE.MeshBasicMaterial({
      color: mood.fillColor.clone().multiplyScalar(1.1),
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  coolCard.position.set(11, 4, 7);
  coolCard.lookAt(0, 0, 0);
  envScene.add(coolCard);

  // Warm lantern bounce card (stronger at golden/twilight/night)
  const warmCard = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 4.5),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffaa55').multiplyScalar(0.6 + mood.lanternIntensity * 0.55),
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  warmCard.position.set(-4, 2.5, 9);
  warmCard.lookAt(0, 0, 0);
  envScene.add(warmCard);

  const prevTarget = renderer.getRenderTarget();
  const prevViewport = new THREE.Vector4();
  renderer.getViewport(prevViewport);
  const prevScissorTest = renderer.getScissorTest();
  const rt = pmrem.fromScene(envScene, 0.012);
  renderer.setRenderTarget(prevTarget);
  renderer.setViewport(prevViewport);
  renderer.setScissorTest(prevScissorTest);
  pmrem.dispose();
  dome.geometry.dispose(); dome.material.dispose();
  lower.geometry.dispose(); lower.material.dispose();
  sunCard.geometry.dispose(); sunCard.material.dispose();
  coolCard.geometry.dispose(); coolCard.material.dispose();
  warmCard.geometry.dispose(); warmCard.material.dispose();
  return rt;
}

/**
 * Create a closed panoramic mountain/hill silhouette ring surrounding the lake.
 */
function createMountainRing(radius, baseHeight, peakHeight, seed, color) {
  const segs = 160;
  const positions = [];
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    // Open a serene valley pass toward the horizon (-Z / -X) for clear sun/moon sightlines
    const valleyGap = 0.52 + 0.48 * Math.sin(a * 2.0 + seed * 0.7);
    const ridge =
      Math.sin(a * 3.0 + seed) * 0.42 +
      Math.sin(a * 7.0 - seed * 1.4) * 0.28 +
      Math.sin(a * 13.0 + seed * 2.1) * 0.16 +
      Math.sin(a * 23.0 - seed * 0.5) * 0.08 +
      Math.cos(a * 5.0 + seed * 3.3) * 0.20;
    const h = Math.max(0.8, baseHeight + (ridge * 0.5 + 0.5) * peakHeight * (0.45 + 0.55 * valleyGap));

    const x = ca * radius;
    const z = sa * radius;
    positions.push(x, -1.2, z);
    positions.push(x, h, z);
  }

  for (let i = 0; i < segs; i++) {
    const b0 = i * 2, t0 = b0 + 1;
    const b1 = b0 + 2, t1 = b0 + 3;
    indices.push(b0, b1, t1, b0, t1, t0);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = new THREE.MeshBasicMaterial({
    color: color.clone(),
    side: THREE.DoubleSide,
    fog: true,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -2;
  return mesh;
}

export function createSkySystem(scene, renderer) {
  // 1. Procedural atmospheric sky dome
  const skyUniforms = {
    uZenith: { value: MOODS.morning.zenith.clone() },
    uMid: { value: MOODS.morning.mid.clone() },
    uHorizon: { value: MOODS.morning.horizon.clone() },
    uSunDir: { value: MOODS.morning.sunDir.clone() },
    uSunColor: { value: MOODS.morning.sunColor.clone() },
    uMoonOpacity: { value: 0.0 },
    uTime: { value: 0.0 },
  };

  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith, uMid, uHorizon, uSunDir, uSunColor;
      uniform float uMoonOpacity, uTime;
      varying vec3 vDir;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.02;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.24, h));
        col = mix(col, uZenith, smoothstep(0.18, 0.78, h));

        // Soft painterly layered clouds above horizon
        if (d.y > 0.015) {
          vec2 cuv = d.xz / (d.y + 0.18) * 0.95 + vec2(uTime * 0.0045, uTime * 0.002);
          float c1 = fbm(cuv);
          float c2 = fbm(cuv * 2.1 - vec2(uTime * 0.003, 0.0));
          float cloud = smoothstep(0.46, 0.82, c1 * 0.72 + c2 * 0.28) * smoothstep(0.02, 0.16, d.y) * (1.0 - smoothstep(0.58, 0.92, d.y));
          float sunEdge = pow(max(dot(d, normalize(uSunDir)), 0.0), 4.0);
          vec3 cloudCol = mix(uHorizon * 1.06, uSunColor * 1.15, 0.35 + 0.45 * sunEdge);
          col = mix(col, cloudCol, cloud * (0.48 - uMoonOpacity * 0.26));
        }

        // Sun glow halo + crisp small disc (or pale moon disc at night)
        float sd = max(dot(d, normalize(uSunDir)), 0.0);
        float halo = pow(sd, 9.0) * 0.36 + pow(sd, 70.0) * 0.45;
        float disc = smoothstep(0.9988, 0.9994, sd);
        vec3 discCol = mix(uSunColor * 2.2, vec3(0.92, 0.96, 1.0) * 1.5, uMoonOpacity);
        col += uSunColor * halo * (1.0 - uMoonOpacity * 0.62) + discCol * disc;

        // Subtle below-horizon blend into fog/horizon tone
        col = mix(col, uHorizon * 0.86, smoothstep(0.0, -0.14, d.y));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(185, 32, 20), skyMat);
  skyDome.frustumCulled = false;
  skyDome.renderOrder = -5;
  scene.add(skyDome);

  // 2. Layered misty mountains around the lake basin
  const mtnFar = createMountainRing(142, 7.5, 21.0, 1.1, MOODS.morning.mtnFar);
  const mtnMid = createMountainRing(106, 4.0, 14.5, 3.7, MOODS.morning.mtnMid);
  const mtnNear = createMountainRing(74, 1.4, 8.2, 6.4, MOODS.morning.mtnNear);
  scene.add(mtnFar, mtnMid, mtnNear);

  // 3. Starfield (fades in smoothly during twilight & night)
  const starCount = 900;
  const starPos = new Float32Array(starCount * 3);
  let s = 42019;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < starCount; i++) {
    const theta = rnd() * Math.PI * 2;
    const phi = Math.acos(0.12 + rnd() * 0.88);
    const r = 165;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xe6efff,
    size: 0.72,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  scene.add(stars);

  // 4. Volumetric sun shafts (3d-sky-rays inspired crepuscular rays)
  const shaftsGroup = new THREE.Group();
  const shaftMats = [];
  const shaftSpecs = [
    { x: -16, z: -20, w: 9, h: 36, tilt: 0.42 },
    { x: -8,  z: -24, w: 12, h: 40, tilt: 0.44 },
    { x: -24, z: -15, w: 8, h: 34, tilt: 0.40 },
    { x: 2,   z: -28, w: 10, h: 38, tilt: 0.43 },
  ];
  for (const sp of shaftSpecs) {
    const smat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color('#ffd394') },
        uOpacity: { value: 0.16 },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity, uTime;
        varying vec2 vUv;
        void main() {
          float horiz = sin(vUv.x * 3.14159);
          horiz = pow(max(horiz, 0.0), 2.4);
          float vert = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
          float shimmer = 0.85 + 0.15 * sin(vUv.x * 9.0 + uTime * 0.4);
          float a = horiz * vert * shimmer * uOpacity;
          gl_FragColor = vec4(uColor, a);
        }
      `,
    });
    shaftMats.push(smat);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(sp.w, sp.h), smat);
    plane.position.set(sp.x, 12, sp.z);
    plane.rotation.set(0, 0.52, -sp.tilt);
    shaftsGroup.add(plane);
  }
  scene.add(shaftsGroup);

  // 5. Scene Lighting Rig (layers.enable(1) so lifted layer-1 inspect objects stay lit!)
  const sunLight = new THREE.DirectionalLight('#fff0d6', 2.3);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 36;
  sunLight.shadow.camera.left = -5.5;
  sunLight.shadow.camera.right = 5.5;
  sunLight.shadow.camera.top = 5.5;
  sunLight.shadow.camera.bottom = -5.5;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.022;
  sunLight.layers.enable(1);
  scene.add(sunLight);
  scene.add(sunLight.target);

  const hemiLight = new THREE.HemisphereLight('#cfe0ec', '#5c584e', 0.95);
  hemiLight.layers.enable(1);
  scene.add(hemiLight);

  const fillLight = new THREE.DirectionalLight('#a8c5db', 0.65);
  fillLight.position.set(8, 5, 10);
  fillLight.layers.enable(1);
  scene.add(fillLight);

  // Fog
  scene.fog = new THREE.FogExp2(MOODS.morning.fog.getHex(), MOODS.morning.fogDensity);
  scene.background = null; // Manual clear + sky dome so layer-1 inspect pass never wipes scene!

  // 6. Pre-warm PMREM envMaps off the critical path (scroll-3d-scene-tour 60fps rule)
  const envCache = {};
  envCache.morning = buildMoodPMREM(renderer, MOODS.morning);
  scene.environment = envCache.morning.texture;
  scene.environmentIntensity = MOODS.morning.envIntensity;

  const restMoods = ['noon', 'golden', 'twilight', 'night'];
  restMoods.forEach((key, idx) => {
    setTimeout(() => {
      if (!envCache[key]) envCache[key] = buildMoodPMREM(renderer, MOODS[key]);
    }, 350 + idx * 240);
  });

  // Live blended state object shared with boat/water/wildlife/UI
  const state = {
    activeMoodName: 'morning',
    sunDir: MOODS.morning.sunDir.clone(),
    sunColor: MOODS.morning.sunColor.clone(),
    fogColor: MOODS.morning.fog.clone(),
    waterBody: MOODS.morning.waterBody.clone(),
    waterSky: MOODS.morning.waterSky.clone(),
    sunGlitter: MOODS.morning.sunGlitter.clone(),
    sunGlitterPower: MOODS.morning.sunGlitterPower,
    lanternIntensity: MOODS.morning.lanternIntensity,
    lanternEmissive: MOODS.morning.lanternEmissive,
    rain: 0,
    wind: 0.55,
    fireflies: 0,
    exposure: 1.02,
    themeDark: false,
  };

  function applyMoodBlend(nameA, nameB, u) {
    const a = MOODS[nameA] || MOODS.morning;
    const b = MOODS[nameB] || a;
    const t = Math.max(0, Math.min(1, u));

    skyUniforms.uZenith.value.lerpColors(a.zenith, b.zenith, t);
    skyUniforms.uMid.value.lerpColors(a.mid, b.mid, t);
    skyUniforms.uHorizon.value.lerpColors(a.horizon, b.horizon, t);
    skyUniforms.uSunDir.value.lerpVectors(a.sunDir, b.sunDir, t).normalize();
    skyUniforms.uSunColor.value.lerpColors(a.sunColor, b.sunColor, t);
    skyUniforms.uMoonOpacity.value = lerp(a.moonOpacity, b.moonOpacity, t);

    state.sunDir.copy(skyUniforms.uSunDir.value);
    state.sunColor.copy(skyUniforms.uSunColor.value);
    state.fogColor.lerpColors(a.fog, b.fog, t);
    scene.fog.color.copy(state.fogColor);
    scene.fog.density = lerp(a.fogDensity, b.fogDensity, t);

    sunLight.position.copy(state.sunDir).multiplyScalar(16);
    sunLight.color.copy(state.sunColor);
    sunLight.intensity = lerp(a.sunIntensity, b.sunIntensity, t);

    hemiLight.color.lerpColors(a.hemiSky, b.hemiSky, t);
    hemiLight.groundColor.lerpColors(a.hemiGround, b.hemiGround, t);
    hemiLight.intensity = lerp(a.hemiIntensity, b.hemiIntensity, t);

    fillLight.color.lerpColors(a.fillColor, b.fillColor, t);
    fillLight.intensity = lerp(a.fillIntensity, b.fillIntensity, t);

    mtnNear.material.color.lerpColors(a.mtnNear, b.mtnNear, t);
    mtnMid.material.color.lerpColors(a.mtnMid, b.mtnMid, t);
    mtnFar.material.color.lerpColors(a.mtnFar, b.mtnFar, t);

    starMat.opacity = lerp(a.starsOpacity, b.starsOpacity, t);

    const shaftOp = lerp(a.shaftOpacity, b.shaftOpacity, t);
    shaftsGroup.visible = shaftOp > 0.01;
    for (const sm of shaftMats) {
      sm.uniforms.uOpacity.value = shaftOp * 0.45;
      sm.uniforms.uColor.value.copy(state.sunColor);
    }

    state.waterBody.lerpColors(a.waterBody, b.waterBody, t);
    state.waterSky.lerpColors(a.waterSky, b.waterSky, t);
    state.sunGlitter.lerpColors(a.sunGlitter, b.sunGlitter, t);
    state.sunGlitterPower = lerp(a.sunGlitterPower, b.sunGlitterPower, t);
    state.lanternIntensity = lerp(a.lanternIntensity, b.lanternIntensity, t);
    state.lanternEmissive = lerp(a.lanternEmissive, b.lanternEmissive, t);
    state.rain = lerp(a.rain, b.rain, t);
    state.wind = lerp(a.wind, b.wind, t);
    state.fireflies = lerp(a.fireflies, b.fireflies, t);
    state.exposure = lerp(a.exposure, b.exposure, t);
    renderer.toneMappingExposure = state.exposure;

    const dominant = t < 0.5 ? nameA : nameB;
    state.activeMoodName = dominant;
    state.themeDark = (t < 0.5 ? a.themeDark : b.themeDark);
    if (envCache[dominant] && scene.environment !== envCache[dominant].texture) {
      scene.environment = envCache[dominant].texture;
    }
    scene.environmentIntensity = lerp(a.envIntensity, b.envIntensity, t);
  }

  function update(time, camera) {
    skyUniforms.uTime.value = time;
    skyDome.position.copy(camera.position);
    stars.position.copy(camera.position);
    for (const sm of shaftMats) sm.uniforms.uTime.value = time;
  }

  function dispose() {
    Object.values(envCache).forEach((rt) => rt.dispose());
  }

  return { state, applyMoodBlend, update, dispose, sunLight };
}
