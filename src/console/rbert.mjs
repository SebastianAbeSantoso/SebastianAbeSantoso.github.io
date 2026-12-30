// One set of annotations for the tutorial still used in both portfolio views.
// Coordinates are in the 1280 x 714 source image, independent of theme or camera.
export function routeMarkup(step = 2) {
  const line = step === 0 ? 'M462 158 497 212' : 'M462 158 497 212 532 264 568 318'
  return `<svg viewBox="0 0 1280 714" aria-hidden="true">
    <path d="${line}" stroke="#0b283a" stroke-width="13"/>
    <path d="${line}" stroke="#ffe7a6" stroke-width="5"/>
    <circle cx="462" cy="158" r="10"/><circle cx="497" cy="212" r="10"/>
    ${step >= 1 ? `<circle cx="568" cy="318" r="10"/><circle cx="532" cy="264" r="18" fill="#cd4b27"/>
    <path d="M525 257l14 14m0-14-14 14" stroke="#fffce9" stroke-width="5"/>
    <path d="M510 255 364 211H71" stroke="#fffce9" fill="none" stroke-width="3"/>
    <text x="71" y="191">If you miss here</text>` : ''}
    ${step >= 2 ? `<path class="returnLine" d="M579 319C688 336 657 229 563 256" stroke="#142e3e" fill="none" stroke-width="8" stroke-dasharray="16 11"/>
    <path d="M577 240 560 257 585 264" fill="none" stroke="#142e3e" stroke-width="5"/>
    <path d="M645 310 773 385H1072" stroke="#142e3e" fill="none" stroke-width="3"/>
    <text x="780" y="364">Jump back</text>` : ''}
  </svg>`
}

export const rbertStudy = {
  id: 'project02',
  label: 'Trace the route',
  shot: 1,
  alt: 'The opening staircase in R*bert, with a path down four tiles.',
  steps: [
    ['Land on the beat', 'Follow the first two gold dots. Each jump needs to land in time to clear its tile.'],
    ['Miss a beat', 'The third landing is late. You reach the fourth tile, but the one marked with a cross still needs a hit.'],
    ['Double back', 'Jump back from the fourth tile and land on the beat. A missed jump changes the route through the level.'],
  ],
  overlay: routeMarkup,
}
