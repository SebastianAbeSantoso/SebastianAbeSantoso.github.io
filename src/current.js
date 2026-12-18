// A flexible ribbon along the spine. Width is sampled separately for the tail and fins.
const T = window.THREE
export function current(scene, uniforms) {
  const school = []
  function koi(offset, scale, red) {
    const g = new T.Group()
    scene.add(g)
    g.scale.setScalar(scale)
    const geo = new T.PlaneGeometry(0.41, 0.66, 1, 32)
    geo.rotateX(-Math.PI / 2)
    const phase = { value: 0 },
      depth = { value: 0.6 }
    const fish = new T.Mesh(
      geo,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { phase, depth, night: uniforms.night, red: { value: red } },
        vertexShader: `varying vec2 v;uniform float phase;void main(){
   v=uv;vec3 p=position;float s=1.-uv.y;
   p.x+=sin(phase+s*6.)*(.007+.08*s*s);p.z+=sin(phase+s*6.+1.57)*.015*s;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
        fragmentShader: `varying vec2 v;uniform float depth,night,red;
   void main(){
    vec2 p=vec2((v.x-.5)*.62,1.-v.y);float x=abs(p.x),z=p.y;
    float w=.126*sqrt(max(0.,1.-pow(abs(z-.374)/.374,2.)))*(1.22-z);
    float body=1.-smoothstep(w-.005,w+.004,x);
    float fin=(1.-smoothstep(.9,1.,length(vec2((x-.128)/.073,(z-.338-x*.62)/.101))));
    float tail=(1.-smoothstep(.708,.73,z-x*2.+.09))*(1.-smoothstep(.88,.9,z-x*.84))*smoothstep(.62,.78,z)*(1.-smoothstep(.142,.149,x));
    float fill=max(body,.66*max(fin,tail));
    if(fill<.01)discard;
    vec3 ivory=vec3(.99,.94,.745),coral=vec3(.98,.32,.119);
    float spots=sin(27.*p.y+red*3.)+.6*sin(p.x*31.+z*16.)+.25*cos(x*71.-z*58.);
    vec3 c=mix(ivory,coral,smoothstep(.28-red,.37-red,spots)*body);
    c*=.84+.19*cos(x*19.);
    float spine=1.-smoothstep(.002,.022,abs(p.x-.018));
    c+=vec3(.13,.125,.064)*spine*smoothstep(.72,.08+.72,1.-z);
    c=mix(c,vec3(.06,.13,.14),1.-smoothstep(.009,.014,length(vec2(x-.075,z-.122))));
    c=mix(c,vec3(.07,.53,.57),.11+night*.09);
    gl_FragColor=vec4(c,depth*fill*(.86-.19*night));}`,
      }),
    )
    g.add(fish)
    school.push({ g, phase, offset, depth })
  }
  koi(-0.055, 1.07, 0.22)
  koi(0.28, 0.79, 0.87)
  koi(3.54, 0.84, -0.6)
  const count = 68,
    stars = new T.BufferGeometry(),
    points = []
  for (let i = 0; i < count; i++)
    points.push(
      Math.cos(i * 4.69) * (0.8 + (i % 10) * 0.34),
      0.1 + (i % 11) * 0.066,
      Math.sin(i * 6.03) * (0.84 + (i % 9) * 0.325),
    )
  stars.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const glows = new T.Points(
    stars,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float clock,night; varying float a;
 void main(){float k=position.x*32.+position.z;float s=.5+.5*cos(clock*(1.15+.46*sin(k))+k);a=s*s*(.45+night*.47);
 vec3 p=position+.1*vec3(sin(clock*.67+k),s,cos(.61*clock+k));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 gl_PointSize=(8.+night*29.)*(.7+s*.6);}`,
      fragmentShader: `varying float a;void main(){float d=length(gl_PointCoord-.5);
 float m=exp(-d*10.)*.56+1.-smoothstep(.023,.073,d);gl_FragColor=vec4(1.,.83,.34,a*m);}`,
    }),
  )
  scene.add(glows)
  return (t) => {
    for (const { g, phase, offset, depth } of school) {
      const a = offset + t * 0.119
      const u = 2.24 * Math.sin(a),
        v = -1.68 * Math.cos(a) + 0.19 * Math.sin(3 * a + offset)
      g.position.set(-0.53 * u + 0.848 * v, 0.001, 0.848 * u + 0.53 * v)
      const du = 2.24 * Math.cos(a),
        dv = 1.68 * Math.sin(a) + 0.57 * Math.cos(3 * a + offset)
      g.rotation.y = Math.atan2(0.53 * du - 0.848 * dv, -0.848 * du - 0.53 * dv)
      phase.value = 3.7 * t + offset * 18
      depth.value = 0.8 + 0.13 * Math.sin(t * 0.62 + offset * 9)
    }
  }
}
