/**
 * Interactive 3D portfolio artifacts aboard and around the wooden skiff:
 * 1. Openable 3D Dossier Ledger Book (build-readable-3d-books + turn-leaf.mjs)
 * 2. 4 Collectible 3D Game Cartridges (inspect-game-cartridges + layer-1 360° inspect)
 * 3. AI/ML Brass Astrolabe Core (hover-particle-dissolve + 3d-survey-scan cyan pulse)
 * 4. 4 Floating Wooden Exhibition Gallery Frames (bobbing on lake with mini lamps)
 * 5. Backlit Vermilion Wax Seal (sculpt-wax-seals / wax-geometry.mjs), Brass Compass & Message Bottle
 */

import {
  createWoodMaterial,
  createMetalMaterial,
  createClothMaterial,
  createChamferBox,
} from './materials.js';
import { turnLeaf } from '../vendor/three/turn-leaf.mjs';
import { makeWaxGeometry } from '../vendor/three/wax-geometry.mjs';

const THREE = window.THREE;

const texLoader = new THREE.TextureLoader();

function loadSRGBTexture(url, onDone) {
  return texLoader.load(
    url,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      if (onDone) onDone(tex);
    },
    undefined,
    () => {}
  );
}

/**
 * Paint a clean baked front label texture for a game cartridge without a screenshot
 * (e.g., Daily Grind — PIDI 4.0 Top 480 bakery financial simulation).
 */
function createDailyGrindLabelTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#2c1e16');
  g.addColorStop(0.6, '#563621');
  g.addColorStop(1, '#1d1410');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle gold frame
  ctx.strokeStyle = '#d4a64a';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 464, 464);

  // Stylized warm loaf emblem
  ctx.fillStyle = '#e5a852';
  ctx.beginPath();
  ctx.ellipse(256, 210, 128, 72, 0, Math.PI, 0);
  ctx.lineTo(384, 240);
  ctx.lineTo(128, 240);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6c3b16';
  ctx.lineWidth = 7;
  for (const x of [200, 256, 312]) {
    ctx.beginPath();
    ctx.moveTo(x - 16, 158);
    ctx.lineTo(x + 14, 206);
    ctx.stroke();
  }

  ctx.fillStyle = '#f6ead3';
  ctx.font = '600 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DAILY GRIND', 256, 326);

  ctx.fillStyle = '#d4a64a';
  ctx.font = '500 22px Consolas, monospace';
  ctx.fillText('PIDI 4.0 × DIGDAYA · TOP 480', 256, 376);
  ctx.fillStyle = 'rgba(246, 234, 211, 0.72)';
  ctx.font = '400 18px Consolas, monospace';
  ctx.fillText('GODOT ENGINE · SOLO EDUGAME', 256, 422);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Paint cartridge back hardware label (MengTo inspect-game-cartridges: visitors turn it over!).
 */
function createCartridgeBackLabel(title, year, stamp, domain) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 384;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e8e0cf';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = '#2d2924';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 476, 348);

  ctx.fillStyle = '#221f1c';
  ctx.font = '700 26px Consolas, monospace';
  ctx.fillText('ARCHIVAL CARTRIDGE', 42, 72);
  ctx.fillStyle = '#8b6928';
  ctx.font = '600 22px Consolas, monospace';
  ctx.fillText(`${stamp} · ${year}`, 42, 112);

  ctx.fillStyle = '#1b1917';
  ctx.font = '600 30px Georgia, serif';
  ctx.fillText(title.slice(0, 26), 42, 174);

  ctx.fillStyle = '#4e4840';
  ctx.font = '400 19px Consolas, monospace';
  ctx.fillText('OPERATOR : SEBASTIAN ABE SANTOSO', 42, 232);
  ctx.fillText('LOCATION : BANJARMASIN, ID', 42, 266);
  ctx.fillText(`SOURCE   : ${domain || 'GITHUB / ITCH.IO'}`, 42, 300);

  ctx.fillStyle = '#221f1c';
  for (let i = 0; i < 28; i++) {
    ctx.fillRect(42 + i * 14, 326, i % 3 === 0 ? 8 : 4, 24);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Build one collectible Room 07-inspired 3D game cartridge (beveled shells,
 * recessed front & back labels, molded grip ribs, dark bottom PCB + gold pins).
 */
function buildGameCartridge({ project, metal, finish, fallbackTex = null }) {
  const g = new THREE.Group();
  const W = 0.165, H = 0.185, D = 0.022;
  const shellMat = createMetalMaterial(metal, finish);
  const darkSeamMat = new THREE.MeshStandardMaterial({ color: '#15171c', roughness: 0.72, metalness: 0.25 });
  const pcbMat = new THREE.MeshStandardMaterial({ color: '#1b3b2c', roughness: 0.6 });
  const padMat = createMetalMaterial('gold', 'polished');

  // Main beveled cartridge body
  const body = new THREE.Mesh(createChamferBox(W, H, D, 0.004, 3), shellMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Mid-edge dark split seam
  const seam = new THREE.Mesh(new THREE.BoxGeometry(W + 0.001, H + 0.001, 0.0025), darkSeamMat);
  g.add(seam);

  // Molded horizontal grip ribs on the left margin (classic NES / Room 07 silhouette)
  for (let i = 0; i < 12; i++) {
    const rib = new THREE.Mesh(createChamferBox(0.036, 0.0055, D + 0.003, 0.001, 2), shellMat);
    rib.position.set(-W * 0.30, H * 0.36 - i * 0.0115, 0);
    g.add(rib);
  }

  // Bottom recessed connector bay + dark PCB + gold pins
  const recess = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, 0.020, D * 0.72), darkSeamMat);
  recess.position.set(0, -H * 0.45, 0);
  g.add(recess);
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(W * 0.72, 0.014, 0.003), pcbMat);
  pcb.position.set(0, -H * 0.45, 0);
  g.add(pcb);
  for (let i = -5; i <= 5; i++) {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.012, 0.0045), padMat);
    pin.position.set(i * 0.010, -H * 0.45, 0);
    g.add(pin);
  }

  // Front recessed art label (dielectric paper roughness so ink stays crisp as metal glints)
  const artTex = project.image ? loadSRGBTexture(project.image) : fallbackTex;
  const frontMat = new THREE.MeshStandardMaterial({
    map: artTex,
    roughness: 0.56,
    metalness: 0.0,
  });
  const frontLabel = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.56, H * 0.66), frontMat);
  frontLabel.position.set(W * 0.14, H * 0.06, D * 0.5 + 0.0008);
  g.add(frontLabel);

  // Back spec label
  const backTex = createCartridgeBackLabel(project.title, project.year, project.stamp, project.linkDomain);
  const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.68, metalness: 0.0 });
  const backLabel = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.76, H * 0.54), backMat);
  backLabel.rotation.y = Math.PI;
  backLabel.position.set(0, 0.01, -D * 0.5 - 0.0008);
  g.add(backLabel);

  g.traverse((o) => {
    if (o.isMesh) {
      o.userData.interactiveType = 'cartridge';
      o.userData.projectId = project.id;
      o.userData.interactiveLabel = `Inspect ${project.title}`;
    }
  });
  return g;
}

