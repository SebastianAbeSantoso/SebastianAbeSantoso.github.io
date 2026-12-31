import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import {
  stages,
  variants,
  ticket,
  models,
  cases,
  rowAt,
  pathFor,
  parseRoute,
} from '../src/tech/case.mjs'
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
assert.equal(stages.length, 6)
assert(ids.includes('switch') && ids.includes('chapter'))
for (const [i, [, label]] of stages.entries()) {
  assert(html.includes('<option value="' + i + '">' + (i + 1) + '. ' + label + '</option>'))
}
assert.equal(html.match(/class="chapter"/g).length, cases.length * (stages.length - 1))
assert.equal(html.match(/class="pick"/g).length, cases.length)
assert(html.indexOf('<h1>Sebastian') < html.indexOf('class="study"'))
assert(!html.includes('d="undefined"'))
for (const [, path] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (path.startsWith('#')) assert(ids.includes(path.slice(1)), path)
  else if (!path.includes(':')) assert(existsSync(join('tech', path.split(/[?#]/)[0])), path)
}
assert(read('index.html').includes('href="tech/"'))
assert(read('boat/index.html').includes('data-to="../tech/"'))
assert.deepEqual(
  cases.map((c) => c.slug),
  ['nyatet', 'lola-pos', 'banjarmasin', 'daily-grind', 'match'],
)
for (const name of ['', '#projects', '#contact', '#credentials', '#missing'])
  assert.equal(parseRoute(name), null)
for (const [i, alias] of ['#problem', '#design', '#order', '#tradeoffs', '#outcome'].entries())
  assert.deepEqual(parseRoute(alias), { project: cases[0], stage: i + 1 })
for (const c of cases) {
  const { id, slug } = c
  assert(html.includes('class="pick" href="#' + slug + '"'))
  assert(html.includes('<option value="' + slug + '">'))
  const article = html.split('data-case="' + slug + '">')[1].split('</article>')[0]
  let offset = -1
  for (const [i] of stages.entries()) {
    const path = pathFor(c, i)
    const here = article.indexOf('id="' + path.slice(1) + '"')
    assert(here > offset, path)
    offset = here
    assert.deepEqual(parseRoute(path), { project: c, stage: i })
    if (i > 0 && i !== 3 && slug !== 'nyatet') assert.equal(c.panel[i - 1].length, 3)
  }
  assert.equal(c.options.length, 4)
  assert.equal(c.samples.length, c.options.length)
  assert.equal(new Set(c.samples.map((s) => s[1])).size, c.samples.length)
  for (const [i, sample] of c.samples.entries()) {
    assert.equal(sample.length, 4)
    assert(sample.every((s) => typeof s === 'string' && s.length > 0))
    assert(article.includes('name="' + slug + '-choice" value="' + i + '"'))
  }
  assert(article.includes('class="preview"') || article.includes('class="link preview"'))

  const project = works.find((w) => w.id === id)
  assert(article.includes(project.link), id)
  assert(!/coursework/i.test(project.medium))
}
assert(!html.includes('Asteria') && !html.includes('/Read-em'))
assert(cases.find((c) => c.slug === 'daily-grind').samples[3][3].includes('598,200'))
assert(cases.find((c) => c.slug === 'match').samples[3][3] === 'Heal')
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
  'Project directory, 30 chapter links, legacy URLs, 20 examples and generated files checked.',
)
