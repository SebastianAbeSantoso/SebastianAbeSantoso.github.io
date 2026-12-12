import {createWorld, DURATION} from './world.js';

const byId = id => document.getElementById(id);
const stage = byId('stage');
const journey = byId('journey');
const view = byId('view');
const canvas = byId('world');
const clue = byId('clue');
const heading = byId('explore');
const chapters = byId('chapters');
const description = byId('stage-description');
const introDescription = description.textContent;
const links = [...document.querySelectorAll('[data-work]')];
const introControls = document.querySelector('.intro-controls');
const pauseControl = byId('pause');
const scrubber = byId('scrubber');
const dialog = byId('inspection');
const dialogBody = byId('inspection-body');
const closeButton = byId('close-inspection');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width:740px), (max-height:520px)');
const development = new URLSearchParams(location.search).has('rehearsal');
const inspectCache = new Map();
const staticChapters = new Set(['ai','software','art','records','personal','contact']);
const directChapter = location.hash.slice(1);
if (staticChapters.has(directChapter)) location.replace('/index/#' + directChapter);

let world, frame, frames = 0, previousTime = null;
let state = 'static', chapter = 'archive';
let time = 0, paused = false, raf = 0;
let length = 1, journeyTop = 0;
let activeWork = null, request = 0, highlighted = -1;
const clamp = (n,min,max) => Math.max(min,Math.min(max,n));

function setState(value) {
  state = stage.dataset.state = value;
  introControls.hidden = state !== 'intro';
  byId('replay').hidden = state !== 'explore' || chapter !== 'archive';
  byId('development').hidden = !development || !world || state === 'inspect';
}

function setChapter(value) {
  if (value === chapter) return;
  chapter = stage.dataset.chapter = value;
  const games = chapter === 'games';
  byId('chapter-label').textContent = games ? 'Game development' : 'Personal Archive';
  heading.textContent = games ? 'Insert Coin' : 'Personal Effects';
  description.textContent = games ? 'R*BERT is the first stop in the Arcade.' : introDescription;
  byId('games-index').hidden = !games;
  byId('previous').hidden = !games;
  byId('next').hidden = games;
  byId('index-link').href = games ? '/index/#games' : '/index/';
  byId('replay').hidden = games || state !== 'explore';
  links.slice(1).forEach(link => { link.hidden = games && link !== document.activeElement; });
}

function measure() {
  const h = stage.offsetHeight;
  length = Math.round(Math.max(window.innerHeight, h) * .96);
  journeyTop = journey.getBoundingClientRect().top + scrollY;
  journey.style.height = world ? h + length + 'px' : '';
  journey.style.setProperty('--stage-height', h + 'px');
  stage.style.top = Math.min(0,window.innerHeight - h) + 'px';
  if (world) world.frameLayout(view.clientWidth,view.clientHeight,narrow.matches);
}

function render(now) {
  raf = 0;
  if (!world || document.hidden || state === 'inspect') return;
  if (state === 'intro' && !paused) {
    if (previousTime != null) time = Math.min(DURATION,time + now - previousTime);
    previousTime = now;
    if (time === DURATION) finishIntro(false);
  }
  const progress = clamp((scrollY - journeyTop)/length,0,1);
  setChapter(state === 'intro' || progress < .5 ? 'archive' : 'games');
  frame = world.draw({time:state === 'intro' ? time : null,progress,highlight:highlighted});
  frames++;
  if (state === 'intro') {
    stage.style.setProperty('--title',String(clamp((time-7150)/450,0,1)));
    scrubber.value = time;
  }
  if (state !== 'intro') scrubber.value = DURATION;
  byId('clock').value = ((state === 'intro' ? time : DURATION)/1000).toFixed(2) + ' s';
  clue.textContent = frame.clue;
  if (frame.clueAt) {
    clue.style.setProperty('--cue-x',clamp(frame.clueAt[0],10,view.clientWidth-30)+'px');
    clue.style.setProperty('--cue-y',clamp(frame.clueAt[1],80,view.clientHeight-54)+'px');
    clue.style.setProperty('--cue-angle',frame.shot === 3 ? '-12deg' : '0deg');
  }
  if (!narrow.matches) {
    frame.anchors.forEach(([x,y],i)=>{
      const link = links[i];
      x = clamp(x,link.offsetWidth/2+14,view.clientWidth-link.offsetWidth/2-14);
      link.style.setProperty('--x',x+'px');
      link.style.setProperty('--y',clamp(y+35,100,view.clientHeight-125)+'px');
    });
  }
  if (state === 'intro' && !paused) schedule();
}

