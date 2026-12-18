// Only the film borrows these two items. A cast change updates the three.js
// mounts, never the selected work, local storage, or the URL.
import works from '../data/works.json'
const scarf = works.find((w) => w.id === 'piece0')
const ayu = works.find((w) => w.id === 'piece2')

export function casting(mounts, mounted, memory) {
  let saved = null,
    original = false
  function showOriginal(on) {
    if (!saved || on === original) return
    original = on
    mounts.replace(on ? scarf : saved.print)
    mounts.replace(on ? ayu : saved.figure, 0, on ? 0 : saved.yaw, false)
  }
  return {
    start() {
      const figure = mounted('figure')
      saved = {
        print: mounted('print'),
        figure,
        yaw: memory.poses[figure.id].yaw,
      }
      showOriginal(true)
    },
    get different() {
      return (
        !!saved &&
        (saved.print.id !== scarf.id ||
          saved.figure.id !== ayu.id ||
          Math.abs(saved.yaw) > 0.001)
      )
    },
    showOriginal,
    end() {
      if (!saved) return
      showOriginal(false)
      saved = null
    },
  }
}

// Composite two live views with identical camera, placement and lake time.
// An opacity change on each mesh would expose the backs of solid objects.
// Allocate the extra buffer only if a visitor changed an item or its pose.
export function dissolve(renderer) {
  const T = window.THREE
  let quad, frame, cam, layer
  const size = new T.Vector2()
  function dispose() {
    frame?.dispose()
    frame = null
  }
  return {
    capture() {
      if (!quad) {
        layer = new T.Scene()
        cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
        quad = new T.Mesh(
          new T.PlaneGeometry(2, 2),
          new T.ShaderMaterial({
            transparent: true,
            depthTest: false,
            depthWrite: false,
            toneMapped: false,
            uniforms: { shot: { value: null }, amount: { value: 0 } },
            vertexShader:
              'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
            fragmentShader:
              'varying vec2 v;uniform sampler2D shot;uniform float amount;void main(){gl_FragColor=vec4(texture2D(shot,v).rgb,amount);}',
          }),
        )
        layer.add(quad)
      }
      renderer.getDrawingBufferSize(size)
      if (
        !frame ||
        frame.image.width !== size.x ||
        frame.image.height !== size.y
      ) {
        dispose()
        frame = new T.FramebufferTexture(size.x, size.y)
        frame.minFilter = frame.magFilter = T.LinearFilter
        quad.material.uniforms.shot.value = frame
      }
      renderer.copyFramebufferToTexture(frame)
    },
    composite(amount) {
      const reset = renderer.autoClear
      renderer.autoClear = false
      quad.material.uniforms.amount.value = amount
      renderer.render(layer, cam)
      renderer.autoClear = reset
    },
    dispose,
  }
}
