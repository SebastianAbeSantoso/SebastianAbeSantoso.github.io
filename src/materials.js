/**
 * Procedural PBR materials & chamfered geometry helpers.
 * Grounded in MengTo's 3d-wood-material, 3d-metal-material, 3d-paper-material,
 * and 3d-cloth-material.
 */

const THREE = window.THREE

let _noiseTex = null
let _weaveTex = null
let _woodSerial = 1

/**
 * Deterministic 2D periodic gradient noise texture (256x256 RGBA8, NoColorSpace).
 * R = base value noise, G = 3-octave fBm, B = shifted fBm, A = high-freq grain.
 */
export function getSharedNoiseTexture() {
  if (_noiseTex) return _noiseTex
  const size = 256
  const data = new Uint8Array(size * size * 4)

  const perm = new Uint8Array(512)
  let seed = 133791
  const p = new Uint8Array(256)
  for (let i = 0; i < 256; i++) p[i] = i
  for (let i = 255; i > 0; i--) {
    seed = (seed * 16807) % 2147483647
    const j = seed % (i + 1)
    const tmp = p[i]
    p[i] = p[j]
    p[j] = tmp
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255]

  function hash2(ix, iy, period) {
    const x = ((ix % period) + period) % period
    const y = ((iy % period) + period) % period
    return perm[(perm[x & 255] + y) & 255] / 255
  }

  function vnoise(u, v, period) {
    const x = u * period
    const y = v * period
    const ix = Math.floor(x),
      iy = Math.floor(y)
    const fx = x - ix,
      fy = y - iy
    const sx = fx * fx * (3 - 2 * fx)
    const sy = fy * fy * (3 - 2 * fy)
    const n00 = hash2(ix, iy, period)
    const n10 = hash2(ix + 1, iy, period)
    const n01 = hash2(ix, iy + 1, period)
    const n11 = hash2(ix + 1, iy + 1, period)
    const nx0 = n00 + (n10 - n00) * sx
    const nx1 = n01 + (n11 - n01) * sx
    return nx0 + (nx1 - nx0) * sy
  }

  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      const n1 = vnoise(u, v, 8)
      const n2 = vnoise(u, v, 16)
      const n3 = vnoise(u, v, 32)
      const n4 = vnoise(u, v, 64)
      const fbm = n1 * 0.52 + n2 * 0.27 + n3 * 0.14 + n4 * 0.07
      const fbmShift =
        vnoise(u + 0.37, v + 0.61, 8) * 0.55 +
        vnoise(u + 0.37, v + 0.61, 24) * 0.3 +
        vnoise(u + 0.37, v + 0.61, 48) * 0.15
      const idx = (y * size + x) * 4
      data[idx] = Math.round(n1 * 255)
      data[idx + 1] = Math.round(fbm * 255)
      data[idx + 2] = Math.round(fbmShift * 255)
      data[idx + 3] = Math.round(n4 * 255)
    }
  }

  _noiseTex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  _noiseTex.colorSpace = THREE.NoColorSpace
  _noiseTex.wrapS = THREE.RepeatWrapping
  _noiseTex.wrapT = THREE.RepeatWrapping
  _noiseTex.minFilter = THREE.LinearMipmapLinearFilter
  _noiseTex.magFilter = THREE.LinearFilter
  _noiseTex.generateMipmaps = true
  _noiseTex.needsUpdate = true
  return _noiseTex
}

/**
 * Baked thread-interlacement normal & height map for woven linen/canvas cloth.
 */
function getClothWeaveTexture() {
  if (_weaveTex) return _weaveTex
  const size = 256
  const data = new Uint8Array(size * size * 4)
  const threads = 32
  const cell = size / threads

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const gx = Math.floor(x / cell)
      const gy = Math.floor(y / cell)
      const fx = (x % cell) / cell - 0.5
      const fy = (y % cell) / cell - 0.5
      const warpOver = ((gx + gy) & 1) === 0

      const along = warpOver ? fy : fx
      const across = warpOver ? fx : fy
      const profile = Math.max(0, 1 - (across * across) / 0.22)
      const arch = Math.cos(along * Math.PI * 0.92)
      const twist = 0.08 * Math.sin(along * 18 + across * 5)
      const h = Math.max(0, Math.min(1, profile * (0.45 + 0.55 * arch) + twist))

      const nx = (warpOver ? -across * 1.9 : -along * 0.7) * profile
      const ny = (warpOver ? -along * 0.7 : -across * 1.9) * profile
      const nz = 1.0
      const invLen = 1 / Math.hypot(nx, ny, nz)

      const idx = (y * size + x) * 4
      data[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255)
      data[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255)
      data[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255)
      data[idx + 3] = Math.round(h * 255)
    }
  }

  _weaveTex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  _weaveTex.colorSpace = THREE.NoColorSpace
  _weaveTex.wrapS = THREE.RepeatWrapping
  _weaveTex.wrapT = THREE.RepeatWrapping
  _weaveTex.minFilter = THREE.LinearMipmapLinearFilter
  _weaveTex.magFilter = THREE.LinearFilter
  _weaveTex.generateMipmaps = true
  _weaveTex.anisotropy = 8
  _weaveTex.needsUpdate = true
  return _weaveTex
}

