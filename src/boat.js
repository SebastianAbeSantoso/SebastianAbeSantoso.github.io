/**
 * Weathered wooden lake skiff (Banjarmasin jukung × Kasumidera craft).
 * Lofted clinker-plank hull with interior ribs, duckboards, open foredeck,
 * thwart benches, project crate, oar, coiled rope, brass hardware, and a
 * swaying backlit washi paper lantern driven by 4-point wave buoyancy.
 */

import { batch } from './batch.js'
import {
  createWoodMaterial,
  createMetalMaterial,
  createWashiLanternMaterial,
  createChamferBox,
} from './materials.js'

const THREE = window.THREE

/**
 * Parametric hull profile along normalized u ∈ [-1 (stern), +1 (bow)].
 * Length = 4.0 m (z ∈ [-2.0, +2.0]), max beam = 1.46 m at midship.
 */
export function hullHalfBeam(u) {
  const a = Math.abs(u)
  if (a >= 1) return 0.02
  // Slightly fuller forward shoulder, graceful taper to bow & stern
  const profile = Math.pow(1 - Math.pow(a, 2.05), 0.62)
  return 0.73 * profile + (u < 0 ? 0.03 * (1 - a) : 0)
}

export function hullSheerY(u) {
  // Graceful rocker rise toward bow (+Z) and stern (-Z)
  return (
    0.42 +
    0.16 * u * u +
    (u > 0 ? 0.07 * Math.pow(u, 3) : 0.03 * Math.pow(-u, 3))
  )
}

export function hullKeelY(u) {
  return -0.14 + 0.24 * Math.pow(Math.abs(u), 2.8)
}

/**
 * Build a thick lofted double-sided hull shell (outer + inner planking + sheer cap).
 */
