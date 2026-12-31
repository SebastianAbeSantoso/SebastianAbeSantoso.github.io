import { graphic } from './covers.js'
import folio from '../data/folio.json'
import works from '../data/works.json'
import profile from '../data/profile.json'
export const groups = {
  art: 'Art',
  games: 'Games',
  software: 'Software',
  other: 'Other work',
  credentials: 'Credentials',
  contact: 'Contact',
}
export const email = 'sebastian.abe.santoso@gmail.com'
export const contact = [
  ['GitHub', 'https://github.com/SebastianAbeSantoso'],
  ['Instagram', 'https://www.instagram.com/icantdecidemyusn/'],
  ['LinkedIn', 'https://www.linkedin.com/in/sebastian-abe-santoso/'],
]
export const arrow =
  '<svg class="arrow" aria-hidden="true" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.55"><path d="M3 15 15 3M3 3h12v12"/></svg>'
export const esc = (s) =>
  String(s || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('"', '&quot;')
export const external = (name, url, interactive = false) => {
  const label = esc(name) + arrow
  return interactive
    ? `<button type="button" role="link" data-to="${esc(url)}">${label}</button>`
    : `<a target="_blank" rel="noopener" href="${esc(url)}">${label}</a>`
}
export function indexView(asset = (p) => p, inline = false) {
  const boat = `<svg viewBox="0 0 62 46" class="fold" aria-hidden="true"><path d="M2 17 57 11 42 32 17 34Z M15 15 29 3 44 12 M2 17 29 24 57 11 M17 34 29 24 42 32 M29 3V14 M6 40 48 37 M30 44 55 42"/><path d="M50 1q0 6-5 6 5 0 5 5 0-5 5-5-5 0-5-6" fill="currentColor" stroke="none"/></svg>`
  const closeMark =
    '<svg viewBox="0 0 24 24" class="plus" aria-hidden="true"><path d="M4 12h16M12 4v16"/></svg>'
  const left =
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M22 12H2m8-8-8 8 8 8"/></svg>'
  const right =
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12h20M14 4l8 8-8 8"/></svg>'
  const categories = {
    selected: 'Selected',
    art: groups.art,
    games: groups.games,
    software: groups.software,
  }
  const byId = new Map(works.map((w) => [w.id, w]))
  const meshes = {
    piece2: 'art/figurine-mesh.png',
    piece4: 'art/mochi-mesh.png',
  }
  const wave =
    '<svg class="wave" viewBox="0 0 76 6" preserveAspectRatio="none" aria-hidden="true"><path d="M1 3q4.6-4.8 9.2 0t9.2 0 9.2 0 9.2 0 9.2 0 9.2 0 9.2 0 9.2 0"/></svg>'
  const shelf = (title, id, inside) =>
    `<details class="drawer" id="section-${id}"><summary>${title} ${closeMark}</summary>${inside}</details>`
  function diagram(w) {
    const [kind, title, rows, base] = folio.studies[w.id]
    return `<span class="proof proof-${w.id}"><small>${esc(kind)}</small><strong>${esc(title)}</strong><span class="proofList">${rows.map(([a, b]) => `<span><b>${esc(a)}</b>${esc(b)}</span>`).join('')}</span><small>${esc(base)}</small></span>`
  }
  const home = inline ? '#' : 'index.html'
  function image(w, src, alt) {
    return `<img draggable="false" class="${w.medium === 'Pixel art' ? 'pixel' : ''} ${w.mount === 'figure' ? 'figurine' : ''}" alt="${esc(alt)}" src="${asset(src)}" loading="lazy">`
  }

  function cover(w) {
    let content
    if (meshes[w.id])
      content = `<span class="draft">${image({}, meshes[w.id], '')}</span><span class="rendered">${image(w, w.image, '')}</span>`
    else if (w.image) content = image(w, w.image, '')
    else if (w.shots.length)
      content = w.shots
        .slice(0, 2)
        .map((path) => image(w, path, ''))
        .join('')
    else content = graphic(w.id)
    return `<span class="cover" aria-hidden="true">${content}</span>`
  }
  function body(w) {
    const [, , alt] = folio.labels[w.id]
    const proof = folio.evidence[w.id]
    const stills =
      w.id === 'project02'
        ? [w.shots[1], w.shots[0], w.shots[2]]
        : w.shots || []
    const sources = [w.image, meshes[w.id], ...stills].filter(Boolean)
    const related = w.section === 'art'
    const descriptions =
      w.id === 'project02'
        ? [
            'The opening stair of green and unlit tiles in R*bert.',
            alt,
            'A branching R*bert level with a second character.',
          ]
        : [alt]
    const sample = (path, n) =>
      image(
        w,
        path,
        descriptions[n] ||
          w.title + (meshes[w.id] ? ' wireframe' : ' gameplay ' + (n + 1)),
      )
    const sourceLabel = w.link?.includes('github.com')
      ? 'Source code'
      : w.link?.includes('itch.io')
        ? 'Play on itch.io'
        : 'Project page'
    const note =
      !related || ['piece0', 'piece4'].includes(w.id)
        ? '<p>' + esc(w.note) + '</p>'
        : ''
    const context = folio.context[w.id] || w.medium
    const meta = related
      ? context
      : [context, w.year].filter(Boolean).join(' · ')
    return `<div class="folioBody">
   <div class="context">${esc(meta)}</div>
   ${note}
   <div class="samples ${meshes[w.id] ? 'paired' : ''} ${sources.length === 1 ? 'single' : ''}">
   ${sources.length ? sources.map(sample).join('') : diagram(w)}
   </div>
   ${proof ? `<details class="evidence"><summary>${esc(proof.name)}${closeMark}</summary>${image({}, proof.image, proof.name)}</details>` : ''}
   <div class="folioLinks">${w.link ? external(sourceLabel, w.link) : ''}<a href="${inline ? '' : home}#${w.id}">${w.mount === 'figure' ? 'Rotate model' : inline ? 'View on the boat' : 'View on the desk'}${arrow}</a></div></div>`
  }
  function row(id) {
    const w = byId.get(id),
      [role, brief, , placement] = folio.labels[id]
    const ribbon =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="7"/><path d="m7 14-2 8 6-3 1-3 2 4 5 2-2-8M12 5l1.1 2.8L16 9l-2.9 1L12 13l-1.1-3L8 9l2.9-1.2Z"/></svg>'
    return `<details class="entry" data-work="${w.id}" data-media="${w.mount || w.section}"><summary>
    ${cover(w)}
    <span class="entryTitle">${esc(w.title)}</span>
    <span class="role"><span class="discipline" aria-hidden="true">${groups[w.section]}</span><span class="credit">${esc(role)}</span></span>
    <span class="what">${esc(brief)}</span>
    ${placement ? `<span class="placement">${ribbon}${esc(placement)}</span>` : ''}
    <span class="goMark">${arrow}</span>
    </summary>${body(w)}</details>`
  }
  function records() {
    const picks = profile.credentials
      .filter((c) => c.highlight)
      .sort((a, b) => a.highlight - b.highlight)
    const archive = new Map()
    for (const c of profile.credentials) {
      if (!c.archive) continue
      if (!archive.has(c.archive)) archive.set(c.archive, [])
      const provider = {
        'CISCO NETWORKING ACADEMY': 'Cisco Networking Academy',
        DICODING: 'Dicoding',
        'DIGITAL TALENT SCHOLARSHIP': 'Digital Talent Scholarship',
      }[c.type]
      const meta = [provider, c.year && !c.title.includes(c.year) ? c.year : '']
        .filter(Boolean)
        .join(' · ')
      const link = c.link?.startsWith('https:')
        ? external(c.linkText || 'View link', c.link)
        : ''
      archive
        .get(c.archive)
        .push(
          `<li class="record"><span>${esc(c.title)}</span><small>${meta ? esc(meta) + ' · ' : ''}${esc(c.description)}</small>${link}</li>`,
        )
    }
    const feature = (c) => {
      const link = c.link?.startsWith('https:')
        ? external(
            c.link.includes('credly')
              ? 'Badge criteria'
              : c.type === 'MICROSOFT CERTIFICATION'
                ? 'Verify with Microsoft'
                : 'View certificate',
            c.link,
          )
        : ''
      // Give the first credential its own proof and verification link.
      if (c === picks[0]) {
        const parts = c.title.split(': ')
        const title = parts.length > 1 ? parts.slice(1).join(': ') : c.title
        const issuer = parts.length > 1 ? parts[0] : c.organization
        return `<article class="record">
          ${c.image ? image({}, c.image, c.title) : ''}
          <div class="certificateText">
            <h4><span>${esc(issuer)}</span>${esc(title)}</h4>
            <small>${esc(c.year && c.kind === 'Certification' ? 'Valid ' + c.year : c.detail || c.year)}</small>
            <p>${esc(c.description)}</p>
            ${link}
          </div>
        </article>`
      }
      return `<details class="record"><summary>
        <span class="recordTitle">${esc(c.title)}<small>${esc(c.organization)}</small></span>
        <span class="recordType">${esc(c.kind)}<small>${esc(c.detail)}</small></span>${closeMark}
      </summary>
      <div class="recordNotes">${c.year ? `<small>${esc(c.year)}</small>` : ''}<p>${esc(c.description)}</p>${link}${c.image ? image({}, c.image, c.title) : ''}</div></details>`
    }
    const moreCount = profile.credentials.length - picks.length
    return `<section class="background" id="section-credentials" aria-labelledby="backgroundTitle">
      <div class="recordSidebar">
        <h2 id="backgroundTitle" tabindex="-1">Credentials <i>&amp; activities</i></h2>
        <nav aria-label="Credential groups" class="recordSwitch">
        <a href="#section-credentials">Highlights<sup>${picks.length}</sup>${wave}</a>
        <a href="#section-archive">Other records<sup>${moreCount}</sup>${wave}</a>
        </nav>
      </div>
      <section id="highlights" class="picks" aria-label="Highlights">
        <h3>Highlights</h3>
        ${feature(picks[0])}
        <div class="recordList">${picks.slice(1).map(feature).join('')}</div>
      </section>
      <section id="section-archive" aria-label="Other training and activities">
        <h3>Other records</h3>
        <div class="topicIndex" role="group" aria-label="Choose a topic">
          ${Array.from(archive, ([title, items], i) => `<button type="button" aria-controls="topic-${i}"><span>${esc(title)}</span><span>${items.length}</span></button>`).join('')}
        </div>
        <div class="topicRecords">
          ${Array.from(archive, ([title, items], i) => `<details class="archiveGroup" id="topic-${i}"${i === 0 ? ' open' : ''}><summary><span>${esc(title)}<sup>${items.length}</sup></span>${closeMark}</summary><h4>${esc(title)}</h4><ul>${items.join('')}</ul></details>`).join('')}
        </div>
      </section>
    </section>`
  }
  const selected = `<div class="featured"></div>
    <button type="button" class="moreWork" aria-expanded="false" aria-controls="selected-more" hidden>
      <span></span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 7 6 6 6-6"/></svg>
    </button>
    <div id="selected-more" hidden></div>`
  const more = works
    .filter((w) => w.section === 'other')
    .map(
      (w) =>
        `<div class="extra"><small>${esc(w.year)}</small><h3>${esc(w.title)}</h3><p>${esc(w.note)}</p>${w.link ? external('See poster', w.link) : ''}</div>`,
    )
    .join('')
  return `<div class="folioBar"><a href="${home}" class="signature">${boat}<span>Sebastian<span class="surname"> Abe Santoso</span></span></a>
   <nav aria-label="Portfolio"><a href="${home}" class="toBoat">${left} <span><span>Back to the </span>${inline ? 'boat' : 'desk'}</span></a><a class="researchLink" href="#section-other">Posters &amp; research <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v14M4 11l6 6 6-6"/></svg></a><a href="#section-credentials">Credentials</a><a href="#section-contact">Contact <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M4 17h13V4"/></svg></a></nav></div>
 <div class="indexTools"><div class="folioTitle"><h1>Work <i>index</i></h1></div>
  <div class="folioHead">
   <nav class="folioTabs" aria-label="Work category">${Object.entries(
     categories,
   )
     .map(
       ([k, v]) =>
         `<a href="#section-${k}">${v}<sup>${folio[k].length}</sup>${wave}</a>`,
     )
     .join('')}</nav>
   <div class="views" role="group" aria-label="Layout">
     <button type="button" data-layout="gallery" title="Gallery" aria-label="Gallery view"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg><span>Gallery</span></button>
     <button type="button" data-layout="list" title="List" aria-label="List view"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/></svg><span>List</span></button>
   </div>
 </div></div>
 <div class="works">
    <div class="columnNames" aria-hidden="true"><span>Project</span><span>Role</span><span>Contribution</span></div>
    ${Object.entries(categories)
      .map(
        ([k, v]) =>
          `<section id="section-${k}" class="workGroup" aria-label="${v}" data-ids="${folio[k].join(' ')}"><h2>${v}</h2>${k === 'selected' ? selected : folio[k].map(row).join('')}</section>`,
      )
      .join('')}
 </div>
 <div class="otherWork">${records()}${shelf('Posters &amp; research', 'other', more)}</div>
 <dialog class="projectView" aria-labelledby="projectTitle">
   <div class="projectPaper">
     <div class="turnPage"><button class="dismiss" aria-label="Back to index">${left}Work index</button>
       <div><button data-step="-1" aria-label="Previous project">${left}</button><span class="folioNumber"></span><button data-step="1" aria-label="Next project">${right}</button></div>
     </div>
     <div class="projectContents" aria-live="polite"><div class="projectInfo"><div class="byline"></div><h2 id="projectTitle"></h2><div class="projectNote"></div></div><div class="spreadMedia"></div></div>
   </div>
 </dialog>
 <section class="correspondence" id="section-contact" tabindex="-1"><div><h2>Get in <i>touch</i></h2>${external(email, 'mailto:' + email)}</div><div class="folioLinks">${contact.map((c) => external(...c)).join('')}</div></section>
 <dialog class="folioZoom" aria-label="Full preview"><button type="button" class="leaveZoom" aria-label="Close preview">${closeMark}</button><div></div></dialog>`
}
