import { batch } from './batch.js'
import { current } from './current.js'
const T = window.THREE
// Only the sample coordinates change with time. Cache these three smooth fields
// once in lake coordinates, so camera travel and day/night share the same map.
const functions = ` float hash(vec2 a){vec3 p=fract(a.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}

 vec3 lighting(vec2 w){
  float sky=smoothstep(-2.4,3.8,w.y+.27*w.x+.7*n(w*2.));
 float cloud=n(w*.92)+.43*n(w*2.4)+.15*n(w*6.5);
 float sun=exp(-pow(abs(w.x-.44+.16*w.y),2.)*.83)*smoothstep(-2.,3.6,w.y);
 return vec3(sky,cloud,sun);
 }`

function lightMap(renderer) {
  const map = new T.WebGLRenderTarget(768, 768, {
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  })
  function bake() {
    const stage = new T.Scene()
    const mat = new T.ShaderMaterial({
      toneMapped: false,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        functions +
        `
    void main(){
     vec3 rgb=lighting((gl_FragCoord.xy/768.-.5)*16.);
     gl_FragColor=vec4(rgb*vec3(1.,1./1.58,1.),1.);
    }`,
    })
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
    quad.frustumCulled = false
    stage.add(quad)
    const prev = renderer.getRenderTarget(),
      dirty = renderer.shadowMap.needsUpdate
    try {
      renderer.shadowMap.needsUpdate = false
      renderer.setRenderTarget(map)
      renderer.render(stage, new T.OrthographicCamera(-1, 1, 1, -1, 0, 2))
    } finally {
      renderer.setRenderTarget(prev)
      renderer.shadowMap.needsUpdate = dirty
      quad.geometry.dispose()
      mat.dispose()
    }
  }
  bake()
  return { texture: map.texture, bake }
}