/**
 * Render one high-resolution page texture for the 3D Dossier Ledger Book.
 */
function renderBookPageTexture({ kicker, title, subtitle, lines = [], badgeImg = null, pageNum = '01' }) {
  const c = document.createElement('canvas');
  c.width = 720; c.height = 960;
  const ctx = c.getContext('2d');

  // Warm archival rag paper background
  ctx.fillStyle = '#f3ece0';
  ctx.fillRect(0, 0, 720, 960);

  // Subtle paper fiber grain & gutter shadow
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 108, 78, 0.045)' : 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect((i * 197) % 720, (i * 331) % 960, 18, 1.5);
  }
  const gSh = ctx.createLinearGradient(0, 0, 48, 0);
  gSh.addColorStop(0, 'rgba(30, 24, 18, 0.22)');
  gSh.addColorStop(1, 'rgba(30, 24, 18, 0)');
  ctx.fillStyle = gSh;
  ctx.fillRect(0, 0, 48, 960);

  // Fine editorial rules
  ctx.strokeStyle = 'rgba(42, 36, 30, 0.24)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 624, 864);

  // Kicker
  ctx.fillStyle = '#9c7322';
  ctx.font = '600 20px Consolas, monospace';
  ctx.fillText(kicker.toUpperCase(), 78, 106);

  // Title
  ctx.fillStyle = '#1b1815';
  ctx.font = '600 46px Georgia, serif';
  const words = title.split(' ');
  let cur = '', ty = 172;
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > 560) {
      ctx.fillText(cur, 78, ty);
      cur = w; ty += 54;
    } else cur = test;
  }
  if (cur) ctx.fillText(cur, 78, ty);

  if (subtitle) {
    ctx.fillStyle = '#3b6e6a';
    ctx.font = '500 21px Consolas, monospace';
    ctx.fillText(subtitle, 78, ty + 44);
    ty += 62;
  }

  ctx.strokeStyle = 'rgba(156, 115, 34, 0.45)';
  ctx.beginPath();
  ctx.moveTo(78, ty + 18);
  ctx.lineTo(640, ty + 18);
  ctx.stroke();

  let bodyY = ty + 62;

  // Optional embedded image (portrait / cert badge)
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const drawBody = (startY) => {
    ctx.fillStyle = '#2c2722';
    ctx.font = '400 24px Georgia, serif';
    let y = startY;
    for (const line of lines) {
      const ws = line.split(' ');
      let l = '';
      for (const w of ws) {
        const t = l ? `${l} ${w}` : w;
        if (ctx.measureText(t).width > 560) {
          ctx.fillText(l, 78, y);
          l = w; y += 34;
        } else l = t;
      }
      if (l) { ctx.fillText(l, 78, y); y += 44; }
      if (y > 840) break;
    }
    // Footer folio
    ctx.fillStyle = 'rgba(42, 36, 30, 0.55)';
    ctx.font = '500 18px Consolas, monospace';
    ctx.fillText('SEBASTIAN ABE · ARCHIVE LEDGER', 78, 886);
    ctx.textAlign = 'right';
    ctx.fillText(pageNum, 642, 886);
    ctx.textAlign = 'left';
    tex.needsUpdate = true;
  };

  if (badgeImg) {
    drawBody(bodyY + 220);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxW = 220, maxH = 190;
      const scale = Math.min(maxW / img.width, maxH / img.height);
      const w = img.width * scale, h = img.height * scale;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(78, bodyY - 8, w + 16, h + 16);
      ctx.strokeStyle = 'rgba(42,36,30,0.22)';
      ctx.strokeRect(78, bodyY - 8, w + 16, h + 16);
      ctx.drawImage(img, 86, bodyY, w, h);
      tex.needsUpdate = true;
    };
    img.src = badgeImg;
  } else {
    drawBody(bodyY);
  }

  return tex;
}

/**
 * Build the openable hardcover 3D Dossier Ledger Book using MengTo's turn-leaf.mjs.
 */