function schedule() {
  if (!raf && world && !document.hidden && state !== 'inspect') raf = requestAnimationFrame(render);
}

function markSeen() {
  try { sessionStorage.setItem('personal-effects-intro','seen'); } catch {}
}

function seen() {
  try { return sessionStorage.getItem('personal-effects-intro') === 'seen'; } catch { return false; }
}

function finishIntro(moveFocus) {
  time = DURATION;
  previousTime = null;
  setState('explore');
  markSeen();
  if (moveFocus) heading.focus({preventScroll:true});
  schedule();
}

function playIntro() {
  if (!world || reduced.matches || state === 'inspect') return;
  scrollTo(0,0);
  time = 0;
  previousTime = null;
  paused = false;
  pauseControl.textContent = 'Pause';
  setChapter('archive');
  setState('intro');
  if (document.activeElement === byId('replay')) pauseControl.focus({preventScroll:true});
  markSeen();
  schedule();
}

function fallback() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  world?.dispose();
  world = null;
  document.body.removeAttribute('data-live');
  setChapter('archive');
  links.forEach(link => { link.hidden = false; });
  setState('static');
  byId('next').href = byId('games-chapter').href = '/index/#games';
  journey.removeAttribute('style');
  stage.style.removeProperty('top');
  if (!dialog.open && location.hash === '#games') location.replace('/index/#games');
}

function goChapter(hash) {
  if (!world) return;
  if (state === 'intro') finishIntro(false);
  measure();
  scrollTo(0,hash === '#games' ? journeyTop + length : journeyTop);
  schedule();
}

function loadThree() {
  return new Promise((resolve,reject)=>{
    const script = document.createElement('script');
    const timeout = setTimeout(()=>reject(new Error('Three.js load timed out')),6000);
    script.src = '/ui/three.min.js';
    script.onload = () => { clearTimeout(timeout); resolve(); };
    script.onerror = () => { clearTimeout(timeout); reject(new Error('Three.js unavailable')); };
    document.head.append(script);
  });
}

window.addEventListener('scroll', ()=>{
  if (state === 'intro' && Math.abs(scrollY-journeyTop)>1) finishIntro(false);
  schedule();
},{passive:true});
window.addEventListener('hashchange', ()=>{
  const hash = location.hash.slice(1);
  if (staticChapters.has(hash)) location.replace('/index/#'+hash);
  else if (hash === 'games' && !world) location.replace('/index/#games');
  else if ((hash === 'games' || hash === 'archive') && !history.state?.returnPoint) goChapter(location.hash);
});
window.addEventListener('pageshow',schedule);
window.addEventListener('resize',()=>{ if (world) { measure(); schedule(); } });
document.addEventListener('visibilitychange',()=>{
  previousTime = null;
  if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; }
  schedule();
});
reduced.addEventListener('change',()=>{ if (reduced.matches) fallback(); });
canvas.addEventListener('webglcontextlost',event=>{ event.preventDefault(); fallback(); });
pauseControl.addEventListener('click',()=>{
  paused = !paused;
  previousTime = null;
  pauseControl.textContent = paused ? 'Resume' : 'Pause';
  schedule();
});
byId('skip').addEventListener('click',()=>finishIntro(true));
byId('replay').addEventListener('click',playIntro);
scrubber.addEventListener('input',()=>sample(Number(scrubber.value)));
function sample(ms) {
  time = clamp(ms,0,DURATION);
  paused = true;
  pauseControl.textContent = 'Resume';
  previousTime = null;
  setState('intro');
  schedule();
}
document.querySelector('.skip-content').addEventListener('click',event=>{
  event.preventDefault();
  if (state === 'intro') finishIntro(true);
  else heading.focus({preventScroll:true});
});
document.addEventListener('click',event=>{
  const link = event.target.closest('a');
  if (!link) return;
  if (chapters.contains(link)) chapters.open = false;
  const target = link.getAttribute('href');
  if (world && (target === '#games' || target === '#archive') && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    if (location.hash !== target) history.pushState({chapter:target},'',target);
    goChapter(target);
  }
});

