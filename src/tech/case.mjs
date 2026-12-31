// Fixed sample fixtures checked against the public Nyatet resolver at 14bc7f9.
// A choice represents a complete input containing the added variant, not chat memory.
export const stages = [
  ['overview', 'Overview'],
  ['problem', 'Problem'],
  ['design', 'Approach'],
  ['example', 'Try it'],
  ['tradeoffs', 'Tradeoffs'],
  ['outcome', 'Result'],
]
export const variants = [
  ['', 'Unspecified', ''],
  ['mentah', 'Uncooked', 'RSL-MTH'],
  ['goreng', 'Fried', 'RSL-GRG'],
  ['frozen', 'Frozen', 'RSL-FRZ'],
]
export const models = [
  ['Base', '118.80', '24.0', '0.8378', 5],
  ['Lite', '11.00', '21.6', '0.8365', 5],
  ['Distilled', '25.45', '2.4', '0.6917', 16],
]
// The three sample rows occupy the same part of the LCD in 2D and in 3D.
export const rowTop = 51,
  rowHeight = 35
export function rowAt(y) {
  const row = Math.floor((y - rowTop) / rowHeight) + 1
  return row > 0 && row < variants.length ? row : 0
}
export function ticket(i) {
  const [variant, english, sku] = variants[i]
  return {
    variant,
    english,
    sku,
    message: ['Pesan resoles', variant, '50 biji'].filter(Boolean).join(' '),
    result: sku
      ? '50 × Risol ' + variant + ' · ' + sku
      : '50 pieces · Three matches. Ask which kind.',
  }
}