function buildDossierBook(profile) {
  const book = new THREE.Group();
  book.name = 'dossier-book';

  const pageW = 0.19, pageH = 0.255, thick = 0.026;
  const coverMat = createClothMaterial({ color: '#223338', roughness: 0.85, sheen: 0.52, repeat: 8 });
  const goldMat = createMetalMaterial('gold', 'brushed');
  const pageEdgeMat = new THREE.MeshStandardMaterial({ color: '#e9dfc9', roughness: 0.88 });

  // Cover typography canvas on front hardcover
  const coverCanvas = document.createElement('canvas');
  coverCanvas.width = 512; coverCanvas.height = 680;
  const cc = coverCanvas.getContext('2d');
  cc.fillStyle = '#1f3035';
  cc.fillRect(0, 0, 512, 680);
  cc.strokeStyle = '#cca24b';
  cc.lineWidth = 6;
  cc.strokeRect(34, 34, 444, 612);
  cc.strokeStyle = 'rgba(204, 162, 75, 0.45)';
  cc.lineWidth = 2;
  cc.strokeRect(48, 48, 416, 584);
  cc.fillStyle = '#d9b15c';
  cc.textAlign = 'center';
  cc.font = '500 22px Consolas, monospace';
  cc.fillText('EXHIBIT 01 · LEDGER', 256, 150);
  cc.fillStyle = '#f4ebd9';
  cc.font = '600 52px Georgia, serif';
  cc.fillText('DOSSIER', 256, 290);
  cc.font = 'italic 34px Georgia, serif';
  cc.fillStyle = '#d9b15c';
  cc.fillText('Sebastian Abe', 256, 352);
  cc.font = '400 18px Consolas, monospace';
  cc.fillStyle = 'rgba(244,235,217,0.65)';
  cc.fillText('PROJECTS · CREDENTIALS', 256, 540);
  cc.fillText('BANJARMASIN · ID', 256, 574);
  const coverFaceTex = new THREE.CanvasTexture(coverCanvas);
  coverFaceTex.colorSpace = THREE.SRGBColorSpace;
  const frontCoverFaceMat = new THREE.MeshStandardMaterial({ map: coverFaceTex, roughness: 0.72, metalness: 0.08 });

  // Spine at local x = 0
  const spine = new THREE.Mesh(createChamferBox(0.016, pageH + 0.014, thick + 0.010, 0.003), coverMat);
  spine.position.set(0, 0, 0);
  spine.castShadow = true;
  book.add(spine);

  // Gold spine bands
  for (const by of [-0.085, 0.085]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.008, thick + 0.012), goldMat);
    band.position.set(0, by, 0);
    book.add(band);
  }

  // Back cover board (right side when open, rests flat on bench)
  const backPivot = new THREE.Group();
  backPivot.position.set(0, 0, -thick * 0.5);
  const backBoard = new THREE.Mesh(createChamferBox(pageW + 0.012, pageH + 0.014, 0.006, 0.002), coverMat);
  backBoard.position.set((pageW + 0.012) * 0.5, 0, 0);
  backBoard.castShadow = true;
  backBoard.receiveShadow = true;
  backPivot.add(backBoard);
  book.add(backPivot);

  // Right page block
  const rightBlock = new THREE.Mesh(new THREE.BoxGeometry(pageW, pageH, thick * 0.45), pageEdgeMat);
  rightBlock.position.set(pageW * 0.5, 0, -thick * 0.22);
  book.add(rightBlock);

  // Left page block (pivots from x=0, z=0 so when open at -178°, leftPageMesh faces +Z cleanly in front of frontBoard!)
  const leftBlockPivot = new THREE.Group();
  leftBlockPivot.position.set(0, 0, 0);
  const leftBlock = new THREE.Mesh(new THREE.BoxGeometry(pageW, pageH, thick * 0.42), pageEdgeMat);
  leftBlock.position.set(pageW * 0.5, 0, thick * 0.24);
  leftBlockPivot.add(leftBlock);
  book.add(leftBlockPivot);

  // Hinged front cover board (pivots at x=0, z=0 with board offset to +thick*0.5 so open cover lies neatly behind leftBlock!)
  const frontPivot = new THREE.Group();
  frontPivot.position.set(0, 0, 0);
  const frontBoard = new THREE.Mesh(createChamferBox(pageW + 0.012, pageH + 0.014, 0.006, 0.002), [
    coverMat, coverMat, coverMat, coverMat, frontCoverFaceMat, coverMat,
  ]);
  frontBoard.position.set((pageW + 0.012) * 0.5, 0, thick * 0.5);
  frontBoard.castShadow = true;
  frontPivot.add(frontBoard);
  book.add(frontPivot);

  // Spread content (5 rich spreads from Sebastian's real profile.json!)
  const creds = profile.credentials || [];
  const spreads = [
    {
      left: renderBookPageTexture({
        kicker: 'EXHIBIT 01 · PROFILE',
        title: profile.name || 'Sebastian Abe Santoso',
        subtitle: `NIM ${profile.stats?.nim || '2410817210002'} · ${profile.stats?.location || 'Banjarmasin, ID'}`,
        badgeImg: profile.avatar || 'assets/images/pasfoto.png',
        lines: [
          profile.roleLead || '',
          `"${profile.quote || ''}"`,
        ],
        pageNum: '01',
      }),
      right: renderBookPageTexture({
        kicker: 'CAPABILITIES & CRAFT',
        title: 'Technical & Creative Stack',
        subtitle: `${profile.stats?.discipline || 'Teknologi Informasi'} · Class: ${profile.stats?.class || 'Learner'}`,
        lines: [
          `TECHNICAL: ${(profile.skills?.technical || []).join(' · ')}`,
          `CREATIVE: ${(profile.skills?.creative || []).join(' · ')}`,
          `OFF-MENU: ${(profile.skills?.offMenu || []).join(' · ')}`,
          `STATUS: ${profile.statusText || 'AVAILABLE FOR ROLES'}`,
        ],
        pageNum: '02',
      }),
    },
    {
      left: renderBookPageTexture({
        kicker: creds[0]?.type || 'MICROSOFT CERTIFICATION',
        title: creds[0]?.title || 'Azure AI Engineer Associate',
        subtitle: creds[0]?.year || 'July 5, 2025 - July 6, 2027',
        badgeImg: creds[0]?.image || 'assets/images/ai-engineer.png',
        lines: [creds[0]?.description || ''],
        pageNum: '03',
      }),
      right: renderBookPageTexture({
        kicker: creds[1]?.type || 'CERTIFICATE OF PARTICIPATION',
        title: creds[1]?.title || 'AMD Developer Hackathon: ACT III',
        subtitle: creds[1]?.year || '2026',
        badgeImg: creds[1]?.image || 'assets/images/amd-act-iii-certificate.png',
        lines: [creds[1]?.description || ''],
        pageNum: '04',
      }),
    },
    {
      left: renderBookPageTexture({
        kicker: 'DIGITAL BADGE & COMPETITIONS',
        title: creds[2]?.title || 'Data Analytics Essentials',
        subtitle: creds[2]?.type || 'CISCO NETWORKING ACADEMY',
        lines: [
          creds[2]?.description || '',
          `${creds[3]?.title || 'PIDI 4.0 x DIGDAYA'} (${creds[3]?.year || '2026'}): ${creds[3]?.description || ''}`,
        ],
        pageNum: '05',
      }),
      right: renderBookPageTexture({
        kicker: 'NATIONAL GAME JAM HONORS',
        title: 'Wasaka Games Distinctions',
        subtitle: 'GAMESEED 2025 · GIMERSIA 2025',
        lines: [
          `★ ${creds[4]?.title || 'GAMESEED 2025 · Top 10'} — ${creds[4]?.description || ''}`,
          `★ ${creds[5]?.title || 'GIMERSIA Inspire 2025 · Top 40'} — ${creds[5]?.description || ''}`,
          `Total archived credentials: ${creds.length} entries across competitions, Dicoding, Digital Talent Scholarship & ULM.`,
        ],
        pageNum: '06',
      }),
    },
  ];

  // Static left & right exposed spread planes
  const rightPageMat = new THREE.MeshStandardMaterial({ map: spreads[0].right, roughness: 0.85 });
  const leftPageMat  = new THREE.MeshStandardMaterial({ map: spreads[0].left,  roughness: 0.85 });

  const rightPageMesh = new THREE.Mesh(new THREE.PlaneGeometry(pageW - 0.004, pageH - 0.006), rightPageMat);
  rightPageMesh.position.set(pageW * 0.5, 0, 0.0018);
  book.add(rightPageMesh);

  const leftPageMesh = new THREE.Mesh(new THREE.PlaneGeometry(pageW - 0.004, pageH - 0.006), leftPageMat);
  leftPageMesh.rotation.y = Math.PI;
  leftPageMesh.position.set(pageW * 0.5, 0, -0.0018);
  leftBlockPivot.add(leftPageMesh);

  // Flexible 40-segment turning leaf (MengTo turn-leaf.mjs!)
  const leafFrontGeo = new THREE.PlaneGeometry(pageW - 0.004, pageH - 0.006, 40, 1);
  const leafBackGeo  = new THREE.PlaneGeometry(pageW - 0.004, pageH - 0.006, 40, 1);
  // Flip leafBackGeo UVs horizontally so the turning page's back side reads left-to-right when curled over!
  const backUv = leafBackGeo.attributes.uv;
  for (let i = 0; i < backUv.count; i++) backUv.setX(i, 1 - backUv.getX(i));
  const leafFrontMat = new THREE.MeshStandardMaterial({ map: spreads[0].right, roughness: 0.85, side: THREE.FrontSide });
  const leafBackMat  = new THREE.MeshStandardMaterial({ map: spreads[0].left,  roughness: 0.85, side: THREE.BackSide });
  const leafFront = new THREE.Mesh(leafFrontGeo, leafFrontMat);
  const leafBack  = new THREE.Mesh(leafBackGeo, leafBackMat);
  leafFront.position.z = 0.0042;
  leafBack.position.z  = 0.0038;
  leafFront.visible = false;
  leafBack.visible  = false;
  book.add(leafFront, leafBack);

  // Resting orientation flat on wooden bench
  book.rotation.set(-Math.PI / 2, 0, 0.16);
  book.traverse((o) => {
    if (o.isMesh) {
      o.userData.interactiveType = 'book';
      o.userData.interactiveLabel = 'Open 3D Dossier Ledger';
    }
  });

  // Spread & turn animation state
  let openAmt = 0;
  let spreadIndex = 0;
  let turnDir = 0; // +1 forward, -1 backward, 0 idle
  let turnProg = 0;

  function applySpreadTextures(idx) {
    leftPageMat.map = spreads[idx].left;
    rightPageMat.map = spreads[idx].right;
    leftPageMat.needsUpdate = true;
    rightPageMat.needsUpdate = true;
  }

  function stepSpread(delta) {
    const next = THREE.MathUtils.clamp(spreadIndex + delta, 0, spreads.length - 1);
    if (next === spreadIndex || turnDir !== 0) return spreadIndex;
    turnDir = delta > 0 ? 1 : -1;
    turnProg = 0;
    if (turnDir > 0) {
      leafFrontMat.map = spreads[spreadIndex].right;
      leafBackMat.map = spreads[next].left;
      rightPageMat.map = spreads[next].right;
    } else {
      leafFrontMat.map = spreads[next].right;
      leafBackMat.map = spreads[spreadIndex].left;
      leftPageMat.map = spreads[next].left;
    }
    leafFrontMat.needsUpdate = true;
    leafBackMat.needsUpdate = true;
    leftPageMat.needsUpdate = true;
    rightPageMat.needsUpdate = true;
    leafFront.visible = true;
    leafBack.visible = true;
    spreadIndex = next;
    return spreadIndex;
  }

  function updateBook(dt, isInspecting) {
    const targetOpen = isInspecting ? 1 : 0;
    openAmt += (targetOpen - openAmt) * (1 - Math.exp(-dt * 7.5));
    // Open cover & left page block smoothly to ~178° so both printed spreads face the reader cleanly
    const openAngle = -openAmt * Math.PI * 0.99;
    frontPivot.rotation.y = openAngle;
    leftBlockPivot.rotation.y = openAngle;

    if (turnDir !== 0) {
      turnProg = Math.min(1, turnProg + dt / 0.48);
      const t = turnDir > 0 ? turnProg : 1 - turnProg;
      turnLeaf(leafFrontGeo, t);
      turnLeaf(leafBackGeo, t);
      if (turnProg >= 1) {
        turnDir = 0;
        leafFront.visible = false;
        leafBack.visible = false;
        applySpreadTextures(spreadIndex);
      }
    }
  }

  return {
    group: book,
    stepSpread,
    getSpreadInfo: () => ({ index: spreadIndex, total: spreads.length }),
    update: updateBook,
  };
}

