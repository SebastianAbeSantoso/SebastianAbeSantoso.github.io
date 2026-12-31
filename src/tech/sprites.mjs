// Pixel marks shared by the directory and the device.
const paths = {
  nyatet: 'M5 2h8v2h2v8H9v2H7v2H5v-4H2V4h3Zm0 3v2h7V5Zm0 3v2h5V8Z',
  'lola-pos': 'M3 1h10v14h-2v-2H9v2H7v-2H5v2H3Zm2 3v1h6V4Zm0 3v1h6V7Zm0 3v1h3v-1Z',
  banjarmasin: 'M1 8h2V6h2V4h2V2h2v2h2v2h2v2h2v2h-2v4h-2v-4H9v4H7v-4H5v4H3v-4H1Zm4-1v1h6V7Z',
  'daily-grind': 'M4 3h8v1h2v2h1v3h-2v5H3V9H1V6h1V4h2Zm1 3v3h1V6ZM9 6v3h1V6Z',
  match: 'M11 1h4v4h-2v2h-2v2H9v2h2v2H8v-1H6v2H4v2H1v-3h2v-2h2V9H4V7H3V5h2v2h2V5h2V3h2Z',
}
export const symbols = (slug) =>
  `<svg class="pixel" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${paths[slug]}"/></svg>`
export const drawSymbol = (ctx, slug, x, y, scale) => {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.fill(new Path2D(paths[slug]), 'evenodd')
  ctx.restore()
}
