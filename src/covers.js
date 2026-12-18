// The projects without screenshots get typographic covers based on their
// interactions. These are diagrams, independent of the UI on the boat.
export function graphic(id) {
  const designs = {
    project05: `<g transform="translate(4 7)">
    <g fill="#fae6a5" class="ticks"><path d="M45 27h23m-23 0v23m495-23h-23m23 0v23M45 237h23m-23 0v-23m495 23h-23m23 0v-23" fill="none" stroke="currentColor" opacity=".48" stroke-width="1.4"/></g>
    <text x="289" y="64" font-size="14" letter-spacing="4" class="technical" fill="#b4cfdf">SAMPLE ORDER</text>
    <text x="290" y="136" font-size="58" word-spacing="3" letter-spacing=".15" font-style="italic">“Pesan <tspan fill="#ffe295">resoles</tspan> 50 biji”</text>
    <g fill="none" stroke="#ffe295" stroke-width="2" class="parseLine">
    <path d="M202 145q55-5 120-1M263 146Q257 173 213 175m-1 0 10-6m-10 6 11 4"/>
    <path d="M335 146l44-4M355 146v32l-5-6m5 6 5-6"/>
    <path d="M391 145q36-5 74 0m-41 2q8 22 43 27l-9-7m9 7-10 3"/></g>
    <g font-size="19" class="technical" fill="#fff7df">
    <text x="186" y="198">item</text><text x="353" y="205">quantity</text><text x="476" y="198">unit</text></g>
  </g>`,
    project06: `<g class="ticket" transform="rotate(-10 300 140)">
    <path d="M128 40${'l6 -6 6 6'.repeat(28)}V330H128Z" fill="#fffced"/>
    <g fill="#20463d"><text x="296" y="102" font-size="57" letter-spacing="-2">Lola <tspan font-style="italic">POS</tspan></text>
    <path d="M150 122h292m-292 96h292" stroke="#20463d" stroke-dasharray="6 5"/>
    <g class="technical" font-size="18"><text x="181" y="156">Sale</text><text x="392" y="156">Offline</text>
    <text x="206" y="190">Saved to</text><text x="397" y="190">SQLite</text></g>
    <path d="M170 260H421" stroke="#20463d" stroke-width="40" stroke-linecap="butt" stroke-dasharray="2 3 2 2 8 3 1 4 4 3 2 2 3 1 5 2 1 5"/>
    <g transform="translate(477 172) rotate(20)" fill="none" stroke="#b13522" stroke-width="3"><circle r="49"/><circle r="43" stroke-width="1.5"/><path d="m-23 2 14 15 32-36" stroke-width="8"/></g></g>
  </g>`,
    project04: `<g fill="#fbedc1"><path d="M251 100q-13-31 12-37 13-13 30-7 20-16 41-1 24 0 21 35Z"/>
   <path d="M274 58q10 3 12 20m16-25q11 6 13 20m16-17q8 4 9 14" stroke="#a04220" stroke-width="5" fill="none"/>
   <text x="296" y="177" font-style="italic" letter-spacing="-2" font-size="88">Daily Grind</text>
   <text x="296" y="220" font-size="15" letter-spacing="4" class="technical">A BAKERY SIMULATION</text></g>`,
    project14: `<defs><pattern id="batik" width="68" height="68" patternUnits="userSpaceOnUse">
    <path d="M0 0q34 0 34 34Q0 34 0 0Zm68 0Q34 0 34 34q34 0 34-34ZM0 68q34 0 34-34Q0 34 0 68Zm68 0Q34 68 34 34q34 0 34 34Z" fill="none" stroke="#ebbe70" stroke-width="2"/>
    <circle cx="34" cy="34" r="4" fill="#ebbe70"/></pattern></defs>
    <path d="M0 0h600v280H0Z" fill="url(#batik)"/>
    <path fill="#44252b" d="M82 74H518V206H82Z"/><text x="300" y="164" fill="#ffeabc" font-style="italic" font-size="79">Canting Cloth</text>`,
    project07: `<g transform="translate(0 8)"><path fill="#d4acd1" d="M72 59Q190 4 300 55Q410 4 528 59V237Q400 193 300 235Q200 193 72 237Z"/>
   <path fill="#fff2dd" d="M82 46Q184-3 300 45Q416-3 518 46V221Q413 177 300 220Q187 177 82 221Z"/>
   <path stroke="#daa5a1" d="M300 46v172"/><text x="229" y="148" font-size="80" fill="#4c2450">Read</text><text x="349" y="148" font-style="italic" fill="#984369" font-size="80">’em</text>
   <path fill="#bb4b42" d="M443 31h32v86l-16-12-16 12Z"/></g>`,
    project08: `<g stroke="#a0c1cb" opacity=".32"><path d="M0 55H600M0 110H600M0 165H600M0 220H600"/></g>
   <path d="M0 241L74 195 105 207 223 79 265 99 300 53 373 193 421 131 455 164 600 28" stroke="#73cbc2" fill="none" stroke-width="3"/>
   <text x="300" y="167" font-size="106" letter-spacing="-2" stroke="#192f48" stroke-width="13" paint-order="stroke">Asteria</text>`,
    project10: `<path fill="#385e79" d="M0 209q151-76 326-22t274-37v160H0Z"/>
    <g fill="#233f55"><text x="300" y="66" font-size="17" letter-spacing="5" class="technical">KENALI</text>
    <text x="300" y="143" font-size="90" font-style="italic" letter-spacing="-2">Banjarmasin</text></g>
    <g fill="none" stroke="#f9efcf" stroke-width="2"><path d="M45 232q40-9 88-2t81 0M279 242q25-6 71 0t82-6m42-22h81M67 204h84M375 259h84"/></g>`,
  }
  // The narrow feature column needs a two-line order sample. Leave the
  // annotated diagram intact for the wider Software gallery and list.
  const portrait =
    id === 'project05'
      ? `<svg viewBox="0 0 240 160" class="design orderSample" aria-hidden="true" text-anchor="middle">
    <g fill="none" stroke="currentColor" opacity=".65" stroke-width="1.2">
      <path d="M14 27V14h13M213 14h13v13M14 133v13h13M213 146h13v-13"/>
    </g>
    <text x="120" y="34" font-size="9" letter-spacing="2" class="technical" fill="#c6dcf0">SAMPLE ORDER</text>
    <g font-size="36" font-style="italic">
      <text x="116" y="78">“Pesan <tspan fill="#ffe295">resoles</tspan></text>
      <text x="120" y="116">50 biji”</text>
    </g>
    <path class="parseLine" fill="none" stroke="#ffe295" stroke-width="1.6" d="M123 84q28-5 71-1m-111 39q15-4 34-1"/>
  </svg>`
      : ''
  return `<svg viewBox="0 0 600 280" class="design" aria-hidden="true" text-anchor="middle" preserveAspectRatio="xMidYMid meet">${designs[id] || ''}</svg>${portrait}`
}
