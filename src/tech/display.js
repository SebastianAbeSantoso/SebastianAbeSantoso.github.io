import { drawSymbol } from './sprites.mjs'
import { stages, models, ticket, variants, rowTop, rowHeight } from './case.mjs'

// The LCD uses a 180 × 111 pixel scene. Each building sits on the same river line.
function riverside(ctx, t) {
  const ink = '#192c50',
    tile = '#fb6640',
    shade = '#b83634',
    wall = '#f9d597',
    light = '#fff3ca'
  const rect = (x, y, w, h, c) => {
    ctx.fillStyle = c
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }
  function line(x, y, X, Y, c) {
    const n = Math.max(Math.abs(X - x), Math.abs(Y - y))
    for (let i = 0; i <= n; i++) rect(x + ((X - x) * i) / n, y + ((Y - y) * i) / n, 1, 1, c)
  }
  const cloud = (x, y) => {
    for (const [a, b, w, h] of [
      [0, 7, 36, 3],
      [5, 4, 8, 5],
      [10, 1, 9, 8],
      [13, -1, 5, 3],
      [14, 4, 13, 5],
      [22, 6, 10, 3],
      [-4, 9, 10, 1],
    ])
      rect(x + a, y + b, w, h, light)
  }
  const roof = (x, y, w, h, color) => {
    for (let i = 0; i < h; i++) {
      const a = Math.floor((h - i) * 0.86)
      rect(x + a, y + i, w - 2 * a, 1, ink)
      if (i > 0) rect(x + a + 2, y + i, w - 2 * a - 4, 1, i % 4 === 0 ? shade : color)
      for (let j = 6; j < w - 2 * a - 4; j += 7)
        rect(x + a + j, y + i, 1, 1, i % 4 === 0 ? '#812535' : '#ffac55')
    }
    rect(x - 1, y + h, w + 2, 2, ink)
  }
  const sky = ctx.createLinearGradient(0, 0, 0, 76)
  sky.addColorStop(0, '#54c0f6')
  sky.addColorStop(1, '#b7efe7')
  rect(0, 0, 180, 111, sky)
  cloud(8 + (t % 210), 16)
  cloud(132 + (t % 216) * 0.32, 9)
  cloud(82, 30)
  rect(144, 22, 14, 20, '#ffe49e')
  rect(141, 25, 20, 14, '#ffe49e')
  for (let i = 0; i < 23; i++) {
    const h = 5 + ((i * 79) % 17)
    rect(8 * i, 65 - h, 7, h, '#7ab7c1')
    rect(8 * i + 1, 67 - h, 1, h - 2, '#bcdbd0')
  }
  for (const x of [0, 14, 34, 46, 119, 136, 164]) {
    rect(x, 60, 21, 17, x % 4 ? '#df9c7b' : '#ffce84')
    roof(x - 1, 55, 23, 6, '#dc5d46')
    rect(x + 5, 64, 6, 9, ink)
  }
  function tree(x, y) {
    line(x, y, x - 3, y - 27, ink)
    line(x + 1, y, x - 2, y - 27, '#995948')
    for (let k = -1; k <= 1; k += 2)
      for (let a = 0; a < 3; a++)
        for (let i = 0; i < 13; i++) {
          const dy = Math.round(0.1 * (i - 6) ** 2) + a * 3
          rect(x - 3 + k * (i - a * 2), y - 33 + dy, 2, 3, '#145658')
          rect(x - 3 + k * (i - a * 2), y - 33 + dy, 2, 1, a === 0 ? '#95c952' : '#31965a')
        }
  }
  tree(32, 73)
  tree(155, 69)
  for (const x of [12, 163]) {
    rect(x, 24, 2, 55, ink)
    rect(x - 5, 26, 12, 2, ink)
    rect(x - 4, 23, 2, 4, ink)
    rect(x + 4, 23, 2, 4, ink)
  }
  for (let x = 0; x < 180; x++) {
    const y = 24 + Math.sin(((x - 12) / 151) * Math.PI) * 12
    rect(x, y, 1, 1, ink)
    rect(x, y + 3 + Math.sin(x * 0.04) * 4, 1, 1, ink)
  }
  rect(0, 75, 180, 36, '#3194be')
  for (let i = 0; i < 165; i++) {
    const x = (i * 941 + Math.floor(Math.sin(t * 0.7 + i) * 3)) % 180
    rect(
      x,
      76 + ((i * 173) % 36),
      2 + ((i * 23) % 9),
      1,
      ['#7ad7e0', '#277aab', '#3281af', '#4ccace'][i % 4],
    )
  }
  // Timber shop, counter, striped awning and floorboards.
  rect(47, 40, 84, 43, ink)
  rect(49, 42, 80, 39, wall)
  roof(38, 23, 102, 19, tile)
  rect(53, 49, 72, 29, '#793c33')
  rect(56, 50, 66, 25, ink)
  for (let x = 57; x <= 116; x += 12) {
    rect(x, 52, 9, 20, '#307384')
    rect(x, 53, 2, 15, '#6ab2b0')
  }
  rect(47, 45, 87, 9, ink)
  for (let i = 0; i < 12; i++) {
    rect(48 + i * 7, 45, 7, 9, i % 2 ? tile : light)
    rect(49 + i * 7, 54, 5, 2, i % 2 ? shade : wall)
  }
  rect(54, 30, 70, 18, ink)
  rect(55, 31, 68, 16, light)
  ctx.fillStyle = ink
  ctx.font = 'bold 13px monospace'
  ctx.textAlign = 'center'
  ctx.fillText('NYATET', 89, 43)
  for (let i = 0; i < 3; i++) {
    rect(59 + i * 5, 64 - (i % 2) * 3, 4, 7, '#ffa339')
    rect(60 + i * 5, 62 - (i % 2) * 3, 2, 3, light)
  }
  for (let i = 0; i < 4; i++) {
    rect(104 + i * 4, 66, 3, 6, '#ffd159')
    rect(104 + i * 4, 66, 3, 1, shade)
  }
  rect(52, 71, 74, 9, '#a05634')
  rect(51, 71, 76, 2, light)
  for (let x = 56; x < 126; x += 5) rect(x, 73, 2, 7, '#cb7340')
  // Cat at the window.
  rect(78, 60, 20, 11, ink)
  rect(78, 56, 4, 7, ink)
  rect(94, 56, 4, 7, ink)
  rect(79, 61, 18, 10, light)
  rect(79, 58, 2, 6, light)
  rect(95, 58, 2, 6, light)
  rect(84, 64, 2, t % 6 === 4 ? 1 : 3, ink)
  rect(92, 64, 2, t % 6 === 4 ? 1 : 3, ink)
  rect(88, 67, 2, 1, shade)
  rect(80, 68, 3, 1, tile)
  rect(94, 68, 2, 1, tile)
  rect(43, 81, 94, 4, ink)
  rect(43, 81, 94, 1, wall)
  for (const x of [46, 61, 120, 132]) rect(x, 85, 3, 6, ink)
  for (let i = 0; i < 22; i++)
    rect(47 + ((i * 53) % 82), 88 + ((i * 83) % 17), 7, 1, i % 2 ? '#ffd581' : '#e77b56')
  // Passing river taxi.
  const b = ((t * 2 + 17) % 238) - 40
  for (let i = 0; i < 5; i++) rect(b + i * 2, 94 + i, 51 - i * 4, 1, i === 1 ? '#ffb04c' : ink)
  rect(b + 15, 88, 21, 6, wall)
  rect(b + 16, 89, 19, 4, '#226281')
  rect(b + 12, 86, 27, 2, shade)
  rect(b - 2, 100, 56, 1, '#98e1e4')
  for (const x of [48, 118, 126]) {
    const y = x === 48 ? 8 : 14 + (x % 4)
    line(x, y, x + 2, y + 2, ink)
    line(x + 2, y + 2, x + 4, y, ink)
  }
}

