// Small original pixel drawings for the five project files. The browser
// accepts any DOM icon, so another host can supply its own artwork.
const sprites = {
  project05: [
    '.................',
    '..############...',
    '.#wwwwwwwwwwww#..',
    '.#waaaaaaaaaaw#..',
    '.#waaaaaaaaaaw#..',
    '.#wa##a##a##aw#..',
    '.#wa##a##a##aw#..',
    '.#waaaaaaaaaaw#..',
    '.#waaaaaaawwww###',
    '.#wbbbaaaa#yyyyy#',
    '..##aa####yy#yy#.',
    '...#a#...#y###y#.',
    '...##....#yy#yy#.',
    '..........#yyy#..',
    '...........###...',
    '.................',
  ],
  project06: [
    '....#########....',
    '....#wwwwwww#....',
    '....#w#####w#....',
    '....#wwwwwww#....',
    '...##w###www##...',
    '..#a#wwwwwww#a#..',
    '..#a#########a#..',
    '..#waaaaaaaaaa#..',
    '..#wa#y#y#y##a#..',
    '..#wa#y#y#y##a#..',
    '.##bbbbbbbbbbb##.',
    '.#aaaaaaaaaaaaa#.',
    '.#b####www####b#.',
    '.#bbbbbbbbbbbbb#.',
    '..#############..',
    '.................',
  ],
  project07: [
    '.................',
    '...####...####...',
    '..#wwww#.#wwww#..',
    '.##wyyww#wwyyw##.',
    '#a#wwwww#wwwww#a#',
    '#a#w##ww#ww##w#a#',
    '#a#wwwww#wwwww#a#',
    '#a#w###w#w###w#a#',
    '#a#wwwww#wwwww#a#',
    '#a#w##ww#ww##w#a#',
    '#a#wwwww#wwwww#a#',
    '#aa#####w##yy#aa#',
    '#baaaaaa#bayywaa#',
    '.#######b##yy###.',
    '........#..y.y...',
    '.................',
  ],
  project08: [
    '.................',
    '.###############.',
    '#wwwwwwwwwwwwwww#',
    '#waaaaaaaaaaaaab#',
    '#waaaaaaaaaayabb#',
    '#waaaaaaaaayyabb#',
    '#waaaawaaayywaab#',
    '#waaawawaayaawwb#',
    '#waawaaawyaaawwb#',
    '#wawaaaawaaaawwb#',
    '#wbbbbbbbbbbbbbb#',
    '#wwwwwwwwwwwwyyw#',
    '.###############.',
    '......#wwb#......',
    '....##wwwwb##....',
    '...###########...',
  ],
  project10: [
    '........#........',
    '.......#y#.......',
    '......#yyy#......',
    '.....#wwyww#.....',
    '...##aaaaaaa##...',
    '.##abbbbbbbbba##.',
    '#wwwwwwwwwwwwwww#',
    '.##aa##aaa##aa##.',
    '..#awyyawaayywa#.',
    '..#awyyawaayywa#.',
    '.###############.',
    '...#b#.....#b#...',
    '.aaaawaaaaaawaaa.',
    '..bbbaaaawaaabbb.',
    'aaaa..bbbb..aaaa.',
    '.....aaaaaaa.....',
  ],
}
const colors = {
  project05: ['#67d5aa', '#23987c'], project06: ['#f7a47a', '#cb6753'],
  project07: ['#bfadff', '#775798'], project08: ['#61b4ce', '#275675'],
  project10: ['#7bd1e8', '#3575a3'],
}
export function projectIcon(project) {
  const sprite = sprites[project.id]
  if (!sprite) return
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 17 16')
  svg.style.stroke = 'none'
  svg.setAttribute('shape-rendering', 'crispEdges')
  const [a, b] = colors[project.id]
  const palette = { '#': '#182937', w: '#fff4da', y: '#ffd06a', a, b }
  for (const [pixel, color] of Object.entries(palette)) {
    const path = document.createElementNS(ns, 'path')
    let points = ''
    sprite.forEach((line, y) => {
      for (let x = 0; x < line.length; x++)
        if (line[x] === pixel) points += `M${x} ${y}h1v1h-1z`
    })
    path.setAttribute('fill', color)
    path.setAttribute('d', points)
    svg.append(path)
  }
  return svg
}