function highlight(value) {
  if (highlighted !== value) {
    highlighted = value;
    schedule();
  }
}
links.forEach((link,i)=>{
  link.addEventListener('pointerenter',()=>highlight(i));
  link.addEventListener('pointerleave',()=>highlight(link === document.activeElement ? i : -1));
  link.addEventListener('focus',()=>highlight(i));
  link.addEventListener('blur',()=>{
    if (chapter === 'games' && i > 0) link.hidden = true;
    highlight(-1);
  });
  link.addEventListener('click',event=>{
    if (!world || state !== 'explore' || !dialog.showModal || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openWork(link,i);
  });
});

async function openWork(link,index) {
  const seq = ++request;
  const route = link.getAttribute('href');
  const base = location.pathname + location.search + location.hash;
  const saved = {route,base,index,scroll:scrollY};
  try {
    const article = await getDetail(route);
    if (seq !== request || state !== 'explore' || activeWork || Math.abs(scrollY-saved.scroll)>2 ||
        base !== location.pathname + location.search + location.hash) return;
    history.replaceState({...history.state,returnPoint:saved},'',base);
    history.pushState({work:saved},'',route);
    showDetail(article,saved);
  } catch {
    if (seq === request && location.pathname + location.search + location.hash === base) location.assign(route);
  }
}

async function getDetail(route) {
  if (!inspectCache.has(route)) {
    const response = await fetch(route);
    if (!response.ok) throw new Error('Detail unavailable');
    const doc = new DOMParser().parseFromString(await response.text(),'text/html');
    const article = doc.querySelector('[data-detail]');
    if (!article) throw new Error('Detail missing');
    inspectCache.set(route,article);
  }
  return inspectCache.get(route);
}

function showDetail(article,saved) {
  activeWork = saved;
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  if (world) setState('inspect');
  dialogBody.replaceChildren(article.cloneNode(true));
  byId('standalone').href = saved.route;
  byId('copy-status').textContent = '';
  if (!dialog.open) dialog.showModal();
  document.documentElement.classList.add('inspecting');
  closeButton.focus();
}

function restore(saved) {
  dialog.close();
  document.documentElement.classList.remove('inspecting');
  activeWork = null;
  if (world) setState('explore');
  requestAnimationFrame(()=>{
    if (!activeWork) { scrollTo(0,saved.scroll); schedule(); }
  });
  const link = links[saved.index];
  link.hidden = false;
  link.focus({preventScroll:true});
  schedule();
}

function closeInspection() {
  if (history.state?.work) history.back();
  else if (activeWork) restore(activeWork);
}

closeButton.addEventListener('click',closeInspection);
dialog.addEventListener('cancel',event=>{ event.preventDefault(); closeInspection(); });
byId('standalone').addEventListener('click',event=>{
  if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    location.reload();
  }
});
byId('copy-link').addEventListener('click',async()=>{
  const url = new URL(activeWork.route,location.origin).href;
  try {
    await navigator.clipboard.writeText(url);
    byId('copy-status').textContent = 'Link copied.';
  } catch {
    byId('copy-status').textContent = url;
  }
});

window.addEventListener('popstate',async event=>{
  const seq = ++request;
  const target = event.state?.work;
  if (target) {
    try {
      const article = await getDetail(target.route);
      if (seq === request) showDetail(article,target);
    } catch {
      if (seq === request) location.reload();
    }
  } else if (activeWork) {
    restore(event.state?.returnPoint || activeWork);
  } else if (world) {
    goChapter(location.hash);
  }
});

async function boot() {
  if (staticChapters.has(directChapter)) return;
  if (reduced.matches) { fallback(); return; }
  const initialY = scrollY;
  try {
    await loadThree();
    if (reduced.matches) { fallback(); return; }
    world = createWorld(canvas);
    document.body.dataset.live = '';
    history.scrollRestoration = 'manual';
    byId('next').href = byId('games-chapter').href = '#games';
    measure();
    if (directChapter === 'games') goChapter('#games');
    else if (!directChapter && !seen() && initialY < 1 && scrollY < 1) playIntro();
    else setState('explore');
    if (state === 'static') setState('explore');
    schedule();
    if (development) window.rehearsal = {
      sample,
      explore: y => { finishIntro(false); scrollTo(0,y*length+journeyTop); schedule(); },
      read: () => ({...frame,time,state,frames,length,stats:world?.stats()}),
      parallax: () => world.parallaxSample(),
    };
  } catch (error) {
    console.info('Continuing with the portfolio links.',error.message);
    fallback();
  }
}
boot();
