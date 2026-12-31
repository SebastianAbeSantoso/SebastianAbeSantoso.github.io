import works from '../../data/works.json'
import profile from '../../data/profile.json'
import { contact, email, esc } from '../index-view.js'
import { stages, models, cases, pathFor } from './case.mjs'

import { stories } from './stories.mjs'
import { symbols } from './sprites.mjs'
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
// The portfolio mascot is also the page icon.
const mark = `<svg viewBox="0 0 36 28" class="mark" aria-hidden="true"><path fill="currentColor" d="M4 2h4v2h4v2h8V4h4V2h4v10h2v10h-2v2h-4v2H8v-2H4v-2H2V12h2Z"/><path fill="white" d="M8 12h4v6H8zm12 0h4v6h-4zm-8 6h2v2h4v-2h2v2h-2v2h-4v-2h-2Z"/></svg>`
const external = (href, label) =>
  `<a class="link" href="${esc(href)}" target="_blank" rel="noopener">${label}${ico('out')}</a>`
export function page() {
  const catalog = cases.map((c) => {
    const work = works.find((w) => w.id === c.id)
    if (!work || /coursework/i.test(work.medium)) throw Error('Check project ' + c.id)
    return { ...c, ...work }
  })
  const projects = catalog
    .map(
      (c, i) => `<a class="pick" href="#${c.slug}" data-project="${i}">
 ${symbols(c.slug)}<strong>${esc(c.title)}</strong><small>${esc(c.tag)}</small>${ico('arrow')}</a>`,
    )
    .join('')
  const nyatet = catalog.find((c) => c.slug === 'nyatet')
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
  const nyatetChapters = [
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
 ${example(nyatet)}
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
`,
  ]

  function example(c) {
    return `<fieldset><legend>${esc(c.label)}</legend><div class="options">${c.options.map((en, n) => `<label><input type="radio" name="${c.slug}-choice" value="${n}" ${n === 0 ? 'checked' : ''}>${esc(en)}</label>`).join('')}</div></fieldset>
 <div class="receipt" aria-live="polite" aria-atomic="true"><p class="message"${c.slug === 'nyatet' ? ' lang="id"' : ''}>${esc(c.samples[0][0])}</p><strong class="result">${esc(c.samples[0][1])}</strong></div>
 <button class="link preview" type="button">Preview ticket${ico('arrow')}</button>`
  }
  function article(c, i) {
    const next = catalog[(i + 1) % catalog.length]
    const link = c.link.startsWith('https://github.com/')
      ? 'View code'
      : c.link.includes('itch.io')
        ? 'Play game'
        : 'Project page'
    const chapters =
      c.slug === 'nyatet'
        ? nyatetChapters
        : stories[c.slug].map(
            ([title, text, body], j) =>
              `<h2>${esc(title)}</h2><p>${esc(text)}</p>${j === 2 ? example(c) + '<small>' + esc(body) + '</small>' : '<p>' + esc(body) + '</p>'}${j === 4 ? external(c.link, link) : ''}`,
          )
    if (chapters.length !== stages.length - 1) throw Error('Incomplete article ' + c.slug)
    return `<article class="study" data-case="${c.slug}">
   <section class="intro" id="${c.slug}">
    <div class="copy">
    <a href="#projects" class="home-link">${ico('prev')} All projects</a>
    <h2 class="case-title">${esc(c.title)}</h2>
    <p><strong>${esc(c.question)}</strong> ${esc(c.intro)}</p>
    <div class="actions"><a class="primary" href="${pathFor(c, 1)}">Follow the process${ico('down')}</a>${external(c.link, link)}</div>
    </div>
    <div class="location">${esc(c.medium)} <span>·</span> ${c.year}</div>
   </section>
   ${chapters
     .map(
       (
         content,
         j,
       ) => `<section class="chapter" id="${pathFor(c, j + 1).slice(1)}" aria-label="${stages[j + 1][1]}">
     ${content}${j === 4 ? `<div class="handoff"><a class="link" href="#projects">All projects</a><a class="link" href="#${next.slug}">Next · ${esc(next.short)}${ico('arrow')}</a></div>` : ''}
   </section>`,
     )
     .join('')}
  </article>`
  }
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(profile.name)} — Software, AI &amp; Games</title>
<meta name="theme-color" content="#f8f8f3">
<meta name="description" content="Explore Sebastian Abe Santoso’s software, on-device AI and games. Try each project’s key decision and see how the design held up.">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(mark.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace('currentColor', '#2749d9'))}">
<link rel="preload" href="../fonts/dm-sans-latin-wght-normal.woff2" as="font" crossorigin>
<link rel="stylesheet" href="style.css?v=portfolio2">
<script src="../vendor/three/three.r170.min.js" defer></script><script src="player.js?v=portfolio2" defer></script>
</head>
<body id="top" class="static">
<a class="skip" href="#projects">Skip to projects</a>
<header class="wrap">
<a class="brand" href="#top" aria-label="Sebastian Abe Santoso, back to top">${mark}<span>abe<span class="dot">.</span></span></a>
<nav aria-label="Portfolio"><a href="#projects">Projects</a><a href="#credentials">Credentials</a>${external(contact[0][1], 'GitHub')}
<details class="editions"><summary>More${ico('chevron')}</summary>
<div><a class="compact" href="#projects">Projects</a><a class="compact" href="#credentials">Credentials</a><a class="compact" href="${contact[0][1]}">GitHub</a><a href="../">Art desk${ico('arrow')}</a><a href="../boat/">Boat${ico('arrow')}</a><a href="../work.html">Work index${ico('arrow')}</a></div></details></nav>
<a class="contact" href="#contact">Get in touch${ico('out')}</a>
</header>
<main>
<div class="layout wrap" style="--count:${stages.length}">
<section class="identity" id="projects">
  <h1>Sebastian<br><span>Abe Santoso.</span></h1>
  <p>I build offline-first apps, train language models and design games in Banjarmasin, Indonesia.</p>
  <div class="picks" aria-label="Select a project">${projects}</div>
</section>
<section class="player" aria-label="Interactive project printer" id="player">
<div class="stage">
<div class="paper"></div>
<canvas id="hardware" aria-hidden="true"></canvas><canvas id="display" width="360" height="222" aria-hidden="true"></canvas>
</div>
<div class="controls">
<label class="switcher"><span><small>Switch project</small><span id="selected"></span></span>${ico('chevron')}<select id="switch" aria-label="Switch project">
<option value="">All projects</option>
${catalog.map((c) => `<option value="${c.slug}">${esc(c.title)}</option>`).join('')}
</select></label>
<button data-input="-1" aria-label="Previous project">${ico('prev')}</button>
<label class="reading"><span id="index"></span><strong id="title" aria-live="polite">Project previews</strong>${ico('chevron')}
<select id="chapter" aria-label="Jump to chapter">
${stages.map(([, label], i) => `<option value="${i}">${i + 1}. ${esc(label)}</option>`).join('')}
</select></label>
<a class="launch" href="#projects">Project previews</a>
<button data-input="1" aria-label="Next project">${ico('arrow')}</button>
</div>
</section>
${catalog.map(article).join('')}
</div>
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
 <h2 id="ticketTitle"></h2><p id="slipLabel"></p>
 <blockquote id="slipText"></blockquote>
 <dl id="fields"></dl>
 <strong id="verdict"></strong><button class="primary" id="print">Print ticket</button>
</dialog></body></html>`
}
