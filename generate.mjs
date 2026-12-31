// Create the offline app only for the single-file export. The hosted
// boat links to work.html and never downloads the full index.
const portable = process.argv.includes('--portable')
if (!portable) await import('./tools/pack-models.mjs')
import { build } from 'esbuild'
import fs from 'node:fs'
const app = await build({
  entryPoints: ['src/app.js'],
  define: { __PORTABLE__: String(portable) },
  write: !portable,
  bundle: true,
  minify: true,
  outfile: 'app.js',
})
if (portable) {
  fs.writeFileSync(1, app.outputFiles[0].contents)
  process.exit(0)
}
await build({
  entryPoints: ['src/desk/main.js'],
  bundle: true,
  minify: true,
  outfile: 'desk.js',
})
await build({
  entryPoints: ['src/list.js'],
  bundle: true,
  minify: true,
  outfile: 'list.js',
})
await build({
  entryPoints: ['src/index-view.js'],
  platform: 'node',
  bundle: true,
  format: 'esm',
  outfile: '.make-index.mjs',
})
const { indexView } = await import('./.make-index.mjs')
fs.writeFileSync(
  'work.html',
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="format-detection" content="telephone=no,email=no,address=no,date=no"><meta name="description" content="Selected art, games and software by Sebastian Abe Santoso in Banjarmasin, Indonesia."><title>Work index — Sebastian Abe Santoso</title><link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="folio.css"></head><body class="list"><main class="paper">' +
    indexView() +
    '</main><script src="list.js"></script></body></html>',
)
fs.unlinkSync('.make-index.mjs')
// Keep the technical case study readable before WebGL starts or if scripts are blocked.
await build({
  entryPoints: ['src/tech/view.js'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: '.make-tech.mjs',
})
try {
  const { page } = await import('./.make-tech.mjs')
  fs.writeFileSync('tech/index.html', page())
} finally {
  fs.unlinkSync('.make-tech.mjs')
}
await build({
  entryPoints: ['src/tech/main.js'],
  bundle: true,
  minify: true,
  outfile: 'tech/player.js',
})
