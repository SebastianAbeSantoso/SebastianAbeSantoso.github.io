import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { stages, variants, ticket, models, others, rowAt } from '../src/tech/case.mjs'
import { build } from 'esbuild'
const read = (name) => readFileSync(name, 'utf8').replaceAll('\r\n', '\n')
const html = read('tech/index.html')
const works = JSON.parse(read('data/works.json'))
// Check the generated page against the data and view, not just its headings.
const {
  outputFiles: [bundle],
} = await build({
  entryPoints: ['src/tech/view.js'],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
})
const { page } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.contents).toString('base64')
)
assert.equal(html, page(), 'Rebuild the technical article')
const {
  outputFiles: [client],
} = await build({ entryPoints: ['src/tech/main.js'], write: false, bundle: true, minify: true })
assert.equal(read('tech/player.js'), client.text, 'Rebuild the printer')
const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
assert.equal(new Set(ids).size, ids.length)
for (const [id] of stages) assert(ids.includes(id), id)
assert.equal(stages.length, html.match(/class="chapter"/g).length + 1)
for (const [, path] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (path.startsWith('#')) assert(ids.includes(path.slice(1)), path)
  else if (!path.includes(':')) assert(existsSync(join('tech', path.split('#')[0])), path)
}
assert(read('index.html').includes('href="tech/"'))
assert(read('boat/index.html').includes('data-to="../tech/"'))
for (const id of ['project05', ...others]) {
  const project = works.find((w) => w.id === id)
  assert(html.includes(project.link), id)
  assert(!/coursework/i.test(project.medium))
}
assert(!html.includes('Asteria'))
assert.equal(variants.length, 4)
assert.deepEqual([20, 67, 102, 137, 200].map(rowAt), [0, 1, 2, 3, 0])
assert.deepEqual(
  variants.map((_, i) => ticket(i).sku),
  ['', 'RSL-MTH', 'RSL-GRG', 'RSL-FRZ'],
)
assert.equal(ticket(0).message, 'Pesan resoles 50 biji')
for (let i = 1; i < variants.length; i++) {
  const t = ticket(i)
  assert(t.message.includes(t.variant) && t.result.includes(t.sku) && t.result.includes('50'))
}
assert.deepEqual(
  models.map((m) => m[4]),
  [5, 5, 16],
)
assert(html.includes('participation') || html.includes('Participation'))
assert(html.includes('Badge criteria') && html.includes('Azure AI Engineer Associate'))
console.log(
  'Technical case study, alternate routes, project links, ticket fixtures and generated files checked.',
)