/**
 * Chamfered box geometry with rounded arrises so every timber board or crate
 * catches continuous grazing highlights instead of looking like a cut-out box.
 */
export function createChamferBox(w, h, d, radius = null, segs = 3) {
  const r = Math.min(
    radius ?? Math.min(w, h, d) * 0.07,
    Math.min(w, h, d) * 0.24,
  )
  if (r <= 0.0004) return new THREE.BoxGeometry(w, h, d, 1, 1, 1)

  const shape = new THREE.Shape()
  const hw = w * 0.5 - r
  const hh = h * 0.5 - r
  shape.moveTo(-hw, -h * 0.5)
  shape.lineTo(hw, -h * 0.5)
  shape.quadraticCurveTo(w * 0.5, -h * 0.5, w * 0.5, -hh)
  shape.lineTo(w * 0.5, hh)
  shape.quadraticCurveTo(w * 0.5, h * 0.5, hw, h * 0.5)
  shape.lineTo(-hw, h * 0.5)
  shape.quadraticCurveTo(-w * 0.5, h * 0.5, -w * 0.5, hh)
  shape.lineTo(-w * 0.5, -hh)
  shape.quadraticCurveTo(-w * 0.5, -h * 0.5, -hw, -h * 0.5)

  const extrudeDepth = Math.max(0.001, d - r * 2)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: r,
    bevelSize: r,
    bevelSegments: segs,
    curveSegments: segs,
  })
  geo.center()
  return geo
}

/**
 * Procedural wood MeshPhysicalMaterial (MengTo 3d-wood-material recipe).
 * Object-space rings, latewood, pores, medullary rays, end-grain darkening,
 * roughness variation, and waterline wetness darkening.
 */
