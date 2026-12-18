// Foreground boughs, drawn in camera space. Both depths share one transparent
// draw. Each leaf is a curved strip with a small margin for optical softness.
const T = window.THREE

export function canopy(scene, lake) {
  const pos = [],
    blade = [],
    tint = [],
    faces = []
  let seed = 2107
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let layer = 1
  // Signed layer picks the top left or bottom right corner. Greater absolute
  // depth means the branch is closer to the lens.
  function strip(a, b, c, width, color, stem = false) {
    const start = pos.length / 3
    const n = 14
    const phase = rand() * Math.PI * 2
    const rgb = [color >> 16, (color >> 8) & 255, color & 255].map(
      (v) => v / 255,
    )
    const feather = Math.abs(layer) > 1 ? 6.3 : 1.55
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        k = 1 - t
      const x = k * k * a[0] + 2 * t * k * b[0] + t * t * c[0]
      const y = k * k * a[1] + 2 * t * k * b[1] + t * t * c[1]
      const dx = (b[0] - a[0]) * k + (c[0] - b[0]) * t
      const dy = (b[1] - a[1]) * k + (c[1] - b[1]) * t
      const len = Math.max(0.01, Math.hypot(dx, dy))
      const radius =
        width *
        (stem
          ? 1 - 0.92 * t
          : Math.pow(Math.sin(Math.PI * t), 0.92) * (1.15 - 0.48 * t))
      const pad = radius + feather * 1.1
      for (const sign of [-1, 1]) {
        pos.push(
          x - ((sign * dy) / len) * pad,
          y + ((sign * dx) / len) * pad,
          layer,
        )
        blade.push(sign * pad, t, radius, stem ? -feather : feather)
        tint.push(...rgb, phase)
      }
      const j = start + i * 2
      if (i > 0) faces.push(j - 2, j - 1, j, j, j - 1, j + 1)
    }
  }
  const palette = [
    [0x063938, 0x0a4d42, 0x175a47, 0x356d49, 0x5a8748, 0x99ae54, 0xdfc96a],
    [0x031e28, 0x062c31, 0x093c36, 0x104736, 0x275c3a, 0x487940, 0x95ab59],
  ]
  function sprig(a, b, c, thick, leaves) {
    const front = Math.abs(layer) > 1
    strip(a, b, c, thick, front ? 0x072027 : 0x214038, true)
    for (const [t, dx, dy, bow, light] of leaves) {
      const k = 1 - t
      const x = k * k * a[0] + 2 * t * k * b[0] + t * t * c[0]
      const y = k * k * a[1] + 2 * t * k * b[1] + t * t * c[1]
      const len = Math.hypot(dx, dy)
      const curve = bow * 0.96,
        r = len * (front ? 0.155 : 0.118) * (0.83 + rand() * 0.56)
      strip(
        [x, y],
        [
          x + dx * 0.49 + (curve * dy) / len,
          y + dy * 0.49 - (curve * dx) / len,
        ],
        [x + dx, y + dy],
        r,
        palette[+front][light],
      )
    }
  }
  // Sun-facing tips point into the opening above the name.
  sprig([96, -32], [196, 50], [327, 26], 3.8, [
    [0.16, 25, 97, 21, 3],
    [0.27, 68, 54, 23, 2],
    [0.44, -42, 98, -14, 1],
    [0.47, 12, 82, 24, 3],
    [0.59, 43, 68, 22, 5],
    [0.65, 89, 33, 14, 4],
    [0.79, 19, 66, 19, 3],
    [0.86, 85, -16, -8, 3],
    [0.96, 66, 27, 14, 5],
    [0.99, 33, 48, 12, 6],
  ])
  sprig([-32, 83], [66, 119], [129, 57], 4, [
    [0.08, 34, 94, 22, 1],
    [0.21, 77, 42, 14, 3],
    [0.36, -12, 94, 17, 2],
    [0.45, 45, 66, 29, 2],
    [0.57, 81, 19, 12, 4],
    [0.74, 19, 58, 13, 5],
    [0.88, 66, 21, 8, 4],
    [0.97, 62, -16, 4, 3],
  ])
  sprig([265, -45], [335, -3], [441, 4], 2.4, [
    [0.38, 69, 28, 6, 4],
    [0.63, 36, 64, 16, 4],
    [0.78, 72, 32, 15, 3],
    [0.98, 53, 26, 12, 6],
  ])
  layer = -1
  sprig([-31, 17], [80, 96], [107, 153], 3.6, [
    [0.31, 8, 101, 14, 3],
    [0.43, 85, -12, -19, 2],
    [0.51, 79, 24, -15, 3],
    [0.7, 14, 75, 11, 3],
    [0.78, 58, 35, -17, 4],
    [0.89, 86, 7, -23, 4],
    [1, 44, 59, -14, 5],
  ])
  sprig([-23, 111], [22, 167], [29, 237], 2.7, [
    [0.32, 74, -7, -14, 2],
    [0.46, 51, 49, -10, 4],
    [0.64, -13, 61, 11, 1],
    [0.87, 52, 29, -21, 3],
    [0.94, 18, 67, -17, 4],
  ])
  layer = 2
  sprig([-49, 13], [99, 6], [215, -8], 7, [
    [0.06, 87, 107, 32, 1],
    [0.11, 37, 138, 26, 1],
    [0.24, 112, 32, 37, 0],
    [0.32, 62, 117, 34, 2],
    [0.39, 111, 64, 25, 1],
    [0.48, -7, 123, 39, 0],
    [0.52, 69, 106, 28, 3],
    [0.63, 107, 45, 27, 1],
    [0.72, 12, 90, 32, 3],
    [0.84, 85, 71, 31, 2],
    [0.98, 86, 39, 21, 4],
  ])
  sprig([-35, 37], [8, 87], [5, 148], 5, [
    [0.31, 119, 38, 15, 1],
    [0.49, 102, 81, 31, 2],
    [0.62, 32, 121, 21, 0],
    [0.76, 88, 73, 40, 1],
    [0.91, 54, 93, 23, 3],
    [1, 2, 124, 24, 0],
  ])
  layer = -2
  sprig([-41, 24], [77, 55], [170, -4], 6, [
    [0.07, 42, 136, 37, 1],
    [0.15, 97, 87, 24, 0],
    [0.32, 128, 48, -18, 1],
    [0.36, 37, 120, -22, 2],
    [0.53, 100, 75, -32, 3],
    [0.58, 77, -51, 22, 0],
    [0.69, 118, 33, 28, 1],
    [0.84, 104, 50, 14, 2],
    [0.94, 137, -4, -21, 2],
  ])

  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('blade', new T.Float32BufferAttribute(blade, 4))
  geo.setAttribute('tint', new T.Float32BufferAttribute(tint, 4))
  geo.setIndex(faces)
  const u = {
    clock: lake.clock,
    night: lake.night,
    aspect: { value: 1 },
    look: { value: new T.Vector2() },
    reveal: { value: 1 },
    breeze: { value: 0 },
    push: { value: 0 },
  }
  const mesh = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      uniforms: u,
      vertexShader: `
     attribute vec4 blade, tint;
     uniform float clock,aspect,reveal,breeze,push;
     uniform vec2 look;
     varying vec4 v;
     varying vec3 paint;
     varying float sun;
     void main(){
       float depth=abs(position.z), edge=sign(position.z);
       vec2 p=position.xy;
       float t=clock;
       float wave=sin(.74*t+p.x*.009+edge)+.37*sin(t*1.8-.013*p.x);
       float tip=blade.w<0.?0.:blade.y;
       vec2 flex=vec2(.04*p.y,.016*p.x)*(wave+breeze);
       flex+=tip*tip*vec2(4.,3.)*(.66*sin(t*1.61+tint.w)+wave*.62+breeze);
       p+=flex*depth*.65;
       float portrait=1.-smoothstep(.76,1.05,aspect);
       vec2 unit=vec2(1.,aspect)*min(1.,1.72/aspect)*.002;
       p*=mix(1.,edge>0.?1.37:.82,portrait);
       p+=edge*look*mix(12.,34.,depth-1.)*vec2(-1.,1.);
       // Keep the nearest cut ends beyond the frame at maximum travel.
       if(edge>0.)p.y-=depth*3.;
       if(edge<0.)p+=vec2(-3.,-7.);
       p-=((1.-reveal)*vec2(56.,32.)+push*vec2(138.,96.))*depth;
       vec2 screen=vec2(-1.,1.)+p*unit*vec2(1.,-1.);
       gl_Position=vec4(screen*edge,0.,1.);
       v=blade;
       paint=tint.xyz;
       sun=.5+.5*sin(.018*p.x-.021*p.y+.65*wave+.28*tint.w);
     }`,
      fragmentShader: `
     varying vec4 v;
     varying vec3 paint;
     varying float sun;
     uniform float night,reveal;
     void main(){
       float aa=abs(v.w);
       float edge=v.z-abs(v.x);
       float a=smoothstep(-aa,aa,edge)*reveal;
       if(a<.005)discard;
       vec3 col=paint;
       if(v.w>0.){
         float tip=smoothstep(.1,1.,v.y);
         float fold=smoothstep(-aa,aa,v.x+.15*v.z);
         float rim=(1.-smoothstep(.0,aa+1.,edge))*fold;
         float mid=(1.-smoothstep(.0,aa+.4,abs(v.x+.15*v.z)))*(1.-tip);
         float light=clamp(1.65*paint.g-.32,0.,1.);
         col*=.58+.26*fold+.34*tip+.30*sun;
         float rays=sin(45.*v.y+abs(v.x)*.35);
         col+=vec3(.05,.046,.006)*rays*light*sun*(1.-smoothstep(1.,6.,aa));
         col+=vec3(.92,.72,.25)*light*(.32*rim+.19*mid+.2*tip*sun);
       }
       vec3 moon=vec3(.008,.025,.064)+vec3(.092,.32,.53)*col.g+col.r*vec3(.072,.06,.065);
       gl_FragColor=vec4(mix(col,moon,night),a);
     }`,
    }),
  )
  mesh.renderOrder = 1500
  mesh.frustumCulled = false
  scene.add(mesh)
  return (camera, look, reveal, breeze, push) => {
    mesh.visible = reveal > 0.001
    if (!mesh.visible) return
    u.aspect.value = camera.right / camera.top
    u.look.value.copy(look)
    u.reveal.value = reveal
    u.breeze.value = breeze
    u.push.value = push
  }
}
