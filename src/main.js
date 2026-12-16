/**
 * Main orchestrator for Sebastian Abe Santoso's "Drifting Archive" 3D Portfolio.
 * Integrates:
 * - WebGL2 ACES Filmic Renderer + two-pass Layer-0 / Layer-1 Inspect pipeline
 * - 200% Retina / Auto DPR switcher + ResizeObserver + document.hidden pause
 * - 2.8s skippable Ink-Sketch-to-Lake archival arrival sequence
 * - 6 scroll-driven camera chapters + continuous 5-mood lighting morphing + Free Orbit
 * - Raycast interactions on Chibi Cat, 3D Dossier Book, 4 Game Cartridges, AI Astrolabe,
 *   Floating Exhibition Frames, Wax Seal / Message Bottle, and Lake Water ripples
 * - Deterministic window.__PORTFOLIO_DEBUG verification hooks
 */

import { getInitialPortfolioData, syncPortfolioData } from './data.js';
import { createSkySystem, MOOD_ORDER, MOODS } from './sky.js';
import { createLakeWater } from './water.js';
import { createWoodenBoat } from './boat.js';
import { createChibiCat } from './cat.js';
import { createPortfolioProps } from './props.js';
import { createWildlife } from './wildlife.js';
import { createCameraController, getScrollMoodBlend, SCROLL_KEYFRAMES } from './camera.js';
import { createUIController } from './ui.js';
import { createAudioEngine } from './audio.js';

const THREE = window.THREE;