function buildHullGeometry() {
  const zSegs = 44
  const rSegs = 18 // cross-section from port gunwale (-1) -> keel (0) -> starboard (+1)
  const thickness = 0.042
  const positions = []
  const uvs = []
  const indices = []

  function sampleCross(u, s, inset) {
    const z = u * 2.0
    const beam = Math.max(0.02, hullHalfBeam(u) - inset)
    const sheer = hullSheerY(u) - inset * 0.25
    const keel = hullKeelY(u) + inset * 0.65
    const sign = s < 0 ? -1 : 1
    const t = Math.abs(s) // 0 = keel, 1 = gunwale
    // Rounded chine with subtle lapstrake/clinker step feel
    const x = sign * beam * Math.pow(t, 0.72)
    const y = keel + (sheer - keel) * Math.pow(t, 1.55)
    return [x, y, z]
  }

  // Build outer shell vertices then inner shell vertices
  const ringVerts = rSegs + 1
  const shellVerts = (zSegs + 1) * ringVerts

  for (let shell = 0; shell < 2; shell++) {
    const inset = shell === 0 ? 0 : thickness
    for (let iz = 0; iz <= zSegs; iz++) {
      const u = -1 + (2 * iz) / zSegs
      for (let ir = 0; ir <= rSegs; ir++) {
        const s = -1 + (2 * ir) / rSegs
        const [x, y, z] = sampleCross(u, s, inset)
        positions.push(x, y, z)
        uvs.push((u + 1) * 2.0, (s + 1) * 0.5)
      }
    }
  }

  // Outer shell faces (outward normals)
  for (let iz = 0; iz < zSegs; iz++) {
    for (let ir = 0; ir < rSegs; ir++) {
      const a = iz * ringVerts + ir
      const b = a + 1
      const c = (iz + 1) * ringVerts + ir
      const d = c + 1
      indices.push(a, c, b, b, c, d)
    }
  }

  // Inner shell faces (inward normals)
  for (let iz = 0; iz < zSegs; iz++) {
    for (let ir = 0; ir < rSegs; ir++) {
      const a = shellVerts + iz * ringVerts + ir
      const b = a + 1
      const c = shellVerts + (iz + 1) * ringVerts + ir
      const d = c + 1
      indices.push(a, b, c, b, d, c)
    }
  }

  // Stitch port & starboard gunwale rims together
  for (let iz = 0; iz < zSegs; iz++) {
    // Port rim (ir = 0)
    const op0 = iz * ringVerts
    const op1 = (iz + 1) * ringVerts
    const ip0 = shellVerts + op0
    const ip1 = shellVerts + op1
    indices.push(op0, ip0, op1, op1, ip0, ip1)

    // Starboard rim (ir = rSegs)
    const os0 = iz * ringVerts + rSegs
    const os1 = (iz + 1) * ringVerts + rSegs
    const is0 = shellVerts + os0
    const is1 = shellVerts + os1
    indices.push(os0, os1, is0, os1, is1, is0)
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/**
 * Curved wooden gunwale trim rails hugging both sides of the sheer line.
 */
function buildGunwaleTube(side) {
  const pts = []
  for (let i = 0; i <= 28; i++) {
    const u = -0.98 + (1.96 * i) / 28
    pts.push(
      new THREE.Vector3(
        side * (hullHalfBeam(u) - 0.016),
        hullSheerY(u) + 0.012,
        u * 2.0,
      ),
    )
  }
  const curve = new THREE.CatmullRomCurve3(pts)
  return new THREE.TubeGeometry(curve, 44, 0.028, 8, false)
}

/**
 * Interior bent-timber rib frames for authentic boat joinery.
 */
function buildRibTube(u) {
  const pts = []
  const beam = hullHalfBeam(u) - 0.055
  const sheer = hullSheerY(u) - 0.03
  const keel = hullKeelY(u) + 0.05
  const z = u * 2.0
  for (let i = 0; i <= 12; i++) {
    const s = -1 + (2 * i) / 12
    const t = Math.abs(s)
    const x = (s < 0 ? -1 : 1) * beam * Math.pow(t, 0.72)
    const y = keel + (sheer - keel) * Math.pow(t, 1.55)
    pts.push(new THREE.Vector3(x, y, z))
  }
  const curve = new THREE.CatmullRomCurve3(pts)
  return new THREE.TubeGeometry(curve, 16, 0.018, 6, false)
}

export function createWoodenBoat(scene, lighting) {
  const boat = new THREE.Group()
  boat.name = 'wooden-skiff'

  // Procedural MengTo timber & hardware materials
  const hullWood = createWoodMaterial({
    lighting,
    species: 'keyaki',
    axis: 2,
    finish: 'oil',
    ringFreq: 14.0,
    waterlineDarken: true,
    pale: '#966b41',
    dark: '#402512',
  })
  const deckWood = createWoodMaterial({
    lighting,
    species: 'sugi',
    axis: 2,
    finish: 'wax',
    ringFreq: 9.0,
    pale: '#b87541',
    dark: '#733722',
  })
  const darkTrimWood = createWoodMaterial({
    lighting,
    species: 'kuri',
    axis: 2,
    finish: 'oil',
    ringFreq: 16.0,
    pale: '#5e3f24',
    dark: '#261509',
  })
  const brassAged = createMetalMaterial('brass', 'aged')
  const brassPolished = createMetalMaterial('brass', 'polished')
  // 1. Main lofted hull
  const hullMesh = new THREE.Mesh(buildHullGeometry(), hullWood)
  hullMesh.castShadow = true
  hullMesh.receiveShadow = true
  boat.add(hullMesh)

  // 2. Gunwale rails & stem/stern posts
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(buildGunwaleTube(side), darkTrimWood)
    rail.castShadow = true
    rail.receiveShadow = true
    boat.add(rail)
  }
  // Curved bow & stern end caps
  const bowPost = new THREE.Mesh(
    createChamferBox(0.085, 0.34, 0.12, 0.015),
    darkTrimWood,
  )
  bowPost.position.set(0, 0.56, 1.98)
  bowPost.rotation.x = 0.28
  bowPost.castShadow = true
  boat.add(bowPost)

  const sternPost = new THREE.Mesh(
    createChamferBox(0.085, 0.28, 0.11, 0.015),
    darkTrimWood,
  )
  sternPost.position.set(0, 0.5, -1.96)
  sternPost.rotation.x = -0.22
  sternPost.castShadow = true
  boat.add(sternPost)

  // Brass bow cap ornament
  const bowCap = new THREE.Mesh(
    createChamferBox(0.095, 0.045, 0.14, 0.008),
    brassAged,
  )
  bowCap.position.set(0, 0.72, 2.02)
  bowCap.rotation.x = 0.28
  boat.add(bowCap)

  // Two narrow ochre inlays bend around the planks beneath the rim.
  const trim = new THREE.MeshStandardMaterial({
    color: 0xefa74e,
    roughness: 0.61,
    metalness: 0.12,
  })
  for (const side of [-1, 1]) {
    for (const t of [0.931, 0.894]) {
      const pts = []
      for (let k = 0; k <= 76; k++) {
        const u = -0.95 + (1.9 * k) / 76
        const x = side * (hullHalfBeam(u) * Math.pow(t, 0.72) + 0.003)
        const y =
          hullKeelY(u) + (hullSheerY(u) - hullKeelY(u)) * Math.pow(t, 1.55)
        pts.push(new THREE.Vector3(x, y, u * 2))
      }
      boat.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(pts),
            60,
            t > 0.9 ? 0.006 : 0.0025,
            6,
          ),
          trim,
        ),
      )
    }
  }
  // 3. Interior ribs
  for (const u of [-0.68, -0.45, -0.22, 0.0, 0.22, 0.45, 0.68]) {
    const rib = new THREE.Mesh(buildRibTube(u), darkTrimWood)
    rib.receiveShadow = true
    boat.add(rib)
  }

  // 4. Slatted interior floor duckboards (y = 0.08)
  const plankOffsets = [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3]
  plankOffsets.forEach((px, idx) => {
    const len = 2.45 - Math.abs(px) * 1.9
    const plank = new THREE.Mesh(
      createChamferBox(0.082, 0.026, len, 0.004),
      deckWood,
    )
    plank.position.set(px, 0.082, -0.05 + (idx % 2 === 0 ? 0.02 : -0.02))
    plank.receiveShadow = true
    boat.add(plank)
  })

  // 5. Bow Foredeck (z ∈ [+0.90, +1.85], y = 0.36)
  const bowDeckShape = new THREE.Shape()
  bowDeckShape.moveTo(-0.56, 0.92)
  for (let i = 0; i <= 14; i++) {
    const u = 0.46 + (0.5 * i) / 14
    bowDeckShape.lineTo(-hullHalfBeam(u) + 0.04, u * 2.0)
  }
  for (let i = 14; i >= 0; i--) {
    const u = 0.46 + (0.5 * i) / 14
    bowDeckShape.lineTo(hullHalfBeam(u) - 0.04, u * 2.0)
  }
  bowDeckShape.closePath()
  const bowDeckGeo = new THREE.ExtrudeGeometry(bowDeckShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  })
  bowDeckGeo.rotateX(Math.PI / 2)
  const bowDeck = new THREE.Mesh(bowDeckGeo, deckWood)
  bowDeck.position.set(0, 0.375, 0)
  bowDeck.castShadow = true
  bowDeck.receiveShadow = true
  boat.add(bowDeck)

  // 6. Center Thwart Bench (holds the Openable 3D Dossier Book & Brass Compass)
  const centerBench = new THREE.Mesh(
    createChamferBox(1.3, 0.044, 0.67, 0.008),
    deckWood,
  )
  centerBench.position.set(0, 0.34, 0.22)
  centerBench.castShadow = true
  centerBench.receiveShadow = true
  boat.add(centerBench)

  // 7. Stern Thwart Bench (holds Wax Seal & Message Bottle)
  const sternBench = new THREE.Mesh(
    createChamferBox(1.02, 0.044, 0.38, 0.008),
    deckWood,
  )
  sternBench.position.set(0, 0.37, -1.24)
  sternBench.castShadow = true
  sternBench.receiveShadow = true
  boat.add(sternBench)

  // 8. Mid-Aft Project Craftsman Crate (holds 4 sculpted Game Cartridges)
  const crateGroup = new THREE.Group()
  crateGroup.position.set(-0.18, 0.19, -0.56)
  crateGroup.rotation.y = 0.1
  const crateBottom = new THREE.Mesh(
    createChamferBox(0.56, 0.028, 0.34, 0.004),
    darkTrimWood,
  )
  crateBottom.position.y = -0.095
  crateBottom.castShadow = true
  crateBottom.receiveShadow = true
  crateGroup.add(crateBottom)

  const wallFront = new THREE.Mesh(
    createChamferBox(0.56, 0.19, 0.024, 0.004),
    deckWood,
  )
  wallFront.position.set(0, 0, 0.158)
  const wallBack = wallFront.clone()
  wallBack.position.z = -0.158
  const wallLeft = new THREE.Mesh(
    createChamferBox(0.024, 0.19, 0.3, 0.004),
    deckWood,
  )
  wallLeft.position.set(-0.268, 0, 0)
  const wallRight = wallLeft.clone()
  wallRight.position.x = 0.268
  for (const w of [wallFront, wallBack, wallLeft, wallRight]) {
    w.castShadow = true
    w.receiveShadow = true
    crateGroup.add(w)
  }
  // Brass corner brackets on crate
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const br = new THREE.Mesh(
        createChamferBox(0.038, 0.04, 0.038, 0.004),
        brassAged,
      )
      br.position.set(sx * 0.272, 0.075, sz * 0.162)
      crateGroup.add(br)
    }
  }
  boat.add(crateGroup)

  // Small raised plinth on starboard side for the AI/ML Astrolabe Cube
  const standPlinth = new THREE.Mesh(
    createChamferBox(0.32, 0.22, 0.32, 0.008),
    darkTrimWood,
  )
  standPlinth.position.set(0.35, 0.2, -0.52)
  standPlinth.rotation.y = -0.18
  standPlinth.castShadow = true
  standPlinth.receiveShadow = true
  boat.add(standPlinth)

  const standBrassRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.009, 8, 28),
    brassPolished,
  )
  standBrassRing.rotation.x = Math.PI / 2
  standBrassRing.position.set(0.35, 0.315, -0.52)
  boat.add(standBrassRing)

  // 9. Wooden Oar resting along starboard gunwale + Brass Oarlocks
  const oarGroup = new THREE.Group()
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.017, 0.021, 2.25, 12),
    deckWood,
  )
  shaft.rotation.x = Math.PI / 2
  shaft.castShadow = true
  oarGroup.add(shaft)
  const blade = new THREE.Mesh(
    createChamferBox(0.13, 0.018, 0.62, 0.005),
    deckWood,
  )
  blade.position.set(0, 0, -1.25)
  blade.castShadow = true
  oarGroup.add(blade)
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.11, 12),
    brassAged,
  )
  collar.rotation.x = Math.PI / 2
  collar.position.z = 0.22
  oarGroup.add(collar)
  oarGroup.position.set(0.56, 0.44, -0.18)
  oarGroup.rotation.set(-0.04, -0.14, 0.28)
  boat.add(oarGroup)

  // Brass oarlocks on both gunwales
  for (const side of [-1, 1]) {
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.018, 0.05, 10),
      brassAged,
    )
    base.position.set(side * 0.7, 0.45, 0.18)
    boat.add(base)
    const fork = new THREE.Mesh(
      new THREE.TorusGeometry(0.028, 0.007, 8, 16, Math.PI),
      brassAged,
    )
    fork.position.set(side * 0.7, 0.495, 0.18)
    fork.rotation.set(Math.PI, Math.PI / 2, 0)
    boat.add(fork)
  }

  // Coiled hemp mooring rope near stern
  const ropeMat = new THREE.MeshStandardMaterial({
    color: '#a8926d',
    roughness: 0.92,
    metalness: 0,
  })
  const ropeGroup = new THREE.Group()
  for (let i = 0; i < 4; i++) {
    const coil = new THREE.Mesh(
      new THREE.TorusGeometry(0.065 + i * 0.018, 0.01, 7, 24),
      ropeMat,
    )
    coil.rotation.x = Math.PI / 2
    coil.position.y = i * 0.008
    coil.castShadow = true
    ropeGroup.add(coil)
  }
  ropeGroup.position.set(-0.36, 0.405, -1.28)
  boat.add(ropeGroup)

  // 10. Aft Curved Timber Lantern Post & Swaying Backlit Washi Paper Lantern
  const postPts = [
    new THREE.Vector3(0.18, 0.32, -1.8),
    new THREE.Vector3(0.22, 0.92, -1.86),
    new THREE.Vector3(0.18, 1.48, -1.78),
    new THREE.Vector3(0.1, 1.66, -1.52),
    new THREE.Vector3(0.04, 1.56, -1.28),
  ]
  const postCurve = new THREE.CatmullRomCurve3(postPts)
  const postMesh = new THREE.Mesh(
    new THREE.TubeGeometry(postCurve, 32, 0.024, 10, false),
    darkTrimWood,
  )
  postMesh.castShadow = true
  boat.add(postMesh)

  // Brass hook at lantern post tip
  const hook = new THREE.Mesh(
    new THREE.TorusGeometry(0.028, 0.006, 8, 16),
    brassPolished,
  )
  hook.position.set(0.04, 1.53, -1.28)
  boat.add(hook)

  // Swaying pendulum pivot for the washi paper lantern
  const lanternPivot = new THREE.Group()
  lanternPivot.position.set(0.04, 1.51, -1.28)

  // Short brass chain cord
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6),
    brassAged,
  )
  cord.position.y = -0.07
  lanternPivot.add(cord)

  // Lantern wooden cap, slatted ribs, translucent washi body, and bottom tassel
  const lanternBodyY = -0.26
  const topCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.115, 0.045, 16),
    darkTrimWood,
  )
  topCap.position.y = lanternBodyY + 0.135
  topCap.castShadow = true
  lanternPivot.add(topCap)

  const botCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.068, 0.04, 16),
    darkTrimWood,
  )
  botCap.position.y = lanternBodyY - 0.135
  botCap.castShadow = true
  lanternPivot.add(botCap)

  // Rounded barrel lantern shell (LatheGeometry) with backlit washi shader
  const lPts = []
  for (let i = 0; i <= 14; i++) {
    const t = i / 14
    const y = (t - 0.5) * 0.25
    const r = 0.088 + 0.042 * Math.sin(t * Math.PI)
    lPts.push(new THREE.Vector2(r, y))
  }
  const lanternMat = createWashiLanternMaterial()
  const lanternShell = new THREE.Mesh(
    new THREE.LatheGeometry(lPts, 20),
    lanternMat,
  )
  lanternShell.position.y = lanternBodyY
  lanternPivot.add(lanternShell)

  // Delicate dark bamboo ribs around the paper lantern
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2
    const rPts = lPts.map(
      (pt) =>
        new THREE.Vector3(
          Math.cos(ang) * (pt.x + 0.004),
          pt.y + lanternBodyY,
          Math.sin(ang) * (pt.x + 0.004),
        ),
    )
    const rib = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(rPts),
        12,
        0.0035,
        5,
        false,
      ),
      darkTrimWood,
    )
    lanternPivot.add(rib)
  }

  // Hanging red silk tassel below lantern
  const tassel = new THREE.Mesh(
    new THREE.ConeGeometry(0.018, 0.11, 8),
    new THREE.MeshStandardMaterial({
      color: '#b83226',
      roughness: 0.88,
      side: THREE.DoubleSide,
    }),
  )
  tassel.position.y = lanternBodyY - 0.21
  tassel.rotation.x = Math.PI
  lanternPivot.add(tassel)

  // Warm lantern point light (lights boat interior and casts reflections!)
  const lanternLight = new THREE.PointLight('#ffaa4c', 1.2, 11.0, 1.55)
  lanternLight.position.set(0, lanternBodyY, 0)
  lanternLight.layers.enable(1)
  lanternPivot.add(lanternLight)

  // The hanging assembly moves separately from the rigid hull.
  batch(boat, { skiff: true })
  batch(lanternPivot, { skiff: true })
  boat.add(lanternPivot)
  scene.add(boat)

  // State for smooth buoyancy & lantern pendulum sway
  const state = {
    x: 0,
    z: 0,
    yaw: 0.14,
    pitch: 0,
    roll: 0,
    heave: 0,
    lanternWorldPos: new THREE.Vector3(),
  }

  function update(time, dt, water, skyState, reducedMotion = false) {
    const t = reducedMotion ? 2.4 : time

    // Subtle serene lake drift (gentle yaw & tiny translational wander)
    state.yaw = 0.04 + Math.sin(t * 0.17) * 0.024
    state.x = Math.sin(t * 0.13) * 0.035
    state.z = Math.cos(t * 0.11) * 0.035

    const sy = Math.sin(state.yaw)
    const cy = Math.cos(state.yaw)
    const halfLen = 1.55
    const halfBeam = 0.62

    // 4-point wave height probes (bow, stern, starboard, port)
    const hBow = water.heightAt(
      state.x + sy * halfLen,
      state.z + cy * halfLen,
      t,
    )
    const hStern = water.heightAt(
      state.x - sy * halfLen,
      state.z - cy * halfLen,
      t,
    )
    const hStbd = water.heightAt(
      state.x + cy * halfBeam,
      state.z - sy * halfBeam,
      t,
    )
    const hPort = water.heightAt(
      state.x - cy * halfBeam,
      state.z + sy * halfBeam,
      t,
    )

    const targetHeave = (hBow + hStern + hStbd + hPort) * 0.25 - 0.015
    const targetPitch = -Math.atan2(hBow - hStern, halfLen * 2) * 0.85
    const targetRoll = Math.atan2(hStbd - hPort, halfBeam * 2) * 0.92

    const damp = reducedMotion ? 1.0 : 1 - Math.exp(-dt * 4.5)
    state.heave += (targetHeave - state.heave) * damp
    state.pitch += (targetPitch - state.pitch) * damp
    state.roll += (targetRoll - state.roll) * damp

    boat.position.set(state.x, state.heave, state.z)
    boat.rotation.order = 'YXZ'
    boat.rotation.set(state.pitch, state.yaw, state.roll)

    // Lantern pendulum hangs toward gravity with gentle lag
    lanternPivot.rotation.z = -state.roll * 1.35 + Math.sin(t * 1.45) * 0.045
    lanternPivot.rotation.x = -state.pitch * 1.25 + Math.cos(t * 1.12) * 0.03

    // Warm candle flicker modulated by continuous mood state (scroll-3d-scene-tour rule)
    const flicker = reducedMotion
      ? 1.0
      : 0.93 + 0.07 * Math.sin(t * 7.3) * Math.cos(t * 4.1)
    lanternLight.intensity = skyState.lanternIntensity * flicker
    lanternMat.emissiveIntensity = skyState.lanternEmissive * flicker

    lanternLight.getWorldPosition(state.lanternWorldPos)
    water.setBoatPosition(state.x, state.z)
  }

  return {
    group: boat,
    state,
    lanternLight,
    lanternPivot,
    lanternWorldPos: state.lanternWorldPos,
    anchors: {
      book: new THREE.Vector3(-0.2, 0.365, 0.22),
      compass: new THREE.Vector3(0.36, 0.365, 0.22),
      crate: new THREE.Vector3(-0.18, 0.2, -0.56),
      astrolabe: new THREE.Vector3(0.35, 0.32, -0.52),
      waxSeal: new THREE.Vector3(0.18, 0.402, -1.22),
      bottle: new THREE.Vector3(-0.14, 0.41, -1.18),
    },
    update,
  }
}
