// The left leaf holds a detail and five sampled colors. The right leaf
// fits the complete artwork without changing its aspect ratio.
export const paperStyle = {
  paper: '#fff4db', ink: '#382f2a', rule: '#826246', tape: '#ce985d',
  cover: '#a03123', ribbon: '#26716f', titleFont: 'Georgia, serif', textFont: 'sans-serif',
}

function palette(image) {
  const sample = document.createElement('canvas')
  sample.width = sample.height = 24
  const ctx = sample.getContext('2d')
  ctx.drawImage(image, 0, 0, 24, 24)
  const data = ctx.getImageData(0, 0, 24, 24).data
  const pixels = []
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue
    const [r,g,b] = data.subarray(i, i + 3)
    pixels.push({ value: 0.2126*r + 0.7152*g + 0.0722*b, color: `rgb(${r},${g},${b})` })
  }
  pixels.sort((a, b) => a.value - b.value)
  return [0.025, 0.23, 0.5, 0.78, 0.96].map(q =>
    pixels[Math.floor(q * pixels.length)]?.color || '#998577')
}

export function paintSpread({ left, right, image, entry, index, total, style, failed }) {
  const { paper, ink, rule, tape, titleFont, textFont } = style
  const number = String(index + 1).padStart(2, '0')
  const w = 800, h = 960
  for (const c of [left, right]) {
    c.save()
    c.scale(c.canvas.width / w, c.canvas.height / h)
    c.fillStyle = paper
    c.fillRect(0, 0, w, h)
    c.imageSmoothingEnabled = !entry.pixel
    c.imageSmoothingQuality = 'high'
  }
  const c = left
  c.fillStyle = rule
  c.globalAlpha = 0.13
  for (let y = 27; y < h; y += 29)
    for (let x = 21; x < w; x += 29) c.fillRect(x, y, 3, 3)
  c.globalAlpha = 1
  c.fillStyle = ink
  c.font = 'italic 88px ' + titleFont
  c.fillText(entry.title, 80, 134, 630)
  c.fillStyle = rule
  c.font = '500 26px ' + textFont
  c.fillText(entry.medium || '', 83, 181, 580)
  c.save()
  c.translate(393, 482)
  c.rotate(-0.052)
  c.shadowColor = '#58381855'
  c.shadowBlur = 14
  c.shadowOffsetY = 8
  c.fillStyle = '#fffdf5'
  c.fillRect(-275, -228, 550, 465)
  c.shadowColor = 'transparent'
  if (image) {
    const sx = image.naturalWidth, sy = image.naturalHeight
    const scale = Math.min(sx / 504, sy / 411) * 0.54
    const sw = scale * 504, sh = scale * 411
    const [fx, fy] = entry.detail || [0.5, 0.43]
    c.drawImage(image, (sx - sw) * fx, (sy - sh) * fy, sw, sh, -252, -205, 504, 411)
    const width = Math.min(696, 850 * sx / sy)
    const height = width * sy / sx
    const x = (w - width) / 2 + 6, y = (h - height) / 2 - 4
    right.fillStyle = '#fffcf3'
    right.fillRect(x - 9, y - 9, width + 18, height + 18)
    right.drawImage(image, x, y, width, height)
    right.strokeStyle = '#745d4026'
    right.lineWidth = 2
    right.strokeRect(x - 10, y - 10, width + 20, height + 20)
  } else {
    right.textAlign = 'center'
    right.fillStyle = ink
    right.font = 'italic 62px ' + titleFont
    right.fillText(entry.title, w / 2, h / 2 - 10, 680)
    right.font = '30px ' + textFont
    right.fillText(failed ? 'Image unavailable' : 'Loading artwork…', w / 2, h / 2 + 50)
  }
  c.rotate(0.13)
  c.fillStyle = tape
  c.globalAlpha = 0.53
  c.fillRect(-103, -258, 205, 63)
  c.restore()
  if (image) {
    palette(image).forEach((color, i) => {
      c.fillStyle = color
      c.fillRect(124 + i * 108, 790, 99, 54)
    })
  }
  c.fillStyle = rule
  c.font = '500 23px ' + textFont
  c.fillText(number + '  /  ' + String(total).padStart(2, '0'), 123, 897)
  for (const page of [left, right]) {
    const edge = page === left ? w : 0
    const shade = page.createLinearGradient(edge, 0, page === left ? w - 110 : 110, 0)
    shade.addColorStop(0, '#482b1877')
    shade.addColorStop(0.12, '#482b1833')
    shade.addColorStop(0.48, '#482b180c')
    shade.addColorStop(1, '#482b1800')
    page.fillStyle = shade
    page.fillRect(0, 0, w, h)
    page.restore()
  }
}
