// A pair of petals ride the same gust as the foreground leaves. Coordinates
// follow the lake's axes so the landing stays fixed during camera movement.
const T = window.THREE
const cycle = 13.7
const landing = 3.8
export function gust(t) {
  return Math.pow(0.5 + 0.5 * Math.cos(((t - 1.24) * 2 * Math.PI) / cycle), 6)
}

export function breeze(scene, u) {
  const petals = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1, 4, 5).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { night: u.night },
      side: T.DoubleSide,
      transparent: true,
      forceSinglePass: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 p;
        varying float weight;
        void main(){
          p=uv*2.-1.;
          vec3 pos=position;
          pos.y+=p.x*p.x*.09+.085*p.y*p.y;
          vec4 world=instanceMatrix*vec4(pos,1.);
          gl_Position=projectionMatrix*viewMatrix*world;
          weight=clamp(length(instanceMatrix[0].xyz)*17.,.0,1.);
        }`,
      fragmentShader: `
        varying vec2 p;
        varying float weight;
        uniform float night;
        void main(){
          float k=length(vec2(p.x*(1.07+.26*p.y),p.y))+.17*exp(-abs(p.x*9.))*max(0.,-p.y);
          float edge=1.-smoothstep(.88,1.,k);
          vec3 col=mix(vec3(1.,.94,.76),vec3(1.,.39,.35),smoothstep(-.84,.77,p.y+.31*p.x));
          col*=mix(vec3(1.),vec3(.7,.7,.95),night);
          gl_FragColor=vec4(col,edge*weight);
        }`,
    }),
    4,
  )
  const rings = new T.InstancedMesh(
    new T.PlaneGeometry(0.52, 0.52).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { night: u.night },
      vertexShader: `
       attribute float age;
       varying float elapsed;
       varying vec2 p;
       void main(){elapsed=age;p=uv*2.-1.;
         gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
      fragmentShader: `
       varying float elapsed;
       varying vec2 p;
       uniform float night;
       void main(){
        float r=length(p);
        float d=r-(.035+elapsed*(1.32-.46*elapsed));
        float aa=max(fwidth(r),.019);
        float crest=(1.-smoothstep(.012,.025+aa,abs(d)))*(.4+.6*abs(p.y));
        float trough=1.-smoothstep(.029,.049+aa,abs(d+.053));
        vec3 hue=mix(vec3(1.,.96,.72),vec3(.4,.89,1.),night);
        float foam=mix(.17,.79,smoothstep(.03,.25,abs(p.y+.24*p.x)));
        gl_FragColor=vec4(mix(vec3(.03,.17,.22),hue,crest),
          max(foam*crest,.26*trough)*(1.-smoothstep(.1,1.,elapsed)));
       }`,
    }),
    2,
  )
  const age = new T.InstancedBufferAttribute(new Float32Array(2), 1)
  rings.geometry.setAttribute('age', age)
  for (const m of [petals, rings]) {
    m.frustumCulled = false
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(m)
  }
  petals.renderOrder = 4
  rings.renderOrder = 3
  const pose = new T.Object3D()
  function place(x, y, z) {
    pose.position.set(-0.53 * x + 0.848 * z, y, 0.848 * x + 0.53 * z)
  }
  // A few bright facets in the path of the sun, timed independently.
  const geometry = new T.BufferGeometry(),
    positions = []
  for (let j = 0; j < 27; j++) {
    const v = 1.15 + ((j * 1.384) % 1.64)
    const h = 0.39 + 0.84 * Math.sin(j * 38.67) - v * 0.12
    positions.push(-0.53 * h + 0.848 * v, 0.008, 0.848 * h + 0.53 * v)
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  const glints = new T.Points(
    geometry,
    new T.ShaderMaterial({
      uniforms: { clock: u.clock, night: u.night, aperture: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float clock,aperture;
      varying float power;
      void main(){
        float k=position.x*72.+position.z*32.;
        float c=.5+.5*cos(k+clock*(1.84+.62*sin(32.*k)));
        power=aperture*pow(c,13.)*(.67+.33*sin(k*.31));
        vec3 pos=position+.024*vec3(sin(clock+k),0.,cos(clock*.6+k));
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
        gl_PointSize=power*24.+5.;
      }`,
      fragmentShader: `
     uniform float night;
     varying float power;
     void main(){
       vec2 d=abs(gl_PointCoord-.5);
       float star=exp(-min(8.*d.x+63.*d.y,64.*d.x+12.*d.y));
       float halo=exp(-length(d)*9.);
       gl_FragColor=vec4(mix(vec3(1.,.87,.52),vec3(.57,.91,1.),night),
          power*(1.46*star+.52*halo));}`,
    }),
  )
  scene.add(glints)
  return (time, opening) => {
    glints.visible = petals.visible = opening > 0.01
    glints.material.uniforms.aperture.value = opening
    let n = 0
    if (!petals.visible) {
      rings.visible = false
      return
    }
    for (let j = 0; j < 4; j++) {
      const t = (time + [0.48, cycle - 0.55, 6.4, 7.75][j]) % cycle
      const x = [-1.31, -0.82, 0.017, 0.62][j]
      const z = [1.18, 1.46, -1.72, -1.51][j]
      // The two under the bow are already afloat when they drift into view.
      const floating = j >= 2
      const k = floating ? 1 : Math.min(1, t / landing)
      const air = 1 - k
      const flow = Math.max(0, t - (floating ? 0 : landing))
      const w = Math.sin(t * 3.6 + j * 2)
      const fade =
        T.MathUtils.smoothstep(t, 0, floating ? 1.67 : 0.4) *
        (1 - T.MathUtils.smoothstep(t, cycle - 2, cycle))
      const r = (j % 2 ? 0.063 : 0.083) * fade * opening
      place(
        x - air * (1.23 + 0.43 * w) + flow * 0.054,
        0.014 + air * (1.56 + 0.15 * w),
        z + 0.21 * air * w + 0.038 * Math.sin(flow * 1.77),
      )
      pose.scale.set(0.64 * r, r, r)
      pose.rotation.set(
        air * (1.25 + 2.9 * w),
        t * 0.6 + j,
        air * t * 3.1,
        'YXZ',
      )
      pose.updateMatrix()
      petals.setMatrixAt(j, pose.matrix)
      if (!floating && !air && flow < 1.09) {
        place(x, 0.004, z)
        pose.rotation.set(0, 0, 0)
        pose.scale.setScalar(1)
        pose.updateMatrix()
        rings.setMatrixAt(n, pose.matrix)
        age.setX(n++, flow / 1.09)
      }
    }
    petals.instanceMatrix.needsUpdate = true
    rings.visible = !!n
    rings.count = n
    if (n) rings.instanceMatrix.needsUpdate = age.needsUpdate = true
  }
}
