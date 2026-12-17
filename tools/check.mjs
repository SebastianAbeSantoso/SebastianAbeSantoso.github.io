import fs from 'node:fs'
import assert from 'node:assert/strict'
const read = (p) => fs.readFileSync(p, 'utf8')
const index = read('work.html'),
  data = JSON.parse(read('data/works.json'))
// The optional UI script must leave a complete no-JS index on disk.
assert(index.includes('<script src="list.js"></script>'))
assert(index.includes('<a href="index.html">'))
assert(index.includes('<a href="#section-art">'))
assert(fs.existsSync('list.js'))
assert(!read('index.html').split('<noscript')[0].includes('<a '))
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
  'art/eyes.png',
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
