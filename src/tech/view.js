import works from '../../data/works.json'
import profile from '../../data/profile.json'
import { contact, email, esc } from '../index-view.js'
import { stages, variants, models, ticket, others } from './case.mjs'

const paths = {
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  out: 'M5 19 19 5M6 5h13v13',
  down: 'M12 3v17M5 13l7 7 7-7',
  chevron: 'm6 9 6 6 6-6',
  plus: 'M5 12h14m-7-7v14',
  prev: 'M20 12H4m7 7-7-7 7-7',
}
const ico = (k) =>
  '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="' + paths[k] + '"/></svg>'
// The shop mascot is also the page icon.
const mark = `<svg viewBox="0 0 36 28" class="mark" aria-hidden="true"><path fill="currentColor" d="M4 2h4v2h4v2h8V4h4V2h4v10h2v10h-2v2h-4v2H8v-2H4v-2H2V12h2Z"/><path fill="white" d="M8 12h4v6H8zm12 0h4v6h-4zm-8 6h2v2h4v-2h2v2h-2v2h-4v-2h-2Z"/></svg>`
const gh = `<svg class="hub" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .7a11.6 11.6 0 0 0-3.67 22.6c.58.11.79-.25.79-.56v-2.16c-3.25.71-3.93-1.39-3.93-1.39-.53-1.35-1.3-1.71-1.3-1.71-1.06-.73.08-.71.08-.71 1.18.09 1.8 1.21 1.8 1.21 1.04 1.79 2.73 1.27 3.4.97.11-.75.41-1.27.74-1.56-2.58-.29-5.3-1.29-5.3-5.74 0-1.27.45-2.3 1.2-3.12-.12-.29-.52-1.47.12-3.06 0 0 .98-.31 3.2 1.19a11.25 11.25 0 0 1 5.82 0c2.22-1.5 3.2-1.19 3.2-1.19.64 1.59.24 2.77.12 3.06.74.82 1.19 1.85 1.19 3.12 0 4.46-2.72 5.44-5.32 5.73.42.37.79 1.08.79 2.18v3.18c0 .31.21.68.8.56A11.6 11.6 0 0 0 12 .7Z"/></svg>`
const external = (href, label) =>
  `<a class="link" href="${esc(href)}" target="_blank" rel="noopener">${label}${ico('out')}</a>`
