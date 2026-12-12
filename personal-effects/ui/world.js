// The objects and edge in this rehearsal are engineering guides.
export const DURATION = 7600;
const BOUNDARIES = [900, 2000, 3100, 4200, 5400, DURATION];
const clamp = n => Math.max(0, Math.min(1, n));
const ease = n => n * n * (3 - 2 * n);
const lerp = (a, b, p) => a + (b - a) * p;
const cut = (t, start, end) => clamp((t - start) / (end - start));

export function createWorld(canvas) {
  const T = window.THREE;
  const vector = (x, y, z) => new T.Vector3(x, y, z);
  const renderer = new T.WebGLRenderer({canvas, antialias:true, powerPreference:'low-power'});
  renderer.setClearColor(0xc7aa8d);
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(49, 1, .06, 100);
  const fill = new T.HemisphereLight(0xffecd6, 0x846957, 1.7);
  const key = new T.DirectionalLight(0xffddb6, 2.2);
  key.position.set(-8, 7, 6);
  scene.add(fill, key);
  const box = new T.BoxGeometry(1, 1, 1);
  const border = new T.EdgesGeometry(box);
  const materials = [];
  function guide(color, outline) {
    const material = new T.MeshStandardMaterial({color, roughness:1});
    materials.push(material);
    const mesh = new T.Mesh(box, material);
    if (outline) {
      const line = new T.LineBasicMaterial({color:0x45382c});
      materials.push(line);
      mesh.add(new T.LineSegments(border, line));
    }
    scene.add(mesh);
    return mesh;
  }

  const far = guide(0xdfcdb6, false);
  far.position.set(0, 3, -7.5);
  far.scale.set(80, 24, .3);
  const shelf = guide(0x77503b, false);
  shelf.scale.set(80, .43, 4.3);
  const lip = guide(0x976342, false);
  lip.scale.set(80, .065, .09);
  const objects = [guide(0xa38e7b, true), guide(0xd6c5a7, true), guide(0xb0a6a0, true)];
  const objectNames = ['R*BERT','Nyatet','Lavender Portrait'];

  const color = {
    far: [new T.Color(0xdfcdb6), new T.Color(0x30243d)],
    shelf: [new T.Color(0x77503b), new T.Color(0x3d2d49)],
    lip: [new T.Color(0x976342), new T.Color(0x6fb8b4)],
    light: [new T.Color(0xffddb6), new T.Color(0x9fdcfa)],
    fill: [new T.Color(0xffecd6), new T.Color(0xd9c8f0)],
  };
  let frameCount = 0, mobile, wide, width, height, sizeRatio;
  let introShots, path, aimPath, warm, arcade;
  const ray = new T.Vector3();
  const point = new T.Vector3();
  const at = p => ({position:p.position.toArray(), target:p.target.toArray(), fov:p.fov});
  const pose = (position, target, fov) => ({position,target,fov});

  function apply(frame) {
    camera.position.copy(frame.position);
    camera.lookAt(frame.target);
    if (camera.fov !== frame.fov) {
      camera.fov = frame.fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  }

  function place(x,y,z) {
    ray.set(2*x-1,1-2*y,.25).unproject(camera).sub(camera.position);
    return camera.position.clone().addScaledVector(ray,(z-camera.position.z)/ray.z);
  }

  function project(vec) {
    point.copy(vec).project(camera);
    return [(point.x+1)*width*.5, (1-point.y)*height*.5];
  }

  function mix(from,to,u) {
    return pose(from.position.clone().lerp(to.position,u),from.target.clone().lerp(to.target,u),lerp(from.fov,to.fov,u));
  }

  function close(center, dx, dy, dz, ax, ay, fov) {
    const position = center.clone().add(vector(dx,dy,dz));
    const target = center.clone().add(vector(ax,ay,0));
    return pose(position,target,fov);
  }

  function frameLayout(w, h, narrow) {
    if (w === width && h === height && mobile === narrow) return;
    width = w; height = h; mobile = narrow;
    sizeRatio = Math.min(devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(sizeRatio);
    renderer.setSize(width,height,false);
    camera.aspect = width / height;
    wide = mobile ? pose(vector(0,2.25,8.8),vector(0,1.1,0),51)
      : pose(vector(0,2.9,10.8),vector(0,1.15,0),49);
    apply(wide);
    camera.updateProjectionMatrix();

    const anchorPoints = mobile ? [[.44,.32,1.15],[.98,.34,-.4],[1.52,.39,.5]]
      : [[.48,.53,1.15],[.64,.455,-.55],[.81,.545,.4]];
    const dimensions = mobile ? [[1.6,1,.42],[.96,1.4,.23],[1.18,1.18,.25]]
      : [[1.95,1.11,.50],[1.42,1.76,.26],[1.54,1.43,.3]];
    objects.forEach((object,i) => {
      object.position.copy(place(...anchorPoints[i]));
      object.scale.set(...dimensions[i]);
      object.rotation.set(0,[.03,-.12,.14][i],0);
    });
    const edge = place(.5, mobile ? .46 : .68, 1.95);
    // Connect every guide to the same shelf plane, while retaining each projection center.
    objects.forEach(object => { object.scale.y = Math.max(.14,(object.position.y-edge.y)*2); });
    shelf.position.set(0,edge.y-.215,-.2);
    lip.position.set(0,edge.y,1.98);
    const [a,b,c] = objects.map(o=>o.position);
    const edgeLeft = vector(a.x-.9,edge.y,2.02);
    const contact = vector(a.x+.65,edge.y,2.01);
    warm = close(contact,-.72,.36,1.25,-.28,.13,46);
    introShots = [
      [close(edgeLeft,-1.75,.39,1.25,-.23,.20,44),close(edgeLeft,-1.12,.26,1.20,-.32,.13,44)],
      [close(a,-1.05,.48,1.8,-.24,.14,47),close(a,-.43,.43,1.36,-.12,.10,46)],
      [close(b,-.58,.49,1.97,-.28,.16,48),close(b,-.08,.40,1.28,-.16,.10,44)],
      [close(c,.66,1.88,1.57,-.23,-.11,51),close(c,.27,2.18,.97,-.12,-.16,45)],
      [close(contact,-1.27,.53,1.48,-.35,.16,47),warm],
    ];
    arcade = close(a,-.33,.05,mobile ? 5.2 : 5.7,mobile ? .12 : -.98,mobile ? -.2 : .05,51);
    const sweep = [
      wide,
      pose(wide.position.clone().lerp(arcade.position,.32).add(vector(.45,.23,-.40)),
           wide.target.clone().lerp(arcade.target,.34).add(vector(.36,.06,0)),48),
      close(a,.67,.24,mobile ? 4.4 : 4.6,mobile ? .07 : -.78,.05,46),
      pose(arcade.position.clone().add(vector(.18,-.24,-.22)),arcade.target.clone().add(vector(.04,-.12,0)),48),
      arcade,
    ];
    path = new T.CatmullRomCurve3(sweep.map(p=>p.position));
    aimPath = new T.CatmullRomCurve3(sweep.map(p=>p.target));
    path.userData = sweep.map(p=>p.fov);
  }

  function lighting(blend) {
    far.material.color.lerpColors(...color.far,blend);
    shelf.material.color.lerpColors(...color.shelf,blend);
    lip.material.color.lerpColors(...color.lip,blend);
    key.color.lerpColors(...color.light,blend);
    fill.color.lerpColors(...color.fill,blend);
    fill.intensity = lerp(1.7,1.16,blend);
    key.intensity = lerp(2.2,1.85,blend);
  }

  function draw({time, progress, highlight}) {
    const fromIntro = time != null;
    let frame, subject = -1, clue = '', shot = 0;
    if (fromIntro) {
      shot = BOUNDARIES.findIndex(end => time < end);
      if (shot === -1) shot = 5;
      const start = BOUNDARIES[shot-1] || 0;
      if (shot === 5) {
        frame = mix(warm,wide,ease(cut(time,start,DURATION)));
      } else {
        const end = shot === 4 ? 5100 : BOUNDARIES[shot];
        frame = mix(...introShots[shot],ease(cut(time,start,end)));
        if (shot > 0 && shot < 4) {
          subject = shot-1;
          clue = objectNames[subject];
        }
      }
    } else if (progress === 0) {
      frame = wide;
    } else if (progress === 1) {
      frame = arcade;
    } else {
      const index = Math.min(3,Math.floor(progress*4));
      frame = pose(path.getPoint(progress),aimPath.getPoint(progress),
        lerp(path.userData[index],path.userData[index+1],ease(progress*4-index)));
    }
    apply(frame);
    const blend = fromIntro ? 0 : ease(cut(progress,.27,.72));
    lighting(blend);
    objects.forEach((object,i) => {
      object.visible = fromIntro || progress < .67 || i === 0;
      object.material.emissive.setHex(highlight === i ? 0x493621 : 0x000000);
      object.material.emissiveIntensity = .35;
    });
    renderer.render(scene,camera);
    frameCount++;
    const anchors = objects.map(o=>project(o.position));
    return {anchors, clue, clueAt:anchors[subject], shot, pose:at(frame), blend};
  }

  function parallaxSample() {
    const original = camera.position.clone();
    const near = objects[0].position, distant = vector(near.x,near.y,-7.2);
    const before = [project(near)[0],project(distant)[0]];
    camera.position.x += .3;
    camera.updateMatrixWorld();
    const after = [project(near)[0],project(distant)[0]];
    camera.position.copy(original);
    camera.updateMatrixWorld();
    return before.map((x,i)=>Math.abs(x-after[i]));
  }

  function stats() {
    const gl = renderer.getContext();
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return {frameCount,dpr:sizeRatio,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
      textures:renderer.info.memory.textures,device:info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)};
  }

  function dispose() {
    box.dispose(); border.dispose();
    materials.forEach(material=>material.dispose());
    renderer.dispose();
  }
  return {frameLayout,draw,stats,parallaxSample,dispose};
}
