import { installInterface } from './interface.js'
import { bindFolio } from './folio.js'
const paper = document.querySelector('.paper')
// Reuse the same index and project dialogs for both scenes.
if (new URLSearchParams(location.search).get('from') === 'boat') {
  for (const link of paper.querySelectorAll('a[href^="index.html"]')) {
    link.setAttribute('href', 'boat/' + link.hash)
    const label = link.classList.contains('toBoat')
      ? link.querySelector('span').lastChild
      : link.firstChild
    if (label?.nodeType === Node.TEXT_NODE)
      label.textContent = label.textContent.replace('desk', 'boat')
  }
}
bindFolio(paper)
installInterface()
