import { build } from 'esbuild'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const { outputFiles } = await build({
  entryPoints: ['src/cast.js'],
  bundle: true,
  write: false,
  format: 'iife',
  globalName: 'Intro',
})
const env = {}
runInNewContext(outputFiles[0].text, env)
const works = JSON.parse(fs.readFileSync('data/works.json', 'utf8'))
let cases = 0
for (const art of works.filter((w) => w.mount === 'print')) {
  for (const models of works.filter((w) => w.mount === 'figure')) {
    for (const yaw of [0, 1.19]) {
      const saved = { print: art, figure: models }
      const memory = {
        poses: { [models.id]: { yaw, mesh: true } },
        selection: { art: models.id },
        mounts: { print: art.id, figure: models.id },
      }
      const initial = JSON.stringify(memory)
      const deck = {}
      const { casting } = env.Intro
      const film = casting(
        {
          replace(w, shot, a, mesh) {
            deck[w.mount] = w.title
            if (w.mount === 'figure') Object.assign(deck, { yaw: a, mesh })
          },
        },
        (k) => saved[k],
        memory,
      )
      for (const finish of ['skip', 'blend', 'complete']) {
        film.start()
        const original = { print: 'Scarf', figure: 'Ayu', yaw: 0, mesh: false }
        const restored = {
          print: art.title,
          figure: models.title,
          yaw,
          mesh: false,
        }
        assert.deepEqual(deck, original)
        assert.equal(
          film.different,
          art.title !== 'Scarf' || models.title !== 'Ayu' || !!yaw,
        )
        if (finish !== 'skip') {
          film.showOriginal(false)
          assert.deepEqual(deck, restored)
          film.showOriginal(true)
          assert.deepEqual(deck, original)
        }
        if (finish === 'complete') film.showOriginal(false)
        film.end()
        assert.deepEqual(deck, restored)
        assert.equal(JSON.stringify(memory), initial)
        assert.equal(film.different, false)
        cases++
      }
    }
  }
}
console.log(
  'Scarf to Ayu, pullback, skip and replay checked across ' + cases + ' cases.',
)
