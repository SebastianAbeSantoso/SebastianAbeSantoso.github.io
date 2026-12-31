// Fixed sample fixtures checked against the public Nyatet resolver at 14bc7f9.
// A choice represents a complete input containing the added variant, not chat memory.
export const stages = [
  ['nyatet', 'Nyatet'],
  ['problem', 'The problem'],
  ['design', 'The pipeline'],
  ['order', 'Try an order'],
  ['tradeoffs', 'Model choice'],
  ['outcome', 'The result'],
]
export const variants = [
  ['', 'Unspecified', ''],
  ['mentah', 'Uncooked', 'RSL-MTH'],
  ['goreng', 'Fried', 'RSL-GRG'],
  ['frozen', 'Frozen', 'RSL-FRZ'],
]
export const models = [
  ['Base', '118.80', '24.0', '0.8378', 5],
  ['Lite', '11.00', '21.6', '0.8365', 5],
  ['Distilled', '25.45', '2.4', '0.6917', 16],
]
// The three preparation rows occupy the same part of the LCD in 2D and in 3D.
export const rowTop = 51,
  rowHeight = 35
export function rowAt(y) {
  const row = Math.floor((y - rowTop) / rowHeight) + 1
  return row > 0 && row < variants.length ? row : 0
}
export function ticket(i) {
  const [variant, english, sku] = variants[i]
  return {
    variant,
    english,
    sku,
    message: ['Pesan resoles', variant, '50 biji'].filter(Boolean).join(' '),
    result: sku
      ? '50 × Risol ' + variant + ' · ' + sku
      : '50 pieces · Three matches. Ask which kind.',
  }
}
export const others = ['project06', 'project07', 'project10', 'project04', 'project01']
