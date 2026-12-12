'use strict';

(() => {
  const $ = selector => document.querySelector(selector);
  const root = $('#portfolio');
  const stage = $('#stage');
  const sections = [...root.querySelectorAll('.stop')];
  const links = [...document.querySelectorAll('nav a')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const prev = $('#prev');
  const next = $('#next');
  const label = $('#view-label');
  const count = $('#page-count');
  const instruction = $('#instruction');
  const meter = $('#progress');
  const indicator = meter.firstElementChild;
  const layers = $('.transition-layers');
  const wash = $('.transition-wash');
  const paperLayer = $('.transition-paper');
  const descriptions = [
    [],
    [
      'A place for a project summary, your role, and a link to the work.',
      'A second project preview, with space for a short description and a demo.',
      'A place for the issuer, date, and credential verification link.'
    ],
    [
      'A place for a few favorite photos and the stories behind them.',
      'A place to share albums or songs you keep coming back to.',
      'A place for the things you write down or draw by hand.'
    ]
  ];
  const views = [['Orbital study'], ['Prototype A', 'Prototype B', 'Certificate A'], ['Camera', 'Record sleeve', 'Notebook']];
  const paper = [[245, 237, 222], [220, 235, 243], [244, 230, 211]];
  const clamp = value => Math.max(0, Math.min(value, 1));
  const mix = (a, b, t) => a + (b - a) * t;
  const last = sections.length - 1;
  const selected = sections.map(() => 0);
  const weights = selected.map(() => [1, 0, 0]);

  let stops = [], end = 0, viewport = 0;
  let page = -1, frame = 0, lastFrame = 0, renderedRail, lastPaper;
  let world;
  try { world = createStudio($('#world')); } catch { updateFallback(0); }
  $('#world').addEventListener('webglcontextlost', () => {
    world = null;
    updateFallback(Math.max(0, page));
  });

  function updateFallback(index) {
    stage.classList.add('is-fallback');
    stage.style.backgroundImage = 'url("assets/still-' + index + '.webp")';
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function measure() {
    const y = window.scrollY;
    viewport = document.documentElement.clientHeight;
    end = Math.max(0, document.documentElement.scrollHeight - viewport);
    stops = sections.map(section => {
      const box = section.getBoundingClientRect();
      return { top: y + box.top, hold: Math.max(1, box.height - section.firstElementChild.offsetHeight) };
    });
    if (world) world.resize(stage.clientWidth, stage.clientHeight);
    schedule();
  }

  function easeSegment(t, startSlope, endSlope) {
    return t * t * (3 - 2 * t) + t * (1 - t) * (startSlope * (1 - t) - endSlope * t);
  }

  function railAt(y) {
    const index = Math.max(0, stops.findLastIndex(stop => stop.top <= y));
    const stop = stops[index];
    const distance = y - stop.top;
    if (index === 0) {
      const travel = Math.max(1, stops[1].top - stop.top - stop.hold);
      const sharedSlope = 2 / (stop.hold + travel);
      // Match speed across the end of the orbit and the Projects entrance.
      if (distance <= stop.hold) {
        return easeSegment(clamp(distance / stop.hold), 1, sharedSlope * stop.hold);
      }
      return 1 + easeSegment(clamp((distance - stop.hold) / travel), sharedSlope * travel, travel / stops[1].hold);
    }
    if (index === last) return index * 2 + clamp(distance / Math.max(1, end - stop.top));
    if (distance <= stop.hold) return index * 2 + clamp(distance / stop.hold);
    // The camera descends while one section leaves and the next scrolls into view.
    const travel = stops[index + 1].top - stop.top - stop.hold;
    return index * 2 + 1 + clamp((distance - stop.hold) / Math.max(1, travel));
  }

  function updatePaper(rail) {
    const index = Math.min(last, Math.floor(rail / 2));
    const t = clamp(rail - index * 2 - 1);
    const blend = t * t * (3 - 2 * t);
    const to = paper[Math.min(index + 1, last)];
    const tone = paper[index].map((channel, i) => Math.round(mix(channel, to[i], blend))).join(' ');
    if (tone === lastPaper) return;
    lastPaper = tone;
    document.body.style.setProperty('--paper-tone', tone);
  }

  function updateParallax(rail) {
    const index = Math.floor(rail / 2);
    const t = rail - index * 2 - 1;
    const visible = !motion.matches && index < last && t > 0 && t < 1;
    const hidden = !visible;
    if (layers.hidden !== hidden) layers.hidden = hidden;
    if (!visible) return;
    const palette = index === 0 ? 'blue' : 'amber';
    if (layers.dataset.palette !== palette) layers.dataset.palette = palette;
    const envelope = Math.sin(t * Math.PI) ** 2;
    wash.style.opacity = envelope.toFixed(3);
    paperLayer.style.opacity = (envelope * 0.79).toFixed(3);
    wash.style.transform = 'translate3d(' + mix(20, -9, t) + 'vw,' + mix(12, -16, t) + 'vh,0) skewY(-9deg)';
    paperLayer.style.transform = 'translate3d(' + mix(-15, 12, t) + 'vw,' + mix(44, -48, t) + 'vh,0) rotate(-13deg)';
  }

  function updateActive(index) {
    if (page === index) return;
    page = index;
    root.dataset.page = page;
    links.forEach((link, i) => {
      if (i === page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    prev.disabled = page === 0;
    next.disabled = page === last;
    count.value = String(page + 1).padStart(2, '0') + ' / ' + String(sections.length).padStart(2, '0');
    label.textContent = views[page][selected[page]];
    if (!world) updateFallback(page);
  }

  function draw(now) {
    frame = 0;
    const y = Math.min(end, Math.max(0, window.scrollY));
    const active = Math.max(0, stops.findLastIndex(stop => stop.top <= y + viewport * 0.5));
    updateActive(active);
    const target = motion.matches ? active * 2 + 0.32 : railAt(y);
    const dt = lastFrame ? Math.min(64, now - lastFrame) : 16;
    lastFrame = now;
    const follow = motion.matches ? 1 : 1 - Math.exp(-dt / 38);
    renderedRail = renderedRail === undefined ? target : mix(renderedRail, target, follow);
    if (Math.abs(renderedRail - target) < 0.002) renderedRail = target;

    let settling = false;
    for (const [index, row] of weights.entries()) {
      for (const [item, value] of row.entries()) {
        const goal = Number(selected[index] === item);
        const weight = mix(value, goal, follow);
        row[item] = Math.abs(weight - goal) < 0.004 ? goal : weight;
        settling ||= row[item] !== goal;
      }
    }

    const progress = clamp(y / Math.max(1, end));
    const atEnd = end > 0 && y >= end - 2;
    meter.setAttribute('aria-valuenow', atEnd ? 100 : Math.min(99, Math.round(progress * 100)));
    indicator.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    const hint = atEnd ? 'End of portfolio' : 'Scroll to explore';
    if (instruction.textContent !== hint) instruction.textContent = hint;
    updatePaper(renderedRail);
    updateParallax(renderedRail);
    if (world) world.draw(renderedRail, weights, !motion.matches);
    if (renderedRail !== target || settling) schedule();
  }

  function jump(index) {
    const section = sections[index];
    if (!section) return;
    // The same links handle keyboard access, deep links, and browser history.
    links[index].click();
  }

  prev.addEventListener('click', () => jump(page - 1));
  next.addEventListener('click', () => jump(page + 1));
  for (const [index, section] of sections.entries()) {
    const buttons = [...section.querySelectorAll('[data-item]')];
    buttons.forEach(button => button.addEventListener('click', () => {
      selected[index] = Number(button.dataset.item);
      buttons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      section.querySelector('.description').textContent = descriptions[index][selected[index]];
      if (index === page) label.textContent = views[index][selected[index]];
      schedule();
    }));
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', measure);
  motion.addEventListener('change', schedule);
  new ResizeObserver(measure).observe(root);
  measure();
})();