export function createWoodMaterial({
  lighting,
  species = 'keyaki',
  axis = 2, // 0=X, 1=Y, 2=Z
  finish = 'oil', // 'raw' | 'oil' | 'wax' | 'urushi'
  ringFreq = 16.0,
  seed = null,
  waterlineDarken = false,
  pale = null,
  dark = null,
} = {}) {
  const presets = {
    keyaki: { pale: '#94673d', dark: '#422714', rough: 0.6, rays: 0.32 },
    sugi: { pale: '#c8a376', dark: '#7c5835', rough: 0.62, rays: 0.18 },
    hinoki: { pale: '#d9c095', dark: '#8d6c42', rough: 0.48, rays: 0.22 },
    kuri: { pale: '#6d4c2d', dark: '#2c1b0d', rough: 0.58, rays: 0.4 },
    cedar: { pale: '#7d5638', dark: '#351f10', rough: 0.64, rays: 0.25 },
  }
  const cfg = presets[species] || presets.keyaki
  const paleCol = new THREE.Color(pale || cfg.pale)
  const darkCol = new THREE.Color(dark || cfg.dark)
  const s = seed ?? _woodSerial++ * 7.113

  const clearcoatMap = {
    raw: [0, 0.5],
    oil: [0.12, 0.52],
    wax: [0.24, 0.36],
    urushi: [0.45, 0.32],
  }
  const [cc, ccRough] = clearcoatMap[finish] || clearcoatMap.oil

  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: Math.max(0.42, cfg.rough * (finish === 'oil' ? 0.88 : 1.0)),
    metalness: 0.0,
    ior: 1.44,
    specularIntensity: 0.68,
    clearcoat: cc,
    clearcoatRoughness: ccRough,
  })

  const noiseTex = getSharedNoiseTexture()
  const cacheKey = `wood-${species}-${axis}-${finish}-${waterlineDarken ? 1 : 0}`
  mat.customProgramCacheKey = () => cacheKey

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uClock = lighting?.clock ?? { value: 0 }
    shader.uniforms.uDusk = lighting?.night ?? { value: 0 }
    shader.uniforms.uWoodNoise = { value: noiseTex }
    shader.uniforms.uPale = { value: paleCol }
    shader.uniforms.uDark = { value: darkCol }
    shader.uniforms.uSeed = { value: s }
    shader.uniforms.uRingFreq = { value: ringFreq }
    shader.uniforms.uRays = { value: cfg.rays }

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec3 grainPosition,grainNormal;
        varying vec3 vWoodOP;
        varying vec3 vWoodON;
        varying vec3 vDeck;
        varying vec3 vWoodWP;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vDeck = transformed;
        vWoodOP = grainPosition;
        vWoodON = normalize(grainNormal);
        vWoodWP = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uWoodNoise;
        uniform float uClock,uDusk;
        uniform vec3 uPale;
        uniform vec3 uDark;
        uniform float uSeed;
        uniform float uRingFreq;
        uniform float uRays;
        varying vec3 vWoodOP;
        varying vec3 vWoodON;
        varying vec3 vDeck;
        varying vec3 vWoodWP;

        // Penumbra of a rounded footprint, in stable local deck coordinates.
        float contact(vec2 local,vec2 span,float angle){
          vec2 q=abs(mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*local)-span;
          float d=length(max(q,0.))+min(max(q.x,q.y),0.);
          return 1.-smoothstep(-.026,.063,d);
        }

        struct WoodSample { vec3 col; float rough; float wet; };

        WoodSample evalWood(vec3 p, vec3 n) {
          vec3 q = p + vec3(uSeed * 0.13, uSeed * 0.29, uSeed * 0.07);
          float along;
          vec2 cross2;
          float endDot;
          ${
            axis === 0
              ? 'along = q.x; cross2 = q.yz; endDot = abs(n.x);'
              : axis === 1
                ? 'along = q.y; cross2 = q.xz; endDot = abs(n.y);'
                : 'along = q.z; cross2 = q.xy; endDot = abs(n.z);'
          }

          float endgrain = pow(clamp(endDot, 0.0, 1.0), 5.0);
          vec4 broad = texture2D(uWoodNoise, vec2(cross2.x * 0.35 + along * 0.08, cross2.y * 0.35 + uSeed * 0.11));
          vec2 drift = (broad.rg - 0.5) * 0.18;
          float rad = length((cross2 + drift + vec2(0.0, 0.36)) * vec2(1.0, 0.62));
          float growth = rad * uRingFreq + (broad.g - 0.5) * 2.1;
          float fwGrowth = max(fwidth(growth), 0.001);
          float ringFade = 1.0 - smoothstep(0.18, 0.72, fwGrowth);
          float phase = fract(growth);
          float ringId = floor(growth);
          float annual = fract(sin(ringId * 12.9898 + uSeed) * 43758.5453);
          float lateW = 0.08 + annual * 0.19;
          float late = smoothstep(0.93 - lateW, 0.96 - lateW, phase) * (1.0 - smoothstep(0.965, 1.0, phase));
          late = mix(0.18, late, ringFade);

          vec2 poreUV = mix(vec2(cross2.x * 16.0 + broad.b * 0.2, along * 1.4), cross2 * 14.0, endgrain);
          float poreFade = 1.0 - smoothstep(0.08, 0.38, max(length(dFdx(poreUV)), length(dFdy(poreUV))));
          float pores = smoothstep(0.58, 0.78, texture2D(uWoodNoise, poreUV).a) * poreFade;

          vec2 rayUV = vec2(cross2.y * 4.0, along * 12.0);
          float rayFade = 1.0 - smoothstep(0.08, 0.35, max(length(dFdx(rayUV)), length(dFdy(rayUV))));
          float rays = smoothstep(0.65, 0.80, texture2D(uWoodNoise, rayUV).g) * uRays * rayFade * (1.0 - endgrain);

          float fibres=texture2D(uWoodNoise,vec2(1.7*cross2.x+.024*broad.r,along*.16)).a;
          float tone = 0.185 + late * 0.29 + pores * 0.26 + (broad.g - 0.5) * 0.47 + (fibres-.5)*.17 - rays * 0.21;
          vec3 col = mix(uPale, uDark, clamp(tone, 0.04, 0.88));
          col *= (0.94 + annual * 0.09);
          col *= (1.0 - endgrain * (0.14 + pores * 0.12));

          float rough = clamp(0.88 + late * 0.12 + pores * 0.18 + (broad.b - 0.5) * 0.18 - rays * 0.08 + endgrain * 0.14, 0.35, 1.0);
          float wet = 0.0;
          ${
            waterlineDarken
              ? `
          wet = 1.0 - smoothstep(0.02, 0.26, vWoodWP.y);
          col *= mix(1.0, 0.54, wet);
          rough = mix(rough, 0.26, wet * 0.82);`
              : ''
          }

          return WoodSample(col, rough, wet);
        }`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        WoodSample _ws = evalWood(vWoodOP, normalize(vWoodON));
        vec2 lightUV=vWoodWP.xz*.39+vec2(.459,.178)+vWoodWP.y*.23;
        lightUV+=.014*vec2(sin(uClock*.61+vWoodWP.z),cos(.69*uClock+vWoodWP.x));
        vec4 leaves=texture2D(uWoodNoise,lightUV);
        float dapple=smoothstep(.39,.63,.74*leaves.g+.26*leaves.a);
        float filtered=(1.-dapple)*(.93-.66*uDusk);
        diffuseColor.rgb *= _ws.col*mix(vec3(1.13,1.07,1.0),vec3(.46,.57,.73),filtered);
        ${
          species === 'sugi'
            ? `
        vec2 deck=vDeck.xz;
        float stamp=contact(deck-vec2(-.009,-1.246),vec2(.174,.108),-2.24);
        float book=contact(deck-vec2(.135,.271),vec2(.22,.262),-2.13);
        float laptop=contact(deck-vec2(-.352,.23),vec2(.206,.156),-1.55);
        float base=1.-smoothstep(.175,.235,length(deck-vec2(.35,-.52)));
        float cushion=max(max(book,stamp),max(base,laptop));
        diffuseColor.rgb *= 1.-.63*cushion;
        if(deck.y>.918 && vDeck.y>.31){
          // Five boards across the bow. Edges catch reflected sky.
          float s=deck.x/.206+.5;
          float line=abs(fract(s)-.5);
          float aa=max(.005,fwidth(s)*.6);
          float joint=1.-smoothstep(.006,.012+aa,line);
          float stain=abs(floor(s))*.055;
          diffuseColor.rgb*=1.-.51*joint-stain;
          float beam=.74*pow(max(0.,1.-pow(min(1.,deck.y*.5),2.05)),.62);
          diffuseColor.rgb*=.63+.37*smoothstep(0.,.165,beam-abs(deck.x));
        }`
            : ''
        }
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor * _ws.rough, 0.24, 1.0);`,
      )
  }

  return mat
}