export function page() {
  const projects = others
    .map((id, i) => {
      const w = works.find((w) => w.id === id)
      if (!w || /coursework/i.test(w.medium)) throw Error('Check technical selection ' + id)
      const type = w.section === 'games' ? 'Game dev' : 'Software'
      const host = new URL(w.link).hostname
      return `<details class="project" data-name="${esc(w.title)}" data-type="${esc(type)}">
    <summary><span class="num">${String(i + 1).padStart(2, '0')}</span><strong>${esc(w.title)}</strong><span class="type">${esc(type)}</span>${ico('plus')}</summary>
    <div class="note"><p class="credit">${esc(w.medium)} · ${w.year}</p><p>${esc(w.note)}</p>
    <div>${external(w.link, host === 'github.com' ? 'View source' : host.endsWith('itch.io') ? 'Play game' : 'Project page')}</div></div>
   </details>`
    })
    .join('')
  const nyatet = works.find((w) => w.id === 'project05')
  const source = nyatet.link + '/blob/14bc7f9da2e6c955ea3af7723b1bbb17a24dacd7/'
  const credentials = profile.credentials
    .filter(
      (c) =>
        c.link &&
        (['Certification', 'Digital badge'].includes(c.kind) ||
          c.title === 'AMD Developer Hackathon: ACT III'),
    )
    .map(
      (c) =>
        `<article><div><small>${esc(c.organization)} · ${esc(c.kind)}</small><h3>${esc(c.title.replace('Microsoft Certified: ', ''))}</h3></div>${external(c.link, c.kind === 'Digital badge' ? 'Badge criteria' : 'Verify')}</article>`,
    )
    .join('')
  const chapters = [
    `<h2>One message, three possible orders.</h2>
 <p>A home kitchen in Banjarmasin sells risoles, savory filled rolls. Customers can order them uncooked, fried or frozen. A seller who guesses wrong could prepare all 50 the wrong way.</p>
 <blockquote lang="id">Pesan resoles 50 biji</blockquote>
 <p>Regulars write in a mix of Indonesian and Banjarese. In one annotated sample, 14 of 29 orders left out the product entirely. The seller had to copy orders by hand and ask customers about the gaps.</p>
 <p>A form could require every field, but it would make regulars change how they order. Our goal was to keep the chat, copy what was clear and ask only about missing details.</p>
 ${external(source + 'README.md#the-problem', 'Read the field notes')}`,
    `<h2>Separate reading from deciding.</h2>
 <p>The shop needed to process orders offline without paying for each request. Once a message is on the device, three steps turn it into a draft.</p>
 <ol><li><strong>Find the words.</strong> An IndoBERT Lite model marks the original text for the item, quantity, unit, variant and references such as “the usual.”</li>
 <li><strong>Do the arithmetic.</strong> Rules normalize local units and handle packs. Two boxes of ten become 20 pieces.</li>
 <li><strong>Check the catalog.</strong> The matcher looks for a product code. A good read of “resoles” can still leave three valid products.</li></ol>
 <p>With the catalog separate from the model, a seller can add a new product code without retraining the tagger.</p>
 <details class="method"><summary>Why use a tagger over a generative model?${ico('chevron')}</summary>
 <p>A tagger marks words already in the message. It can mislabel a word, but it can’t invent a new one. That matters when the wrong word could change a whole batch.</p>
 <p>In our first comparison, Sahabat-AI 8B scored 0.856 F1 against Lite’s 0.837. It also produced ten spans absent from the input and took about 8 GB of storage. We ran that baseline once with no prompt tuning. The storage gap mattered more to us than the small score difference.</p></details>
 ${external(source + 'serving/inference/resolver.py', 'Inspect the matcher')}`,
    `<h2>What if the buyer adds one word?</h2>
 <p>Try the same order with a preparation method. Watch the product code on the receipt as the catalog narrows to a single match.</p>
 <fieldset><legend>Preparation</legend><div class="options">${variants.map(([v, en], n) => `<label><input type="radio" name="variant" value="${n}" ${n === 0 ? 'checked' : ''}>${en}</label>`).join('')}</div></fieldset>
 <div class="receipt" aria-live="polite" aria-atomic="true"><p id="message" lang="id">${ticket(0).message}</p><strong id="result">${ticket(0).result}</strong></div>
 <button class="link preview" type="button">Preview ticket${ico('arrow')}</button>
 <small>This replay uses four checked examples. Each choice replaces the entire message. The prototype has no chat history.</small>
 <details class="method"><summary>How the matcher decides${ico('chevron')}</summary>
 <p>For this order, the catalog returns three candidates when the buyer omits the preparation. The resolver assigns a score of ⅓, leaves the product code empty and sets <code>needs_clarification</code> to <code>variant</code>.</p>
 <p>Adding “goreng” leaves one match, RSL-GRG. The score becomes 1. This score describes the catalog match. It says nothing about whether the model read the words correctly.</p></details>
 ${external(source + 'tests/test_order_pipeline.py', 'See the test cases')}`,
    `<h2>Why keep the slower model?</h2>
 <p>Speed matters at the counter. So does leaving ordinary chat alone. The fastest model flagged 16 of 41 non-orders. The 11 MB model flagged five.</p>
 <table><caption>81 real messages · One seller</caption><thead><tr><th>Model</th><th>MB</th><th>ms</th><th>F1</th><th>False hits</th></tr></thead>
 <tbody>${models.map(([name, size, time, f1, fp], j) => `<tr${j === 1 ? ' class="picked"' : ''}><th scope="row">${name}</th><td>${size}</td><td>${time}</td><td>${f1}</td><td>${fp}/41</td></tr>`).join('')}</tbody></table>
 <p>We chose Lite. Its score was effectively tied with the much larger base model. We exported it to ONNX and quantized the weights to 8 bits for local use.</p>
 <details class="method"><summary>How we measured${ico('chevron')}</summary><p>We split 60 conversations into 45 for development and 15 for evaluation so messages from a single conversation stayed together. Training examples were synthetic. The test set contained 40 messages with labeled text and 41 negatives. F1 balances precision and recall for exact text spans. It measures text extraction. A correct order also requires matching those words to the right catalog entry. Timing is the median on one Kaggle CPU thread. Phone latency remains unmeasured.</p></details>
 ${external(source + 'docs/RESULTS.md', 'Read the benchmarks')}`,
    `<h2>A draft the seller can check.</h2>
 <p>The working prototype keeps the quantity and unit. When the preparation is missing, it leaves the product code blank and flags the question for the seller. A complete order can go straight to review.</p>
 <p>There’s a limit. Variant extraction scored 0.583 F1, compared with 0.932 for quantities. Orders split across messages and recurring schedules still need a human.</p>
 <h3>Would it save the shop time?</h3>
 <p>That remains unmeasured. I’d compare manual entry with assisted drafts on the same set of orders, tracking time to confirmation, corrections and wrong variants. Faster entry only helps if mistakes don’t rise.</p>
 <details class="method"><summary>What would make adoption worthwhile?${ico('chevron')}</summary>
 <p>I’d count the minutes saved copying each order, then subtract review time, interruptions from false alerts and catalog upkeep. I’d track wrong batches separately because a single remake can outweigh many small time savings.</p>
 <p>A pilot should include a second seller with a broader menu. This kitchen usually sells one product, so defaulting to that product can hide errors that another shop would notice.</p></details>
 <h3>What I’d reuse</h3>
 <p>On a delivery note, I’d keep the same split. Extract the words the customer wrote, match them to known records and leave the final call to a person when several records fit.</p>
 <a class="link" href="#projects">More projects${ico('down')}</a>`,
  ]
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(profile.name)} — Software &amp; AI</title>
<meta name="theme-color" content="#f8f8f3">
<meta name="description" content="Explore Sebastian Abe Santoso’s software, on-device AI and game projects through the story of Nyatet, an offline order parser.">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(mark.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace('currentColor', '#2749d9'))}">
<link rel="preload" href="../fonts/dm-sans-latin-wght-normal.woff2" as="font" crossorigin>
<link rel="stylesheet" href="style.css">
<script src="../vendor/three/three.r170.min.js" defer></script><script src="player.js" defer></script>
</head>
<body id="top" class="static">
<a class="skip" href="#problem">Skip to the problem</a>
<header class="wrap">
<a class="brand" href="#top" aria-label="Sebastian Abe Santoso, back to top">${mark}<span>${esc(profile.name)}</span></a>
<nav aria-label="Portfolio"><a href="#nyatet" class="current">Nyatet</a><a href="#projects">Projects</a><a href="#credentials">Credentials</a>
<details class="editions"><summary>More${ico('chevron')}</summary>
<div><a class="compact" href="#projects">Projects</a><a class="compact" href="#credentials">Credentials</a><a href="../">Art desk${ico('arrow')}</a><a href="../boat/">Boat${ico('arrow')}</a><a href="../work.html">Work index${ico('arrow')}</a></div></details></nav>
<a class="contact" href="#contact">Get in touch${ico('out')}</a>
</header>
<main>
<div class="layout wrap" style="--count:${stages.length}">
<section class="intro" id="nyatet">
<div class="copy">
<h1>50 risoles.<br><span>Which kind?</span></h1>
<p>I led the AI work on <strong>Nyatet</strong>, an offline parser that turns WhatsApp messages into draft orders for a kitchen in Banjarmasin.</p>
<div class="actions"><a class="primary" href="#problem">Follow the order${ico('down')}</a>
${external(nyatet.link, gh + 'GitHub')}</div>
</div>
<div class="location">Lead AI/ML engineer <span>·</span> COMPFEST 18 <span>·</span> ${nyatet.year}</div>
</section>
<section class="player" aria-label="Interactive order printer" id="player">
<div class="stage">
<div class="paper"></div>
<canvas id="hardware" aria-hidden="true"></canvas><canvas id="display" width="360" height="222" aria-hidden="true"></canvas>
</div>
<div class="controls">
<button data-input="-1" aria-label="Previous chapter">${ico('prev')}</button>
<div class="reading" aria-live="polite" aria-atomic="true"><span id="index">01 / ${String(stages.length).padStart(2, '0')}</span><strong id="title">Nyatet</strong></div>
<button data-input="1" aria-label="Next chapter">${ico('arrow')}</button>
</div>
</section>
${stages
  .slice(1)
  .map(
    ([id, label], i) =>
      `<section class="chapter" id="${id}" aria-label="${label}">${chapters[i]}</section>`,
  )
  .join('')}