// Short display strings double as the lines of the printable project note.
// Choice zero is always the initial state. The LCD has three touch rows.
export const cases = [
  {
    id: 'project05',
    slug: 'nyatet',
    tag: 'On-device AI',
    short: 'Nyatet',
    code: 'NYT',
    question: '50 risoles. Which kind?',
    intro:
      'I led the AI work on an offline parser that turns WhatsApp messages into draft orders for a kitchen in Banjarmasin.',
    label: 'Preparation',
    options: variants.map((v) => v[1]),
    samples: variants.map((v, i) => [
      ticket(i).message,
      ticket(i).result,
      v[0] || 'Ask the buyer',
      v[2] || '3 matches',
    ]),
    panel: [],
  },
  {
    id: 'project06',
    slug: 'lola-pos',
    tag: 'Android · Kotlin',
    short: 'Lola POS',
    code: 'POS',
    question: 'Can the queue keep moving offline?',
    intro:
      'I built a checkout app for food sellers who take orders on one phone. Every sale starts in a local database.',
    label: 'Checkout scenario',
    options: ['New order', 'Offline sale', 'Backup succeeds', 'Backup fails'],
    samples: [
      ['Lunch order', 'The cashier is ready to record the sale.', 'Open order', 'No sale yet'],
      [
        'Connection lost',
        'The sale is in Room. A remote copy still needs confirmation.',
        'Saved locally',
        'No signal',
      ],
      [
        'Write acknowledged',
        'The sale is on the phone and the backup has a copy.',
        'Saved locally',
        'Backed up',
      ],
      [
        'Remote write rejected',
        'The phone retains the sale. A replacement device could miss it.',
        'Saved locally',
        'Backup failed',
      ],
    ],
    panel: [
      ['One counter', 'Two shifts', 'Signal lost'],
      ['Checkout', 'Room / SQLite', 'Backup copy'],
      null,
      ['Local writes', 'No live merge', 'One terminal'],
      ['Pre-release', '34 tests passed', 'Device test next'],
    ],
  },
  {
    id: 'project10',
    slug: 'banjarmasin',
    tag: 'Web design',
    short: 'Banjarmasin',
    code: 'BJM',
    question: 'How do you show a city on a phone?',
    intro:
      'I led a team of three building a guide to my hometown for BytesFest. We wanted people to explore the city at their own pace.',
    label: 'Choose a destination',
    options: ['Floating market', 'Sasirangan', 'Traditional house', 'Island'],
    samples: [
      [
        'Pasar Terapung',
        'Open the guide on the floating market. The first image and thumbnail are selected.',
        'Pasar Terapung',
        'Slide 1 / 5',
      ],
      [
        'Kampung Tradisional Sasirangan',
        'The textile village takes the second spot in the gallery.',
        'Sasirangan',
        'Slide 2 / 5',
      ],
      [
        'Rumah Bubungan Tinggi',
        'The main image and selected thumbnail both move to the traditional house.',
        'Bubungan Tinggi',
        'Slide 3 / 5',
      ],
      [
        'Pulau Kembang',
        'The island is the last slide. Moving forward again returns to the market.',
        'Pulau Kembang',
        'Slide 5 / 5',
      ],
    ],
    panel: [
      ['Five sights', 'Local food', 'Small screens'],
      ['Select a place', 'Move the index', 'Update both views'],
      null,
      ['Auto advance', 'Manual controls', 'Reading time'],
      ['BytesFest', 'Wasaka WebDev', 'Team of three'],
    ],
  },
  {
    id: 'project04',
    slug: 'daily-grind',
    tag: 'Godot · Simulation',
    short: 'Daily Grind',
    code: 'DAY',
    question: 'Where did the bakery’s money go?',
    intro:
      'I built a bakery simulation in Godot where taking an order, collecting payment and repaying a loan all draw on the same cash balance.',
    label: 'Sample sale in the game',
    options: ['No sale', 'Cash · 600k', 'QRIS · 500k', 'QRIS · 600k'],
    samples: [
      ['Before checkout', 'No sale has been added to the day’s revenue.', 'Till open', 'Rp 0'],
      [
        'Cash · Rp 600,000',
        'The whole sale enters the till. No digital payment fee applies.',
        'Fee Rp 0',
        'Net Rp 600,000',
      ],
      [
        'QRIS · Rp 500,000',
        'At the game’s threshold, the ledger keeps the full amount.',
        'Fee Rp 0',
        'Net Rp 500,000',
      ],
      [
        'QRIS · Rp 600,000',
        'The in-game fee is Rp 1,800, leaving Rp 598,200 before other costs.',
        'Fee Rp 1,800',
        'Net Rp 598,200',
      ],
    ],
    panel: [
      ['Bake bread', 'Take payment', 'Repay the loan'],
      ['Sale price', 'Payment fee', 'Net proceeds'],
      null,
      ['Cash handling', 'Digital fees', 'Time in queue'],
      ['Godot / Solo', 'National top 480', 'PIDI 2026'],
    ],
  },
  {
    id: 'project01',
    slug: 'match',
    tag: 'Game design',
    short: 'Match Made',
    code: 'AMM',
    question: 'How much can a player remember under pressure?',
    intro:
      'I designed levels for A Match Made in Dungeon with Wasaka Games. The challenge was making memory matter when an enemy was about to attack.',
    label: 'Choose a set of cards',
    options: ['No match', 'Two swords', 'Two hearts', 'Three hearts'],
    samples: [
      [
        'Unmatched cards',
        'The player still needs a matching set to trigger an effect.',
        'No set',
        'No effect',
      ],
      ['Two swords', 'A complete pair triggers an attack.', 'Swords 2 / 2', 'Attack'],
      [
        'Two hearts',
        'Two matching hearts are one short of a heal.',
        'Hearts 2 / 3',
        'Keep looking',
      ],
      [
        'Three hearts',
        'The third heart completes the set and triggers healing.',
        'Hearts 3 / 3',
        'Heal',
      ],
    ],
    panel: [
      ['Recall a card', 'Watch the enemy', 'Choose a move'],
      ['Read the board', 'Find a match', 'Resolve effect'],
      null,
      ['Attack in two', 'Heal in three', 'Timing matters'],
      ['Wasaka Games', 'Student top 10', 'GAMESEED 2025'],
    ],
  },
]
export function pathFor(project, stage = 0) {
  return '#' + project.slug + (stage ? '/' + stages[stage][0] : '')
}
export function parseRoute(hash) {
  const [slug, step] = hash.replace(/^#/, '').split('/')
  const project = cases.find((c) => c.slug === slug)
  if (project)
    return {
      project,
      stage: Math.max(
        0,
        stages.findIndex(([k]) => k === step),
      ),
    }
  // Preserve links published with the original single-project article.
  const legacy = ['', 'problem', 'design', 'order', 'tradeoffs', 'outcome'].indexOf(slug)
  if (legacy > 0) return { project: cases.find((c) => c.slug === 'nyatet'), stage: legacy }
  return null
}
