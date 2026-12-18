// Optional rebuild. Supply the local Three.js r170 ESM release as the argument.
// The checked-in browser bundle keeps normal builds offline.
import { build } from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
const module = path.resolve(
  process.argv[2] ?? 'node_modules/three/build/three.module.js',
)
const code = fs
  .readdirSync('src')
  .filter((f) => f.endsWith('.js'))
  .map((f) => fs.readFileSync('src/' + f, 'utf8'))
  .join('\n')
const names = [
  ...new Set([
    'REVISION',
    ...Array.from(
      code.matchAll(/\b(?:THREE|T)\??\.([A-Za-z_$][\w$]*)/g),
      (m) => m[1],
    ),
  ]),
].sort()
const { outputFiles } = await build({
  stdin: {
    contents: 'export {' + names.join(',') + '} from ' + JSON.stringify(module),
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'iife',
  globalName: 'THREE',
  minify: true,
  treeShaking: true,
  legalComments: 'inline',
  banner: {
    js:
      '/* Three.js r170, selected exports\n' +
      fs.readFileSync('vendor/three/LICENSE-three.txt', 'utf8') +
      '\n*/',
  },
  write: false,
})
const js = outputFiles[0].text
const runtime = Function(js + '; return THREE')()
if (runtime.REVISION !== '170' || names.some((k) => runtime[k] === undefined))
  throw Error('Expected Three.js r170')
fs.writeFileSync('vendor/three/three.r170.min.js', js)