/**
 * Build the AI/ML Brass Astrolabe Core with hover-particle-dissolve grains
 * and a replayable 3d-survey-scan cyan wireframe wave!
 */
function buildAIAstrolabe(boatGroup, anchorPos) {
  const group = new THREE.Group();
  group.name = 'ai-astrolabe';
  group.position.copy(anchorPos);
  boatGroup.add(group);

  const brassMat = createMetalMaterial('brass', 'polished');
  const darkCoreMat = new THREE.MeshPhysicalMaterial({
    color: '#1b2b34',
    metalness: 0.72,
    roughness: 0.24,
    clearcoat: 0.6,
    emissive: '#1d4d4a',
    emissiveIntensity: 0.35,
  });

  // Core sculpted icosahedron
  const coreGeo = new THREE.IcosahedronGeometry(0.088, 1);
  const coreMesh = new THREE.Mesh(coreGeo, darkCoreMat);
  coreMesh.position.y = 0.14;
  coreMesh.castShadow = true;
  group.add(coreMesh);

  // Cyan topology wireframe cage for 3d-survey-scan pulse
  const edgesGeo = new THREE.EdgesGeometry(coreGeo, 12);
  const scanLineMat = new THREE.LineBasicMaterial({
    color: '#5cf2e8',
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const edgeCage = new THREE.LineSegments(edgesGeo, scanLineMat);
  coreMesh.add(edgeCage);

  // Two counter-rotating brass gimbal rings
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.0055, 8, 36), brassMat);
  ringA.position.y = 0.14;
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.0048, 8, 36), brassMat);
  ringB.position.y = 0.14;
  ringB.rotation.x = Math.PI / 2;
  group.add(ringA, ringB);

  // Surface-sampled particle dissolve cloud (MengTo hover-particle-dissolve!)
  const pCount = 1400;
  const homePos = new Float32Array(pCount * 3);
  const curPos = new Float32Array(pCount * 3);
  const pNormals = new Float32Array(pCount * 3);
  const pSeeds = new Float32Array(pCount);
  const pColors = new Float32Array(pCount * 3);
  const goldC = new THREE.Color('#e2b659');
  const cyanC = new THREE.Color('#6af2e6');

  let sd = 8821;
  const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < pCount; i++) {
    const u = rnd() * 2 - 1;
    const th = rnd() * Math.PI * 2;
    const rr = Math.sqrt(1 - u * u);
    const nx = rr * Math.cos(th), ny = u, nz = rr * Math.sin(th);
    const rad = 0.092 + (rnd() - 0.5) * 0.012;
    homePos[i * 3] = nx * rad;
    homePos[i * 3 + 1] = ny * rad;
    homePos[i * 3 + 2] = nz * rad;
    curPos[i * 3] = homePos[i * 3];
    curPos[i * 3 + 1] = homePos[i * 3 + 1];
    curPos[i * 3 + 2] = homePos[i * 3 + 2];
    pNormals[i * 3] = nx; pNormals[i * 3 + 1] = ny; pNormals[i * 3 + 2] = nz;
    pSeeds[i] = rnd();
    const c = rnd() > 0.42 ? cyanC : goldC;
    pColors[i * 3] = c.r; pColors[i * 3 + 1] = c.g; pColors[i * 3 + 2] = c.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(curPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.012,
    vertexColors: true,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  particles.position.y = 0.14;
  group.add(particles);

  // Expanding world-space cyan survey ring
  const pulseRingGeo = new THREE.RingGeometry(0.08, 0.14, 48);
  pulseRingGeo.rotateX(-Math.PI / 2);
  const pulseRingMat = new THREE.MeshBasicMaterial({
    color: '#5cf2e8',
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pulseRing = new THREE.Mesh(pulseRingGeo, pulseRingMat);
  pulseRing.position.y = 0.14;
  group.add(pulseRing);

  group.traverse((o) => {
    if (o.isMesh) {
      o.userData.interactiveType = 'astrolabe';
      o.userData.interactiveLabel = 'Scan Technical & AI Projects';
    }
  });

  let hovered = false;
  let dissolve = 0;
  let scanTime = -1;

  function triggerScan() {
    scanTime = 0;
  }

  function update(time, dt, reducedMotion = false) {
    const rate = hovered ? 6.5 : 3.2;
    dissolve += ((hovered && !reducedMotion ? 1 : 0) - dissolve) * (1 - Math.exp(-dt * rate));

    if (!reducedMotion) {
      coreMesh.rotation.y = time * 0.45;
      coreMesh.rotation.x = Math.sin(time * 0.5) * 0.22;
      ringA.rotation.y = -time * 0.65;
      ringA.rotation.z = Math.sin(time * 0.4) * 0.4;
      ringB.rotation.x = Math.PI / 2 + time * 0.52;
      ringB.rotation.y = time * 0.3;
    }

    // Update hover-dissolve grain burst
    if (dissolve > 0.005) {
      const posAttr = pGeo.attributes.position;
      for (let i = 0; i < pCount; i++) {
        const seed = pSeeds[i];
        const tier = seed < 0.65 ? 0.06 : (seed < 0.91 ? 0.14 : 0.24);
        const drift = dissolve * tier * (0.7 + 0.3 * Math.sin(time * 2.5 + seed * 19.0));
        const swirl = dissolve * 0.04 * Math.sin(time * 3.2 + seed * 31.0);
        posAttr.setXYZ(
          i,
          homePos[i * 3]     + pNormals[i * 3]     * drift + swirl,
          homePos[i * 3 + 1] + pNormals[i * 3 + 1] * drift + dissolve * 0.03 * seed,
          homePos[i * 3 + 2] + pNormals[i * 3 + 2] * drift - swirl
        );
      }
      posAttr.needsUpdate = true;
      pMat.opacity = dissolve * 0.92;
      darkCoreMat.emissiveIntensity = 0.35 + dissolve * 0.95;
      scanLineMat.opacity = 0.22 + dissolve * 0.72;
    } else {
      pMat.opacity = 0;
      darkCoreMat.emissiveIntensity = 0.35;
      scanLineMat.opacity = 0.22;
    }

    // Replayable 3d-survey-scan pulse
    if (scanTime >= 0) {
      scanTime += dt;
      const p = scanTime / 1.8;
      if (p >= 1) {
        scanTime = -1;
        pulseRingMat.opacity = 0;
      } else {
        const s = 1 + p * 26;
        pulseRing.scale.set(s, 1, s);
        pulseRingMat.opacity = Math.sin(p * Math.PI) * 0.65;
        scanLineMat.opacity = Math.max(scanLineMat.opacity, Math.sin(p * Math.PI) * 0.95);
      }
    }
  }

  return {
    group,
    setHovered: (v) => { hovered = v; },
    triggerScan,
    update,
  };
}

/**
 * Build the backlit vermilion Wax Seal (MengTo wax-geometry.mjs), Brass Compass,
 * and Corked Glass Message-in-a-Bottle.
 */
function buildSternArtifacts(boatGroup, anchors) {
  // 1. Pressed Vermilion Wax Seal ('S' monogram)
  const sealCanvas = document.createElement('canvas');
  sealCanvas.width = 256; sealCanvas.height = 256;
  const sctx = sealCanvas.getContext('2d');
  sctx.fillStyle = '#9e2116';
  sctx.fillRect(0, 0, 256, 256);
  sctx.strokeStyle = '#efe3c8';
  sctx.lineWidth = 10;
  sctx.beginPath();
  sctx.arc(128, 128, 86, 0, Math.PI * 2);
  sctx.stroke();
  sctx.fillStyle = '#f3e7ce';
  sctx.font = 'italic 600 132px Georgia, serif';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.fillText('S', 128, 134);

  const imgData = sctx.getImageData(0, 0, 256, 256).data;
  const press = (u, v) => {
    const px = Math.min(255, Math.max(0, Math.floor(u * 255)));
    const py = Math.min(255, Math.max(0, Math.floor((1 - v) * 255)));
    const lum = imgData[(py * 256 + px) * 4];
    return lum > 190 ? 1.0 : 0.0;
  };
  const sealColorTex = new THREE.CanvasTexture(sealCanvas);
  sealColorTex.colorSpace = THREE.SRGBColorSpace;
  const waxRimMat = new THREE.MeshPhysicalMaterial({
    color: 0xad281a,
    metalness: 0,
    roughness: 0.28,
    clearcoat: 0.68,
    clearcoatRoughness: 0.19,
    ior: 1.47,
  });
  const waxFaceMat = waxRimMat.clone();
  waxFaceMat.color.set(0xffffff);
  waxFaceMat.map = sealColorTex;
  waxFaceMat.roughness = 0.39;
  waxFaceMat.clearcoat = 0.44;
  const sealGeo = makeWaxGeometry(THREE, press);
  const sealMesh = new THREE.Mesh(sealGeo, [waxFaceMat, waxRimMat]);
  sealMesh.scale.setScalar(0.11);
  sealMesh.position.copy(anchors.waxSeal);
  sealMesh.rotation.set(-Math.PI / 2, 0, -0.22);
  sealMesh.castShadow = true;
  sealMesh.userData.interactiveType = 'contact';
  sealMesh.userData.interactiveLabel = 'Connect & Transmission';
  boatGroup.add(sealMesh);

  // 2. Miniature Brass Compass on center bench
  const compass = new THREE.Group();
  compass.position.copy(anchors.compass);
  const brass = createMetalMaterial('brass', 'polished');
  const compassBody = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.018, 24), brass);
  compassBody.castShadow = true;
  compass.add(compassBody);
  const dial = new THREE.Mesh(
    new THREE.CircleGeometry(0.042, 24),
    new THREE.MeshStandardMaterial({ color: '#f3ebd8', roughness: 0.65 })
  );
  dial.rotation.x = -Math.PI / 2;
  dial.position.y = 0.0095;
  compass.add(dial);
  const needle = new THREE.Group();
  needle.position.y = 0.011;
  const nNorth = new THREE.Mesh(
    new THREE.ConeGeometry(0.006, 0.032, 4),
    new THREE.MeshStandardMaterial({ color: '#c43125', roughness: 0.4 })
  );
  nNorth.rotation.x = Math.PI / 2;
  nNorth.position.z = 0.016;
  const nSouth = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.028, 4), brass);
  nSouth.rotation.x = -Math.PI / 2;
  nSouth.position.z = -0.014;
  needle.add(nNorth, nSouth);
  compass.add(needle);
  boatGroup.add(compass);

  // 3. Corked Glass Message-in-a-Bottle beside stern lantern
  const bottle = new THREE.Group();
  bottle.position.copy(anchors.bottle);
  bottle.rotation.set(0.18, 0.45, Math.PI / 2 - 0.14);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#c9e6e0',
    roughness: 0.08,
    metalness: 0.0,
    transmission: 0.72,
    ior: 1.5,
    thickness: 0.02,
    transparent: true,
    opacity: 0.62,
  });
  const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.14, 18), glassMat);
  const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, 0.055, 14), glassMat);
  bNeck.position.y = 0.092;
  const cork = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.011, 0.026, 12),
    new THREE.MeshStandardMaterial({ color: '#9c7146', roughness: 0.92 })
  );
  cork.position.y = 0.122;
  const scroll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.095, 12),
    new THREE.MeshStandardMaterial({ color: '#efe3c6', roughness: 0.85 })
  );
  scroll.rotation.z = 0.14;
  bottle.add(bBody, bNeck, cork, scroll);
  bottle.traverse((o) => {
    if (o.isMesh) {
      o.userData.interactiveType = 'contact';
      o.userData.interactiveLabel = 'Open Contact & Transmission';
    }
  });
  boatGroup.add(bottle);

  return { sealMesh, needle, bottle };
}

