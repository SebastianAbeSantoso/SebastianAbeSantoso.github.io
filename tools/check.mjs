import fs from 'node:fs'
import assert from 'node:assert/strict'
const read = (p) => fs.readFileSync(p, 'utf8')
const index = read('work.html'),
  data = JSON.parse(read('data/works.json'))
// The optional UI script must leave a complete no-JS index on disk.
assert(index.includes('<script src="list.js"></script>'))
assert(index.includes('<a href="index.html"'))
assert(index.includes('<a href="#section-art">'))
assert(fs.existsSync('list.js'))
assert(!read('boat/index.html').split('<noscript')[0].includes('<a '))
assert.equal(data.length, new Set(data.map((w) => w.id)).size)
const exists = (p) => assert.ok(fs.existsSync(p), p)
for (const w of data) {
  if (w.image) exists(w.image)
  for (const path of w.shots || []) exists(path)
  if (w.section !== 'other')
    assert.ok(index.includes('index.html#' + w.id), w.id)
  if (w.link) assert.equal(new URL(w.link).protocol, 'https:')
}
for (const p of JSON.parse(read('data/profile.json')).credentials)
  if (p.image) exists(p.image)
for (const p of [
  'art/wide.webp',
  'art/tall.webp',
  'art/eyes.webp',
  'art/weave.png',
  'art/mochi.bin',
  'art/figurine.bin',
  'art/mochi.json',
  'art/figurine.json',
  'app.js',
  'styles.css',
  'vendor/three/three.r170.min.js',
])
  exists(p)
// Avoid putting the model exports back in the initial script.
assert(
  fs.statSync('app.js').size < 180000,
  'Check the app.js bundle for embedded models',
)
console.log('All ' + data.length + ' works checked.')
const folio = JSON.parse(read('data/folio.json'))
const byId = new Map(data.map((w) => [w.id, w]))
const categories = ['games', 'art', 'software']
const catalog = categories.flatMap((key) => folio[key])
assert.equal(catalog.length, new Set(catalog).size)
assert.deepEqual(
  catalog.slice().sort(),
  data
    .filter((w) => w.section !== 'other')
    .map((w) => w.id)
    .sort(),
)
assert.equal(new Set(folio.selected).size, folio.selected.length)
const featured = folio.selected.slice(0, 3)
for (const key of ['art', 'games', 'software'])
  assert.equal(featured.filter((id) => folio[key].includes(id)).length, 1)
assert(index.includes('aria-controls="selected-more"'))
assert(index.includes('id="selected-more" hidden'))
for (const key of categories) {
  assert(folio.selected.some((id) => folio[key].includes(id)))
  for (const id of folio[key]) {
    const w = byId.get(id)
    assert.equal(w.section, key)
    assert(folio.labels[id]?.[0] && folio.labels[id][1])
    if (!w.image && !w.shots?.length) assert(folio.studies[id])
    else assert(folio.labels[id][2])
  }
}
for (const id of folio.selected) assert(catalog.includes(id))
assert.equal(folio.labels.project02[0], 'Level designer')
assert.equal(byId.get('project02').medium, 'Level designer · Wasaka Games')
assert(!index.toLowerCase().includes('level designer &amp; artist'))
assert(!index.includes('src="app.js"') && !index.includes('three.r170.min.js'))
assert(!read('app.js').includes('contactSheet'))
assert(index.includes('href="folio.css"'))
assert(index.includes('id="section-contact"'))
assert(index.includes('id="section-credentials"'))
console.log(
  'Discipline coverage, selection, role credits and separate index verified.',
)
for (const id of catalog) {
  assert.equal(
    index.split('data-work="' + id + '"').length - 1,
    1,
    id + ' must appear once',
  )
}
for (const [id, label] of [
  ['project01', 'GAMESEED 2025 · Student top 10'],
  ['project02', 'GIMERSIA Inspire 2025 · Top 40'],
  ['project04', 'PIDI 4.0 × DIGDAYA 2026 · National top 480'],
]) {
  assert.equal(folio.labels[id][3], label)
  const row = index.split('data-work="' + id + '"')[1].split('</summary>')[0]
  assert(row.includes(label))
  assert.equal(index.split(label).length, 2)
}
for (const item of Object.values(folio.evidence)) exists(item.image)
const archive = index
  .split('id="section-credentials"')[1]
  .split('id="section-contact"')[0]
assert(!/GAMESEED|GIMERSIA|PIDI 4|DIGDAYA|COMPFEST|BytesFest/i.test(archive))
assert(
  index
    .split('data-work="project10"')[1]
    .split('</details>')[0]
    .includes(folio.evidence.project10.image),
)
console.log(
  'Project placements, unique entries and certificate ownership checked.',
)
const home = read('boat/index.html')
assert(!/data-to="#models"|>3D<|#section-models/.test(index + home))
assert.equal(data.filter((w) => w.mount === 'figure').length, 2)
assert.deepEqual(
  folio.art,
  data.filter((w) => w.section === 'art').map((w) => w.id),
)
for (const w of data.filter((w) => w.section === 'art')) {
  assert(['figure', 'print'].includes(w.mount))
}
assert.equal((index.match(/class="cover"/g) || []).length, catalog.length)
for (const mode of ['gallery', 'list'])
  assert(index.includes('data-layout="' + mode + '"'))
for (const key of ['figurine', 'mochi']) {
  exists('art/' + key + '-mesh.png')
  assert(index.includes('art/' + key + '-mesh.png'))
}
assert(
  !read('app.js').includes('SAMPLE ORDER'),
  'Keep index artwork off the lake',
)
console.log(
  'Gallery, list, art mounts and standalone category coverage checked.',
)

const credentials = JSON.parse(read('data/profile.json')).credentials
const highlighted = credentials.filter((c) => c.highlight)
assert.equal(
  new Set(highlighted.map((c) => c.highlight)).size,
  highlighted.length,
)
assert.equal(new Set(credentials.map((c) => c.title)).size, credentials.length)
for (const c of credentials) {
  assert.notEqual(
    !!c.highlight,
    !!c.archive,
    c.title + ' must have a single home',
  )
  if (/webinar/i.test(c.title)) assert.ok(c.archive)
  if (/CERTIFICATION|DIGITAL BADGE/.test(c.type)) assert.ok(c.highlight)
}
assert.equal((index.match(/class="record"/g) || []).length, credentials.length)
const lead = highlighted.find((c) => c.highlight === 1)
const certificate = index
  .split('<article class="record">')[1]
  .split('</article>')[0]
assert(certificate.includes(lead.image) && certificate.includes(lead.link))
assert.equal((index.match(/<article class="record">/g) || []).length, 1)
assert.equal(
  (index.match(/<details class="record">/g) || []).length,
  highlighted.length - 1,
)
const topicCount = new Set(
  credentials.filter((c) => c.archive).map((c) => c.archive),
).size
assert.equal((index.match(/aria-controls="topic-/g) || []).length, topicCount)
assert.equal(
  (index.match(/<details class="archiveGroup"/g) || []).length,
  topicCount,
)
assert(!byId.has('project12'))
assert(!/pkm 2024/i.test(index + read('app.js')))
assert(byId.has('project13') && byId.has('project16'))
console.log('Record grouping and additional work checked.')