export function lake(scene, renderer) {
  const light = lightMap(renderer)
  const u = {
    baked: { value: light.texture },
    night: { value: 0 },
    clock: { value: 0 },
    hit: { value: new T.Vector3(0, 0, -100) },
    yaw: { value: 0 },
  }
  const sea = new T.Mesh(
    new T.PlaneGeometry(64, 64),
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: `varying vec2 pt;void main(){vec4 p=modelMatrix*vec4(position,1.);pt=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `varying vec2 pt; uniform float clock,yaw,night;uniform vec3 hit;
 uniform sampler2D baked;
 ${functions}
 void main(){
 float t=clock*.54;vec2 q=mat2(-.56,.83,.83,.56)*pt;vec2 a=q*vec2(1.6,7.);
 float swell=n(a+vec2(t*.31,t*.48))+n(a*2.7-vec2(t*.43,t*.9))*.42+n(a*7.+t*.64)*.14;
 vec2 w=q+vec2(swell-.7,swell-.7)*vec2(.19,.27);
 vec3 fields;
 if(max(abs(w.x),abs(w.y))<7.98){
  fields=texture2D(baked,w/16.+.5).rgb*vec3(1.,1.58,1.);
 }else{
  fields=lighting(w);
 }
 float sky=fields.x,cloud=fields.y,sun=fields.z;
 vec3 col=mix(vec3(.027,.115,.19),vec3(.063,.496,.53),sky*(.56+.52*cloud));
 col+=vec3(.26,.27,.19)*smoothstep(.66,1.24,cloud)*sky*sky;
 col+=vec3(.94,.615,.294)*sun*(.33+smoothstep(.82,1.32,swell));
 float glint=smoothstep(1.04,1.2,swell+.14*n(a*12.+t));col+=glint*(.15+sun*2.)*vec3(1.,.95,.69);
 float fleck=pow(max(0.,(n(a*4.3+t*.4)-.73)*3.7),3.)*smoothstep(.6,1.16,swell);
 vec3 dusk=mix(vec3(.025,.042,.117),vec3(.066,.21,.366),sky*(cloud*.54+.55));
 dusk+=vec3(.064,.29,.42)*sun*(.39+smoothstep(.77,1.36,swell))+.42*glint*vec3(.4,.7,1.)*sun;
 col=mix(col,dusk,night);
 col+=mix(vec3(1.,.79,.37),vec3(.32,.67,1.),night)*fleck*1.4;
 float f=length((pt-hit.xy)*vec2(1.,1.)),age=clock-hit.z;
 if(age<2.)col+=.32*vec3(.7,1.,1.)*exp(-abs(f-age*.54)*11.)*pow(.5+.5*cos(95.*(f-age*.54)),4.)*(1.-age*.5);
 vec2 p=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*pt;
 float hull=length((p+vec2(.15,.06))*vec2(1.25,.5))+(swell-.7)*.1;
 col*=.34+.66*smoothstep(.75,1.37,hull);
 float ring=abs(fract(hull*4.-t*.19)-.5);col+=vec3(.16,.32,.31)*(1.-smoothstep(.018,.057,ring))*smoothstep(.86,1.12,hull)*(1.-smoothstep(1.08,1.68,hull))*smoothstep(.62,1.,swell);
 float flame=length((q-vec2(-1.04,-1.42)+vec2(swell-.7,.0)*.29)*vec2(2.,1.));
 col+=vec3(1.,.52,.15)*exp(-flame*(3.35-night))*(.28+glint+smoothstep(.7,.91,swell))*(.66+night*.89);
 float grain=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5)*.022;
 gl_FragColor=vec4(col+grain,1.);}`,
    }),
  )
  sea.rotation.x = -Math.PI / 2
  // Solid props write depth first. The koi, transparent cards and glow still follow.
  sea.renderOrder = 100
  scene.add(sea)
  let seed = 23
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const pads = Array.from({ length: 4 }, () => {
    const g = new T.Group()
    scene.add(g)
    return g
  })
  let leafCount = 0
  function pad(x, z, r, bloom) {
    const g = new T.Group()
    pads[leafCount++ % pads.length].add(g)
    g.position.set(x, 0.011 + rand() * 0.007, z)
    g.rotation.y = rand() * 6.28

    const geo = new T.CircleGeometry(r, 38, 0.22, 5.94)
    geo.rotateX(-Math.PI / 2)
    const leaf = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        color: [0x186854, 0x428547, 0x91a943, 0x236853][Math.floor(rand() * 4)],
        side: T.DoubleSide,
        roughness: 0.56,
      }),
    )
    g.add(leaf)
    const pos = geo.attributes.position
    for (let j = 1; j < pos.count; j++) {
      pos.setY(j, r * 0.045 * (1 + Math.cos(j * 1.01)))
    }
    geo.computeVertexNormals()
    const colors = [0.99, 0.9, 0.52]
    for (let i = 1; i < pos.count; i++) {
      const a = 0.53 + 0.38 * Math.cos(i * 0.61) ** 2
      colors.push(a, a * 0.99, 0.88 * a)
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    leaf.material.vertexColors = true
    const shade = new T.Mesh(
      new T.CircleGeometry(r * 1.05, 20),
      new T.MeshBasicMaterial({
        color: 0x021d29,
        transparent: true,
        opacity: 0.6,
      }),
    )
    shade.rotation.x = -Math.PI / 2
    shade.position.set(-0.02, -g.position.y + 0.003, -0.03)
    g.add(shade)
    if (!bloom) return
    for (let j = 0; j < 17; j++) {
      const a = j * 2.4,
        rad = r * (j < 9 ? 0.37 : 0.19)
      const petal = new T.Mesh(
        new T.SphereGeometry(1, 7, 4),
        new T.MeshStandardMaterial({ color: j < 9 ? 0xff7477 : 0xffdec4 }),
      )
      petal.scale.set(r * 0.166, r * 0.1, r * 0.387)
      petal.position.set(
        rad * Math.sin(a),
        j < 9 ? r * 0.18 : r * 0.26,
        rad * Math.cos(a),
      )
      petal.rotation.order = 'YXZ'
      petal.rotation.set(j < 9 ? -0.4 : -0.86, a, 0)
      g.add(petal)
    }
    const pollen = new T.Mesh(
      new T.SphereGeometry(r * 0.14, 9, 6),
      new T.MeshBasicMaterial({ color: 0xffbd41 }),
    )
    pollen.position.y = r * 0.34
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
      let d = 0.28 * Math.sqrt(i)
      pad(
        a + Math.sin(i * 2.4) * d,
        b + Math.cos(i * 2.4) * d,
        i === 0 ? 0.202 : 0.07 + rand() * 0.09,
        i === 0,
      )
    }
  }
  pads.forEach((g) => batch(g, true))
  const swim = current(scene, u)
  return {
    sea,
    restore: light.bake,
    u,
    heightAt: (x, z, t) =>
      0.016 * Math.sin(x * 2.1 + t) + 0.014 * Math.cos(z * 1.8 + t * 1.4),
    setBoatPosition() {},
    update(t) {
      u.clock.value = t
      swim(t)
      pads.forEach(
        (g, i) => (g.position.y = 0.0019 + 0.00155 * Math.sin(t + i)),
      )
    },
  }
}
