/**
 * Editorial & Liquid-Glass UI Controller.
 * Hydrates 100% of Sebastian's real portfolio data (14 projects, 51 credentials,
 * 4 gallery artworks, 17 skills, stats, terminal note, and contact channels)
 * across the 6 scroll chapters, Classic Reader drawer, Gallery Lightbox, and 3D Inspect HUD.
 */

export function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const CARTRIDGE_IDS = new Set(['01', '02', '03', '04']);

export function createUIController(callbacks) {
  let stateData = null;
  let activeFilter = 'all';
  let lightboxIndex = -1;
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

  function announce(msg) {
    const lr = $('aria-live');
    if (!lr) return;
    lr.textContent = '';
    setTimeout(() => { lr.textContent = msg; }, 30);
  }

  function showToast(msg) {
    const el = $('floating-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('visible'), 2800);
  }

  function renderHeroAndDossier(profile) {
    if (!profile) return;
    const set = (id, text) => { const n = $(id); if (n && text != null) n.textContent = text; };

    const nameEl = $('hero-name');
    if (nameEl && profile.name) {
      if (profile.nameItalic && profile.name.includes(profile.nameItalic)) {
        const parts = profile.name.split(profile.nameItalic);
        nameEl.innerHTML = `${escapeHtml(parts[0])}<span class="serif-italic">${escapeHtml(profile.nameItalic)}</span>${escapeHtml(parts[1])}`;
      } else {
        nameEl.textContent = profile.name;
      }
    }

    set('hero-role', profile.roleLead);
    set('hero-quote', profile.quote ? `"${profile.quote}"` : '');
    set('hero-status', profile.statusText || 'AVAILABLE FOR ROLES');
    set('stat-nim', profile.stats?.nim);
    set('stat-discipline', profile.stats?.discipline);
    set('stat-location', profile.stats?.location);
    set('stat-class', profile.stats?.class);

    const avatar = $('dossier-avatar');
    if (avatar && profile.avatar) avatar.src = profile.avatar;

    // Skills Matrix
    const renderPills = (id, list, extra = '') => {
      const el = $(id);
      if (!el || !Array.isArray(list)) return;
      el.innerHTML = list.map((s) => `<span class="skill-pill ${extra}">${escapeHtml(s)}</span>`).join('');
    };
    renderPills('skills-technical', profile.skills?.technical);
    renderPills('skills-creative', profile.skills?.creative);
    renderPills('skills-offmenu', profile.skills?.offMenu, 'accent');

    // Terminal Note
    if (profile.terminalNote) {
      set('terminal-id', profile.terminalNote.id);
      set('terminal-text', `"${profile.terminalNote.text}"`);
      set('terminal-loc', profile.terminalNote.location);
      set('terminal-tz', profile.terminalNote.timezone);
    }
  }

  function renderProjects(projects) {
    const stack = $('projects-list');
    if (!stack || !Array.isArray(projects)) return;

    const allCount = projects.length;
    const techCount = projects.filter((p) => p.category === 'technical').length;
    const creativeCount = projects.filter((p) => p.category === 'creative').length;

    const setCount = (id, n) => { const el = $(id); if (el) el.textContent = String(n).padStart(2, '0'); };
    setCount('count-all', allCount);
    setCount('count-technical', techCount);
    setCount('count-creative', creativeCount);

    const filtered = activeFilter === 'all'
      ? projects
      : projects.filter((p) => p.category === activeFilter);

    stack.innerHTML = filtered.map((p) => {
      const hasCartridge = CARTRIDGE_IDS.has(p.id);
      const hasImg = Boolean(p.image && p.image.trim());
      return `
        <article class="vault-card" data-category="${escapeHtml(p.category)}">
          ${hasImg ? `
            <div class="vault-thumb">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)} screenshot" loading="lazy" />
              ${p.stamp ? `<span class="vault-stamp">${escapeHtml(p.stamp)}</span>` : ''}
            </div>
          ` : ''}
          <div class="vault-body">
            <div class="vault-meta">
              <span class="vault-id">${escapeHtml(p.id)}</span>
              <span class="vault-year">${escapeHtml(p.year)}</span>
              ${!hasImg && p.stamp ? `<span class="vault-pill gold">${escapeHtml(p.stamp)}</span>` : ''}
              ${p.typePill ? `<span class="vault-pill">${escapeHtml(p.typePill)}</span>` : ''}
            </div>
            <h3 class="vault-title">${escapeHtml(p.title)}</h3>
            <p class="vault-desc">${escapeHtml(p.description)}</p>
            ${Array.isArray(p.tags) && p.tags.length ? `
              <div class="vault-tags">
                ${p.tags.map((t) => {
                  const name = typeof t === 'string' ? t : t.name;
                  const award = typeof t === 'object' && t.isAward;
                  return `<span class="tag-chip ${award ? 'award' : ''}">${escapeHtml(name)}</span>`;
                }).join('')}
              </div>
            ` : ''}
            <div class="vault-actions">
              ${p.link ? `
                <a href="${escapeHtml(p.link)}" target="_blank" rel="noopener noreferrer" class="vault-link">
                  <span>Lihat Project</span><span aria-hidden="true">&rarr;</span>
                </a>
              ` : `<span class="vault-muted">Link Coming Soon</span>`}
              <div class="vault-right-actions">
                ${hasCartridge ? `
                  <button type="button" class="inspect-chip" data-inspect-cartridge="${escapeHtml(p.id)}">
                    3D Cartridge ↻
                  </button>
                ` : ''}
                ${p.linkDomain ? `<span class="vault-domain">${escapeHtml(p.linkDomain)}</span>` : ''}
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    stack.querySelectorAll('[data-inspect-cartridge]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        callbacks.onInspectCartridge?.(btn.getAttribute('data-inspect-cartridge'));
      });
    });
  }

  function renderCredentials(profile) {
    const container = $('credentials-list');
    if (!container || !Array.isArray(profile?.credentials)) return;

    const creds = profile.credentials;
    const totalEl = $('credentials-total-count');
    if (totalEl) totalEl.textContent = `${creds.length} ARCHIVED`;

    const renderCard = (c) => `
      <article class="cred-item">
        <div class="cred-top">
          ${c.image ? `
            <img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.title)} badge" class="cred-thumb" loading="lazy" />
          ` : `<div class="cred-placeholder" aria-hidden="true">◈</div>`}
          <div class="cred-meta">
            <span class="cred-type">${escapeHtml(c.type || 'CREDENTIAL')}</span>
            ${c.year ? `<span class="cred-year">${escapeHtml(c.year)}</span>` : ''}
          </div>
        </div>
        <h3 class="cred-title">${escapeHtml(c.title)}</h3>
        ${c.description ? `<p class="cred-desc">${escapeHtml(c.description)}</p>` : ''}
        <div class="cred-links">
          ${c.link ? `
            <a href="${escapeHtml(c.link)}" target="_blank" rel="noopener noreferrer" class="cred-link">
              ${escapeHtml(c.linkText || 'Verify Credential')} &rarr;
            </a>
          ` : ''}
          ${c.evidence ? `
            <a href="${escapeHtml(c.evidence)}" target="_blank" rel="noopener noreferrer" class="cred-link subtle">
              View certificate &rarr;
            </a>
          ` : ''}
        </div>
      </article>
    `;

    const primary = [];
    const groups = new Map();
    for (const c of creds) {
      if (!c.group) {
        primary.push(renderCard(c));
      } else {
        if (!groups.has(c.group)) groups.set(c.group, []);
        groups.get(c.group).push(renderCard(c));
      }
    }

    container.innerHTML =
      `<div class="cred-primary-grid">${primary.join('')}</div>` +
      [...groups].map(([label, items]) => `
        <details class="cred-accordion">
          <summary>
            <span>${escapeHtml(label)}</span>
            <span class="cred-acc-count">${items.length}</span>
          </summary>
          <div class="cred-acc-body">${items.join('')}</div>
        </details>
      `).join('');
  }

  function renderGalleryStrip(gallery) {
    const strip = $('exhibition-grid');
    if (!strip || !Array.isArray(gallery)) return;

    strip.innerHTML = gallery.map((item, idx) => `
      <button type="button" class="exhibit-tile" data-gallery-idx="${idx}" aria-label="Inspect artwork ${escapeHtml(item.title)}">
        <div class="exhibit-img-wrap">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
          ${item.badge ? `<span class="exhibit-badge">${escapeHtml(item.badge)}</span>` : ''}
        </div>
        <div class="exhibit-caption">
          <strong>${escapeHtml(item.title)}</strong>
          <span>Inspect full frame ↗</span>
        </div>
      </button>
    `).join('');

    strip.querySelectorAll('[data-gallery-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openLightbox(Number(btn.getAttribute('data-gallery-idx')));
      });
    });
  }

  function renderClassicReader(data) {
    const body = $('reader-content');
    if (!body || !data) return;
    const { profile, projects, gallery } = data;
    const creds = profile.credentials || [];
    const primaryCreds = creds.filter((c) => !c.group);
    const groups = new Map();
    for (const c of creds) {
      if (c.group) {
        if (!groups.has(c.group)) groups.set(c.group, []);
        groups.get(c.group).push(c);
      }
    }

    body.innerHTML = `
      <section class="reader-section">
        <div class="reader-hero">
          <img src="${escapeHtml(profile.avatar)}" alt="${escapeHtml(profile.name)}" class="reader-avatar" />
          <div>
            <div class="reader-kicker">DOSSIER · ${escapeHtml(profile.statusText)}</div>
            <h2>${escapeHtml(profile.name)}</h2>
            <p class="reader-lead">${escapeHtml(profile.roleLead)}</p>
            <p class="reader-quote">"${escapeHtml(profile.quote)}"</p>
            <div class="reader-stats">
              <span><strong>NIM:</strong> ${escapeHtml(profile.stats?.nim)}</span>
              <span><strong>Discipline:</strong> ${escapeHtml(profile.stats?.discipline)}</span>
              <span><strong>Location:</strong> ${escapeHtml(profile.stats?.location)}</span>
              <span><strong>Class:</strong> ${escapeHtml(profile.stats?.class)}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="reader-section">
        <h3>Projects (${projects.length})</h3>
        <div class="reader-projects">
          ${projects.map((p) => `
            <div class="reader-proj-row">
              <div class="reader-proj-head">
                <div class="reader-proj-title-line">
                  <span class="vault-id">${escapeHtml(p.id)}</span>
                  <strong>${escapeHtml(p.title)}</strong>
                </div>
                <span class="reader-meta">${escapeHtml(p.year)} · ${escapeHtml(p.typePill || p.category)}</span>
              </div>
              <p>${escapeHtml(p.description)}</p>
              ${p.link ? `<a href="${escapeHtml(p.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.linkDomain || p.link)} ↗</a>` : '<span class="vault-muted">Link Coming Soon</span>'}
            </div>
          `).join('')}
        </div>
      </section>

      <section class="reader-section">
        <h3>Credentials &amp; Certifications (${creds.length})</h3>
        <ul class="reader-cred-list">
          ${primaryCreds.map((c) => `
            <li>
              <strong>${escapeHtml(c.title)}</strong> <em>(${escapeHtml(c.type)}${c.year ? ` · ${escapeHtml(c.year)}` : ''})</em> — ${escapeHtml(c.description)}
              ${c.link ? ` <a href="${escapeHtml(c.link)}" target="_blank" rel="noopener noreferrer">Verify ↗</a>` : ''}
            </li>
          `).join('')}
        </ul>
        ${[...groups].map(([label, items]) => `
          <details class="cred-accordion">
            <summary><span>${escapeHtml(label)}</span><span class="cred-acc-count">${items.length}</span></summary>
            <ul class="reader-cred-list compact">
              ${items.map((c) => `
                <li>
                  <strong>${escapeHtml(c.title)}</strong>${c.year ? ` (${escapeHtml(c.year)})` : ''} — ${escapeHtml(c.description)}
                  ${c.link ? ` <a href="${escapeHtml(c.link)}" target="_blank" rel="noopener noreferrer">View ↗</a>` : ''}
                </li>
              `).join('')}
            </ul>
          </details>
        `).join('')}
      </section>

      <section class="reader-section">
        <h3>Capabilities &amp; Exhibition (${gallery.length} artworks)</h3>
        <p><strong>Technical:</strong> ${(profile.skills?.technical || []).map(escapeHtml).join(', ')}</p>
        <p><strong>Creative:</strong> ${(profile.skills?.creative || []).map(escapeHtml).join(', ')}</p>
        <p><strong>Off-Menu:</strong> ${(profile.skills?.offMenu || []).map(escapeHtml).join(', ')}</p>
        <div class="reader-gallery">
          ${gallery.map((g, i) => `
            <button type="button" class="reader-art-btn" data-reader-art="${i}">
              <img src="${escapeHtml(g.image)}" alt="${escapeHtml(g.title)}" />
              <span>${escapeHtml(g.title)} · ${escapeHtml(g.badge)}</span>
            </button>
          `).join('')}
        </div>
      </section>
    `;

    body.querySelectorAll('[data-reader-art]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeReader();
        openLightbox(Number(btn.getAttribute('data-reader-art')));
      });
    });
  }

  // Lightbox controls
  function openLightbox(idx) {
    if (!stateData?.gallery?.length) return;
    lightboxIndex = ((idx % stateData.gallery.length) + stateData.gallery.length) % stateData.gallery.length;
    const item = stateData.gallery[lightboxIndex];
    const modal = $('gallery-lightbox');
    if (!modal) return;
    $('lightbox-img').src = item.image;
    $('lightbox-img').alt = item.title;
    $('lightbox-title').textContent = item.title;
    $('lightbox-badge').textContent = item.badge || 'EXHIBITION';
    $('lightbox-counter').textContent = `${String(lightboxIndex + 1).padStart(2, '0')} / ${String(stateData.gallery.length).padStart(2, '0')}`;
    modal.hidden = false;
    modal.classList.add('open');
    $('lightbox-close')?.focus();
    announce(`Viewing artwork ${item.title}`);
  }

  function closeLightbox() {
    const modal = $('gallery-lightbox');
    if (!modal || modal.hidden) return;
    modal.classList.remove('open');
    modal.hidden = true;
    lightboxIndex = -1;
  }

  // Classic Reader modal controls
  function openReader() {
    const m = $('classic-reader');
    if (!m) return;
    m.hidden = false;
    m.classList.add('open');
    $('reader-close')?.focus();
  }

  function closeReader() {
    const m = $('classic-reader');
    if (!m || m.hidden) return;
    m.classList.remove('open');
    m.hidden = true;
  }

  // 3D Layer-1 Inspect HUD controls
  function showInspectHUD({ type, title, subtitle, link, linkText, spreadInfo }) {
    const hud = $('inspect-hud');
    if (!hud) return;
    $('inspect-kicker').textContent = type === 'book' ? '3D DOSSIER LEDGER · FLIP PAGES' : '3D COLLECTIBLE CARTRIDGE · DRAG TO TURN 360°';
    $('inspect-title').textContent = title || '';
    $('inspect-sub').textContent = subtitle || '';

    const bookNav = $('inspect-book-nav');
    if (bookNav) {
      bookNav.hidden = type !== 'book';
      if (type === 'book' && spreadInfo) {
        $('inspect-spread-label').textContent = `Spread ${spreadInfo.index + 1} / ${spreadInfo.total}`;
      }
    }

    const ext = $('inspect-ext-link');
    if (ext) {
      if (link) {
        ext.href = link;
        ext.textContent = `${linkText || 'Open Project'} ↗`;
        ext.hidden = false;
      } else {
        ext.hidden = true;
      }
    }

    document.body.classList.add('inspecting');
    hud.hidden = false;
    hud.classList.add('open');
    $('inspect-close')?.focus();
    announce(`Inspecting ${title}`);
  }

  function updateBookSpreadLabel(info) {
    const el = $('inspect-spread-label');
    if (el && info) el.textContent = `Spread ${info.index + 1} / ${info.total}`;
  }

  function hideInspectHUD() {
    document.body.classList.remove('inspecting');
    const hud = $('inspect-hud');
    if (!hud || hud.hidden) return;
    hud.classList.remove('open');
    hud.hidden = true;
    announce('Returned artifact to the boat.');
  }

  function setHoverCue(label, x, y) {
    const cue = $('hover-cue');
    if (!cue) return;
    if (!label) {
      cue.classList.remove('visible');
      return;
    }
    cue.textContent = label;
    cue.style.transform = `translate3d(${Math.round(x + 16)}px, ${Math.round(y - 14)}px, 0)`;
    cue.classList.add('visible');
  }

  function setFilter(cat) {
    activeFilter = cat;
    document.querySelectorAll('.vault-filter-btn').forEach((btn) => {
      const isAct = btn.getAttribute('data-filter') === cat;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
    if (stateData) renderProjects(stateData.projects);
  }

  function hydrate(data) {
    stateData = data;
    renderHeroAndDossier(data.profile);
    renderProjects(data.projects);
    renderCredentials(data.profile);
    renderGalleryStrip(data.gallery);
    renderClassicReader(data);
  }

  // Wire static UI controls once
  function bindEvents() {
    document.querySelectorAll('.vault-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => setFilter(btn.getAttribute('data-filter')));
    });

    $('lightbox-close')?.addEventListener('click', closeLightbox);
    $('lightbox-prev')?.addEventListener('click', () => openLightbox(lightboxIndex - 1));
    $('lightbox-next')?.addEventListener('click', () => openLightbox(lightboxIndex + 1));
    $('gallery-lightbox')?.addEventListener('click', (e) => {
      if (e.target.id === 'gallery-lightbox') closeLightbox();
    });

    $('btn-reader')?.addEventListener('click', openReader);
    $('btn-reader-hero')?.addEventListener('click', openReader);
    $('reader-close')?.addEventListener('click', closeReader);
    $('classic-reader')?.addEventListener('click', (e) => {
      if (e.target.id === 'classic-reader') closeReader();
    });

    $('inspect-close')?.addEventListener('click', () => callbacks.onCloseInspect?.());
    $('inspect-prev-page')?.addEventListener('click', () => callbacks.onBookPage?.(-1));
    $('inspect-next-page')?.addEventListener('click', () => callbacks.onBookPage?.(1));
    $('btn-open-book')?.addEventListener('click', () => callbacks.onOpenBook?.());
    $('btn-open-book-cred')?.addEventListener('click', () => callbacks.onOpenBook?.());
    $('btn-pet-cat')?.addEventListener('click', () => callbacks.onPetCat?.());
    $('btn-scan-tech')?.addEventListener('click', () => callbacks.onScanTech?.());

    // Live camera timecode (honoring Sebastian's original REC telemetry!)
    const tc = $('live-timecode');
    if (tc) {
      const tick = () => {
        const d = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        tc.textContent = `REC • ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}:${pad(Math.floor(d.getMilliseconds() / 10))}`;
      };
      tick();
      setInterval(tick, 80);
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('gallery-lightbox')?.hidden) { closeLightbox(); return; }
        if (!$('classic-reader')?.hidden) { closeReader(); return; }
        callbacks.onCloseInspect?.();
      } else if (!$('gallery-lightbox')?.hidden) {
        if (e.key === 'ArrowLeft') openLightbox(lightboxIndex - 1);
        if (e.key === 'ArrowRight') openLightbox(lightboxIndex + 1);
      }
    });
  }

  bindEvents();

  return {
    hydrate,
    setFilter,
    openLightbox,
    closeLightbox,
    openReader,
    closeReader,
    showInspectHUD,
    updateBookSpreadLabel,
    hideInspectHUD,
    setHoverCue,
    showToast,
    announce,
  };
}