/**
 * True-conductor procedural metal material (MengTo 3d-metal-material recipe).
 * Uses linear F0 colors, metalness 1.0, and footprint-faded micro-scratches/smears.
 */
export function createMetalMaterial(metal = 'brass', finish = 'aged') {
  const f0Table = {
    brass: [0.89, 0.72, 0.36],
    gold: [1.0, 0.74, 0.32],
    steel: [0.58, 0.6, 0.62],
    copper: [0.95, 0.64, 0.54],
    dark: [0.24, 0.26, 0.29],
  }
  const patinaTable = {
    brass: [0.1, 0.06, 0.02],
    gold: [0.14, 0.09, 0.03],
    steel: [0.15, 0.06, 0.03],
    copper: [0.1, 0.34, 0.27],
    dark: [0.06, 0.06, 0.07],
  }
  const finishCfg = {
    polished: { rough: 0.14, env: 1.05, patina: 0.04 },
    brushed: { rough: 0.28, env: 0.85, patina: 0.1 },
    aged: { rough: 0.36, env: 0.88, patina: 0.26 },
  }
  const f0 = f0Table[metal] || f0Table.brass
  const pat = patinaTable[metal] || patinaTable.brass
  const fc = finishCfg[finish] || finishCfg.aged

  const col = new THREE.Color().setRGB(
    f0[0],
    f0[1],
    f0[2],
    THREE.LinearSRGBColorSpace,
  )
  const patCol = new THREE.Color().setRGB(
    pat[0],
    pat[1],
    pat[2],
    THREE.LinearSRGBColorSpace,
  )

  const mat = new THREE.MeshPhysicalMaterial({
    color: col,
    metalness: 1.0,
    roughness: fc.rough,
    envMapIntensity: fc.env,
    anisotropy: finish === 'brushed' ? 0.72 : 0,
  })

  const noiseTex = getSharedNoiseTexture()
  mat.customProgramCacheKey = () => `metal-${metal}-${finish}`
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMNoise = { value: noiseTex }
    shader.uniforms.uPatCol = { value: patCol }
    shader.uniforms.uPatAmt = { value: fc.patina }

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec3 grainPosition,grainNormal;\nvarying vec3 vMetOP;\nvarying vec3 vMetON;',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvMetOP = grainPosition;\nvMetON = normalize(grainNormal);',
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uMNoise;
        uniform vec3 uPatCol;
        uniform float uPatAmt;
        varying vec3 vMetOP;
        varying vec3 vMetON;`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec2 mUV = vMetOP.xz * 2.4 + vMetOP.xy * 1.7;
        float mFW = max(length(dFdx(mUV)), length(dFdy(mUV)));
        float mFade = 1.0 - smoothstep(0.08, 0.40, mFW);
        vec4 mn = texture2D(uMNoise, mUV);
        vec3 an = abs(normalize(vMetON));
        float edgeWear = 1.0 - max(an.x, max(an.y, an.z));
        float patMask = clamp(smoothstep(0.45, 0.80, mn.g) * uPatAmt * (1.0 - edgeWear * 1.8), 0.0, 0.85);
        diffuseColor.rgb = mix(diffuseColor.rgb, uPatCol, patMask);`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float rVar = ((mn.b - 0.5) * 0.22 + (mn.a - 0.5) * 0.12) * mFade;
        roughnessFactor = clamp(roughnessFactor + rVar + patMask * 0.42 - edgeWear * 0.08, 0.06, 0.96);`,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
        metalnessFactor = mix(metalnessFactor, 0.28, patMask);`,
      )
  }
  return mat
}

