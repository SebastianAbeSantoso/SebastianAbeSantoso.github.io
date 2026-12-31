// Editorial copy lives in the static build only. One question and its
// evidence per chapter, in the shared problem → outcome order.
export const stories = {
  'lola-pos': [
    [
      'A lunch rush on one phone.',
      'The connection drops halfway through a shift at a warung in Banjarmasin. If the cashier has to switch to paper, the owner has another job that evening. Every handwritten sale has to make it back into the day’s totals.',
      'The owner uses those numbers to plan tomorrow’s portions. Keeping the queue moving and preserving the day’s record both matter. A local register solves the first problem, but a lost phone could still erase the second.',
    ],
    [
      'Write the sale on the phone first.',
      'The checkout records the cashier and shift with each order. Android’s Room library writes the record to SQLite. The rest of the app reads from that local database.',
      'Firestore holds a backup. Restoring on a replacement phone is an explicit action that replaces the local database. There’s no background process merging someone else’s version of the register.',
    ],
    [
      'Where is the sale now?',
      'Follow a single sale through a lost connection or a remote write. Each example starts with the same order. Change the network outcome and check which copy the seller can rely on.',
      'Illustrative checkout states. This page never writes to a shop database or processes a payment.',
    ],
    [
      'A smaller promise for backups.',
      'Two live tills would need a rule for conflicting edits. That complexity buys little for a seller sharing one device across shifts. One-way backup keeps the checkout path simple.',
      'The compromise shows up when a remote write fails. The local record survives, but the current implementation has no separate queue for retrying a hard failure. An offline sale and a recoverable backup are different milestones.',
    ],
    [
      'A working pre-release checkout.',
      'The release build and Android App Bundle passed the project’s build checks. All 34 recorded unit tests passed. Most of that coverage is in forecasting, so it gives little assurance about restore behavior.',
      'My next test would record sales offline, reconnect, then restore to a second phone. I’d reconcile order IDs and totals before trusting it with a seller’s records. The rewritten backup and image paths still need device testing.',
    ],
  ],
  banjarmasin: [
    [
      'A visitor has a few seconds.',
      'A visitor might recognize a photo of Pasar Terapung without knowing the market’s name. A resident looking for a particular landmark has the opposite problem. The same page needs to support browsing and direct selection.',
      'We chose five sights for the main gallery and gave food its own space. As team lead, I needed these parts to feel like one guide on a phone as well as a laptop.',
    ],
    [
      'Keep one place in focus.',
      'The gallery keeps a single slide index. Selecting a thumbnail or pressing an arrow updates the main slide, its thumbnail and the visible count together.',
      'A separate stack presents local dishes. Its layout adapts to the screen width, so selecting food doesn’t disturb the visitor’s place in the gallery.',
    ],
    [
      'Jump between landmarks.',
      'Pick a destination out of sequence. The printer shows its position in the original five-slide gallery. The same selection should drive the title, thumbnail and main image.',
      'This sample shows four stops from the gallery. The last stop demonstrates where the sequence wraps.',
    ],
    [
      'Motion competes with reading.',
      'Automatic movement reveals that there is more to see. It can also move a landmark away while a visitor is reading. The gallery pauses on mouse hover and provides arrow and thumbnail navigation.',
      'Hover offers little help on a phone. I’d add a visible pause control, then check whether people can stop on a destination and return to it without fighting the timer.',
    ],
    [
      'A responsive city guide.',
      'Wasaka WebDev submitted the guide to the BytesFest website design competition. I led the three-person team. The entry includes a landmark gallery, regional food cards and a layered introduction.',
      'The entry documents what we shipped. To assess usability, I’d ask visitors to find a specific landmark on a phone, explore a dish and return to the same place. I’d record missed taps and lost selections.',
    ],
  ],
  'daily-grind': [
    [
      'A busy bakery can still run short.',
      'The player buys supplies, bakes bread and serves a queue while a loan payment looms. A high sales total can look reassuring even when very little cash is available for the next day.',
      'As the solo developer, I wanted players to see how a decision at the counter affects the ledger that evening. The payment method gave me a small, repeatable example.',
    ],
    [
      'Follow a sale into the ledger.',
      'The Godot customer script carries a pending price into checkout. For cash, the full price enters the till. For a digital QRIS payment, the game calculates a fee before crediting the balance.',
      'The simulation records the payment method, fee and daily revenue separately. That makes it possible to trace the change in cash back to a single customer.',
    ],
    [
      'Compare two payments.',
      'Use the same Rp 600,000 sale with cash and QRIS, then try the threshold. In this game, digital transactions above Rp 500,000 incur a fee of 0.3% of the full sale.',
      'These are illustrative game amounts using the simulation’s own fee rule. The examples omit tips, production costs and debt.',
    ],
    [
      'A faster queue or a bigger margin?',
      'Cash takes time at the counter. Digital checkout can save time, but a fee can shrink the amount that lands in the till. Which matters more depends on how many customers are waiting.',
      'The threshold keeps the comparison legible. It also creates a discontinuity. A useful test is to try amounts just below and above it and check whether players understand the change.',
    ],
    [
      'A playable business simulation.',
      'Daily Grind reached the national top 480 at PIDI 4.0 × DIGDAYA 2026. The game connects production, service and the nightly ledger in a single day.',
      'A placement doesn’t tell me what players learned. I’d ask them to predict the next closing balance before seeing the ledger, then check whether they can explain a difference between sales and available cash.',
    ],
  ],
  match: [
    [
      'One more card before the attack.',
      'A player remembers two swords and two hearts. The swords are enough to attack, but the hearts are one short of a heal. An enemy move is approaching. Is there time to search?',
      'My job as a level designer was to make the pressure readable. The player needs enough information to choose a risk instead of turning cards at random.',
    ],
    [
      'Design around the next decision.',
      'The game combines a memory board with an enemy that acts at intervals. Ordinary matches take a pair. Some special effects need three cards.',
      'Those rules give a level designer two ways to change the challenge. One is how much the player needs to remember. The other is how long the player has to act on that memory.',
    ],
    [
      'Which sets are complete?',
      'Compare a sword pair with two hearts, then add a third heart. The count changes which action is available before the next enemy move.',
      'This is a small illustration of the matching rules. The full game includes board position and enemy timing.',
    ],
    [
      'Give the player a reason to risk a turn.',
      'Making every effect a pair would simplify the rules. Requiring a third heart makes recovery depend on more knowledge of the board. That creates a choice between using a known attack and searching for a heal.',
      'The danger is making a missed heal feel arbitrary. I’d watch whether a new player can explain why a pair of hearts failed before I increased the pressure.',
    ],
    [
      'A student top-ten finish.',
      'Wasaka Games reached the student top 10 at GAMESEED 2025. I primarily designed levels. I also drew early prototypes to help the art team. The final artwork is theirs.',
      'I’d use playtests to separate memory mistakes from unclear rules. If a player knows they need three hearts but can’t find the last one, the level poses a challenge. If they expected a pair to work, the tutorial needs attention.',
    ],
  ],
}