/**
 * Build 4 Floating Wooden Gallery Frames (The Grand Exhibition) bobbing gently on the lake.
 */
function buildFloatingGalleryFrames(scene, galleryItems) {
  const frameWood = createWoodMaterial({ species: 'kuri', axis: 0, finish: 'oil', ringFreq: 16 });
  const matBoardMat = new THREE.MeshStandardMaterial({ color: '#f4f0e8', roughness: 0.86 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: '#ffc97d' });

  // Sweeping arc along the starboard-aft waterside: clear of Ch 0 Hero and all 4 cleanly visible in Ch 05
  const placements = [
    { x: 3.75, z: -0.45, yaw: -1.32 },
    { x: 4.15, z: -1.78, yaw: -1.56 },
    { x: 3.72, z: -3.12, yaw: -1.82 },
    { x: 2.65, z: -4.18, yaw: -2.10 },
  ];

  const frames = [];
  galleryItems.slice(0, 4).forEach((item, idx) => {
    const p = placements[idx];
    const raft = new THREE.Group();
    raft.position.set(p.x, 0, p.z);
    raft.rotation.y = p.yaw;

    // Small weathered timber raft base
    const base = new THREE.Mesh(createChamferBox(1.18, 0.07, 0.42, 0.01), frameWood);
    base.position.y = 0.01;
    base.castShadow = true;
    base.receiveShadow = true;
    raft.add(base);

    // Outer museum timber frame + white mat + Sebastian's real artwork
    const fW = 0.96, fH = 1.08;
    const backing = new THREE.Mesh(createChamferBox(fW + 0.08, fH + 0.08, 0.045, 0.008), frameWood);
    backing.position.set(0, 0.62, 0);
    backing.castShadow = true;
    raft.add(backing);

    const matBoard = new THREE.Mesh(new THREE.PlaneGeometry(fW, fH), matBoardMat);
    matBoard.position.set(0, 0.62, 0.024);
    raft.add(matBoard);

    const artTex = loadSRGBTexture(item.image);
    const artMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(fW - 0.12, fH - 0.14),
      new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.45, metalness: 0.0 })
    );
    artMesh.position.set(0, 0.62, 0.027);
    raft.add(artMesh);

    // Warm miniature deck lantern perched on front-left of raft
    const miniLamp = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), lampGlowMat);
    miniLamp.position.set(-0.46, 0.095, 0.14);
    raft.add(miniLamp);

    raft.traverse((o) => {
      if (o.isMesh) {
        o.userData.interactiveType = 'gallery';
        o.userData.galleryIndex = idx;
        o.userData.interactiveLabel = `View Artwork: ${item.title}`;
      }
    });

    scene.add(raft);
    frames.push({ group: raft, miniLamp, baseX: p.x, baseZ: p.z, baseYaw: p.yaw, phase: idx * 1.4, worldLamp: new THREE.Vector3() });
  });

  return frames;
}

