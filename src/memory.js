// Do not store work metadata, image data, or stale list indexes. Keys use stable work IDs.
import works from '../data/works.json'
const key = 'abe.drifting.boat.v1'
let raw
try {
  raw = JSON.parse(localStorage.getItem(key))
} catch {}
const data = {
  selection: {},
  mounts: {},
  shots: {},
  poses: {},
  night: raw?.night === true,
  motionOff: raw?.motionOff === true,
}
for (const work of works) {
  const id = work.id
  if (raw?.selection?.[work.section] === id) data.selection[work.section] = id
  if (work.shots?.length) {
    const n = raw?.shots?.[id]
    data.shots[id] =
      Number.isInteger(n) && n >= 0 && n < work.shots.length ? n : 0
  }
  // Older saves kept the figurine and print as two separate categories.
  if (work.mount) {
    const old = work.mount === 'figure' ? 'models' : 'art'
    const held = raw?.mounts?.[work.mount] ?? raw?.selection?.[old]
    const selected = raw?.selection?.art === id && raw?.mounts?.print !== id
    if (held === id || selected) data.mounts[work.mount] = id
  }
  if (work.mount === 'figure') {
    const pose = raw?.poses?.[id]
    data.poses[id] = {
      yaw: Number.isFinite(pose?.yaw) ? pose.yaw % (Math.PI * 2) : 0,
      mesh: pose?.mesh === true,
    }
  }
}
// The book can hold the render of a model without replacing the figure.
const savedPage = works.find(w => w.section === 'art' && w.id === raw?.mounts?.print)
if (savedPage) data.mounts.print = savedPage.id
export function asPage(w) {
  return w?.mount === 'figure' ? { ...w, mount: 'print', hasModel: true } : w
}
export function pageKey(w) {
  return w.mount === 'figure' || w.hasModel ? 'book/' + w.id : w.id
}
export const memory = data
export function save() {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {}
}
export function chosen(section) {
  const list = works.filter((w) => w.section === section)
  return list.find((w) => w.id === data.selection[section]) || list[0]
}
// A single Art collection can move between two physical props on the deck.
export function mounted(slot) {
  if (slot !== 'figure' && slot !== 'print') return chosen(slot)
  if (slot === 'print') {
    const art = works.filter(w => w.section === 'art')
    return asPage(art.find(w => w.id === data.mounts.print) || art[0])
  }
  const candidates = works.filter((w) => w.mount === slot)
  return candidates.find((w) => w.id === data.mounts[slot]) || candidates[0]
}
export function remember(work) {
  data.selection[work.section] = work.id
  if (work.mount) data.mounts[work.mount] = work.id
  save()
}
