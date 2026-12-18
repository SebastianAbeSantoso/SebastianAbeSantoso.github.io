import { makeRipples } from './ripples.mjs'
import { rippleShader } from './ripple-shader.js'
import { lilies } from './lilies.js'
import { current } from './current.js'
const T = window.THREE
// Only the sample coordinates change with time. Cache these three smooth fields
// once in lake coordinates, so camera travel and day/night share the same map.
const functions = ` float hash(vec2 a){vec3 p=fract(a.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}

 vec4 lighting(vec2 w){
   // A clearing in the canopy. Small gaps break up its soft diagonal shadow.
   vec2 drift=vec2(.71*w.x+.38*w.y,.69*w.y-.27*w.x);
   float veil=.54*n(drift*1.85)+.28*n(drift*5.)+.18*n(drift*13.);
   float cloud=n(w*.92)+.43*n(w*2.4)+.15*n(w*6.5);
   float sky=smoothstep(-2.55,3.66,w.y+.19*w.x+.78*cloud);
   float path=w.x-.66+.2*w.y;
   float sun=exp(-path*path*1.21)*smoothstep(-2.4,3.8,w.y);
   float openSky=smoothstep(.31,.67,veil+.19*sun);
   return vec4(sky,cloud/1.58,sun,openSky);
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
     gl_FragColor=lighting((gl_FragCoord.xy/768.-.5)*16.);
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
  const ripples = makeRipples()
  const u = {
    baked: { value: light.texture },
    night: { value: 0 },
    clock: { value: 0 },
    pulses: { value: ripples.data },
    pulseX: { value: ripples.columns },
    pulseZ: { value: ripples.rows },
    pulseCount: { value: 0 },
    yaw: { value: 0 },
    keel: { value: new T.Vector2() },
    lantern: { value: new T.Vector3() },
  }
  const sea = new T.Mesh(
    new T.PlaneGeometry(64, 64),
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: `varying vec2 pt;void main(){vec4 p=modelMatrix*vec4(position,1.);pt=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `varying vec2 pt; uniform float clock,yaw,night;
 uniform sampler2D baked;
 uniform vec2 keel;
 uniform vec3 lantern;
 ${functions}
 ${rippleShader}
 void main(){
 float t=clock*.54;vec2 q=waterBasis*pt;vec2 a=q*vec2(1.6,7.);
 float swell=n(a+vec2(t*.31,t*.48))+n(a*2.7-vec2(t*.43,t*.9))*.42+n(a*7.+t*.64)*.14;
 vec2 bend=vec2(0.);
 vec3 ink=vec3(0.);
 int mask=0;
 if(pulseCount>0){
   // Evaluate derivatives before any pixel-dependent branches.
   float aa=clamp(.4*length(fwidth(q)),.0015,.016);
   mask=nearby(pt);
   if(mask!=0) waterDrops(q,swell,aa,mask,bend,ink);
   bend=clamp(bend,vec2(-.24),vec2(.24));
   // Tilt the glints along with the clouds.
   swell+=dot(bend,vec2(.48,1.19));
 }
 vec2 w=q+vec2(swell-.7,swell-.7)*vec2(.21,.23)+bend;
 vec4 fields;
 if(max(abs(w.x),abs(w.y))<7.98){
   fields=texture2D(baked,w/16.+.5);
 }else{
   fields=lighting(w);
 }
 float sky=fields.x,cloud=fields.y*1.58,sun=fields.z,canopyLight=fields.w;
 float glitter=n(a*vec2(9.,4.)+t*.52);
 float glint=smoothstep(.998,1.24,swell+.16*glitter);
 float reflection=smoothstep(.51,1.12,cloud+.12*(swell-.7));
 float high=smoothstep(.72,1.21,swell+.1*glitter);
 float channel=.23+.77*canopyLight;
 float pool=clamp(sky*(.33+.64*reflection+.29*canopyLight),0.,1.);
 vec3 col=mix(vec3(.026,.117,.184),vec3(.069,.48,.526),pool);
 col+=vec3(.045,.102,.079)*canopyLight*reflection;
 col+=vec3(.153,.144,.149)*sky*sky*(.3+.7*canopyLight);
 // Warm, narrow highlights leave the shape of the bow legible.
 float ribbon=sun*(.42+high*.47)*(.43+.57*channel);
 col=mix(col,vec3(1.,.847,.576),ribbon*.97);
 col+=vec3(.31,.156,.088)*ribbon*high;
 col+=vec3(.88,.85,.66)*glint*(.083+.275*sun+.117*canopyLight);
 vec3 dusk=mix(vec3(.018,.041,.107),vec3(.075,.25,.42),pool);
 dusk+=vec3(.068,.119,.18)*sky*sky*channel;
 dusk+=vec3(.113,.314,.421)*ribbon+glint*(.04+.58*sun+.085*canopyLight)*vec3(.7,.93,1.);
 col=mix(col,dusk,night);
 float fleck=pow(max(0.,(n(a*4.3+t*.4)-.76)*3.7),3.)*smoothstep(.67,1.16,swell);
 col+=mix(vec3(1.,.83,.49),vec3(.53,.87,1.),night)*fleck*.94;
 if(mask!=0){
   vec3 shade=mix(vec3(.013,.17,.22),vec3(.012,.055,.127),night);
   vec3 crest=mix(mix(vec3(.57,1.,.93),vec3(1.,.94,.68),sun),vec3(.36,.78,1.),night);
   col=mix(col,shade,min(.64,ink.x));
   col=mix(col,crest,min(.9,ink.y));
   col=mix(col,mix(vec3(1.,1.,.875),vec3(.84,.97,1.),night),ink.z);
 }
 mat2 inverseHull=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw));
 vec2 p=inverseHull*(pt-keel);
 vec2 ray=vec2(viewMatrix[0].z,viewMatrix[2].z)/max(.39,viewMatrix[1].z);
 // The hull and lantern sit at different heights. Their reflected positions
 // separate on low camera angles and travel with the skiff during its drift.
 vec2 mirrored=p-inverseHull*ray*.195+vec2(.11,.14)*(swell-.72)+bend*.4;
 float edge=length(mirrored*vec2(1.49,.536));
 float hull=length(p*vec2(1.29,.508))+(swell-.7)*.086;
 float timber=1.-smoothstep(.83,1.1,edge);
 col*=.46+.54*smoothstep(.66,1.25,hull);
 col=mix(col,mix(vec3(.105,.098,.098),vec3(.038,.031,.061),night),timber*.43);
 float wake=length((p+vec2(.10,.06)+.057*(swell-.72))*vec2(1.29,.528));
 float line=abs(fract(wake*4.7-t*.176)-.5);
 float foam=(1.-smoothstep(.015,.053,line))*smoothstep(.78,1.,wake)*(1.-smoothstep(.97,1.39,wake));
 col+=mix(vec3(.21,.46,.43),vec3(.09,.29,.38),night)*foam*smoothstep(.67,1.,swell)*(.39+.61*glitter);
 vec2 lamp=waterBasis*(pt-lantern.xz-ray*lantern.y*.66)+bend+vec2(.24,.37)*(swell-.73);
 float flame=length(lamp*vec2(2.66,.86));
 float wick=exp(-flame*3.)*(.32+.94*high+.52*glint)+.09*exp(-flame*1.37);
 col+=vec3(1.,.586,.202)*wick*(.45+night*1.05);
 // Soft aerial light at the far end of the lake.
 float haze=sun*sky*.16;
 col=mix(col,mix(vec3(1.,.835,.55),vec3(.26,.44,.74),night),haze);
 float grain=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5)*.022;
 gl_FragColor=vec4(col+grain,1.);}`,
    }),
  )
  sea.rotation.x = -Math.PI / 2
  // Solid props write depth first. The koi, transparent cards and glow still follow.
  sea.renderOrder = 100
  scene.add(sea)
  const pads = lilies(scene)
  const swim = current(scene, u)
  return {
    sea,
    ripples,
    restore: light.bake,
    u,
    heightAt: (x, z, t) =>
      0.016 * Math.sin(x * 2.1 + t) + 0.014 * Math.cos(z * 1.8 + t * 1.4),
    setBoatPosition(x, z) {
      u.keel.value.set(x, z)
    },
    update(t, now, stopped) {
      if (!stopped && ripples.busy) u.pulseCount.value = ripples.update(now)
      u.clock.value = t
      swim(t)
      pads(t)
    },
  }
}
