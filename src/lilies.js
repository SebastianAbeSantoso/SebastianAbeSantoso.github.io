import { batch } from './batch.js'

const T = window.THREE
const TAU = Math.PI * 2
// Deliberately irregular leaves, with radial ribs, a curled rim and a waterline.
function leaf(r, seed) {
  const v = [],
    rgb = [],
    f = []
  const steps = 40
  for (const [j, k] of [0, 0.41, 0.84, 0.964, 1].entries()) {
    for (let i = 0; i <= steps; i++) {
      const a = 0.08 + ((TAU - 0.25) * i) / steps
      const rib = 0.5 + 0.5 * Math.cos(12 * a + seed)
      const l =
        r *
        k *
        (1 +
          0.048 * Math.sin(a * 3 + seed) +
          0.019 * Math.sin(8 * a) +
          0.026 * rib)
      const height =
        0.009 +
        0.038 * k +
        0.056 * k * k * Math.cos(a * 3 + seed) +
        0.026 * rib * k
      v.push(l * Math.cos(a), r * height, -l * Math.sin(a) * 0.91)
      const tone =
        (0.39 + 0.46 * k + 0.12 * rib + 0.19 * Math.sin(2 * a + seed) * k) *
        (j === 4 ? 1.29 : 1)
      rgb.push(tone * (0.82 + k * 0.32), tone, tone * (1.08 - 0.39 * k))
      const q = v.length / 3 - 1
      if (i && j) {
        f.push(q - steps - 2, q - 1, q)
        // The inner ring collapses to a point. Its second face has zero area.
        if (j > 1) f.push(q - steps - 2, q, q - steps - 1)
      }
    }
  }
  return geometry(v, rgb, f)
}
function geometry(pos, tint, indices) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
function petal() {
  const v = [],
    rgb = [],
    f = []
  for (let j = 0; j <= 6; j++) {
    const k = j / 6
    const w = 0.21 * Math.pow(Math.sin(k * Math.PI), 0.89)
    for (let i = -1; i <= 1; i++) {
      v.push(i * w, 0.38 * k * k + 0.1 * Math.abs(i) * w, k)
      const s = 0.43 + 0.76 * k
      rgb.push(s, s * (0.4 + 0.72 * k), s * (0.59 + 0.53 * k))
      const n = v.length / 3 - 1
      if (j && i > -1) {
        f.push(n - 4, n - 1, n)
        if (j > 1) f.push(n - 4, n, n - 3)
      }
    }
  }
  return geometry(v, rgb, f)
}

export function lilies(scene) {
  let seed = 23
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const field = new T.Group()
  const currents = Array.from({ length: 4 }, () => new T.Vector3())
  const drift = { value: currents }
  const motion = 'attribute float lane; uniform vec3 drift[4];\n'
  let serial = 0
  const lit = (color) =>
    new T.MeshStandardMaterial({
      color,
      vertexColors: true,
      side: T.DoubleSide,
      roughness: 0.63,
    })
  const paints = [0x358263, 0x518b54, 0x92aa4e, 0x247560, 0x488256].map(lit)
  const blush = [0xff8592, 0xffb1a8, 0xffedcb].map(lit)
  const silk = petal(),
    bud = new T.SphereGeometry(1, 8, 6)
  const gold = new T.MeshBasicMaterial({ color: 0xffcd6c })
  // Share a radial coordinate through the same color channel the batcher combines.
  const disc = new T.CircleGeometry(1, 28)
  const distance = new Float32Array(disc.attributes.position.count * 3).fill(1)
  distance.fill(0, 0, 3)
  disc.setAttribute('color', new T.Float32BufferAttribute(distance, 3))
  const shade = new T.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    depthWrite: false,
  })
  function pad(x, z, r, bloom) {
    const g = new T.Group()
    g.userData.lane = serial++ % currents.length
    field.add(g)
    g.position.set(x, 0.011 + rand() * 0.007, z)
    g.rotation.y = rand() * TAU
    const paint = paints[Math.floor(rand() * paints.length)]
    g.add(new T.Mesh(leaf(r, z * 15), paint))
    const shadow = new T.Mesh(disc, shade)
    shadow.rotation.x = -Math.PI / 2
    shadow.scale.set(r * 1.45, r * 1.36, 1)
    shadow.position.set(-r * 0.026, -g.position.y + 0.0025, -r * 0.054)
    g.add(shadow)
    if (!bloom) return
    const size = r * 0.86
    for (const [j, count] of [9, 8, 6].entries()) {
      for (let k = 0; k < count; k++) {
        const a = (TAU * k) / count + j * 2.39
        const p = new T.Mesh(silk, blush[j])
        p.scale.setScalar(
          size * (0.8 - j * 0.13) * (0.93 + 0.09 * Math.sin(5 * a)),
        )
        p.position.set(0, r * (0.103 + j * 0.019), 0)
        p.rotation.order = 'YXZ'
        p.rotation.set(-0.02 - j * 0.276 + 0.07 * Math.sin(3 * a), a, 0)
        g.add(p)
      }
    }
    const pollen = new T.Mesh(bud, gold)
    pollen.scale.setScalar(size * 0.152)
    pollen.position.y = r * 0.36
    g.add(pollen)
  }
  for (const [a, b, count] of [
    [3.72, -0.91, 9],
    [-1.2, 2.1, 8],
    [-1.86, -1.47, 5],
    [1.4, 2, 6],
    [2.65, 0.5, 5],
    [-2.24, 1.04, 7],
    [-0.5, -3.5, 6],
  ]) {
    for (let i = 0; i < count; i++) {
      const d = 0.249 * Math.sqrt(i)
      pad(
        a + Math.sin(i * 2.4) * d,
        b + Math.cos(i * 2.4) * d,
        i === 0 ? 0.212 + 0.025 * Math.cos(a * 2) : 0.069 + rand() * 0.092,
        i === 0,
      )
    }
  }
  const penumbra = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { drift },
    vertexShader:
      motion +
      `attribute vec3 color;varying float d;
      void main(){d=color.r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+drift[int(lane)],1.);}`,
    fragmentShader: `varying float d;void main(){
      float edge=1.-smoothstep(.57,.95,d);
      gl_FragColor=vec4(.015,.104,.132,.54*edge);
    }`,
  })
  // Three draws for the entire field, with the four original drift phases
  // shared by leaves, flowers and the shadows immediately underneath.
  batch(field, { tint: true, lane: (part) => part.parent.userData.lane })
  for (const part of field.children) {
    if (!part.isMesh) continue
    if (part.material.transparent) part.material = penumbra
    else {
      part.material.onBeforeCompile = (shader) => {
        shader.uniforms.drift = drift
        shader.vertexShader =
          motion +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\ntransformed += drift[int(lane)];',
          )
      }
    }
    part.geometry.computeBoundingSphere()
    part.geometry.boundingSphere.radius += 0.02
  }
  scene.add(...field.children.filter((part) => part.isMesh))
  return (t) =>
    currents.forEach((v, i) => {
      v.y = 0.0019 + 0.00155 * Math.sin(t + i)
      v.x = 0.011 * Math.sin(t * 0.55 + i * 2)
      v.z = 0.008 * Math.cos(t * 0.49 + i * 3)
    })
}
