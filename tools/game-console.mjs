import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { createGameControls } from '../src/console/controls.mjs'
import { rbertStudy, routeMarkup } from '../src/console/rbert.mjs'

// Two independent hosts, no document, renderer, storage or Drifting data.
const games = [
  { id: 'first', shots: ['x', 'y'] },
  { id: 'last', shots: [] },
]
function host(data) {
  const state = { id: data[0]?.id, shot: 0 }
  const commands = []
  const controls = createGameControls({
    games: data,
    current: () => state,
    select(game, direction) {
      state.id = game.id
      state.shot = 0
      state.direction = direction
    },
    showShot(i) { state.shot = i },
    enlarge(src) { state.image = src },
    feedback(action) { commands.push(action) },
  })
  const press = (key, options) => {
    let prevented = false
    const handled = controls.key({ key, ...options, preventDefault() { prevented = true } })
    assert.equal(handled, prevented)
    return handled
  }
  return { state, controls, commands, press }
}
const one = host(games)
const two = host([...games].reverse())
assert.equal(one.controls.send('backward'), true)
assert.equal(one.state.shot, 1)
one.controls.send('view')
assert.equal(one.state.image, 'y')
assert.ok(one.press('ArrowDown'))
assert.equal(one.state.shot, 0)
assert.ok(one.press('B'))
assert.equal(one.state.id, 'last')
assert.equal(one.state.direction, -1)
assert.equal(one.controls.send('view'), false)
assert.equal(one.press('ArrowUp'), false)
assert.ok(one.press('a'))
assert.equal(one.state.id, 'first')
assert.equal(one.state.direction, 1)
assert.deepEqual(one.commands, ['backward', 'forward', 'prev', 'next'])
assert.deepEqual(two.state, { id: 'last', shot: 0 })
assert.ok(two.press('ArrowLeft'))
assert.ok(two.press('ArrowRight'))
assert.equal(two.state.id, 'last')
for (const option of ['ctrlKey', 'metaKey', 'altKey', 'isComposing', 'defaultPrevented'])
  assert.equal(one.press('a', { [option]: true }), false)
assert.equal(one.press('b', { target: { isContentEditable: true } }), false)
assert.equal(one.press('a', { target: { closest: () => true } }), false)
assert.equal(one.press('Escape'), false)
assert.equal(host([]).controls.send('next'), false)
assert.equal(host([games[0]]).controls.send('prev'), false)
one.state.id = 'missing'
assert.equal(one.controls.send('next'), false)

const works = JSON.parse(readFileSync('data/works.json', 'utf8'))
const subject = works.find(game => game.id === rbertStudy.id)
const source = subject.shots[rbertStudy.shot]
assert.equal(source, 'art/rbert2.jpeg', 'Check the overlay coordinates if the tutorial image changes')
assert.ok(existsSync(source))
assert.equal(rbertStudy.steps.length, 3)
assert.doesNotMatch(routeMarkup(0), /returnLine|If you miss/)
assert.match(routeMarkup(1), /If you miss/)
assert.doesNotMatch(routeMarkup(1), /returnLine/)
assert.match(routeMarkup(2), /returnLine/)
assert.equal(routeMarkup(), routeMarkup(2))
console.log('Game controls checked in two independent hosts. Tutorial image and route stages verified.')