</div>
<section class="catalog wrap" id="projects"><h2>More projects</h2><div>${projects}</div></section>
<section id="credentials"><div class="wrap qualifications"><h2>Credentials</h2><div>${credentials}
<a class="link" href="../work.html#section-credentials">All credentials${ico('arrow')}</a></div></div></section>
</main>
<footer id="contact"><div class="wrap">
<h2>Get in touch</h2>
<a class="email" href="mailto:${email}">${email}${ico('out')}</a>
<div class="end">${external(contact[0][1], 'GitHub')}${external(contact[2][1], 'LinkedIn')}<a class="link" href="#top">Back to top${ico('down')}</a></div>
</div></footer>
<dialog aria-labelledby="ticketTitle">
 <form method="dialog"><button aria-label="Close ticket" class="close">${ico('plus')}</button></form>
 <h2 id="ticketTitle">Nyatet</h2><p>Sample order · Seller review</p>
 <blockquote lang="id" id="slipText"></blockquote>
 <dl><dt>Item</dt><dd>Risol</dd><dt>Quantity</dt><dd>50 pieces</dd><dt>Preparation</dt><dd id="prep"></dd><dt>Product code</dt><dd id="sku"></dd></dl>
 <strong id="verdict"></strong><button class="primary" id="print">Print ticket</button>
</dialog></body></html>`
}
