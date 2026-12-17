// The normal framebuffer already has the lake's hand-graded colours, sRGB
// prints and tone-mapped furniture. Keep that exact mix through the lens.
// A half-size depth pass over the boat limits blur to out-of-focus surfaces.
const T = window.THREE
export function lens(renderer, scene, deck) {
  let frame, depth
  const size = new T.Vector2()
  const surface = new T.MeshDepthMaterial({ side: T.DoubleSide })
  surface.colorWrite = false
  const post = new T.Scene()
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const uniforms = {
    imageMap: { value: null },
    depthMap: { value: null },
    near: { value: 1 },
    far: { value: 100 },
    focal: { value: 1 },
    radius: { value: new T.Vector2() },
    band: { value: 0.13 },
  }
  const glass = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `
   varying vec2 v;
   uniform sampler2D imageMap,depthMap;
   uniform vec2 radius;
   uniform float near,far,focal,band;
   float blur(vec2 p) {
     float z=texture2D(depthMap,p).r;
     float distanceToEye = near*far / (far-(far-near)*z);
     return smoothstep(band,band+.49,abs(distanceToEye-focal));
   }
   void main(){
     vec3 mid=texture2D(imageMap,v).rgb;
     float coc=blur(v);
     if(coc<.025){gl_FragColor=vec4(mid,1.);return;}
     vec3 sum=mid*mid;
     float weight=1.;
     vec2 offset=vec2(0.,1.);
     // A golden-angle disc. Reject sharp samples at the silhouette so
     // the paper border stays crisp against the reflected sunlight.
     for(int i=0;i<16;i++){
       offset=mat2(-.73737,.67549,-.67549,-.73737)*offset;
       vec2 p=v+offset*radius*coc*sqrt((float(i)+.5)/16.);
       float w=min(1.,blur(p)*3./coc);
       vec3 rgb=texture2D(imageMap,p).rgb;
       sum+=w*rgb*rgb;weight+=w;
     }
     gl_FragColor=vec4(sqrt(sum/weight),1.);
   }`,
  })
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), glass))
  return (camera, strength, band) => {
    renderer.getDrawingBufferSize(size)
    const { x: w, y: h } = size
    if (!w || !h || strength < 0.025) return
    if (!frame || frame.image.width !== w || frame.image.height !== h) {
      frame?.dispose()
      depth?.dispose()
      frame = new T.FramebufferTexture(w, h)
      frame.minFilter = frame.magFilter = T.LinearFilter
      const dw = Math.ceil(w / 2),
        dh = Math.ceil(h / 2)
      depth = new T.WebGLRenderTarget(dw, dh, {
        depthTexture: new T.DepthTexture(dw, dh),
      })
      uniforms.imageMap.value = frame
      uniforms.depthMap.value = depth.depthTexture
    }
    renderer.copyFramebufferToTexture(frame)
    const old = camera.layers.mask
    deck.traverseVisible((m) => {
      if (m.isMesh) m.layers.enable(3)
    })
    camera.layers.set(3)
    scene.overrideMaterial = surface
    renderer.setRenderTarget(depth)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    scene.overrideMaterial = null
    camera.layers.mask = old
    uniforms.near.value = camera.near
    uniforms.far.value = camera.far
    uniforms.focal.value = camera.focus
    uniforms.band.value = band
    const radius = Math.min(w * 1.28, h) * 0.0085 * strength
    uniforms.radius.value.set(radius / w, radius / h)
    renderer.render(post, ortho)
  }
}
