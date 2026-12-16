/**
 * Calm mountain-lake water combining MengTo's 3d-harbour-water (oblique planar
 * depth-aware reflections, rain rings, lamp glints, shared CPU/GPU swells) with
 * 3d-ultra-realistic-water (footprint fade, Fresnel, sun/moon glitter, horizon haze)
 * plus interactive pointer/cat ripple rings.
 */

const THREE = window.THREE;

// Shared calm lake swells: [kx, kz, speed, amplitude]
// Kept gentle so the wooden skiff sways serenely without jarring motion.
const SWELLS = [
  [0.42, 0.28, -1.15, 0.044],
  [-0.24, 0.68, 1.42, 0.028],
  [0.54, -0.78, -1.72, 0.016],
  [-0.66, -0.34, 1.98, 0.010],
];

function makePeriodicSlopeSpectrum() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const modes = [
    [1, 2, 0.83], [2, -1, 0.71], [3, 2, 0.44], [2, 5, 0.39],
    [-4, 3, 0.33], [5, 7, 0.22], [8, 3, 0.23], [-6, 7, 0.19],
    [11, -3, 0.16], [-5, 12, 0.12], [10, 9, 0.12], [17, 5, 0.08],
  ];
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      let sx = 0, sz = 0, height = 0;
      modes.forEach(([x, z, w], n) => {
        const phase = 2 * Math.PI * (x * i + z * j) / size + n * n * 1.735;
        const slope = w * Math.cos(phase) / Math.hypot(x, z);
        sx += slope * x;
        sz += slope * z;
        height += w * Math.sin(phase);
      });
      const o = (j * size + i) * 4;
      data[o]     = Math.round(127.5 + 124 * Math.tanh(sx * 0.82));
      data[o + 1] = Math.round(127.5 + 124 * Math.tanh(sz * 0.82));
      data[o + 2] = Math.round(127.5 + 124 * Math.tanh(height * 0.82));
      data[o + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

export function createLakeWater(scene, renderer, {
  size = 240,
  segments = 140,
  mirrorWidth = 1024,
  mirrorHeight = 576,
} = {}) {
  const maxLights = 6;
  const maxRipples = 6;

  // Planar mirror render target with depth texture
  const mirrorRT = new THREE.WebGLRenderTarget(mirrorWidth, mirrorHeight, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    type: THREE.HalfFloatType,
    samples: 0,
  });
  mirrorRT.depthTexture = new THREE.DepthTexture(mirrorWidth, mirrorHeight);
  mirrorRT.depthTexture.type = THREE.UnsignedIntType;

  const virtualCamera = new THREE.PerspectiveCamera();
  const textureMatrix = new THREE.Matrix4();
  const reflectedVP = new THREE.Matrix4();
  const inverseVP = new THREE.Matrix4();
  const reflectorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const clipPlane = new THREE.Vector4();
  const qVec = new THREE.Vector4();
  const lookAtPos = new THREE.Vector3();
  const camWorldPos = new THREE.Vector3();
  const rotMatrix = new THREE.Matrix4();
  const viewVec = new THREE.Vector3();
  const targetVec = new THREE.Vector3();

  const swellGLSL = `
    void addSwell(inout vec3 h, vec3 p, vec3 k, float a) {
      float ph = dot(k, p);
      h += a * vec3(sin(ph), k.xy * cos(ph));
    }
    vec3 evalSwell(vec2 p) {
      vec3 h = vec3(0.0);
      ${SWELLS.map(([kx, kz, spd, amp]) =>
        `addSwell(h, vec3(p, uTime), vec3(${kx.toFixed(3)}, ${kz.toFixed(3)}, ${spd.toFixed(3)}), ${amp.toFixed(4)});`
      ).join('\n')}
      return (0.45 + 0.62 * uWind) * h;
    }
  `;

  const uniforms = {
    uTime: { value: 0 },
    uWind: { value: 0.55 },
    uRain: { value: 0.0 },
    uSpectrum: { value: makePeriodicSlopeSpectrum() },
    uMirror: { value: mirrorRT.texture },
    uDepths: { value: mirrorRT.depthTexture },
    uTextureMatrix: { value: textureMatrix },
    uReflectedVP: { value: reflectedVP },
    uInverseVP: { value: inverseVP },
    uBody: { value: new THREE.Color('#193b42') },
    uSky: { value: new THREE.Color('#c8d4d8') },
    uFogColor: { value: new THREE.Color('#dcdad0') },
    uFogDensity: { value: 0.007 },
    uSunDir: { value: new THREE.Vector3(-0.62, 0.30, -0.72).normalize() },
    uSunGlitter: { value: new THREE.Color('#ffe8c4') },
    uSunGlitterPower: { value: 1.4 },
    uBoatPos: { value: new THREE.Vector2(0, 0) },
    uLampCount: { value: 0 },
    uLamps: { value: Array.from({ length: maxLights }, () => new THREE.Vector4()) },
    uLampPower: { value: Array.from({ length: maxLights }, () => new THREE.Vector3()) },
    uRipples: { value: Array.from({ length: maxRipples }, () => new THREE.Vector4(0, 0, -99, 0)) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform mat4 uTextureMatrix;
      uniform float uTime, uWind;
      varying vec3 vWorld;
      varying vec4 vMirrorUV;
      ${swellGLSL}
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vMirrorUV = uTextureMatrix * wp;
        wp.y += evalSwell(wp.xz).x;
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime, uWind, uRain, uFogDensity, uSunGlitterPower;
      uniform sampler2D uMirror, uDepths, uSpectrum;
      uniform mat4 uReflectedVP, uInverseVP;
      uniform vec3 uBody, uSky, uFogColor, uSunDir, uSunGlitter;
      uniform vec2 uBoatPos;
      uniform int uLampCount;
      uniform vec4 uLamps[${maxLights}];
      uniform vec3 uLampPower[${maxLights}];
      uniform vec4 uRipples[${maxRipples}];
      varying vec3 vWorld;
      varying vec4 vMirrorUV;
      ${swellGLSL}

      float hash(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5); }

      vec2 rainDrops(vec2 p) {
        vec2 cell = floor(p);
        float seed = hash(cell);
        float cycle = uTime * 1.28 + seed;
        float age = fract(cycle);
        float seq = floor(cycle);
        vec2 centre = 0.34 + 0.32 * vec2(hash(cell + seq), hash(cell - seq - 33.0));
        vec2 delta = fract(p) - centre;
        float d = length(delta);
        float off = d - 0.32 * age;
        return delta / max(d, 0.001) * cos(108.0 * off) * exp(-abs(off) * 48.0)
          * sin(3.14159 * age) * smoothstep(0.05, 0.38, seed);
      }

      void main() {
        vec2 p = vWorld.xz;
        float fp = max(length(dFdx(p)), length(dFdy(p)));
        float dist = length(cameraPosition - vWorld);

        // Multi-scale periodic capillary ripples with footprint fade (eliminates far moire)
        mat2 turn = mat2(0.80, 0.60, -0.60, 0.80);
        vec3 a = texture2D(uSpectrum, p / 11.2 + uTime * vec2(-0.020, -0.032)).rgb - 0.5;
        vec3 b = texture2D(uSpectrum, (turn * p) / 4.8 + uTime * vec2(0.031, 0.015) + 0.39).rgb - 0.5;
        vec3 c = texture2D(uSpectrum, p / 1.85 + uTime * vec2(-0.028, 0.054) + 0.12).rgb - 0.5;
        vec2 fine = texture2D(uSpectrum, (turn * p) / vec2(0.92, 2.2) - uTime * vec2(0.055, 0.010)).rg - 0.5;

        float nearW = 1.0 - smoothstep(0.035, 0.22, fp);
        float midW  = 1.0 - smoothstep(0.16, 0.65, fp);
        vec2 slope = evalSwell(p).yz + (0.28 + 0.28 * uWind) * (
          a.xy * 0.44 * midW +
          transpose(turn) * b.xy * 0.28 * midW +
          c.xy * 0.20 * nearW +
          transpose(turn) * fine * 0.14 * nearW
        );

        // Gentle concentric hull-sway ripples radiating from the wooden skiff
        vec2 boatDelta = (p - uBoatPos) * vec2(0.75, 0.45);
        float bd = length(boatDelta);
        if (bd > 0.65 && bd < 6.5) {
          float ring = sin(bd * 5.2 - uTime * 2.15) * exp(-(bd - 0.65) * 0.58) * smoothstep(0.65, 1.15, bd);
          slope += normalize(boatDelta) * ring * 0.052 * nearW;
        }

        // Rain rings during twilight drizzle
        if (uRain > 0.01 && fp < 0.22) {
          slope += uRain * 0.070 * rainDrops(p * 1.38) * (1.0 - smoothstep(0.045, 0.22, fp));
        }

        // Interactive pointer & cat-pet ripples
        for (int i = 0; i < ${maxRipples}; i++) {
          vec4 rp = uRipples[i];
          float age = uTime - rp.z;
          if (age > 0.0 && age < 3.6) {
            vec2 dvec = p - rp.xy;
            float rd = length(dvec);
            float rad = age * 2.4;
            float diff = rd - rad;
            float env = exp(-diff * diff * 5.5) * exp(-age * 0.95) * rp.w;
            slope += (dvec / max(rd, 0.001)) * sin(diff * 14.0) * env * 0.11;
          }
        }

        vec3 N = normalize(vec3(-slope.x, 1.0, -slope.y));
        vec3 V = normalize(cameraPosition - vWorld);
        float facing = clamp(dot(N, V), 0.01, 1.0);
        float fresnel = 0.022 + 0.978 * pow(1.0 - facing, 5.0);

        // Depth-aware planar reflection (anchors hull & pilings cleanly at the waterline)
        vec3 ray = reflect(-V, N);
        ray.y = abs(ray.y) + 0.002; // Prevent downward pale smears
        vec3 ideal = reflect(-V, vec3(0.0, 1.0, 0.0));
        vec2 uv = vMirrorUV.xy / max(vMirrorUV.w, 0.0001);
        float z = texture2D(uDepths, clamp(uv, 0.001, 0.999)).r;
        vec4 hit = uInverseVP * vec4(uv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
        float pathLen = (z > 0.9998 || abs(hit.w) < 0.00001) ? 45.0 : clamp(distance(hit.xyz / hit.w, vWorld), 0.02, 65.0);
        vec4 proj = uReflectedVP * vec4(vWorld + pathLen * normalize(mix(ideal, ray, 0.48)), 1.0);
        vec2 shift = proj.xy / max(0.02, proj.w) * 0.5 + 0.5 - uv;
        vec2 coord = uv + shift / (1.0 + 12.0 * length(shift));
        vec2 edge = min(coord, 1.0 - coord);
        float valid = smoothstep(0.0, 0.075, min(edge.x, edge.y)) * step(0.001, proj.w);

        vec2 texel = 0.72 / vec2(textureSize(uMirror, 0));
        vec3 refl = texture2D(uMirror, clamp(coord, 0.001, 0.999)).rgb * 0.44 +
          0.14 * (texture2D(uMirror, clamp(coord + vec2(texel.x, 0.0), 0.001, 0.999)).rgb +
                  texture2D(uMirror, clamp(coord - vec2(texel.x, 0.0), 0.001, 0.999)).rgb +
                  texture2D(uMirror, clamp(coord + vec2(0.0, texel.y), 0.001, 0.999)).rgb +
                  texture2D(uMirror, clamp(coord - vec2(0.0, texel.y), 0.001, 0.999)).rgb);

        vec3 bodyCol = uBody * (0.88 + 0.24 * a.z);
        // Subtle hull soft-foam contact halo
        float hullFoam = exp(-pow(max(bd - 0.88, 0.0) * 3.8, 2.0)) * smoothstep(0.60, 0.92, bd) * 0.14;
        vec3 result = mix(bodyCol, mix(uSky, refl, valid), 0.16 + 0.82 * fresnel);
        result += mix(uSky, vec3(0.95), 0.45) * hullFoam;

        // Sun / Moon glitter path across capillary ripples
        vec3 Lsun = normalize(uSunDir);
        float rl = max(dot(ray, Lsun), 0.0);
        float glitter = pow(rl, 160.0) * 1.15 + pow(rl, 24.0) * 0.08 + pow(rl, 900.0) * 6.5;
        result += uSunGlitter * glitter * uSunGlitterPower * (0.35 + 0.65 * fresnel);

        // Local warm lamp reflections (stern paper lantern + floating gallery lanterns)
        vec2 along = normalize(V.xz + vec2(0.00001));
        vec2 across = vec2(-along.y, along.x);
        float broken = smoothstep(-0.18, 0.20, b.z * 0.78 + c.z * 0.48);
        vec2 width = vec2(0.026 + 0.009 * uRain, 0.15 + 0.04 * uWind);
        vec2 fwSlope = min(0.036 * fwidth(slope) * 8.0, vec2(0.032));
        for (int i = 0; i < ${maxLights}; i++) {
          if (i >= uLampCount) break;
          vec3 L = uLamps[i].xyz - vWorld;
          float d2 = max(dot(L, L), 0.04);
          L *= inversesqrt(d2);
          vec3 H = normalize(V + L);
          vec2 err = H.xz / max(H.y, 0.08) + slope;
          float ang = clamp(uLamps[i].w * inversesqrt(d2), 0.002, 0.08);
          vec2 spread = sqrt(width * width + fwSlope * fwSlope + ang * ang * vec2(1.0, 0.45));
          vec2 k = vec2(dot(err, across), dot(err, along)) / spread;
          float lobe = exp(-dot(k, k)) / (3.14159 * spread.x * spread.y);
          float nl = max(dot(N, L), 0.0);
          float fl = 0.04 + 0.90 * pow(1.0 - max(dot(L, H), 0.0), 5.0);
          result += uLampPower[i] * lobe * fl * nl * (0.35 + 1.05 * broken) / ((2.8 + d2) * (0.10 + facing * nl));
        }

        // Seamless horizon haze matching sky dome
        float fogAmt = 1.0 - exp(-pow(dist * uFogDensity * 1.45, 1.55));
        float farEdge = smoothstep(82.0, 118.0, length(p));
        result = mix(result, uFogColor, clamp(max(fogAmt, farEdge), 0.0, 1.0));

        gl_FragColor = vec4(result, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
  geometry.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'lake-water';
  mesh.receiveShadow = false;
  scene.add(mesh);

  let rippleIdx = 0;
  function addRipple(x, z, strength = 1.0) {
    uniforms.uRipples.value[rippleIdx].set(x, z, uniforms.uTime.value, strength);
    rippleIdx = (rippleIdx + 1) % maxRipples;
  }

  function heightAt(x, z, t = uniforms.uTime.value) {
    let h = 0;
    for (const [kx, kz, spd, amp] of SWELLS) {
      h += amp * Math.sin(kx * x + kz * z + spd * t);
    }
    return h * (0.45 + 0.62 * uniforms.uWind.value);
  }

  function setLights(list) {
    const count = Math.min(list.length, maxLights);
    for (let i = 0; i < count; i++) {
      const { position, color, power, radius = 0.18 } = list[i];
      uniforms.uLamps.value[i].set(position.x, position.y, position.z, radius);
      const rgb = new THREE.Color(color);
      uniforms.uLampPower.value[i].set(rgb.r * power, rgb.g * power, rgb.b * power);
    }
    uniforms.uLampCount.value = count;
  }

  function syncMood(skyState) {
    uniforms.uBody.value.copy(skyState.waterBody);
    uniforms.uSky.value.copy(skyState.waterSky);
    uniforms.uFogColor.value.copy(skyState.fogColor);
    uniforms.uFogDensity.value = scene.fog ? scene.fog.density : 0.0065;
    uniforms.uSunDir.value.copy(skyState.sunDir);
    uniforms.uSunGlitter.value.copy(skyState.sunGlitter);
    uniforms.uSunGlitterPower.value = skyState.sunGlitterPower;
    uniforms.uRain.value = skyState.rain;
    uniforms.uWind.value = skyState.wind;
  }

  /**
   * Render the mirrored reflection pass with an oblique near clip plane at y=0.
   * Reuses existing shadow map (shadowMap.autoUpdate = false during pass).
   */
  function renderReflection(camera) {
    // Always sync camera world matrix before computing mirrored frustum
    camera.updateMatrixWorld();
    camWorldPos.setFromMatrixPosition(camera.matrixWorld);
    // Skip if camera somehow dips below waterline
    if (camWorldPos.y <= 0.03) return;

    rotMatrix.extractRotation(camera.matrixWorld);
    lookAtPos.set(0, 0, -1).applyMatrix4(rotMatrix).add(camWorldPos);

    // Mirror camera position & target across y = 0
    viewVec.set(camWorldPos.x, -camWorldPos.y, camWorldPos.z);
    targetVec.set(lookAtPos.x, -lookAtPos.y, lookAtPos.z);

    virtualCamera.position.copy(viewVec);
    virtualCamera.up.set(0, 1, 0).applyMatrix4(rotMatrix);
    virtualCamera.up.y = -virtualCamera.up.y;
    virtualCamera.lookAt(targetVec);
    virtualCamera.fov = camera.fov;
    virtualCamera.aspect = camera.aspect;
    virtualCamera.near = camera.near;
    virtualCamera.far = camera.far;
    virtualCamera.updateMatrixWorld();
    virtualCamera.projectionMatrix.copy(camera.projectionMatrix);

    // Texture projection matrix
    textureMatrix.set(
      0.5, 0.0, 0.0, 0.5,
      0.0, 0.5, 0.0, 0.5,
      0.0, 0.0, 0.5, 0.5,
      0.0, 0.0, 0.0, 1.0
    );
    textureMatrix.multiply(virtualCamera.projectionMatrix);
    textureMatrix.multiply(virtualCamera.matrixWorldInverse);

    // Oblique near-plane clipping (Eric Lengyel / Three.js Reflector)
    reflectorPlane.set(new THREE.Vector3(0, 1, 0), 0.005);
    reflectorPlane.applyMatrix4(virtualCamera.matrixWorldInverse);
    clipPlane.set(reflectorPlane.normal.x, reflectorPlane.normal.y, reflectorPlane.normal.z, reflectorPlane.constant);

    const projMat = virtualCamera.projectionMatrix;
    qVec.x = (Math.sign(clipPlane.x) + projMat.elements[8]) / projMat.elements[0];
    qVec.y = (Math.sign(clipPlane.y) + projMat.elements[9]) / projMat.elements[5];
    qVec.z = -1.0;
    qVec.w = (1.0 + projMat.elements[10]) / projMat.elements[14];
    clipPlane.multiplyScalar(2.0 / clipPlane.dot(qVec));
    projMat.elements[2] = clipPlane.x;
    projMat.elements[6] = clipPlane.y;
    projMat.elements[10] = clipPlane.z + 1.0 - 0.001;
    projMat.elements[14] = clipPlane.w;

    reflectedVP.multiplyMatrices(virtualCamera.projectionMatrix, virtualCamera.matrixWorldInverse);
    inverseVP.copy(reflectedVP).invert();

    const prevTarget = renderer.getRenderTarget();
    const prevAutoUpdate = renderer.shadowMap.autoUpdate;
    const prevXR = renderer.xr.enabled;
    const prevScissor = renderer.getScissorTest();

    mesh.visible = false;
    renderer.xr.enabled = false;
    renderer.shadowMap.autoUpdate = false;
    renderer.setScissorTest(false);
    mirrorRT.viewport.set(0, 0, mirrorWidth, mirrorHeight);
    renderer.setRenderTarget(mirrorRT);
    renderer.state.buffers.depth.setMask(true);
    renderer.clear();
    virtualCamera.layers.set(0);
    renderer.render(scene, virtualCamera);

    mesh.visible = true;
    renderer.shadowMap.autoUpdate = prevAutoUpdate;
    renderer.xr.enabled = prevXR;
    renderer.setScissorTest(prevScissor);
    renderer.setRenderTarget(prevTarget);
  }

  function setTime(t) {
    uniforms.uTime.value = t;
  }

  function setBoatPosition(x, z) {
    uniforms.uBoatPos.value.set(x, z);
  }

  function dispose() {
    geometry.dispose();
    material.dispose();
    uniforms.uSpectrum.value.dispose();
    mirrorRT.depthTexture.dispose();
    mirrorRT.dispose();
  }

  return {
    mesh,
    heightAt,
    setTime,
    setBoatPosition,
    setLights,
    addRipple,
    syncMood,
    renderReflection,
    dispose,
  };
}