(function boot() {
  const viewport = document.getElementById('viewport');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const urlParams = new URLSearchParams(window.location.search);
  const skipIntroParam = urlParams.get('skipIntro') === '1';

  const initialData = getInitialPortfolioData();
  const audio = createAudioEngine();

  // Initialize UI controller first so Classic Reader & content work even if WebGL fails
  let props = null;
  let cat = null;
  let boat = null;
  let water = null;
  let sky = null;
  let camCtrl = null;
  let wildlife = null;
  let renderer = null;
  let camera = null;
  let scene = null;

  const ui = createUIController({
    onInspectCartridge: (projectId) => {
      if (!props) return;
      const entry = props.cartridges.find((c) => c.id === projectId);
      if (!entry) return;
      audio.playChime(659.25);
      props.openInspect('cartridge', entry.mesh, entry.project);
      ui.showInspectHUD({
        type: 'cartridge',
        title: entry.project.title,
        subtitle: `${entry.project.year} · ${entry.project.typePill}`,
        link: entry.project.link,
        linkText: 'Lihat Project',
      });
    },
    onOpenBook: () => {
      if (!props) return;
      audio.playChime(523.25);
      props.openInspect('book', props.book.group, null);
      ui.showInspectHUD({
        type: 'book',
        title: 'Character Dossier & Credentials Ledger',
        subtitle: 'Drag gently to tilt · Turn pages below or press ← / →',
        spreadInfo: props.book.getSpreadInfo(),
      });
    },
    onBookPage: (delta) => {
      if (!props) return;
      props.book.stepSpread(delta);
      audio.playChime(delta > 0 ? 587.33 : 493.88, 0.08);
      ui.updateBookSpreadLabel(props.book.getSpreadInfo());
    },
    onCloseInspect: () => {
      if (!props || !props.inspectState.active) return;
      props.closeInspect(false);
      ui.hideInspectHUD();
    },
    onPetCat: () => {
      if (!cat) return;
      cat.pet();
      audio.playPurr();
      if (water && boat) water.addRipple(boat.state.x + 0.35, boat.state.z + 1.35, 1.15);
      ui.showToast('Purr~ Your first mate approves! 🐾');
    },
    onScanTech: () => {
      if (!props) return;
      props.astrolabe.triggerScan();
      audio.playChime(783.99, 0.11);
      ui.setFilter('technical');
      goToChapter(2);
      ui.showToast('Topology scan complete — showing 08 Technical & AI/ML projects');
    },
  });

  ui.hydrate(initialData);
  syncPortfolioData((freshData) => ui.hydrate(freshData));

  // WebGL2 setup with graceful fallback
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
  } catch (err) {
    document.body.classList.add('webgl-fallback');
    ui.openReader();
    return;
  }

  let qualityMode = 'auto'; // 'auto' | 'retina200'
  function getTargetDPR() {
    return qualityMode === 'retina200' ? 2 : Math.min(window.devicePixelRatio || 1, 2);
  }

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.autoClear = false;
  viewport.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.08, 260);
  camera.layers.enable(0);

  // Fullscreen dim quad for Layer-1 Inspect pass (3d-orbit-inspect-demo rule 6)
  const dimScene = new THREE.Scene();
  const dimCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const dimMat = new THREE.MeshBasicMaterial({
    color: '#0b1118',
    transparent: true,
    opacity: 0,
    depthTest: false,
    depthWrite: false,
  });
  dimScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), dimMat));

  // Build world modules
  sky = createSkySystem(scene, renderer);
  water = createLakeWater(scene, renderer);
  boat = createWoodenBoat(scene);
  cat = createChibiCat(boat.group, boat.anchors.catCushion);
  props = createPortfolioProps(scene, boat, initialData);
  wildlife = createWildlife(scene, boat.group);
  camCtrl = createCameraController(camera, renderer.domElement);

  // ResizeObserver + window resize (MengTo 3d-retina-resolution rule + immediate redraw so buffer never flashes blank)
  let drawSceneImmediate = null;
  function syncSize() {
    const w = Math.max(1, viewport.clientWidth || window.innerWidth);
    const h = Math.max(1, viewport.clientHeight || window.innerHeight);
    renderer.setPixelRatio(getTargetDPR());
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (drawSceneImmediate) drawSceneImmediate();
  }
  const ro = new ResizeObserver(syncSize);
  ro.observe(viewport);
  window.addEventListener('resize', syncSize);
  syncSize();

  // =========================================================================
  // SCROLL CHAPTER ENGINE (scroll-3d-scene-tour exact chapter-center mapping)
  // =========================================================================
  const chapters = Array.from(document.querySelectorAll('.sw-chapter'));
  const railBtns = Array.from(document.querySelectorAll('#sw-rail .rail-dot'));
  const navLinks = Array.from(document.querySelectorAll('.dock-link'));
  const scrollCue = document.getElementById('scroll-cue');

  function getChapterCenter(idx) {
    const sec = chapters[idx];
    if (!sec) return 0;
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (idx === 0) return 0;
    if (idx === chapters.length - 1) return maxS;
    return Math.max(0, Math.min(maxS, sec.offsetTop + (sec.offsetHeight - window.innerHeight) * 0.5));
  }

  function readScrollProgress() {
    const sy = window.scrollY;
    const centers = chapters.map((_, i) => getChapterCenter(i));
    const last = centers.length - 1;
    if (last <= 0 || sy <= centers[0]) return 0;
    if (sy >= centers[last]) return 1;
    for (let i = 0; i < last; i++) {
      if (sy >= centers[i] && sy <= centers[i + 1]) {
        const lt = Math.max(0, Math.min(1, (sy - centers[i]) / Math.max(1, centers[i + 1] - centers[i])));
        const eased = lt * lt * (3 - 2 * lt);
        return (i + (lt * 0.65 + eased * 0.35)) / last;
      }
    }
    return 0;
  }

  function goToChapter(idx, instant = false) {
    if (camCtrl.getMode() === 'orbit') setOrbitMode(false);
    if (props.inspectState.active) {
      props.closeInspect(false);
      ui.hideInspectHUD();
    }
    const y = getChapterCenter(idx);
    window.scrollTo({ top: y, behavior: instant || reducedMotion ? 'auto' : 'smooth' });
  }

  railBtns.forEach((btn, i) => btn.addEventListener('click', () => goToChapter(i)));
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const idx = Number(link.getAttribute('data-chapter'));
      if (!Number.isNaN(idx)) goToChapter(idx);
    });
  });

  document.getElementById('btn-explore')?.addEventListener('click', () => goToChapter(1));
  document.getElementById('btn-top')?.addEventListener('click', () => goToChapter(0));

  // Mood Lock & Controls
  let userLockedMood = null;
  const moodBtns = Array.from(document.querySelectorAll('.mood-btn'));
  function setManualMood(name) {
    userLockedMood = name;
    moodBtns.forEach((b) => {
      const active = b.getAttribute('data-mood') === (name || 'auto');
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    if (name) sky.applyMoodBlend(name, name, 0);
  }
  moodBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const m = b.getAttribute('data-mood');
      setManualMood(m === 'auto' ? null : m);
    });
  });

  // Free Orbit Toggle
  function setOrbitMode(on) {
    camCtrl.setMode(on ? 'orbit' : 'scroll');
    document.body.classList.toggle('free-orbit', on);
    const btn = document.getElementById('btn-orbit');
    const heroBtn = document.getElementById('btn-orbit-hero');
    if (btn) {
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? 'Return Tour (O)' : 'Free Orbit';
    }
    if (heroBtn) heroBtn.textContent = on ? 'Return to Tour' : 'Free Orbit';
    ui.showToast(on ? 'Free Orbit active — drag to orbit, scroll to zoom, press O to return' : 'Returned to Guided Scroll Tour');
  }
  document.getElementById('btn-orbit')?.addEventListener('click', () => setOrbitMode(camCtrl.getMode() !== 'orbit'));
  document.getElementById('btn-orbit-hero')?.addEventListener('click', () => setOrbitMode(camCtrl.getMode() !== 'orbit'));

  // 200% Retina Toggle
  document.getElementById('btn-retina')?.addEventListener('click', (e) => {
    qualityMode = qualityMode === 'auto' ? 'retina200' : 'auto';
    syncSize();
    e.currentTarget.classList.toggle('active', qualityMode === 'retina200');
    e.currentTarget.setAttribute('aria-pressed', String(qualityMode === 'retina200'));
    ui.showToast(qualityMode === 'retina200' ? '200% Retina rendering active' : 'Auto HiDPI rendering');
  });

  // Audio Toggle
  document.getElementById('btn-audio')?.addEventListener('click', (e) => {
    const on = audio.toggle();
    e.currentTarget.classList.toggle('active', on);
    e.currentTarget.setAttribute('aria-pressed', String(on));
    e.currentTarget.textContent = on ? 'Sound On' : 'Sound';
  });

  // Clean View (H)
  document.getElementById('btn-clean')?.addEventListener('click', () => {
    document.body.classList.toggle('hud-hidden');
  });

  // Keyboard shortcuts (scroll-3d-scene-tour)
  window.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea')) return;
    const k = e.key.toLowerCase();
    if (props.inspectState.active) {
      if (e.key === 'ArrowLeft')  { props.inspectState.type === 'book' ? (props.book.stepSpread(-1), ui.updateBookSpreadLabel(props.book.getSpreadInfo())) : props.rotateInspect(-22, 0); e.preventDefault(); }
      if (e.key === 'ArrowRight') { props.inspectState.type === 'book' ? (props.book.stepSpread(1), ui.updateBookSpreadLabel(props.book.getSpreadInfo())) : props.rotateInspect(22, 0); e.preventDefault(); }
      if (e.key === 'ArrowUp')    { props.rotateInspect(0, -18); e.preventDefault(); }
      if (e.key === 'ArrowDown')  { props.rotateInspect(0, 18); e.preventDefault(); }
      if (e.key === '+' || e.key === '=') { props.zoomInspect(-120); e.preventDefault(); }
      if (e.key === '-') { props.zoomInspect(120); e.preventDefault(); }
      return;
    }
    if (k === 'o') setOrbitMode(camCtrl.getMode() !== 'orbit');
    else if (k === 'h') document.body.classList.toggle('hud-hidden');
    else if (k === 'r') goToChapter(0);
    else if (camCtrl.getMode() === 'orbit') {
      if (e.key === 'ArrowLeft')  camCtrl.nudgeOrbit(0.18, 0);
      if (e.key === 'ArrowRight') camCtrl.nudgeOrbit(-0.18, 0);
      if (e.key === 'ArrowUp')    camCtrl.nudgeOrbit(0, -0.10);
      if (e.key === 'ArrowDown')  camCtrl.nudgeOrbit(0, 0.10);
    }
  });

  // =========================================================================
  // 2.8s INK-SKETCH-TO-LAKE ARCHIVAL ARRIVAL (3d-floorplan-intro inspired)
  // =========================================================================
  const introEl = document.getElementById('ink-arrival');
  const introCanvas = document.getElementById('ink-arrival-canvas');
  const INTRO_DUR = 2.6;
  let introTime = (reducedMotion || skipIntroParam) ? INTRO_DUR : 0;
  let introDone = introTime >= INTRO_DUR;

  function drawInkBlueprintOverlay(progress) {
    if (!introEl || !introCanvas) return;
    if (progress >= 1) {
      introEl.hidden = true;
      return;
    }
    introEl.hidden = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    if (introCanvas.width !== Math.round(w * dpr) || introCanvas.height !== Math.round(h * dpr)) {
      introCanvas.width = Math.round(w * dpr);
      introCanvas.height = Math.round(h * dpr);
    }
    const ctx = introCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Warm archival drafting paper that dissolves outward via radial ripple after t=0.42
    const dissolve = Math.max(0, Math.min(1, (progress - 0.36) / 0.64));
    const fade = 1 - dissolve * dissolve;
    const cx = w * 0.5, cy = h * 0.5;
    const maxR = Math.hypot(cx, cy) * 1.15;
    const holeR = dissolve * dissolve * maxR;

    ctx.save();
    // Draw parchment sheet with expanding transparent ripple cutout
    ctx.fillStyle = `rgba(232, 227, 215, ${(0.96 * fade).toFixed(3)})`;
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    if (holeR > 2) ctx.arc(cx, cy, holeR, 0, Math.PI * 2, true);
    ctx.fill();

    // Subtle drafted archival blueprint grid + boat & contour plan lines
    const drawLine = Math.min(1, progress / 0.45);
    ctx.strokeStyle = `rgba(38, 36, 32, ${(0.14 * fade).toFixed(3)})`;
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = cx % step; x < w; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = cy % step; y < h; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Concentric bathymetric ripple contours + top-down skiff silhouette
    ctx.strokeStyle = `rgba(36, 44, 52, ${(0.42 * fade * drawLine).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 110 + i * 54, 48 + i * 24, -0.14, 0, Math.PI * 2 * drawLine);
      ctx.stroke();
    }
    // Drafted wooden boat plan outline
    ctx.strokeStyle = `rgba(176, 128, 42, ${(0.75 * fade * drawLine).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 110, cy);
    ctx.quadraticCurveTo(cx, cy - 42, cx + 118, cy);
    ctx.quadraticCurveTo(cx, cy + 42, cx - 110, cy);
    ctx.stroke();

    // Warm golden sumi-ink meniscus ring along the dissolving wavefront!
    if (holeR > 4 && holeR < maxR) {
      ctx.strokeStyle = `rgba(196, 153, 49, ${(0.75 * fade).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, holeR, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function finishIntro() {
    introTime = INTRO_DUR;
    introDone = true;
    if (introEl) introEl.hidden = true;
  }
  if (introDone && introEl) introEl.hidden = true;
  document.getElementById('btn-skip-intro')?.addEventListener('click', finishIntro);

  // =========================================================================
  // RAYCASTING & POINTER INTERACTION (Cat, Book, Cartridges, Astrolabe, Gallery, Lake)
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const pointerNDC = { x: 0, y: 0 };
  let lastPointerClient = { x: 0, y: 0 };
  let inspectDrag = null;
  let downPos = null;
  let downTime = 0;

  function getInteractiveHit(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera({ x: nx, y: ny }, camera);
    raycaster.layers.set(0);

    const targets = [
      cat.group,
      props.book.group,
      ...props.cartridges.map((c) => c.mesh),
      props.astrolabe.group,
      ...props.galleryFrames.map((f) => f.group),
      boat.group,
      water.mesh,
    ];
    const hits = raycaster.intersectObjects(targets, true);
    for (const h of hits) {
      if (h.object.userData?.interactiveType) return h;
      if (h.object === water.mesh) return h;
    }
    return null;
  }

  window.addEventListener('pointermove', (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNDC.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointerNDC.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    lastPointerClient.x = e.clientX;
    lastPointerClient.y = e.clientY;

    if (inspectDrag && props.inspectState.active) {
      props.rotateInspect(e.clientX - inspectDrag.x, e.clientY - inspectDrag.y);
      inspectDrag.x = e.clientX;
      inspectDrag.y = e.clientY;
      return;
    }

    // Don't raycast through interactive UI cards
    if (e.target.closest('.sw-card, .top-dock, #sw-rail, .modal-shell, .inspect-hud')) {
      ui.setHoverCue(null);
      props.astrolabe.setHovered(false);
      renderer.domElement.style.cursor = camCtrl.getMode() === 'orbit' ? 'grab' : 'default';
      return;
    }

    if (props.inspectState.active) {
      ui.setHoverCue(null);
      renderer.domElement.style.cursor = 'grab';
      return;
    }

    const hit = getInteractiveHit(e.clientX, e.clientY);
    const type = hit?.object?.userData?.interactiveType;
    props.astrolabe.setHovered(type === 'astrolabe');

    if (type) {
      renderer.domElement.style.cursor = 'pointer';
      ui.setHoverCue(hit.object.userData.interactiveLabel, e.clientX, e.clientY);
      if (type === 'cat') wildlife.butterfly.startle();
    } else {
      renderer.domElement.style.cursor = camCtrl.getMode() === 'orbit' ? 'grab' : 'default';
      ui.setHoverCue(null);
    }
  });

  window.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('.sw-card, .top-dock, #sw-rail, .modal-shell, button, a, summary')) return;
    downPos = { x: e.clientX, y: e.clientY };
    downTime = performance.now();
    if (props.inspectState.active) {
      inspectDrag = { x: e.clientX, y: e.clientY };
      renderer.domElement.style.cursor = 'grabbing';
    }
  });

  window.addEventListener('pointerup', (e) => {
    const wasDraggingInspect = Boolean(inspectDrag);
    inspectDrag = null;
    if (!downPos) return;
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    const elapsed = performance.now() - downTime;
    downPos = null;

    // Click = under 6px movement and under 600ms (3d-orbit-inspect-demo rule 5)
    if (dist > 6 || elapsed > 600) return;
    if (e.target.closest('.sw-card, .top-dock, #sw-rail, .modal-shell, button, a, summary')) return;

    if (props.inspectState.active) {
      if (wasDraggingInspect) {
        props.closeInspect(false);
        ui.hideInspectHUD();
      }
      return;
    }

    const hit = getInteractiveHit(e.clientX, e.clientY);
    if (!hit) return;

    const u = hit.object.userData;
    if (u?.interactiveType === 'cat') {
      cat.pet();
      audio.playPurr();
      water.addRipple(boat.state.x + 0.35, boat.state.z + 1.35, 1.15);
      ui.showToast('Purr~ Your first mate approves! 🐾');
    } else if (u?.interactiveType === 'cartridge') {
      const entry = props.cartridges.find((c) => c.id === u.projectId);
      if (entry) {
        audio.playChime(659.25);
        props.openInspect('cartridge', entry.mesh, entry.project);
        ui.showInspectHUD({
          type: 'cartridge',
          title: entry.project.title,
          subtitle: `${entry.project.year} · ${entry.project.typePill}`,
          link: entry.project.link,
          linkText: 'Lihat Project',
        });
      }
    } else if (u?.interactiveType === 'book') {
      audio.playChime(523.25);
      props.openInspect('book', props.book.group, null);
      ui.showInspectHUD({
        type: 'book',
        title: 'Character Dossier & Credentials Ledger',
        subtitle: 'Drag gently to tilt · Turn pages below or press ← / →',
        spreadInfo: props.book.getSpreadInfo(),
      });
    } else if (u?.interactiveType === 'astrolabe') {
      props.astrolabe.triggerScan();
      audio.playChime(783.99, 0.11);
      ui.setFilter('technical');
      goToChapter(2);
      ui.showToast('Topology scan complete — showing 08 Technical & AI/ML projects');
    } else if (u?.interactiveType === 'gallery') {
      audio.playChime(698.46, 0.09);
      ui.openLightbox(u.galleryIndex);
    } else if (u?.interactiveType === 'contact') {
      audio.playChime(587.33, 0.09);
      goToChapter(5);
    } else if (hit.object === water.mesh) {
      water.addRipple(hit.point.x, hit.point.z, 1.0);
      wildlife.butterfly.startle();
      audio.playChime(440, 0.05);
    }
  });

  window.addEventListener('wheel', (e) => {
    if (props.inspectState.active) {
      e.preventDefault();
      props.zoomInspect(e.deltaY);
    }
  }, { passive: false });

  // =========================================================================
  // MAIN RENDER LOOP (60fps scroll rules, hidden-tab pause, shadow cadence)
  // =========================================================================
  let simTime = 0;
  let lastNow = performance.now();
  let paused = false;
  let frameTick = 0;
  let forceSnap = false;

  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    if (!paused) lastNow = performance.now();
  });

  function updateChapterUI(p) {
    const segCount = chapters.length - 1;
    const nearest = Math.round(p * segCount);

    railBtns.forEach((b, i) => {
      const act = i === nearest;
      b.classList.toggle('active', act);
      b.setAttribute('aria-current', act ? 'location' : 'false');
    });
    navLinks.forEach((a) => {
      const act = Number(a.getAttribute('data-chapter')) === nearest;
      a.classList.toggle('active', act);
      a.setAttribute('aria-current', act ? 'location' : 'false');
    });

    if (scrollCue) {
      const op = Math.max(0, Math.min(1, 1 - p * 12));
      scrollCue.style.opacity = String(op);
      scrollCue.style.pointerEvents = op > 0.05 ? 'auto' : 'none';
    }

    // Update chapter card visibility (scroll-3d-scene-tour rule: never break backdrop-filter on rest!)
    chapters.forEach((sec, idx) => {
      const card = sec.querySelector('.sw-card');
      if (!card) return;
      const dist = Math.abs(p * segCount - idx);
      const vis = Math.max(0.12, Math.min(1.0, 1.0 - Math.max(0, dist - 0.18) * 1.85));
      if (vis >= 0.99) {
        card.style.opacity = '';
        card.style.transform = '';
      } else {
        const dy = Math.max(-18, Math.min(18, (p * segCount - idx) * -14));
        card.style.opacity = vis.toFixed(3);
        card.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
      }
    });
  }

  // Lamp list reused without GC churn
  const waterLamps = [
    { position: new THREE.Vector3(), color: '#ffad52', power: 0, radius: 0.22 },
    { position: new THREE.Vector3(), color: '#ffc97d', power: 0, radius: 0.14 },
    { position: new THREE.Vector3(), color: '#ffc97d', power: 0, radius: 0.14 },
    { position: new THREE.Vector3(), color: '#ffc97d', power: 0, radius: 0.14 },
    { position: new THREE.Vector3(), color: '#ffc97d', power: 0, radius: 0.14 },
  ];

  function renderFrame(now) {
    requestAnimationFrame(renderFrame);
    if (paused) return;

    const dt = Math.min(1 / 20, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (!reducedMotion) simTime += dt;

    if (!introDone) {
      introTime += dt;
      if (introTime >= INTRO_DUR) finishIntro();
      else drawInkBlueprintOverlay(introTime / INTRO_DUR);
    }

    const scrollP = readScrollProgress();

    // 1. Continuous Time-of-Day lighting blend
    if (userLockedMood) {
      sky.applyMoodBlend(userLockedMood, userLockedMood, 0);
    } else {
      const [mA, mB, u] = getScrollMoodBlend(scrollP);
      sky.applyMoodBlend(mA, mB, u);
    }
    document.body.classList.toggle('mood-dark', sky.state.themeDark);
    const moodTag = document.getElementById('hud-mood-label');
    if (moodTag) {
      const mInfo = MOODS[sky.state.activeMoodName];
      moodTag.textContent = (mInfo ? mInfo.label : sky.state.activeMoodName).toUpperCase();
    }

    // 2. Water, Boat 4-point Buoyancy, Chibi Cat, Props & Wildlife
    water.setTime(reducedMotion ? 2.4 : simTime);
    water.syncMood(sky.state);
    boat.update(simTime, dt, water, sky.state, reducedMotion);

    const isNightish = sky.state.activeMoodName === 'night' || sky.state.activeMoodName === 'twilight';
    cat.update(simTime, dt, {
      pointerNDC,
      boatRoll: boat.state.roll,
      boatPitch: boat.state.pitch,
      chapterProgress: scrollP,
      isNight: isNightish,
      reducedMotion,
    });

    camCtrl.update(dt, {
      scrollProgress: scrollP,
      pointerNDC,
      introProgress: introDone ? 1 : (introTime / INTRO_DUR),
      inspectActive: props.inspectState.active,
      reducedMotion,
      snap: forceSnap,
    });
    forceSnap = false;

    props.update(simTime, dt, camera, water, boat.state.yaw, reducedMotion);
    wildlife.update(simTime, dt, water, sky.state, reducedMotion);
    sky.update(simTime, camera);

    // Sync local lamp positions for water specular reflection columns
    waterLamps[0].position.copy(boat.lanternWorldPos);
    waterLamps[0].power = sky.state.lanternIntensity * 4.2;
    const galLampPow = Math.max(0.35, sky.state.lanternIntensity * 1.45);
    props.galleryFrames.forEach((f, i) => {
      if (waterLamps[i + 1]) {
        waterLamps[i + 1].position.copy(f.worldLamp);
        waterLamps[i + 1].power = galLampPow;
      }
    });
    water.setLights(waterLamps);

    updateChapterUI(scrollP);

    // Cadenced shadow map update (60fps scroll rule: never rebake every scroll tick)
    frameTick++;
    renderer.shadowMap.autoUpdate = false;
    if (frameTick === 1 || frameTick % 6 === 0) {
      renderer.shadowMap.needsUpdate = true;
    }

    // 3. Planar lake reflection pass (Layer 0)
    water.renderReflection(camera);

    // 4. Main Layer-0 render pass
    renderer.clear();
    camera.layers.set(0);
    renderer.render(scene, camera);

    // 5. Optional Layer-1 Inspect Pass (dim backdrop + lifted Book / Cartridge in front of lens!)
    if (props.inspectState.active) {
      const e = 1 - Math.pow(1 - props.inspectState.progress, 3.8);
      dimMat.opacity = 0.68 * e;
      renderer.render(dimScene, dimCam);
      renderer.clearDepth();
      camera.layers.set(1);
      renderer.render(scene, camera);
      camera.layers.set(0);
    }
  }

  drawSceneImmediate = () => {
    if (!renderer || !scene || !camera || !water) return;
    water.renderReflection(camera);
    renderer.clear();
    camera.layers.set(0);
    renderer.render(scene, camera);
    if (props?.inspectState?.active) {
      const e = 1 - Math.pow(1 - props.inspectState.progress, 3.8);
      dimMat.opacity = 0.68 * e;
      renderer.render(dimScene, dimCam);
      renderer.clearDepth();
      camera.layers.set(1);
      renderer.render(scene, camera);
      camera.layers.set(0);
    }
  };

  requestAnimationFrame(renderFrame);

  // Deterministic QA & Visual Inspection Hook (for MengTo verification loop)
  window.__PORTFOLIO_DEBUG = {
    goToChapter: (idx) => {
      finishIntro();
      goToChapter(idx, true);
      forceSnap = true;
    },
    setMood: (m) => {
      finishIntro();
      setManualMood(m);
    },
    petCat: () => {
      cat.pet();
      water.addRipple(boat.state.x + 0.35, boat.state.z + 1.35, 1.2);
    },
    openBook: () => {
      finishIntro();
      props.openInspect('book', props.book.group, null);
      ui.showInspectHUD({
        type: 'book',
        title: 'Character Dossier & Credentials Ledger',
        subtitle: 'Drag gently to tilt · Turn pages below or press ← / →',
        spreadInfo: props.book.getSpreadInfo(),
      });
    },
    turnBookPage: (d = 1) => {
      props.book.stepSpread(d);
      ui.updateBookSpreadLabel(props.book.getSpreadInfo());
    },
    inspectCartridge: (id = '01') => {
      finishIntro();
      const entry = props.cartridges.find((c) => c.id === id);
      if (entry) {
        props.openInspect('cartridge', entry.mesh, entry.project);
        ui.showInspectHUD({
          type: 'cartridge',
          title: entry.project.title,
          subtitle: `${entry.project.year} · ${entry.project.typePill}`,
          link: entry.project.link,
          linkText: 'Lihat Project',
        });
      }
    },
    closeInspect: () => {
      props.closeInspect(true);
      ui.hideInspectHUD();
    },
    openLightbox: (idx = 0) => ui.openLightbox(idx),
    closeLightbox: () => ui.closeLightbox(),
    openReader: () => ui.openReader(),
    closeReader: () => ui.closeReader(),
    setOrbit: (on) => setOrbitMode(on),
    getStats: () => ({
      chapterCount: chapters.length,
      mood: sky.state.activeMoodName,
      projects: initialData.projects.length,
      credentials: initialData.profile.credentials.length,
      gallery: initialData.gallery.length,
      dpr: renderer.getPixelRatio(),
      triangles: renderer.info.render.triangles,
      calls: renderer.info.render.calls,
    }),
    MOOD_ORDER,
    SCROLL_KEYFRAMES: SCROLL_KEYFRAMES.map((k) => k.name),
  };
})();