/**
 * Woven cloth MeshPhysicalMaterial (MengTo 3d-cloth-material recipe).
 * Uses baked thread-weave normal map, muted sheen, and double-sided rendering.
 */
export function createClothMaterial({
  color = '#b23b2c',
  roughness = 0.88,
  sheen = 0.62,
  sheenRoughness = 0.55,
  repeat = 6,
  side = THREE.DoubleSide,
} = {}) {
  const baseCol = new THREE.Color(color)
  const sheenCol = baseCol.clone().lerp(new THREE.Color('#ffffff'), 0.42)
  const weave = getClothWeaveTexture().clone()
  weave.repeat.set(repeat, repeat)
  weave.needsUpdate = true

  return new THREE.MeshPhysicalMaterial({
    color: baseCol,
    normalMap: weave,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness,
    metalness: 0.0,
    sheen,
    sheenRoughness,
    sheenColor: sheenCol,
    side,
  })
}

/**
 * Translucent backlit washi paper for the stern lantern & warm glowing panels.
 */
export function createWashiLanternMaterial() {
  const noiseTex = getSharedNoiseTexture()
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f4ead4'),
    emissive: new THREE.Color('#ff9d3d'),
    emissiveIntensity: 0.4,
    roughness: 0.9,
    metalness: 0.0,
    sheen: 0.35,
    sheenColor: new THREE.Color('#fff1d6'),
    side: THREE.DoubleSide,
  })

  mat.customProgramCacheKey = () => 'washi-lantern-v1'
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWashiNoise = { value: noiseTex }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vWashiUv;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvWashiUv = uv;',
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform sampler2D uWashiNoise;\nvarying vec2 vWashiUv;',
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec4 wf = texture2D(uWashiNoise, vWashiUv * vec2(2.5, 4.0));
        vec4 wf2 = texture2D(uWashiNoise, vWashiUv * vec2(12.0, 3.0));
        float centreGlow = smoothstep(0.0, 0.45, sin(vWashiUv.y * 3.14159));
        float trans = (0.72 + (0.5 - wf.g) * 0.55 - smoothstep(0.68, 0.86, wf2.a) * 0.25) * (0.55 + 0.55 * centreGlow);
        float core=sin(3.14159*vWashiUv.y);
        totalEmissiveRadiance *= trans*mix(vec3(.77,.39,.12),vec3(1.14,.99,.72),core);
        diffuseColor.rgb*=.45+.55*core;`,
      )
  }
  return mat
}
