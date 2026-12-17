import works from '../data/works.json'
import profile from '../data/profile.json'
export const groups = {
  art: 'Art',
  models: '3D',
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
  function listing(k) {
    if (k === 'contact')
      return (
        '<div class="social">' +
        external(email, 'mailto:' + email) +
        contact.map((c) => external(...c)).join('') +
        '</div>'
      )
    if (k === 'credentials')
      return (
        '<details><summary>Browse ' +
        profile.credentials.length +
        ' certificates, badges and activities</summary>' +
        profile.credentials
          .map(
            (c) =>
              '<details><summary>' +
              esc(c.title) +
              '</summary><small>' +
              esc(c.type) +
              ' ' +
              esc(c.year) +
              '</small><p>' +
              esc(c.description) +
              '</p>' +
              (c.link
                ? external(
                    c.link.includes('credly')
                      ? 'Badge criteria'
                      : 'View record',
                    c.link,
                  )
                : '') +
              (c.image
                ? '<img draggable="false" loading="lazy" src="' +
                  asset(c.image) +
                  '" alt="' +
                  esc(c.title) +
                  '">'
                : '') +
              '</details>',
          )
          .join('') +
        '</details>'
      )
    return works
      .filter((a) => a.section === k)
      .map((a) => {
        const href = (inline ? '' : 'index.html') + '#' + a.id
        return (
          '<details><summary>' +
          (a.image || a.shots?.length
            ? '<img draggable="false" alt="" loading="lazy" src="' +
              asset(a.image || a.shots[0]) +
              '">'
            : '') +
          '<span>' +
          esc(a.title) +
          '</span><small>' +
          esc(a.medium) +
          (a.year ? ' · ' + a.year : '') +
          '</small></summary><p>' +
          esc(a.note) +
          '</p><div class="social">' +
          (k !== 'other'
            ? '<a href="' + href + '">View on the boat ' + arrow + '</a>'
            : '') +
          (a.link
            ? external(
                a.link.includes('github') ? 'Repository' : 'Project page',
                a.link,
              )
            : '') +
          '</div>' +
          (a.image
            ? '<img draggable="false" class="original ' +
              (a.medium === 'Pixel art' ? 'pixel' : '') +
              '" alt="' +
              esc(a.title) +
              '" src="' +
              asset(a.image) +
              '" loading="lazy">'
            : '') +
          (a.shots || [])
            .map(
              (path) =>
                '<img draggable="false" class="original" alt="' +
                esc(a.title) +
                ' gameplay" src="' +
                asset(path) +
                '" loading="lazy">',
            )
            .join('') +
          '</details>'
        )
      })
      .join('')
  }
  return (
    '<div class="indexTop"><a href="' +
    (inline ? '#' : 'index.html') +
    '">← Back to the boat</a><span>Sebastian Abe Santoso</span></div><h1>Work <i>index</i></h1><nav aria-label="Jump to">' +
    Object.entries(groups)
      .map(([k, v]) => '<a href="#section-' + k + '">' + v + '</a>')
      .join('') +
    '</nav>' +
    Object.entries(groups)
      .map(
        ([k, v]) =>
          '<section id="section-' +
          k +
          '"><h2>' +
          v +
          '</h2><div>' +
          listing(k) +
          '</div></section>',
      )
      .join('')
  )
}