/**
 * Orchestrate all interactive 3D props + Layer-1 Lift-and-Inspect state machine
 * (MengTo 3d-orbit-inspect-demo: lift by layer 1, perspective-true handoff, drag/zoom/Esc return).
 */
export function createPortfolioProps(scene, boat, data) {
  // 1. Openable 3D Dossier Ledger Book
  const book = buildDossierBook(data.profile);
  book.group.position.copy(boat.anchors.book);
  boat.group.add(book.group);

  // 2. 4 Collectible Game Cartridges inside mid-aft wooden crate
  const featuredIds = ['01', '02', '03', '04'];
  const cartSpecs = [
    { metal: 'gold',   finish: 'brushed'  },
    { metal: 'dark',   finish: 'polished' },
    { metal: 'brass',  finish: 'aged'     },
    { metal: 'copper', finish: 'brushed'  },
  ];
  const dailyGrindTex = createDailyGrindLabelTexture();
  const cartridges = [];

  featuredIds.forEach((id, i) => {
    const proj = data.projects.find((p) => p.id === id) || data.projects[i];
    if (!proj) return;
    const cart = buildGameCartridge({
      project: proj,
      metal: cartSpecs[i].metal,
      finish: cartSpecs[i].finish,
      fallbackTex: id === '04' ? dailyGrindTex : null,
    });
    // Slotted side-by-side in the crate at slightly tilted display angle
    cart.position.set(
      boat.anchors.crate.x - 0.18 + i * 0.125,
      boat.anchors.crate.y + 0.08,
      boat.anchors.crate.z + (i % 2 === 0 ? 0.03 : -0.03)
    );
    cart.rotation.set(-0.26, 0.14 + (i - 1.5) * 0.12, 0);
    boat.group.add(cart);
    cartridges.push({ id: proj.id, project: proj, mesh: cart });
  });

  // 3. AI/ML Brass Astrolabe
  const astrolabe = buildAIAstrolabe(boat.group, boat.anchors.astrolabe);

  // 4. Stern Wax Seal, Compass & Message Bottle
  const stern = buildSternArtifacts(boat.group, boat.anchors);

  // 5. Floating Exhibition Gallery Frames
  const galleryFrames = buildFloatingGalleryFrames(scene, data.gallery);

  // =========================================================================
  // LAYER-1 HAND INSPECT SYSTEM (3d-orbit-inspect-demo + inspect-game-cartridges)
  // =========================================================================
  const inspectStand = new THREE.Group();
  inspectStand.name = 'inspect-stand';
  scene.add(inspectStand);

  // Warm layer-1 only key light for inspecting lifted objects
  const inspectLamp = new THREE.PointLight('#ffe7c2', 0.0, 4.5, 1.5);
  inspectLamp.layers.set(1);
  scene.add(inspectLamp);

  const inspectState = {
    active: false,
    type: null, // 'cartridge' | 'book'
    item: null,
    meta: null,
    origParent: null,
    origPos: new THREE.Vector3(),
    origQuat: new THREE.Quaternion(),
    origScale: new THREE.Vector3(),
    progress: 0,
    closing: false,
    rotX: -0.10,
    rotY: -0.25,
    velX: 0,
    velY: 0,
    zoom: 1.0,
    idleTimer: 0,
  };

  function setLayerRecursive(obj, layer) {
    obj.layers.set(layer);
    obj.traverse((c) => c.layers.set(layer));
  }

  function openInspect(type, targetObj, meta = null) {
    if (inspectState.active) closeInspect(true);
    inspectState.active = true;
    inspectState.closing = false;
    inspectState.type = type;
    inspectState.item = targetObj;
    inspectState.meta = meta;
    inspectState.origParent = targetObj.parent;
    inspectState.origPos.copy(targetObj.position);
    inspectState.origQuat.copy(targetObj.quaternion);
    inspectState.origScale.copy(targetObj.scale);
    inspectState.progress = 0;
    inspectState.rotX = type === 'book' ? 0.14 : -0.10;
    inspectState.rotY = type === 'book' ? 0.0 : -0.26;
    inspectState.velX = 0;
    inspectState.velY = 0;
    inspectState.zoom = 1.0;
    inspectState.idleTimer = 0;

    // Move to layer 1 while preserving world transform first
    scene.attach(targetObj);
    setLayerRecursive(targetObj, 1);
  }

  function closeInspect(immediate = false) {
    if (!inspectState.active) return;
    if (immediate) {
      finishClose();
    } else {
      inspectState.closing = true;
    }
  }

  function finishClose() {
    const it = inspectState.item;
    if (it && inspectState.origParent) {
      setLayerRecursive(it, 0);
      inspectState.origParent.add(it);
      it.position.copy(inspectState.origPos);
      it.quaternion.copy(inspectState.origQuat);
      it.scale.copy(inspectState.origScale);
    }
    inspectState.active = false;
    inspectState.closing = false;
    inspectState.item = null;
    inspectState.type = null;
    inspectState.meta = null;
    inspectLamp.intensity = 0;
  }

  function rotateInspect(dx, dy) {
    if (!inspectState.active) return;
    inspectState.velY = dx * 0.0085;
    inspectState.velX = dy * 0.0065;
    inspectState.rotY += inspectState.velY;
    inspectState.rotX = THREE.MathUtils.clamp(inspectState.rotX + inspectState.velX, -1.15, 1.15);
    inspectState.idleTimer = 0;
  }

  function zoomInspect(delta) {
    if (!inspectState.active) return;
    inspectState.zoom = THREE.MathUtils.clamp(inspectState.zoom * Math.exp(-delta * 0.0012), 0.72, 1.45);
  }

  // Scratch vectors for zero-allocation per-frame update
  const _camForward = new THREE.Vector3();
  const _camRight = new THREE.Vector3();
  const _camUp = new THREE.Vector3();
  const _handPos = new THREE.Vector3();
  const _homeWorldPos = new THREE.Vector3();
  const _homeWorldQuat = new THREE.Quaternion();
  const _targetQuat = new THREE.Quaternion();
  const _rotEuler = new THREE.Euler(0, 0, 0, 'YXZ');

  function update(time, dt, camera, water, boatYaw, reducedMotion = false) {
    // 1. Update 3D Dossier Book opening & curved page turns
    book.update(dt, inspectState.active && inspectState.type === 'book' && !inspectState.closing);

    // 2. Update AI/ML Astrolabe & particles
    astrolabe.update(time, dt, reducedMotion);

    // 3. Update Wax Seal organic morphs + Compass North alignment
    if (!reducedMotion && stern.sealMesh.morphTargetInfluences) {
      stern.sealMesh.morphTargetInfluences[0] = 0.45 + 0.40 * Math.sin(0.85 * time + 0.3);
      stern.sealMesh.morphTargetInfluences[1] = 0.38 + 0.32 * Math.sin(0.63 * time - 1.4);
    }
    stern.needle.rotation.y = -boatYaw;

    // 4. Bob Floating Exhibition Gallery Frames with lake swells
    for (const f of galleryFrames) {
      const t = reducedMotion ? 2.4 : time;
      const h = water.heightAt(f.baseX, f.baseZ, t);
      const hx = water.heightAt(f.baseX + 0.4, f.baseZ, t) - h;
      const hz = water.heightAt(f.baseX, f.baseZ + 0.4, t) - h;
      f.group.position.y = h - 0.015;
      f.group.rotation.set(hz * 0.65, f.baseYaw + Math.sin(t * 0.3 + f.phase) * 0.03, -hx * 0.65);
      f.miniLamp.getWorldPosition(f.worldLamp);
    }

    // 5. Animate Layer-1 Lifted Object (Perspective-clean ease in front of lens)
    if (inspectState.active && inspectState.item) {
      const rate = reducedMotion ? 100 : (inspectState.closing ? 2.6 : 1.75);
      inspectState.progress += (inspectState.closing ? -dt * rate : dt * rate);
      inspectState.progress = THREE.MathUtils.clamp(inspectState.progress, 0, 1);

      if (inspectState.closing && inspectState.progress <= 0.005) {
        finishClose();
        return;
      }

      const k = inspectState.progress;
      const e = 1 - Math.pow(1 - k, 3.8);

      // Compute camera-space hand target
      camera.getWorldDirection(_camForward);
      _camRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
      _camUp.set(0, 1, 0).applyQuaternion(camera.quaternion);

      const dist = (inspectState.type === 'book' ? 0.62 : 0.45) / inspectState.zoom;
      _handPos.copy(camera.position)
        .addScaledVector(_camForward, dist)
        .addScaledVector(_camUp, inspectState.type === 'book' ? 0.012 : 0.042);

      // Position layer-1 key light upper-left of lens (balanced museum glow)
      inspectLamp.position.copy(camera.position)
        .addScaledVector(_camForward, dist * 0.55)
        .addScaledVector(_camRight, -0.48)
        .addScaledVector(_camUp, 0.44);
      inspectLamp.intensity = (inspectState.type === 'book' ? 2.1 : 1.75) * e;

      // Gentle idle coast/turntable on cartridges after 2.2s
      if (!inspectState.closing && !reducedMotion) {
        inspectState.velX *= Math.exp(-3.5 * dt);
        inspectState.velY *= Math.exp(-3.5 * dt);
        inspectState.rotY += inspectState.velY;
        inspectState.rotX = THREE.MathUtils.clamp(inspectState.rotX + inspectState.velX, -1.15, 1.15);
        inspectState.idleTimer += dt;
        if (inspectState.type === 'cartridge' && inspectState.idleTimer > 2.2) {
          inspectState.rotY += 0.24 * dt;
        }
      }

      // Compute current home world pose (follows swaying boat cleanly!)
      inspectState.origParent.updateWorldMatrix(true, false);
      _homeWorldPos.copy(inspectState.origPos).applyMatrix4(inspectState.origParent.matrixWorld);
      inspectState.origParent.getWorldQuaternion(_homeWorldQuat);
      _homeWorldQuat.multiply(inspectState.origQuat);

      inspectState.item.position.lerpVectors(_homeWorldPos, _handPos, e);
      inspectState.item.position.y += Math.sin(Math.PI * e) * 0.06;

      _rotEuler.set(inspectState.rotX, inspectState.rotY, 0, 'YXZ');
      _targetQuat.copy(camera.quaternion).multiply(new THREE.Quaternion().setFromEuler(_rotEuler));
      inspectState.item.quaternion.slerpQuaternions(_homeWorldQuat, _targetQuat, e);
    }
  }

  return {
    book,
    cartridges,
    astrolabe,
    galleryFrames,
    inspectState,
    openInspect,
    closeInspect,
    rotateInspect,
    zoomInspect,
    update,
  };
}
