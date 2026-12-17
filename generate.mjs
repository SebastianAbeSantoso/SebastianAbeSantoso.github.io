import './tools/pack-models.mjs'
import { build } from 'esbuild'
import fs from 'node:fs'
await build({
  entryPoints: ['src/app.js'],
  bundle: true,
  minify: true,
  outfile: 'app.js',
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
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="format-detection" content="telephone=no,email=no,address=no,date=no"><title>Work index — Sebastian Abe Santoso</title><link rel="stylesheet" href="styles.css"></head><body class="list"><main class="paper">' +
    indexView() +
    '</main><script src="list.js"></script></body></html>',
)
fs.unlinkSync('.make-index.mjs')
