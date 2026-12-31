import { paint, random, mark } from './kit.js'

// A single continuous grain field with growth lines that bend around knots.
export function timber() {
  return paint(2048, 1536, (c, w, h) => {
    const rnd = random(),
      data = c.createImageData(w, h),
      a = data.data
    for (let y = 0; y < h; y++) {
      const board = Math.floor(y / 192),
        q = y % 192
      const bias = Math.sin(board * 157) * 6 + (q === 0 ? -37 : q === 1 ? 10 : 0)
      for (let x = 0; x < w; x++) {
        const u = x / 105 + board * 39,
          v = y * 0.047
        const knot = Math.sin(u * 0.44 + v * 0.16) * 2.3 + Math.sin(u * 0.16 - v * 0.38) * 7
        const f = y + knot + Math.sin(v * 1.3 + Math.sin(u * 0.35)) * 3
        const r =
          (rnd() - 0.5) * 13 +
          Math.sin(f * 0.69) * 1.5 +
          Math.sin(f * 1.48) * 2 +
          Math.sin(f * 0.18 + u * 0.3) * 4 +
          Math.sin(f * 0.045) * 5 -
          9 * Math.pow(Math.max(0, Math.cos(f * 0.215 + u * 0.13)), 15) +
          bias
        const i = 4 * (x + y * w)
        a[i] = 193 + r
        a[i + 1] = 128 + r * 0.95
        a[i + 2] = 79 + r * 0.84
        a[i + 3] = 255
      }
    }
    c.putImageData(data, 0, 0)
    for (let i = 0; i < 5600; i++) {
      c.fillStyle = rnd() > 0.4 ? '#6025141b' : '#ffebbe28'
      c.fillRect(rnd() * w, rnd() * h, rnd() * 83, 0.24 + rnd() * 0.66)
    }
  })
}
export function grid() {
  return paint(1440, 1080, (c, w, h) => {
    c.fillStyle = '#38645b'
    c.fillRect(0, 0, w, h)
    const rnd = random()
    for (let i = 0; i < 35000; i++) {
      c.fillStyle = i % 2 ? '#15343522' : '#eefac711'
      c.fillRect(rnd() * w, rnd() * h, 1, 2)
    }
    c.translate(48, 36)
    for (let i = 0; i <= 64; i++) {
      for (let dir = 0; dir < 2; dir++) {
        if (dir && i > 48) continue
        c.fillStyle = i % 4 ? '#e3f3d338' : '#f8ffcd78'
        if (dir) c.fillRect(0, i * 21, 1344, i % 4 ? 1 : 1.7)
        else c.fillRect(i * 21, 0, i % 4 ? 1 : 1.7, 1008)
        if (i % 4 === 0) {
          mark(c, String(i / 2), dir ? -28 : i * 21 - 6, dir ? i * 21 + 6 : -9, 14, '#d8ddb3')
          if (i > 0)
            mark(c, String(i / 2), dir ? 1357 : i * 21 - 6, dir ? i * 21 + 5 : 1031, 14, '#d8ddb3')
        }
      }
    }
    c.strokeStyle = '#eff8d75e'
    c.lineWidth = 1.2
    c.strokeRect(0, 0, 1344, 1008)
    for (const deg of [30, 45, 60]) {
      c.beginPath()
      c.moveTo(0, 1008)
      c.lineTo(1344, 1008 - 1344 * Math.tan((deg * Math.PI) / 180))
      c.stroke()
    }
    for (let i = 1; i <= 5; i++) {
      c.beginPath()
      c.arc(168, 840, 21 * i, 0, Math.PI * 2)
      c.stroke()
    }
    c.fillStyle = '#38645b'
    c.fillRect(1143, 946, 196, 54)
    mark(c, 'A3', 1157, 987, 40, '#e4e3bc')
    mark(c, 'CUTTING MAT', 1217, 974, 16, '#e4e3bc')
    mark(c, '450 × 300 mm', 1217, 992, 12, '#e4e3bc')
  })
}
export function turntable() {
  return paint(1024, 1024, (c) => {
    c.translate(512, 512)
    c.fillStyle = '#f9e6c2'
    c.fillRect(-512, -512, 1024, 1024)
    c.strokeStyle = '#77695a'
    c.lineWidth = 2
    for (let i = 0; i < 180; i++) {
      c.fillStyle = i % 45 ? '#847969' : '#e35821'
      c.fillRect(-1.5, -492, i % 45 ? 3 : 7, i % 5 ? 12 : 28)
      if (i % 15 === 0) mark(c, i * 2 + '°', -12, -434, 16, '#73675b')
      c.rotate(Math.PI / 90)
    }
    for (const r of [396, 500]) {
      c.beginPath()
      c.arc(0, 0, r, 0, Math.PI * 2)
      c.stroke()
    }
    c.fillStyle = '#d64a28'
    c.beginPath()
    c.moveTo(-22, 385)
    c.lineTo(22, 385)
    c.lineTo(0, 351)
    c.fill()
  })
}
export function desktop(projects) {
  return paint(900, 500, (c, w, h) => {
    const rnd = random()
    c.fillStyle = '#5ba8c8'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 40; i++) {
      c.fillStyle = i % 2 ? '#fff3cc' : '#d4f4e9'
      const y = 30 + Math.floor(rnd() * 18) * 12,
        x = rnd() * w
      c.fillRect(x, y, 57 + rnd() * 90, 14)
      c.fillRect(x + 16, y - 16, rnd() * 60, 16)
    }
    for (let l = 0; l < 4; l++) {
      c.fillStyle = ['#859aa4', '#4e9086', '#7ca64e', '#355645'][l]
      for (let x = 0; x < w; x += 10) {
        let y = 265 + l * 47 + Math.sin(x * 0.011 + l) * 46 + Math.cos(x * 0.017) * 32 + rnd() * 15
        c.fillRect(x, Math.floor(y / 9) * 9, 11, h)
      }
    }
    c.fillStyle = '#18313d'
    c.fillRect(224, 85, 539, 336)
    c.fillStyle = '#fff1cd'
    c.fillRect(224, 85, 539, 45)
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ['#ec6a3d', '#eea731', '#65b168'][i]
      c.fillRect(241 + i * 26, 99, 16, 16)
    }
    mark(c, 'abe / projects', 391, 118, 27)
    const rows = [
      '> ls projects',
      ...projects.slice(0, 5).map((p, i) => '  0' + (i + 1) + '  ' + p.title),
    ]
    rows.forEach((s, i) => mark(c, s, 254, 178 + i * 40, 29, i ? '#fff7db' : '#80f2ad'))
    for (let i = 0; i < 3; i++) {
      const y = 48 + 140 * i
      c.fillStyle = '#153245'
      c.fillRect(49, y + 12, 90, 61)
      c.fillStyle = '#ffc660'
      c.fillRect(54, y, 40, 17)
      c.fillRect(54, y + 12, 80, 55)
      c.fillStyle = '#ffedb1'
      c.fillRect(54, y + 23, 80, 8)
      mark(c, ['Files', 'Dev', 'Builds'][i], 54, y + 102, 23, '#fff')
    }
    c.fillStyle = '#ffebbd'
    c.fillRect(0, 465, w, 35)
    mark(c, '✦  START', 18, 490, 22)
  })
}