// Portfolio cover. The mascot works at a laptop by the river.
function studio(c, t) {
  const dark = '#192647',
    sun = '#ffbc53',
    white = '#fff0ca',
    red = '#eb5a35',
    wood = '#c96546'
  function r(x, y, w, h, color) {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  r(0, 0, 180, 111, '#79cafa')
  for (let i = 0; i < 4; i++) {
    const x = ((i * 65 + t * 0.42) % 230) - 46,
      y = 8 + (i % 2) * 12
    r(x, y + 6, 42, 4, white)
    r(x + 6, y + 3, 24, 5, white)
    r(x + 14, y, 13, 4, white)
  }
  for (let i = 0; i < 23; i++) {
    const h = 9 + ((i * 17) % 24)
    r(8 * i, 58 - h, 7, h, '#5799cd')
    r(8 * i, 58 - h, 2, h, '#afe7eb')
    for (let j = 0; j < h / 6; j++) r(8 * i + 3, 60 - h + 5 * j, 2, 2, '#c7eef3')
  }
  r(0, 57, 180, 14, '#2e8cb8')
  for (let i = 0; i < 40; i++)
    r((i * 57 + Math.floor(t / 2)) % 180, 58 + ((i * 29) % 12), (i % 11) + 2, 1, '#8de4e2')
  for (const x of [0, 42, 139, 176]) {
    r(x, 0, 5, 81, dark)
    r(x + 4, 0, 2, 76, wood)
  }
  r(0, 69, 180, 21, dark)
  r(0, 70, 180, 4, wood)
  r(0, 89, 180, 22, wood)
  r(0, 90, 180, 4, sun)
  for (let i = 0; i < 22; i++) r((i * 13) % 180, 95 + ((i * 17) % 16), (i % 10) + 1, 1, '#984233')
  // Wood shelf, books and a ceramic planter.
  for (let i = 0; i < 7; i++) {
    const h = 13 + ((i * 19) % 9)
    r(3 + i * 5, 86 - h, 6, h, dark)
    r(4 + i * 5, 87 - h, 4, h - 2, [sun, white, red, '#59ada7'][i % 4])
    r(4 + i * 5, 81, 4, 2, dark)
  }
  r(0, 85, 48, 6, dark)
  for (let i = 0; i < 7; i++) {
    const x = 160 + (i % 2 ? 1 : -1) * i * 2,
      y = 41 + i * 4
    r(x - 3, y - 3, 8, 10, '#246355')
    r(x - 4, y, 10, 5, '#30945a')
    r(x, y - 2, 4, 4, '#9bd758')
    r(x + 1, y + 6, 2, 71 - y, dark)
  }
  r(149, 70, 25, 6, dark)
  r(151, 72, 21, 4, white)
  r(151, 76, 21, 14, dark)
  r(153, 76, 17, 12, red)
  r(154, 76, 4, 10, sun)
  // Cat, headphones, blinking eyes.
  r(69, 10, 41, 5, dark)
  r(63, 14, 54, 6, dark)
  r(58, 19, 64, 7, dark)
  r(54, 25, 72, 36, dark)
  r(59, 26, 62, 31, '#4f61b1')
  r(65, 26, 50, 46, dark)
  r(60, 34, 60, 32, dark)
  for (const x of [62, 104]) {
    r(x, 16, 12, 18, dark)
    r(x + 3, 20, 6, 15, sun)
    r(x + 2, 23, 9, 7, sun)
  }
  r(65, 30, 50, 37, sun)
  r(62, 36, 56, 26, sun)
  r(68, 36, 43, 30, white)
  r(65, 43, 50, 20, white)
  for (const x of [49, 118]) {
    r(x, 36, 14, 24, dark)
    r(x + 2, 39, 10, 18, '#3152d6')
    r(x + 2, 40, 4, 13, '#83afff')
  }
  for (const x of [74, 99]) {
    r(x, 46, 6, t % 15 === 4 ? 2 : 8, dark)
    r(x, 45, 3, 3, white)
  }
  r(70, 56, 8, 3, '#ff9279')
  r(102, 56, 8, 3, '#ff9279')
  r(87, 52, 5, 3, dark)
  r(89, 55, 2, 3, dark)
  r(85, 58, 10, 2, dark)
  // Laptop and mug.
  r(53, 64, 74, 33, dark)
  r(56, 67, 68, 27, '#334982')
  r(56, 67, 68, 2, '#879fff')
  r(48, 96, 84, 5, dark)
  r(50, 96, 80, 2, '#9bb0cd')
  for (let i = 0; i < 4; i++) {
    r(79 + i * 2, 74 + i * 2, 4, 3, white)
    r(79 + i * 2, 86 - i * 2, 4, 3, white)
  }
  if (t % 4 < 3) r(91, 86, 11, 3, white)
  r(139, 82, 16, 13, dark)
  r(141, 84, 12, 9, white)
  r(154, 84, 6, 8, dark)
  r(155, 86, 3, 4, wood)
  r(14, 95, 24, 3, dark)
  r(15, 94, 23, 2, sun)
}

function projectScreen(ctx, write, project, stage, variant, t) {
  const accent =
    { 'lola-pos': '#84ebcc', banjarmasin: '#83d5ff', 'daily-grind': '#ffb361', match: '#ff99ac' }[
      project.slug
    ] || '#84ebcc'
  const ink = '#12284b',
    ivory = '#fff5df',
    slate = '#35547a'
  function bar(x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  if (!stage) {
    bar(0, 0, 360, 222, accent)
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    drawSymbol(ctx, project.slug, 132, 14 + Math.round(2 * Math.sin(t * 0.75)), 6)
    write(project.short, 180, 151, 37, ink)
    write(project.tag, 180, 187, 23, ink)
    return
  }
  write(project.code + ' / ' + stages[stage][1].toUpperCase(), 18, 35, 22, accent)
  for (let i = 0; i < 5; i++) bar(259 + i * 17, 22, 13, 11, i < stage ? accent : slate)
  if (stage === 3) {
    project.options.slice(1).forEach((name, i) => {
      const active = variant === i + 1,
        color = active ? accent : ivory
      const y = rowTop + 7 + i * rowHeight
      bar(20, y, 20, 20, color)
      if (!active) bar(24, y + 4, 12, 12, ink)
      write(name, 55, y + 18, 24, color)
    })
    bar(18, 167, 324, 39, accent)
    write(project.samples[variant][3], 32, 195, 25, ink)
  } else {
    project.panel[stage - 1].forEach((line, i) => {
      const y = 65 + 50 * i
      if (i === 2) bar(18, y - 5, 324, 42, accent)
      write(line, 30, y + 24, 27, i === 2 ? ink : ivory)
    })
  }
}

export function lcd(canvas, stage, variant, t = 0, project = null) {
  const ctx = canvas.getContext('2d')
  ctx.save()
  ctx.fillStyle = '#12284b'
  ctx.fillRect(0, 0, 360, 222)
  const write = (s, x, y, size = 22, c = '#ffefd5') => {
    ctx.fillStyle = c
    ctx.font = 'bold ' + size + 'px monospace'
    ctx.fillText(s, x, y, 325)
  }
  if (project && project.slug !== 'nyatet') {
    projectScreen(ctx, write, project, stage, variant, t)
  } else if (!stage) {
    ctx.scale(2, 2)
    if (project) riverside(ctx, t)
    else studio(ctx, t)
  } else {
    const a = ticket(variant),
      mint = '#84ebcc',
      sun = '#ffae55'
    const ink = '#12284b',
      ivory = '#fff5df',
      slate = '#35547a'
    function bar(x, y, w, h, color) {
      ctx.fillStyle = color
      ctx.fillRect(x, y, w, h)
    }
    const heading = [
      '',
      'ORDER IN',
      'SPAN TAGGER',
      'CATALOG MATCH',
      'FALSE HITS / 41',
      'DRAFT ORDER',
    ][stage]
    write(heading, 18, 35, 23, mint)
    for (let i = 0; i < 5; i++) bar(259 + i * 17, 22, 13, 11, i < stage ? mint : slate)
    if (stage === 1) {
      // The untouched customer message stays distinct from the seller’s question.
      bar(18, 56, 279, 87, ivory)
      bar(18, 141, 14, 11, ivory)
      bar(18, 152, 6, 5, ivory)
      write('Pesan resoles', 34, 93, 29, ink)
      write('50 biji', 34, 126, 29, ink)
      bar(119, 161, 223, 45, sun)
      write('Which kind?', 143, 193, 26, ink)
    } else if (stage === 2) {
      const spans = [
        ['ITEM', 'resoles', mint],
        ['QTY', '50', sun],
        ['UNIT', 'biji', '#9bd3ff'],
      ]
      spans.forEach(([label, value, color], i) => {
        const y = 61 + i * 48
        bar(18, y, 98, 38, color)
        write(label, 33, y + 28, 24, ink)
        write(value, 145, y + 28, 28)
      })
    } else if (stage === 3) {
      variants.slice(1).forEach(([name], i) => {
        const active = name === a.variant
        const color = active ? mint : a.sku ? '#7d9abc' : ivory
        const y = rowTop + 7 + i * rowHeight
        bar(20, y, 20, 20, color)
        if (!active) bar(24, y + 4, 12, 12, ink)
        write(name, 55, y + 18, 25, color)
      })
      bar(18, 167, 324, 39, a.sku ? mint : sun)
      write(a.sku ? '50 x ' + a.sku : 'Ask the buyer', 34, 195, 25, ink)
    } else if (stage === 4) {
      models.forEach(([name, , , , hits], i) => {
        const y = 76 + 50 * i
        const color = [ivory, mint, sun][i]
        write(name, 18, y, 23, color)
        write(String(hits), 307, y, 23, color)
        for (let j = 0; j < 41; j++) bar(19 + j * 8, y + 10, 6, 10, j < hits ? color : slate)
      })
    } else {
      write('Risol', 19, 88, 31)
      write('x 50', 245, 88, 31)
      bar(19, 106, 323, 2, slate)
      write(a.variant || 'Variant missing', 19, 143, 27, a.sku ? mint : sun)
      bar(18, 166, 324, 41, a.sku ? mint : sun)
      write(a.sku ? 'Review ' + a.sku : 'Ask the buyer', 32, 195, 25, ink)
    }
  }
  ctx.restore()
  ctx.fillStyle = 'rgba(12,34,68,.075)'
  for (let i = 0; i < 222; i += 3) ctx.fillRect(0, i, 360, 1)
}

export function receipt(canvas, stage, variant, project = null) {
  const c = canvas.getContext('2d'),
    a = ticket(variant)
  const paper = c.createLinearGradient(0, 0, 0, 600)
  paper.addColorStop(0, '#fffef7')
  paper.addColorStop(0.63, '#f9f4e8')
  paper.addColorStop(0.86, '#d6d6d3')
  paper.addColorStop(1, '#787f9d')
  c.fillStyle = paper
  c.fillRect(0, 0, 720, 600)
  c.fillStyle = '#192334'
  c.textAlign = 'center'
  const row = (s, y, size = 38) => {
    c.font = 'bold ' + size + 'px monospace'
    c.fillText(s, 360, y, 633)
  }
  c.font = '900 92px DM, sans-serif'
  c.fillText(project?.short || 'Portfolio', 360, 125, 638)
  row('------------------------', 184, 44)
  const rows = !project
    ? ['SEBASTIAN ABE SANTOSO', 'SOFTWARE  /  AI  /  GAMES']
    : project.slug !== 'nyatet'
      ? stage === 3
        ? project.samples[variant].slice(2)
        : [project.tag, stage ? stages[stage][1].toUpperCase() : project.code]
      : [
          ['Pesan resoles 50 biji', ''],
          ['50 × RISOL', 'VARIANT   ?'],
          ['resoles   /   50   /   biji', 'ITEM      QTY      UNIT'],
          [a.message, a.sku || '3 MATCHES  /  HOLD'],
          ['IndoBERT Lite', 'ONNX   /   INT8   /   11 MB'],
          ['50 × RISOL', a.sku || 'CHECK VARIANT'],
        ][stage]
  row(rows[0], 259, 43)
  if (rows[1]) row(rows[1], 325, 36)
  const y = rows[1] ? 374 : 315
  for (let x = 125; x < 592; ) {
    const w = 3 + ((x * 73) % 11)
    c.fillRect(x, y, w, 74)
    x += w + 3 + (x % 7)
  }
  row((project?.code || 'ABE') + '   •   0' + (stage + 1), y + 111, 26)
}
