// Keep the graded color buffer and the sharp work at full resolution. Gather
// the expensive, depth-aware blur at half width and height, then composite.
const T = window.THREE
export function lens(renderer, scene, deck) {
  let frame,
    depth,
    soft,
    held = false
  const size = new T.Vector2(),
    mat = new T.MeshDepthMaterial({ side: T.DoubleSide })
  mat.colorWrite = false
  const post = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const uniforms = {
    imageMap: { value: null },
    depthMap: { value: null },
    blurred: { value: null },
    near: { value: 1 },
    far: { value: 100 },
    focal: { value: 1 },
    radius: { value: new T.Vector2() },
    band: { value: 0.13 },
  }
  const common = {
    uniforms,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader:
      'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  }
  const shader = `
 varying vec2 v;
 uniform sampler2D imageMap,depthMap;
 uniform float near,far,focal,band;
 float blur(vec2 p) {
   float z=texture2D(depthMap,p).r;
   float eye=near*far/(far-(far-near)*z);
   return smoothstep(band,band+.49,abs(eye-focal));
 }
 `
  const gather = new T.ShaderMaterial({
    ...common,
    fragmentShader:
      shader +
      `
 uniform vec2 radius;
 void main(){
   vec3 mid=texture2D(imageMap,v).rgb;
   float coc=blur(v);
   if(coc<.025){gl_FragColor=vec4(mid,1.);return;}
   vec3 sum=mid*mid;
   float weight=1.;
   vec2 offset=vec2(0.,1.);
   for(int i=0;i<10;i++){
     offset=mat2(-.73737,.67549,-.67549,-.73737)*offset;
     vec2 p=v+offset*radius*coc*sqrt((float(i)+.5)/10.);
     float w=min(1.,blur(p)*3./coc);
     vec3 rgb=texture2D(imageMap,p).rgb;
     sum+=w*rgb*rgb;weight+=w;
   }
   gl_FragColor=vec4(sqrt(sum/weight),1.);
 }`,
  })
  const combine = new T.ShaderMaterial({
    ...common,
    fragmentShader:
      shader +
      `
 uniform sampler2D blurred;
 uniform float strength;
 void main(){
   vec3 col=texture2D(imageMap,v).rgb;
   float amount=smoothstep(.025,.34,blur(v)*strength);
   gl_FragColor=vec4(mix(col,texture2D(blurred,v).rgb,amount),1.);
 }`,
    uniforms: { ...uniforms, strength: { value: 1 } },
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), gather)
  post.add(quad)
  function release() {
    frame?.dispose()
    depth?.dispose()
    soft?.dispose()
    frame = depth = soft = null
    uniforms.imageMap.value =
      uniforms.depthMap.value =
      uniforms.blurred.value =
        null
    held = false
  }
  function apply(camera, strength, band, stable = false) {
    if (strength < 0.025) {
      held = false
      return
    }
    renderer.getDrawingBufferSize(size)
    const { x: w, y: h } = size
    if (!w || !h) return
    if (!frame || frame.image.width !== w || frame.image.height !== h) {
      release()
      frame = new T.FramebufferTexture(w, h)
      frame.minFilter = frame.magFilter = T.LinearFilter
      const dw = Math.ceil(w / 2),
        dh = Math.ceil(h / 2)
      depth = new T.WebGLRenderTarget(dw, dh, {
        depthTexture: new T.DepthTexture(dw, dh),
      })
      soft = new T.WebGLRenderTarget(dw, dh, { depthBuffer: false })
      uniforms.imageMap.value = frame
      uniforms.depthMap.value = depth.depthTexture
      uniforms.blurred.value = soft.texture
    }
    renderer.copyFramebufferToTexture(frame)
    if (
      !held ||
      !stable ||
      Math.abs(uniforms.focal.value - camera.focus) > 0.0001
    ) {
      const old = camera.layers.mask
      try {
        camera.layers.set(3)
        scene.overrideMaterial = mat
        renderer.setRenderTarget(depth)
        renderer.render(scene, camera)
      } finally {
        camera.layers.mask = old
        scene.overrideMaterial = null
        renderer.setRenderTarget(null)
      }
    }
    held = stable
    uniforms.near.value = camera.near
    uniforms.far.value = camera.far
    uniforms.focal.value = camera.focus
    uniforms.band.value = band
    const radius = Math.min(w * 1.28, h) * 0.0085 * strength
    uniforms.radius.value.set(radius / w, radius / h)
    combine.uniforms.strength.value = strength
    quad.material = gather
    renderer.setRenderTarget(soft)
    renderer.render(post, ortho)
    renderer.setRenderTarget(null)
    quad.material = combine
    renderer.render(post, ortho)
  }
  function sync() {
    // Only deck geometry participates. A model can also arrive after the first frame.
    deck.traverse((m) => {
      if (m.isMesh) m.layers.enable(3)
    })
    held = false
  }
  sync()
  return { apply, release, sync }
}
