import assert from 'node:assert/strict'
import { gpuTimer } from '../src/meter.mjs'
import { busiestEngine } from './gpu-counter.mjs'

const key = (pid, adapter, engine) =>
  String.raw`"\\PC\GPU Engine(pid_${pid}_luid_0x00000000_0x0000000${adapter}_phys_0_eng_${engine}_engtype_3D)\Utilization Percentage"`
const keys = [
  '"(PDH-TSV 4.0)"',
  key(10, 0, 0),
  key(20, 0, 0),
  key(30, 0, 1),
  key(40, 1, 0),
]
function fixture(values, delimiter = '\t') {
  return [
    keys.join(delimiter),
    ['"now"', ...values.map((v) => '"' + v + '"')].join(delimiter),
  ].join('\r\n')
}
assert.equal(busiestEngine(fixture([14, 22, 20, 30])), 36)
assert.equal(busiestEngine(fixture([1, '8,1', '11,5', 3], ',')), 11.5)
assert.equal(busiestEngine(fixture([68, 42, 21, 30])), 100)
assert.equal(busiestEngine(fixture([0, 0, 0, 0])), 0)
assert.equal(busiestEngine('counter not found'), null)
assert.equal(busiestEngine(fixture(['', '-1', '???', ''])), null)

let disjoint = false,
  available = false,
  allocated = 0,
  deleted = 0,
  reads = 0
const ext = {
  TIME_ELAPSED_EXT: 11,
  GPU_DISJOINT_EXT: 12,
  QUERY_COUNTER_BITS_EXT: 13,
}
const gl = {
  QUERY_RESULT_AVAILABLE: 14,
  QUERY_RESULT: 15,
  isContextLost: () => false,
  getExtension: () => ext,
  getQuery: () => 64,
  getParameter: (key) => key === ext.GPU_DISJOINT_EXT && disjoint,
  createQuery: () => ({ id: ++allocated }),
  beginQuery() {},
  endQuery() {},
  deleteQuery: () => deleted++,
  getQueryParameter(q, key) {
    if (key === 14) return available
    assert(available && !disjoint)
    reads++
    return q.id * 1e6
  },
}
assert.equal(gpuTimer({ getExtension: () => null }), null)
assert.equal(gpuTimer({ ...gl, getQuery: () => 0 }), null)
const timer = gpuTimer(gl)
for (let now = 0; now < 1200; now += 10) {
  timer.begin(now)
  timer.end()
}
assert.equal(allocated, 6)
assert.equal(timer.read(), null)
assert.equal(reads, 0)
available = true
assert.equal(timer.read(), 3.5)
timer.begin(1300)
timer.end()
disjoint = true
assert.equal(timer.read(), null)
assert.equal(reads, 6)
assert.equal(allocated, deleted)
timer.begin(1600)
timer.end()
timer.dispose()
assert.equal(allocated, deleted)
console.log(
  'GPU engine aggregation, delayed queries, clock resets and cleanup passed.',
)
