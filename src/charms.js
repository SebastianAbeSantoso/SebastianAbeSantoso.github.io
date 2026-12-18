// Each silhouette comes from the object on deck. Use the same artwork, game
// still or sample data as the destination. All coordinates are in a 300x190 box.
import { esc } from './index-view.js'
const gold = '#ffdb8f'
const milk = '#fff6d9'
const ink = '#112531'
const jade = '#377e79'
const red = '#ce4834'
const stars = (points) =>
  points
    .map(
      ([x, y, r], i) => `
 <g transform="translate(${x} ${y}) scale(${r / 10})">
  <path class="glint" style="animation-delay:-${0.51 * i}s" fill="${i % 2 ? milk : gold}" d="M0-13Q1-1 9 0Q1 1 0 13Q-1 1-9 0Q-1-1 0-13"/>
 </g>`,
    )
    .join('')
function paint(w, src) {
  const y = w.id === 'piece0' ? -84 : 8
  const h = w.id === 'piece0' ? 282 : 155
  return `
 <defs>
  <clipPath id="brushEdge">
   <path d="M51 70L83 54L61 60L135 34L97 41L167 21L199 19L169 27L235 12L224 20L249 14L233 24L244 22L227 34L260 27L239 41L248 39L232 52L268 41L239 60L256 55L236 69L264 60L242 74L265 69L243 83L249 84L238 90L264 83L222 105L254 96L238 105L247 103L213 121L225 119L196 132L218 130L165 148L174 141L107 159L119 152L74 162L91 151L55 155L76 143L45 149L58 140L37 143L53 132L42 134L74 117L32 130L55 114L37 119L58 103L30 111L62 93L47 96L67 83L34 93L75 71L41 83L64 68Z"/>
   <path d="M26 91L88 60L64 69ZM176 150L241 122L217 136ZM203 19L261 8L229 17ZM27 140L76 119L53 132Z"/>
   <circle cx="49" cy="63" r="3"/><circle cx="248" cy="117" r="2.5"/><circle cx="38" cy="151" r="2"/>
  </clipPath>
 </defs>
 <path d="M56 114A79 79 0 1 1 173 157M87 28Q135-10 191 26M20 116L54 103M34 153L83 140M183 143L247 119" stroke="${gold}" stroke-width="1"/>
 <circle cx="141" cy="89" r="76" fill="#f0b858" opacity=".17"/>
 <g clip-path="url(#brushEdge)">
  <rect x="20" y="7" width="255" height="156" fill="${milk}"/>
  <image x="24" y="${y}" width="248" height="${h}" href="${src}" preserveAspectRatio="xMidYMid slice" class="${w.medium === 'Pixel art' ? 'pixel' : ''}"/>
 </g>
 <g fill="${gold}"><path d="M38 100L130 55L68 82ZM201 46L277 28L243 38ZM87 149L39 166L58 157Z"/><circle cx="29" cy="122" r="1.7"/><circle cx="43" cy="74" r="1.2"/><circle cx="246" cy="18" r="1.5"/></g>
 <g class="paintWand">
  <g transform="translate(184 159) rotate(-50)" stroke="${ink}" stroke-width="1.6">
   <path d="M30 0Q40 -10 128 -2Q146 0 128 2Q42 10 30 0Z" fill="#843829"/>
   <path d="M46-2L123-1" stroke="#fcad6e"/>
   <path fill="#372c35" d="M31 -4Q21 -12 10 -4L-4 0Q26 14 31 4Z"/>
   <path fill="${gold}" stroke="none" d="M16 -6L13 -1L22 0L13 1L21 5L-6 0L6-3Z"/>
   <path d="M28 -6L51 -5V5L28 6Z" fill="#df9850"/><path d="M30 -3H49" stroke="${milk}" stroke-width="2.3"/>
   <path d="M32-6V6M47-5V5" stroke-width="1"/>
  </g>
 </g>
 ${stars([
   [63, 37, 11],
   [255, 112, 7],
   [80, 25, 4],
   [112, 169, 5],
 ])}`
}
function figure(w, src) {
  return `
 <g stroke="${gold}" stroke-width="1">
  <circle cx="150" cy="86" r="73" opacity=".65" stroke-dasharray="64 6 3 4 170 7 4 5"/>
  <circle cx="150" cy="86" r="67" fill="#ffa340" fill-opacity=".085" stroke-dasharray="1 6"/>
  <ellipse cx="149" cy="88" rx="115" ry="32" transform="rotate(-25 149 88)" />
  <path d="M67 137C30 149 51 116 81 94M216 36C273 1 278 34 236 69" opacity=".5"/>
  <path d="M150 6L220 85L150 165L80 85Z" stroke-opacity=".5"/>
 </g>
 <path d="M88 158A62 10 0 0 0 212 158V166A62 10 0 0 1 88 166Z" fill="#0d2531" stroke="${gold}"/>
 <ellipse cx="150" cy="158" rx="62" ry="10" fill="${jade}" stroke="${milk}" stroke-width="2"/>
 <ellipse cx="150" cy="159" rx="49" ry="6" fill="#103638" stroke="${gold}" stroke-width=".7"/>
 <image x="62" y="-5" width="176" height="176" href="${src}" style="filter:drop-shadow(0 0 1px #ffdb90)"/>
 <path d="M64 139Q93 136 142 116T224 73" stroke="${gold}" stroke-width="1"/>
 <path d="M67 139Q102 141 157 109Q101 137 67 139" fill="${milk}"/>
 <g class="starflight"><circle cx="109" cy="129" r="2.5" fill="${milk}"/></g>
 ${stars([
   [80, 65, 10],
   [220, 38, 13],
   [65, 139, 5],
   [243, 98, 6],
   [207, 133, 5],
   [91, 27, 4],
 ])}`
}
function arcade(w, src) {
  const screen = src
    ? `<image x="81" y="45" width="138" height="80" href="${src}" preserveAspectRatio="xMidYMid slice" class="pixel"/>`
    : `
  <path d="M92 111L119 85L130 94L172 57L209 91V121H92Z" fill="${jade}" opacity=".45"/>
  <text x="150" y="93" text-anchor="middle" fill="${milk}" font-family="Book,serif" font-size="25" font-style="italic">${esc(w.title)}</text>`
  return `
 <path d="M21 138Q13 165 86 155M224 26Q263 12 271 43M46 53L36 46M83 166L122 158" stroke="${gold}"/>
 <g transform="rotate(-10 150 92)" stroke="${ink}" stroke-width="2">
  <rect x="34" y="34" width="232" height="116" rx="14" fill="#8c3929"/>
  <rect x="34" y="31" width="232" height="114" rx="14" fill="#e85a37"/>
  <rect x="34" y="29" width="232" height="112" rx="14" fill="#e8c791"/>
  <rect x="34" y="26" width="232" height="111" rx="14" fill="${milk}" stroke="${gold}"/>
  <rect x="74" y="36" width="152" height="96" rx="6" fill="#352d38"/>
  <rect x="80" y="43" width="140" height="83" fill="${ink}"/>
  ${screen}
  <path d="M52 66H60V75H69V83H60V92H52V83H43V75H52Z" fill="#273a40"/>
  <circle cx="55" cy="79" r="3.5" fill="${ink}"/>
  <circle cx="239" cy="86" r="7" fill="${jade}"/>
  <circle class="pressKey" cx="254" cy="74" r="7" fill="${red}"/>
  <path d="M49 117L47 123M54 117L52 123M59 117L57 123M64 117L62 123M239 117L237 123M244 117L242 123M249 117L247 123M254 117L252 123"/>
  <circle cx="55" cy="43" r="2.5" fill="#7addbe" stroke="none"/>
  <path d="M81 45H130L112 73H81Z" fill="white" stroke="none" opacity=".14"/>
 </g>
 <g fill="${gold}" class="glint"><path d="M44 10H50V18H58V24H50V32H44V24H36V18H44ZM245 139H250V146H257V151H250V158H245V151H238V146H245Z"/>
 <path d="M73 26H78V31H73ZM23 38H28V43H23ZM264 131H269V136H264Z"/></g>
 ${stars([
   [279, 86, 8],
   [24, 111, 5],
   [168, 161, 6],
 ])}`
}
function laptop(w) {
  const keys = Array.from(
    { length: 4 },
    (_, i) => `<path d="M${75 + i * 2} ${119 + i * 6}h148"/>`,
  ).join('')
  const lines = w.screen
    .slice(0, 5)
    .map(
      (s, i) =>
        `<text x="86" y="${40 + 14 * i}" fill="${[gold, milk, '#9ce9d0', '#9ce9d0', '#9ce9d0'][i]}" font-family="monospace" font-size="8.4">${esc(s)}</text>`,
    )
    .join('')
  return `
 <path d="M37 137C-7 184 131 163 219 112S295 27 250 40" stroke="${gold}" stroke-width="1"/>
 <g transform="rotate(-5 150 90)" stroke="${ink}" stroke-width="2">
  <g transform="translate(-21) skewX(8)">
   <rect x="69" y="10" width="174" height="106" rx="6" fill="#194344" stroke="${gold}"/>
   <rect x="76" y="17" width="160" height="94" fill="#081e2b"/>
   <path d="M78 18H235V27H78Z" fill="${jade}" stroke="none"/>
   <path d="M85 22H98" stroke="${gold}" stroke-dasharray="1 4"/>
   <g stroke="none">${lines}<rect class="cursorLight" x="86" y="100" width="6" height="8" fill="${gold}"/></g>
  </g>
  <path d="M63 116H238L276 147V153L272 156H85L79 153L61 122Z" fill="${jade}"/>
  <path d="M63 114H238L276 147L273 150H82Z" fill="#f6d8a2" stroke="${milk}"/>
  <g transform="translate(-118) skewX(45)" stroke-width="4.8" stroke-linecap="butt" stroke-dasharray="8 2">${keys}</g>
  <path d="M149 140H190L198 147H155Z" stroke="#c99768" stroke-width="1"/>
  <path d="M95 153H119" stroke="${milk}" stroke-width="1"/>
 </g>
 <path d="M31 73L15 86L31 94M260 18L276 27L260 41M39 81L33 103" stroke="${gold}" stroke-width="3"/>
 ${stars([
   [45, 36, 8],
   [255, 98, 11],
   [243, 88, 4],
   [56, 156, 6],
 ])}`
}
const art = { art: paint, games: arcade, software: laptop }
export function charm(w, source) {
  return `<svg viewBox="0 0 300 190" focusable="false">
 <g class="wake" stroke="${gold}" stroke-width=".9">
  <path d="M92 168C5 176 78 186 153 184S305 174 214 167" opacity=".66"/>
  <path d="M113 172C67 176 106 180 151 180S240 175 191 171" opacity=".9"/>
  <path d="M254 172L279 172M42 179H26M69 165H55" />
 </g>
 <g class="miniature">${(w.mount === 'figure' ? figure : art[w.section])(w, source)}</g>
 </svg>`
}
