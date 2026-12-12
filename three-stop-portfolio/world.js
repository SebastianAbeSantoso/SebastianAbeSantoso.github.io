'use strict';

function createStudio(canvas) {
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const camera = new T.PerspectiveCamera(36, 1, 0.05, 90);
  const world = new T.Scene();
  world.background = new T.Color(0xe4dbca);
  world.fog = new T.FogExp2(0xe4dbca, 0.039);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;

  const environment = new T.Scene();
  environment.background = new T.Color(0xd2c7b5);
  const softbox = new T.Mesh(
    new T.PlaneGeometry(13, 8),
    new T.MeshBasicMaterial({ color: new T.Color().setRGB(4, 3.8, 3.1), side: T.DoubleSide })
  );
  softbox.position.set(-4, 6, 3);
  softbox.lookAt(0, 0, 0);
  environment.add(softbox);
  const reflection = new T.PMREMGenerator(renderer);
  world.environment = reflection.fromScene(environment, 0.14).texture;
  reflection.dispose();
  softbox.geometry.dispose();
  softbox.material.dispose();

  const { lerp } = T.MathUtils;
  const material = (color, roughness = 0.46, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const plaster = material(0xd0c7b5, 0.86);
  const chalk = material(0xe4d8bf, 0.59);
  const cream = material(0xf4dfad, 0.47);
  const red = material(0xa33225, 0.29, 0.14);
  const rust = material(0x743529, 0.52);
  const graphite = material(0x232323, 0.42, 0.14);
  const blue = material(0x273f74, 0.30, 0.17);
  const teal = material(0x4e6c60, 0.43);
  const gold = material(0xb99059, 0.31, 0.76);
  const silver = material(0xafa79a, 0.32, 0.70);
  const galleryWall = material(0xc8ac86, 0.86);
  const archiveWall = material(0x36546d, 0.84);
  const loungeWall = material(0x51513d, 0.86);
  const archiveMetal = material(0x4b6677, 0.42, 0.46);
  const walnut = material(0x69422d, 0.54);
  const forest = material(0x3e5143, 0.72);
  const cyanStrip = new T.MeshBasicMaterial({ color: 0x9deafa });
  const lampGlow = new T.MeshBasicMaterial({ color: 0xffd495 });
  const colors = [0xffefcf, 0xb8d8ff, 0xffbb76].map(color => new T.Color(color));
  const keyStrengths = [1.78, 1.27, 0.68];

  function group(parent, x = 0, y = 0, z = 0) {
    const object = new T.Group();
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }

  function mesh(parent, geometry, mat, x, y, z, shadows = true) {
    const object = new T.Mesh(geometry, mat);
    object.position.set(x, y, z);
    object.castShadow = shadows;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }

  function block(parent, mat, x, y, z, width, height, depth) {
    return mesh(parent, new T.BoxGeometry(width, height, depth), mat, x, y, z);
  }

  function slab(parent, mat, x, y, z, width, height, thickness, radius = 0.09) {
    const l = -width / 2, r = width / 2, b = -height / 2, t = height / 2;
    const shape = new T.Shape();
    shape.moveTo(l + radius, b); shape.lineTo(r - radius, b);
    shape.quadraticCurveTo(r, b, r, b + radius); shape.lineTo(r, t - radius);
    shape.quadraticCurveTo(r, t, r - radius, t); shape.lineTo(l + radius, t);
    shape.quadraticCurveTo(l, t, l, t - radius); shape.lineTo(l, b + radius);
    shape.quadraticCurveTo(l, b, l + radius, b);
    const geo = new T.ExtrudeGeometry(shape, {
      depth: thickness, bevelEnabled: true, bevelSize: 0.018,
      bevelThickness: 0.018, bevelSegments: 2, curveSegments: 5, steps: 1
    });
    geo.translate(0, 0, -thickness / 2);
    return mesh(parent, geo, mat, x, y, z);
  }

  function spot(parent, color, strength, origin, aim, angle) {
    const light = new T.SpotLight(color, strength, 14, angle, 0.8, 2);
    light.position.set(...origin);
    light.target.position.set(...aim);
    parent.add(light, light.target);
    return light;
  }

  function disk(parent, mat, x, y, z, radius, height, topRadius = radius) {
    return mesh(parent, new T.CylinderGeometry(topRadius, radius, height, 48), mat, x, y, z);
  }

  function ring(parent, mat, radius, thickness, x, y, z, length = Math.PI * 2) {
    return mesh(parent, new T.TorusGeometry(radius, thickness, 12, 80, length), mat, x, y, z);
  }

  function print(parent, x, y, z, width, height, draw) {
    const art = document.createElement('canvas');
    art.width = 512;
    art.height = 384;
    draw(art.getContext('2d'), art.width, art.height);
    const tex = new T.CanvasTexture(art);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    const mat = new T.MeshStandardMaterial({ map: tex, roughness: 0.72 });
    return mesh(parent, new T.PlaneGeometry(width, height), mat, x, y, z, false);
  }

  const backWall = mesh(world, new T.PlaneGeometry(90, 37), plaster, 0, -4.7, -4.15, false);
  backWall.material.roughness = 0.9;
  const siding = material(0xded2bc, 0.72);
  const railMetal = material(0x8a7162, 0.46, 0.49);
  const panelY = -3.6;
  for (const x of [-8.2, -3.7, 3.9, 8.5]) {
    block(world, siding, x, panelY, -3.64, 0.55, 28, 0.36);
    block(world, railMetal, x + 0.25, panelY, -3.40, 0.038, 28, 0.026);
  }
  for (const y of [4.64, -1.7, -8.05, -14.4]) {
    block(world, siding, 0, y, -3.55, 20, 0.11, 0.38);
  }
  const hemi = new T.HemisphereLight(0xf6efe5, 0x9b8f81, 1.08);
  world.add(hemi);
  const key = new T.DirectionalLight(0xfff1d6, 1.50);
  world.add(key, key.target);
  const fill = new T.DirectionalLight(0xe2e8ff, 0.26);
  fill.position.set(3, 4, -9);
  world.add(fill);

  // Three ledges on a single continuous exhibition wall.
  const bays = [
    group(world, 0, 0, 0),
    group(world, 0.68, -6.35, -0.38),
    group(world, -0.28, -12.70, -0.09)
  ];
  // Each shelf has physical depth layers. All geometry stays in the same lit scene.
  const shelfLayers = bays.map(bay => group(bay));
  const [dashboardMain, archiveMain, loungeMain] = bays.map(bay => group(bay));
  const dashboardDetail = group(bays[0]);
  const loungeDetails = group(bays[2]);
  // Soft contact shadows ground the exhibits without rendering a second view every frame.
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 64;
  const context = shadowCanvas.getContext('2d');
  const fade = context.createRadialGradient(32, 32, 3, 32, 32, 31);
  fade.addColorStop(0, 'rgba(34, 25, 22, .40)');
  fade.addColorStop(0.57, 'rgba(34, 25, 22, .18)');
  fade.addColorStop(1, 'rgba(34, 25, 22, 0)');
  context.fillStyle = fade;
  context.fillRect(0, 0, 64, 64);
  const shadowMaterial = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false
  });
  for (const [index, bay] of bays.entries()) {
    const shadow = new T.Mesh(new T.PlaneGeometry(index === 0 ? 3.1 : 5.9, index === 0 ? 2.7 : 3.8), shadowMaterial);
    shadow.position.set(0.18, 0.464, 0.23);
    shadow.rotation.x = -Math.PI / 2;
    shelfLayers[index].add(shadow);
  }
  const wallMaterials = [galleryWall, archiveWall, loungeWall];
  const deckMaterials = [chalk, archiveMetal, walnut];
  const topMaterials = [cream, graphite, forest];
  for (const [index, bay] of bays.entries()) {
    const tonePanel = slab(bay, wallMaterials[index], 0, 1.48, -3.95, 15.5, 5.90, 0.12, 0.22);
    tonePanel.castShadow = false;
    block(bay, deckMaterials[index], 0, 0.05, -1.91, 7.25, 0.27, 3.9);
    for (const x of [-2.45, 2.45]) {
      block(bay, railMetal, x, -0.51, -2.55, 0.13, 1.22, 0.23);
      block(bay, railMetal, x, -0.28, -1.82, 0.13, 0.14, 1.54).rotation.x = -0.24;
    }
    const shelf = shelfLayers[index];
    const base = slab(shelf, deckMaterials[index], 0, 0.23, 0, 6.4, 4.5, 0.40, 0.28);
    base.rotation.x = -Math.PI / 2;
    const inlay = slab(shelf, topMaterials[index], 0, 0.435, 0, 6.11, 4.23, 0.018, 0.22);
    inlay.rotation.x = -Math.PI / 2;
    for (const x of [-2.75, 2.75]) {
      const fastener = disk(shelf, gold, x, 0.462, 1.81, 0.052, 0.014);
      fastener.castShadow = false;
    }
  }
  spot(bays[0], 0xffe6bc, 62, [-3.65, 6.1, 3.2], [0, 1.7, 0], 0.65);
  spot(bays[1], 0xabdcff, 75, [2.2, 5.2, 3.3], [0, 1.5, -0.5], 0.77);
  spot(bays[2], 0xffbc77, 23, [-3.3, 4.5, 4], [0, 1.0, 0.3], 0.65);

  // The gimbal is built from independent rings around a sculpted, ribbed core.
  disk(dashboardMain, rust, 0, 0.58, 0, 1.23, 0.27);
  disk(dashboardMain, graphite, 0, 0.744, 0, 1.04, 0.066);
  disk(dashboardMain, gold, 0, 0.96, 0, 0.148, 0.40, 0.111);
  const gimbal = group(dashboardMain, 0, 2.45, 0);
  const outer = group(gimbal);
  ring(outer, red, 1.53, 0.132, 0, 0, 0);
  ring(outer, gold, 1.68, 0.023, 0, 0, 0);
  const middle = group(gimbal);
  ring(middle, gold, 1.26, 0.072, 0, 0, 0);
  ring(middle, graphite, 1.145, 0.025, 0, 0, 0);
  const core = group(gimbal);
  const ribbed = new T.SphereGeometry(0.89, 96, 56);
  const points = ribbed.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
    const goldRidges = 1 + Math.cos(Math.atan2(z, x) * 28 + y * 3.9) * 0.043 * (1 - Math.abs(y) / 0.89);
    points.setXYZ(i, x * goldRidges, y, z * goldRidges);
  }
  ribbed.computeVertexNormals();
  mesh(core, ribbed, blue, 0, 0, 0);
  for (const x of [-1.52, 1.52]) {
    mesh(outer, new T.SphereGeometry(0.175, 20, 14), silver, x, 0, 0);
  }
  const gauge = slab(dashboardDetail, graphite, -1.83, 0.52, 1.40, 0.83, 0.56, 0.12);
  gauge.rotation.x = -Math.PI / 2;
  const needle = disk(dashboardDetail, silver, -1.83, 0.66, 1.40, 0.20, 0.13);
  needle.rotation.y = 0.4;

  const dial = print(dashboardDetail, -1.83, 0.732, 1.40, 0.38, 0.38, (g, w, h) => {
    g.fillStyle = '#d4be90'; g.fillRect(0, 0, w, h);
    g.translate(w / 2, h / 2);
    g.scale(w / h, 1);
    g.lineWidth = 4; g.strokeStyle = '#3b312a';
    for (let i = 0; i < 28; i++) {
      g.rotate(Math.PI / 14);
      g.beginPath(); g.moveTo(0, -135); g.lineTo(0, i % 4 === 0 ? -106 : -119); g.stroke();
    }
    g.fillStyle = '#96382a'; g.fillRect(-3, -97, 7, 115);
  });
  dial.rotation.x = -Math.PI / 2;

  // Each record has thickness, a face texture, and a recessed support.
  function recordFace(index) {
    return (g, w, h) => {
      g.fillStyle = ['#17293d', '#285658', '#dec994'][index];
      g.fillRect(0, 0, w, h);
      g.strokeStyle = ['#aeebf5', '#c2e7d5', '#684728'][index];
      g.fillStyle = g.strokeStyle;
      g.lineWidth = 2;
      g.strokeRect(20, 19, w - 40, h - 38);
      g.save();
      g.translate(w / 2, h * 0.50);
      if (index === 0) {
        for (let i = 0; i < 11; i++) {
          g.beginPath(); g.ellipse(0, 0, 149 - i * 10, 30 + i * 6, i * 0.19, 0, Math.PI * 2); g.stroke();
        }
      } else if (index === 1) {
        for (let i = 0; i < 6; i++) {
          g.save(); g.rotate(i * 0.27); g.strokeRect(-91, -91, 182, 182); g.restore();
        }
      } else {
        g.beginPath(); g.arc(0, -24, 54, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.arc(0, -24, 43, 0, Math.PI * 2); g.stroke();
        for (const y of [65, 83, 101]) g.fillRect(-78, y, 156, 2);
      }
      g.restore();
      g.font = '17px monospace';
      g.fillText(['PROTOTYPE A', 'PROTOTYPE B', 'CERTIFICATE A'][index], 36, h - 35);
    };
  }
  const archive = bays[1];
  const archivePanel = slab(archive, archiveWall, 0, 2.06, -2.97, 7.42, 4.04, 0.092, 0.13);
  archivePanel.castShadow = false;
  for (const x of [-3.45, 3.45]) {
    block(archive, archiveMetal, x, 2.06, -2.855, 0.12, 3.58, 0.15);
  }
  for (const x of [-2.81, 2.81]) {
    block(archive, archiveMetal, x, 1.77, -2.25, 0.18, 2.64, 0.35);
    block(archive, cyanStrip, x, 1.88, -2.065, 0.029, 1.96, 0.034).castShadow = false;
  }
  block(archive, archiveMetal, 0, 3.10, -2.15, 5.8, 0.19, 0.36);
  const recordGroup = group(archiveMain, 0, 0, -0.22);
  const records = [
    { mat: graphite, width: 2.52, height: 2.36, bezel: 0.23 },
    { mat: archiveMetal, width: 1.82, height: 2.66, bezel: 0.34 },
    { mat: gold, width: 1.69, height: 2.25, bezel: 0.15 }
  ].map(({ mat, width, height, bezel }, index) => {
    const holder = group(recordGroup);
    slab(holder, mat, 0, 0, 0, width, height, bezel);
    print(holder, 0, 0, bezel / 2 + 0.021, width - 0.16, height - 0.16, recordFace(index));
    if (index === 0) {
      block(holder, cyanStrip, 0.95, -1.09, 0.136, 0.10, 0.016, 0.018).castShadow = false;
    } else if (index === 2) {
      disk(holder, gold, 0.47, -0.68, 0.119, 0.14, 0.04).rotation.x = Math.PI / 2;
    }
    return holder;
  });
  const stand = slab(shelfLayers[1], archiveMetal, 0, 0.58, 0.28, 5.31, 2.58, 0.21, 0.12);
  stand.rotation.x = -Math.PI / 2;
  for (const x of [-1.66, 0.01, 1.67]) {
    block(shelfLayers[1], graphite, x, 0.70, 0.19, 1.36, 0.045, 0.15);
  }
  block(shelfLayers[1], cyanStrip, 0, 0.276, 2.256, 3.4, 0.029, 0.014).castShadow = false;

  const objects = [
    group(loungeMain, -1.51, 0.49, 0.50),
    group(bays[2], 0.96, 0.49, -0.37),
    group(loungeDetails, 1.47, 0.51, 1.12)
  ];
  const [cameraBody, record, notebook] = objects;
  slab(cameraBody, graphite, 0, 0.82, 0, 1.83, 1.16, 0.61, 0.13);
  slab(cameraBody, silver, 0, 1.31, 0, 1.81, 0.22, 0.604, 0.09);
  for (const [mat, radius, depth, z] of [[graphite, 0.59, 0.38, 0.44], [silver, 0.49, 0.13, 0.68], [graphite, 0.41, 0.11, 0.75], [blue, 0.32, 0.04, 0.812]]) {
    disk(cameraBody, mat, 0.14, 0.82, z, radius, depth).rotation.x = Math.PI / 2;
  }
  disk(cameraBody, rust, -0.56, 1.47, 0, 0.111, 0.085);
  block(cameraBody, graphite, 0.54, 1.31, 0.319, 0.34, 0.11, 0.025);
  const sleeve = group(record, 0, 1.13, 0);
  slab(sleeve, red, 0, 0, 0, 1.87, 2.25, 0.19);
  print(sleeve, 0, 0, 0.12, 1.71, 2.07, (g, w, h) => {
    g.fillStyle = '#a34435'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f1c9a6'; g.lineWidth = 2;
    for (let i = 0; i < 13; i++) {
      g.beginPath(); g.arc(w * 0.54 + i * 2, h * 0.46, 35 + i * 10, 0, Math.PI * 2); g.stroke();
    }
  });
  const vinyl = disk(record, graphite, 0.78, 1.33, -0.13, 0.99, 0.11);
  vinyl.rotation.x = Math.PI / 2;
  disk(record, cream, 0.78, 1.33, -0.066, 0.265, 0.019).rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) ring(record, silver, 0.92 - i * 0.077, 0.004, 0.78, 1.33, -0.07);
  const journal = slab(notebook, teal, 0, 0.24, 0, 1.13, 1.67, 0.185);
  journal.rotation.x = -Math.PI / 2;
  const pages = slab(notebook, cream, 0, 0.245, 0.015, 1.041, 1.56, 0.139);
  pages.rotation.x = -Math.PI / 2;
  const pencil = disk(notebook, gold, 0.15, 0.38, 0, 0.038, 1.43);
  pencil.rotation.x = Math.PI / 2;
  pencil.rotation.z = 0.22;

  const lounge = bays[2];
  const loungePanel = slab(lounge, walnut, 0, 1.93, -2.98, 7.42, 3.72, 0.075, 0.11);
  loungePanel.castShadow = false;
  // Instancing keeps the wood ribs in one draw call.
  const ribs = new T.InstancedMesh(new T.BoxGeometry(0.10, 3.48, 0.075), walnut, 29);
  const rib = new T.Matrix4();
  for (let i = 0; i < ribs.count; i++) ribs.setMatrixAt(i, rib.makeTranslation(-3.46 + i * 0.247, 1.93, -2.89));
  ribs.receiveShadow = true;
  lounge.add(ribs);
  const lamp = group(lounge, -2.24, 0.47, -1.14);
  const lampShell = material(0x936036, 0.24, 0.47);
  const lampShade = material(0xb87f4e, 0.50, 0.15);
  disk(lamp, lampShell, 0, 0.065, 0, 0.45, 0.13);
  disk(lamp, lampShell, 0, 1.28, 0, 0.055, 2.46);
  disk(lamp, lampShell, 0, 2.63, 0, 0.13, 0.22);
  disk(lamp, lampShade, 0, 2.38, 0, 0.73, 0.68, 0.32);
  disk(lamp, lampGlow, 0, 2.029, 0, 0.705, 0.018).castShadow = false;
  spot(lamp, 0xffb65c, 32, [0, 1.99, 0.06], [0.66, 0.06, 0.40], 0.93);
  const lampBounce = new T.PointLight(0xffb477, 9.5, 5, 2);
  lampBounce.position.set(0, 1.93, 0.01);
  lamp.add(lampBounce);
  for (const [index, angle] of [-0.23, 0.17].entries()) {
    const photo = group(loungeDetails, -0.94 + index * 0.53, 0.486 + index * 0.017, 1.73 - index * 0.15);
    photo.rotation.y = angle;
    slab(photo, cream, 0, 0, 0, 0.63, 0.82, 0.019, 0.032).rotation.x = -Math.PI / 2;
    const picture = print(photo, 0, 0.032, -0.07, 0.51, 0.56, (g, w, h) => {
      g.fillStyle = index ? '#b77f61' : '#526765'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#e2c990'; g.beginPath(); g.arc(w * 0.67, h * 0.33, 48, 0, Math.PI * 2); g.fill();
      g.fillStyle = index ? '#764c48' : '#354c46';
      g.beginPath(); g.moveTo(0, h * 0.83); g.lineTo(w * 0.23, h * 0.46);
      g.lineTo(w * 0.48, h * 0.72); g.lineTo(w * 0.81, h * 0.38);
      g.lineTo(w, h * 0.65); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    });
    picture.rotation.x = -Math.PI / 2;
  }

  const target = new T.Vector3();
  const cameraPosition = new T.Vector3();

  function pose(page, progress) {
    const center = bays[page].position;
    const angle = lerp(-0.32, 0.34, progress) + (page === 2 ? 0.13 : 0);
    const radius = lerp(11.65, 9.83, Math.sin(progress * Math.PI * 0.63));
    return {
      camera: new T.Vector3(
        center.x + Math.sin(angle) * radius,
        center.y + lerp(4.65, 5.4, progress),
        center.z + Math.cos(angle) * radius
      ),
      target: new T.Vector3(center.x, center.y + (page === 0 ? 1.97 : 1.48), center.z)
    };
  }

  // A single spline covers local orbits and the vertical moves between shelves.
  const waypoints = [];
  for (let page = 0; page < bays.length; page++) {
    for (const p of [0, 0.5, 1]) waypoints.push({ at: page * 2 + p, ...pose(page, p) });
    if (page === bays.length - 1) continue;
    const from = pose(page, 1), to = pose(page + 1, 0);
    const between = from.camera.clone().lerp(to.camera, 0.5);
    between.x += page === 0 ? 0.40 : -0.32;
    between.z += 1.1;
    waypoints.push({
      at: page * 2 + 1.5,
      camera: between,
      target: from.target.clone().lerp(to.target, 0.5)
    });
  }
  // Move close to the enamel rings, track across the shelf lip, then pull back to reveal the archive.
  waypoints[1].camera.set(-1.22, 3.31, 6.10);
  waypoints[1].target.set(0.08, 2.51, 0.04);
  waypoints[2].camera.set(2.05, 2.04, 6.20);
  waypoints[2].target.set(0.06, 1.22, 0.45);
  waypoints[3].camera.set(1.15, -0.86, 7.95);
  waypoints[3].target.set(0.60, -2.28, -0.35);
  const cameraRail = new T.CatmullRomCurve3(waypoints.map(point => point.camera), false, 'catmullrom', 0.44);
  const aimRail = new T.CatmullRomCurve3(waypoints.map(point => point.target), false, 'catmullrom', 0.36);

  function draw(railPosition, weights, parallax) {
    const progress = station => T.MathUtils.clamp(railPosition - station * 2, 0, 1);
    const orbit = progress(0), work = progress(1), hobbies = progress(2);
    const movement = parallax ? [orbit, work, hobbies] : [0, 0, 0];
    for (const [i, shelf] of shelfLayers.entries()) shelf.position.x = movement[i] * 0.18;
    dashboardMain.position.x = movement[0] * 0.63;
    dashboardDetail.position.x = movement[0] * 1.46;
    archiveMain.position.x = movement[1] * -0.61;
    loungeMain.position.x = movement[2] * -0.63;
    loungeDetails.position.x = movement[2] * -1.46;

    outer.rotation.set(0.22 + orbit * 0.28, 0.34 + orbit * 0.52, -0.2);
    middle.rotation.set(-0.59 - orbit * 1.05, 0.52, 0.67 + orbit * 0.24);
    core.rotation.y = orbit * 2.3;
    needle.rotation.y = orbit * 2;

    for (const [index, card] of records.entries()) {
      const active = weights[1][index];
      card.position.set((index - 1) * 1.73 - active * movement[1] * 0.81, 1.90 + active * (0.19 + work * 0.19), -0.26 + active * (0.79 + work * 0.23));
      card.rotation.set(-0.13, (index - 1) * 0.20 + active * work * 0.22, (index - 1) * -0.15);
    }
    for (const [index, piece] of objects.entries()) {
      const active = weights[2][index];
      piece.position.y = 0.49 + active * (0.06 + Math.sin(hobbies * Math.PI * 0.85) * 0.22);
      piece.rotation.y = (index - 1) * -0.25 + active * (0.19 + hobbies * 0.56);
    }

    const u = railPosition / 5;
    cameraRail.getPoint(u, cameraPosition);
    aimRail.getPoint(u, target);
    camera.position.copy(cameraPosition);
    camera.lookAt(target);
    updateLens(railPosition);
    camera.rotateZ(0.010 * Math.sin(railPosition * Math.PI * 1.15));
    const level = Math.min(2, Math.floor(railPosition / 2));
    const next = Math.min(2, level + 1);
    const t = T.MathUtils.smoothstep(railPosition - level * 2, 1, 2);
    key.color.copy(colors[level]).lerp(colors[next], t);
    key.intensity = lerp(keyStrengths[level], keyStrengths[next], t);
    key.position.set(target.x - 3.5, target.y + 8, 4.5);
    key.target.position.set(target.x, target.y - 1.7, -0.6);
    renderer.render(world, camera);
  }

  let narrow = false, baseFov = 37;
  function updateLens(railPosition) {
    const pulse = t => Math.sin(Math.PI * T.MathUtils.clamp(t, 0, 1)) ** 2;
    const close = pulse(railPosition / 1.15);
    const reveal = pulse(railPosition - 1);
    camera.fov = baseFov - (narrow ? 3 : 7) * close + (narrow ? 3 : 6) * reveal;
    camera.updateProjectionMatrix();
    // Offset the lens without changing the camera's real position.
    camera.projectionMatrix.elements[8] = narrow ? 0 : -0.353;
    camera.projectionMatrix.elements[9] = narrow ? -0.42 : 0.005;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  function resize(width, height) {
    camera.aspect = width / Math.max(1, height);
    narrow = width <= 740 && height > 490;
    baseFov = narrow ? 55 + Math.max(0, 0.73 - camera.aspect) * 28 : 37;
    updateLens(0);
    renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.15 : 1.3));
    renderer.setSize(width, height, false);
  }

  return { draw, resize, camera };
}
