# Töri kártyajáték: plan and design

Five decks are playable:

| Deck | Cards | Links | Key pairs | Address |
|---|---|---|---|---|
| Az ókori Görögország | 22 | 109 | 17 | `index.html?pakli=gorogorszag` |
| Az Anjouk és Luxemburgi Zsigmond | 26 | 82 | 19 | `index.html?pakli=anjouk` |
| A Hunyadiak | 25 | 88 | 19 | `index.html?pakli=hunyadiak` |
| Magyarország a XXI. században | 18 | 46 | 10 | `index.html?pakli=xxiszazad` |
| A hidegháború | 29 | 87 | 16 | `index.html?pakli=hideghaboru` |

**Magyarország a XXI. században:** the main card is Európai Unió. Its quadlet is „Az unió intézményei” (5 cards: Európai Tanács, Európai Unió Tanácsa, Európai Parlament, Európai Bizottság, Brüsszel). The categories are magyar politika, európai integráció and uniós intézmények. Every card has a Wikimedia Commons picture. The bubbles come from `python tools/paklik/solve.py "XXI. század" sol_x.json 200 "<the 5 quadlet cards, separated by |>"`: the 4th argument names the quadlet, whose cards fit at the corners, so only its key pairs need a bubble. In one thread every connector must use its own place (0, ±1 or ±2), or the cards of two connectors would fit each other (`conns.js`). The card „Közvetett és közvetlen demokrácia” was split into Közvetett demokrácia (Képviselet: the holder of the highest card decides whether the lowest is out or skips) and Közvetlen demokrácia (Népszavazás: everyone votes), so the deck has 18 cards. Simulation (3000 games, 4 players, both start modes): no card is 10 points from the median (30% and 31.5%) on the winner's side in both modes, so no value is corrected. The highest are 1992 (41%, 41%: +11 in the first mode only) and Euró (37%, 36%), the lowest Közvetlen demokrácia (22%, 24%) and Schengeni egyezmény (25%, 25%).

**A hidegháború:** the main card is Hidegháború (13 links). Its quadlet is „Két Németország, két tömb” (6 cards: NATO, Varsói Szerződés, 1949, 1955, NSZK, NDK). The categories are világpolitika, megosztott Európa and dekolonizáció és harmadik világ. Every card has a Wikimedia Commons picture. The bubbles come from `py -I tools/paklik/solve.py "Hidegháború" sol_h.json 200 "<the 6 quadlet cards, separated by |>"` (16 connectors in 7 threads). Three tags drive the powers: kommunista, nyugati and tömb (`docs/kepessegek.md`). Simulation (3000 games, 4 players, both start modes): NATO and Gandhi, the two shields, were over the line, so both became `immune`. After that no card is 10 points from the median (38.8% and 35.9%), and no value is corrected.

To play, open `index.html` in a browser and choose the topic at the top. No install or server is needed. The links and key pairs of the two newer decks are exactly the ones in `kapcsolatok.xlsx`. The link counts include the corner links of the merged quadlets (Greek 42, Anjou 11, Hunyadi 15), which do not count toward the card values.

## 1. How cards attach: half-bubbles on the sides and corners

Every card is a square. Half-bubbles sit on its four sides, and the cards of a quadlet also have quarter circles in their corners.

**The one rule: put two cards side by side. If the touching sides make at least one full circle of one colour, they fit.** Other half-bubbles on those sides don't matter. Cards are not rotated.

It works the same way on screen and on paper, because positions are percentages of the card's side.

Each side has five places, numbered -2 to 2 (left to right, or top to bottom). Every connection has its own colour and place:

- **Equals** use the same place on all four sides, so every card in the set fits every other one.
- **Centre and members** (Athén, Nagy Sándor) use mirrored places. A member's half meets the centre's half, but two members' halves slide past each other. So Kr. e. 490 and Kleiszthenész both fit Athén, but not each other.
- **The quadlet** is a set of cards with quarter circles of one colour in their corners. **Every deck has one quadlet, with more than four cards** (the rule is the same in all three decks). Two cards of the quadlet always fit, at the sides and corner to corner, and any four of them in a 2×2 block make the full circle, which scores +5. One game can have several full blocks:

| Deck | Quadlet | Cards | Merged from |
|---|---|---|---|
| Greek | Γ A görög világ (12 cards) | Polisz, Arisztokrácia, Démosz, Demokrácia, Nagy Sándor, Falanx, Hellenizmus, Alexandria, Hérodotosz, Platón, Arisztotelész, Filozófia | Athén társadalma, Makedón uralom, Görög tudomány |
| Anjou | Társadalom és gazdaság (8 cards) | Fő- és köznemesség, Szabad királyi város, Bányaváros, Mezőváros, Aranyforint, Regálé, Kapuadó, Kilenced | Társadalom, A király és a földesúr jövedelmei |
| Hunyadi | Mátyás állama és az Oszmán Birodalom (8 cards) | Corvina, Kolozsvár, Rendkívüli hadiadó, Füstpénz, Szultán, Szpáhi, Janicsár, Oszmán Birodalom | Mátyás udvara és kincstára, Az Oszmán Birodalom |

Merging made new corner links between the old quadlets: 42 in the Greek deck, 11 in the Anjou deck, 15 in the Hunyadi deck. Each has its own sentence (`tools/paklik/user_links.json`, the Kapcsolatok sheet of `kapcsolatok.xlsx`, and `data/gorogorszag.js` for the Greek deck), but they do not count toward the card values (`valueIgnore`; in the spreadsheet an x in column G of the Kapcsolatok sheet), so no value changed. In the Greek deck this overrides two earlier decisions: Nagy Sándor now fits the 7 other quadlet cards besides his own list, and Filozófia fits Polisz again (it was separated on request).

The Greek connections are below. Those of the other two decks are listed in the **Szabályok** tab.

| Colour | Connection | Place | Cards |
|---|---|---|---|
| Α Athén | Athén és ami hozzá tartozik | ±2, mirrored | **Athén** (centre) with: Kleiszthenész, Periklész, Polisz, Arisztokrácia, Démosz, Demokrácia, Népgyűlés, Cserépszavazás, Sztratégosz, Kr. e. 490, Kr. e. 508, Kr. e. V. század, Akropolisz |
| Δ Demokrácia | A demokrácia kialakulása | -1 | Kleiszthenész, Démosz, Demokrácia, Népgyűlés, Cserépszavazás |
| Δ Demokrácia | A demokrácia fénykora | 0 | Periklész, Démosz, Demokrácia, Népgyűlés, Cserépszavazás |
| Ρ Reformok | Kr. e. 508 reformjai | 1 | Kleiszthenész, Demokrácia, Cserépszavazás, Kr. e. 508 |
| Ρ Reformok | Az arisztokrácia visszaszorulása | 0 | Arisztokrácia, Kr. e. 508 |
| Κ Klasszikus kor | Athén aranykora | 1 | Periklész, Hérodotosz, Kr. e. V. század, Akropolisz |
| Κ Klasszikus kor | Gondolkodás és történetírás | -1 | Hérodotosz, Filozófia, Kr. e. V. század |
| Π Perzsa háborúk | A perzsák elleni harc | 0 | Hérodotosz, Falanx, Sztratégosz, Kr. e. 490 |
| Π Perzsa háborúk | A hadvezér mint államférfi | -1 | Periklész, Sztratégosz |
| Φ Filozófia | A filozófia művelői | 0 | Platón, Arisztotelész, Filozófia |
| Φ Filozófia | Gondolatok az államról | 1 | Platón, Arisztotelész, Polisz |
| Η Hellenizmus | Nagy Sándor és öröksége | ±2, mirrored | **Nagy Sándor** (centre) with: Arisztotelész, Falanx, Hellenizmus, Alexandria |
| Η Hellenizmus | Hellenisztikus műveltség | 1 | Filozófia, Hellenizmus, Alexandria |
| Γ A görög világ | A görög világ | corners | Polisz, Arisztokrácia, Démosz, Demokrácia, Nagy Sándor, Falanx, Hellenizmus, Alexandria, Hérodotosz, Platón, Arisztotelész, Filozófia |

This gives 109 valid pairs (67 before the merge), each with its own Hungarian sentence. Check them in the **Kapcsolatok** tab.

Népgyűlés and cserépszavazás are my additions to your Athén list. Your Nagy Sándor list is used as you gave it; since the merge he also fits the other quadlet cards at the corners.

### Key pairs (+3)

17 pairs that matter in the exam score +3. On these connections one card shows **+** and the other shows **3** instead of the letter, so the full circle reads **+3**. Two + halves or two 3 halves still fit, but score nothing extra. This works on paper too.

| + | 3 |
|---|---|
| Athén | Akropolisz, Polisz |
| Periklész | Akropolisz, Kr. e. V. század |
| Kleiszthenész | Kr. e. 508, Cserépszavazás |
| Kr. e. 508 | Arisztokrácia |
| Népgyűlés | Démosz, Demokrácia |
| Kr. e. 490 | Sztratégosz, Falanx, Hérodotosz |
| Filozófia | Platón, Arisztotelész |
| Nagy Sándor | Arisztotelész, Alexandria, Hellenizmus |

## 2. Rules

1. 2–4 players, chosen on the start screen (4 by default). Everyone holds **one** card. At the start of your turn you draw a second one and play one of the two. Outside your turn you always hold exactly one card: a card you gain from a power (taken back from the discard pile, kept from the top of the deck, won in a duel) is **set aside** face down, and at your next turn you take it into your hand instead of drawing. So a duel target never chooses between two cards.
2. Each round starts with the deck's main card (Athén, I. Károly, Mátyás) face up in the middle. It is not in the deck. The start screen offers two other starts: **on top of the deck** (`mainTop`): after the deal the main card is shuffled into the top cards of the deck, as many as there are players, so someone draws it in the first round; or **in the deck** (`mainFirst: false`): it is shuffled in with the rest. In both the first card goes anywhere.
   **Even deal** (`RULES.evenDeal`): if the deck does not divide by the number of players, the remainder goes from the bottom of the deck face down under the discard pile at the start of each round (never the main card; `s.under` in the engine). Nobody looks at them, and the cards that choose from the discard pile do not see them; only I. Lajos's random draw (Hadjáratok) can hit them, and a face-down card goes back face down. Research (Anjou, 4 players, main card in the middle, 1 leftover card): Lajos's pile is never empty now (60% of his plays when the leftovers were out of the game), so Hadjáratok gives 2.4 points per play instead of 1.0 and Lajos is 36% on the winner's side (+5, inside the line); the cards that choose from the pile are unchanged. Face-up leftovers were tried first: Képes Krónika then found a card in 84% of its plays (43%), Lengyelország 80% (40%), Perszonálunió 46% (31%), and the starter's win share rose from 25% to 30%. Face down it is 24%. Without it the first players in turn order got one extra turn each. Cards in the deck with the main card in the middle: Greek 21, Anjou 25, Hunyadi 24, so 0–2 cards start the discard pile with 2–4 players.
3. Attach the card to a card on the table. There are no new groups. It only has to fit **one** touching card; it may also touch cards it does not fit, but those score nothing (`RULES.fitOne`).
4. If it fits nowhere, but its sides touch only cards of the **same category**, you may still place it. It then scores its own value +1 (once, however many same-category cards it touches; their values do not count), and it has no power and no other bonus. A card that fits by a bubble and also touches a same-category card it does not fit gets the same +1, once.
5. If none of your cards can be placed, put one of them face up on the **discard pile** (dobópakli). Your turn ends. Some powers take a card back from it.
6. **Score** = the card's own value + the values of the cards it touches + bonuses + the points of its power. Only touching cards count: the 4 side neighbours, and a corner neighbour from the same quadlet. Cards further away in the same group do not count.
7. A player who loses their card because of an effect draws a new one at once.

| Category | Bonus |
|---|---|
| Key pair | +3 for each + and 3 that meet |
| Quadlet | Only a full circle scores: +5 when the card just played completes all four same-colour quarters at one of its corners. The full circle shows a 5 |
| Same category | +1 once, if the card touches a same-category card it does not fit (with or without a bubble link elsewhere) |
| Gazdaság | Greek and Hunyadi decks: doubles the value of the named cards it touches. The Anjou deck has no doublers: Aranyforint, Kapuadó and Kilenced have no power, Regálé scores +1 for each touching king |

Every power counts only the cards that touch the card just played. The score screen shows the points from powers separately, without the base points. Every power is printed on its card. The decisions are in `kepessegek.md`.

**Duel:** the target shows their card. Strength minus its value: 2 or more = **out**, 1 = **skips**, 0 or less = held off.

**Skip** means the player draws in their next turn but puts the drawn card on the discard pile, and plays nothing (this feeds the discard pile for the cards that take from it). Because the skipped card leaves the deck, the round can end one turn earlier for the last players. **Out** lasts until the end of the round, and points are kept. When only two players are still in, a knock-out becomes a skip, so the round never stops early. Lost cards go to the bottom of the deck, so every term still reaches the table.

**Tanuló** mode shows bubbles and possible places. **Vizsga** mode hides both, and a wrong match costs 1 point.

## 3. Card values (0–3)

Only the main card of each deck is 0: Athén, I. (Anjou) Károly, I. (Hunyadi) Mátyás. It fits the most cards. Every other card is worth 1 to 3. The more cards a card fits, the easier it is to place and the more neighbours it scores with, so it is worth less:

| Links | at most 4 | 5–6 | 7 or more |
|---|---|---|---|
| Value | 3 | 2 | 1 |

- There is no separate culture bonus any more (and so no culture −1 on the value): culture cards next to each other score like any same-category cards.
- The main card should have 3 to 5 more links than the next card. Greek: Athén 13, Periklész and Hérodotosz 9 (gap 4). Anjou: Károly 14, Lajos and nemesség 10 (gap 4). Hunyadi: Mátyás 13, Hunyadi János 10 (gap 3, after cutting Hunyadi János – Kolozsvár).
- Nagy Sándor is worth 3, but defends with 0 in a duel.
- Exam importance does not raise a value. The key pairs already reward the important links.
- The simulation then moved a card by 1 if it was on the winner's side much more or much less often than its deck's average (by more than 4 percentage points). A value never moves more than 1 away from the link rule, and stays between 1 and 3.
- Szent Korona-tan's −1 (value 3 → 2) was taken back after the move-or-swap round: at value 3 it was +3 from the median, well inside the line. It is 3 again. The next research (3000 games, the skip draw in place) confirmed it: Szent Korona-tan 35% on the winner's side with the main card in the middle (median 31%), 33% in the deck.
- **From now on** a value is changed by hand only if the card is at least **10 percentage points** from the deck's median on the winner's side, checked in both game modes (main card in the middle and main card in the deck). The corrections below stay. Latest Anjou check (`docs/anjou-allapot.html`, three start modes): no card is 10 points out in both modes. Only I. Károly with the middle start touches the line (+10.6: Szent Korona-tan takes him back in 52% of its plays), but he is the main card with value 0 already, and he is −2.9 in the deck and +1.0 near the top.

| Deck | −1 (too strong) | +1 (too weak) |
|---|---|---|
| Greek | Hellenizmus, Kr. e. 490 | Kleiszthenész, Polisz, Kr. e. V. század |
| Anjou | aranyforint, regálé | mezőváros, bandérium, kilenced |
| Hunyadi | 1458–90, osztrák tartományok | zsoldos, Várna |

Every value and its reason is in the **Értékek** sheet of `kapcsolatok.xlsx`. The charts, the power types and the balancing suggestions are in `docs/egyensuly.html`.

### What the simulation shows

Computer players, 3000 games per deck with 4 players. They play greedily, so real students will differ. The Anjou column is from the latest research (one 8-card quadlet, move-or-swap, skip draw, main card in the middle); the other two decks are from before those changes.

**Merged quadlets in the Greek and Hunyadi decks** (2000 games each, 4 players, main card in the middle, `node tools/simulate.js`; before → after): Greek average score 29.4 → 38.2, winner 38.4 → 50.0, lead over second place 6.1 → 7.7; Hunyadi average 35.4 → 39.4, winner 49.8 → 54.5, lead 7.4 → 7.9. The quadlet cards got stronger and the other cards a little weaker. Greek: Hérodotosz 39% on the winner's side (median 30%), Nagy Sándor 36%, the old társadalom cards 28–32% (25–26% before); Cserépszavazás 22%, Kr. e. V. század 23%, Népgyűlés 24% (30% before). Hunyadi (median 31.5%): Szultán and Oszmán Birodalom 37%, Zsoldos 27%. No card is 10 points from its deck's median, so no value changed; the check with the main card in the deck is still to do.

| | Greek | Anjou | Hunyadi |
|---|---|---|---|
| Average score (first version) | 34.9 (26.4) | 44.5 (25.5) | 38.2 (24.9) |
| Lead over second place | 6.8 | 9.5 | 8.4 |
| Cards played per game | 20.8 | 23.7 | 23.8 |
| Of them placed by category | 0.6 | 1.0 | 1.2 |
| Cards discarded per game (first version) | 0.5 (5.5) | 0.7 (10.5) | 0.4 (8.4) |
| Strongest cards (share of their plays made by the winner; deck average about 31–34%) | Kr. e. 490 41%, Hellenizmus 39% | I. Károly 42% (played only when Szent Korona-tan takes him off the table), I. Lajos and 1351 36%, Szent Korona-tan 35% (median 31%) | Szekérvár 43%, Oszmán Birodalom 39% |
| Weakest | Polisz 26% | 1301 25%, 1396 and Bandérium 27%, Kapuadó 27%, Szent Korona 28% | 1458–90 28% |

The same-category bonus is now a flat +1 (`RULES.sameCat`), once per placed card. Before it was +1 for every card of the same-category area, capped at +5 and then +3 (the history below). Without the cap, the large Anjou politika area (12 cards) and Hunyadi hadi area (13 cards) gave +6.7 points on average for a category placement, up to +12. The cap brings category placements down from 5.4 to 3.7 (Anjou) and from 6.3 to 3.9 (Hunyadi) per game, with the same number of discards. "One fitting side is enough" then cut discards from 0.75 to 0.42 (Greek), 2.05 to 0.82 (Anjou) and 0.58 to 0.43 (Hunyadi) per game, and category placements to 0.7, 3.1 and 3.1, because more cards fit by bubbles. Lowering the cap from +5 to +3 then brought category placements down to 0.7, 1.8 and 1.8 and the average score by about 1 point (Anjou 42.6 → 41.7, Hunyadi 39.4 → 38.2), with the same number of discards. Setting gained cards aside changed the scores by less than 0.1 point. The flat +1 then halved category placements in the Anjou deck (1.8 → 1.0) and cut them in the Hunyadi deck (1.8 → 1.2); average scores stayed the same, discards rose slightly (Anjou 0.83 → 0.91). The other suggestions are in `docs/egyensuly.html`.

The earlier power suggestions are applied (extra-card cards skip their next draw, 1456 lost its shield, stronger duels for Bandérium, Fekete sereg and Zsoldos, three cards take a card back from the discard pile). 1335, 1351 and Visegrád now let the player move any card on the table or swap two; only new key pairs (+3) and newly completed quadlet blocks (+5) score. Perszonálunió takes a card from the discard pile instead, and the next card its player draws is discarded (see `docs/kepessegek.md`). Changing a value by 1 moves a card's win rate by only 1–3 percentage points.

**Turn order** with the skip draw (Anjou, 4 players, main card in the middle): the starter won 25%, before the skip draw 29%; with the main card in the deck 27% (30%). With the leftover cards face down under the discard pile it is 24% in the middle start (28% in the deck), 3 players 35%, 2 players 53%; with them face up on the pile it was 30%. **Earlier** (2000 computer games per deck and player count, win share by seat from the starter). Before the even deal, the starter won more where the deck did not divide: Anjou 3 players 38% (fair 33%), 4 players 29% (25%), 6 players 21% (17%). With it: 36%, 26%, 18%; the per-card win shares stayed in the same range. Ending the game at the end of a full round instead was worse: when a power empties the deck mid-round, the early seats lose their last card, and the last seat won 31–37% with 4–6 players. Two things remain: with 2 players the starter wins 52–54% in every deck, even with an even split, and later seats score a little more per card because the table is fuller.

Tools: `node tools/balance.js anjouk 1500 4` (points per card: average, lowest, highest), `node tools/calibrate.js <folder>` (repeats the calibration), `node tools/report.js <before> <after> [variants]` (writes the report), `--rules '{"catPlace":false}'` on balance.js tries a rule variant, `node tools/ertekek.js` (checks the values against the rule; `--write` writes the Greek values). All general numbers are in `RULES` at the top of `js/engine.js`.

## 4. Essay mode (Esszéíró)

- One **row** is one paragraph, read from left to right.
- Two cards **side by side** produce the sentence that links them.
- A card **below** another links the paragraph to the previous one.
- A red **?** marks neighbours with no connection. The text then starts a new thought.
- The first card in a row is defined, so a different order gives a different text.
- There are three tasks with a sample layout each, and a checklist (date, place, person, terms, paragraphs, coherence, missing key cards). The checklist is a reminder, not official exam scoring.
- After a game, **Esszé ebből az asztalból** turns the finished table into an essay.

## 4b. Free layout (Kirakó)

- Any card can go anywhere on the 10 × 6 board, by clicking or dragging. Dropping a card on another swaps them; dropping it back on the card list takes it off.
- Every card shows its points in its corner, counted with the game rules (`Engine.scoreLayout` in `js/engine.js`). The list on the right gives the breakdown and the link sentences, and the total.
- **Scoring order:** by default in the order the cards were placed, like in the game (a moved card becomes the latest). The other option scores every card as if it were placed last, with all its neighbours already there; that total counts neighbour values twice.
- A card that would be illegal in the game (it does not fit a neighbour, or touches nothing) is outlined in red, scores 0, and the list says why.
- Only point-giving powers count (doubled values, points per touching card). Duels, shields and the other powers do nothing here.
- **Az összes lap kirakása** puts the main card in the middle and then always the card and place worth the most points, until no card fits.
- The layout is saved in the browser, one per deck.

## 5. Files

| File | Content |
|---|---|
| `data/*.js` | one file per deck: cards, bubbles, values, powers, all sentences, essay tasks, picture credits |
| `img/gorogorszag`, `img/anjouk`, `img/hunyadiak` | card pictures (640 × 384) |
| `js/engine.js` | rules, with every general number in `RULES` at the top |
| `js/essay.js` | essay generator |
| `js/cards.js`, `js/view-*.js`, `css/style.css` | drawing and screens (`view-free.js` is the Kirakó) |
| `nyomtatas.html?pakli=…`, `kartyak-*.pdf` | printable cards (6 × 6 cm), tokens, helper cards, short rules and score sheet |
| `tools/test.js` | `node tools/test.js` checks the rules, the powers, that the drawn half-bubbles give exactly the listed pairs, and that every pair has a sentence |
| `tools/simulate.js` | `node tools/simulate.js anjouk 1500 4` gives the balance report |
| `tools/balance.js`, `tools/calibrate.js`, `tools/report.js`, `tools/kategoriak.js`, `tools/ertekek.js` | points per card (base, bonus, power), value calibration, the chart report `docs/egyensuly.html`, the power types, and the value rule with the ±1 corrections |
| `tools/serve.js` | small local server for testing |
| `tools/paklik/` | the source of the two newer decks. `content.js` has the texts, powers and essay tasks, `fix.json` the value corrections (the Greek ones are in `gorog_fix.json`), `conns.js` the quadlets, `user_links.json` the links from the Excel file. `node gen.js ../..` in that folder writes `data/anjouk.js` and `data/hunyadiak.js` again and **overwrites changes made directly in them** |

### Pictures

They come from Wikimedia Commons. The textbook pictures (nkp.hu, Történelem 9.) cannot be used: the Oktatási Hivatal does not allow NKP content to be published on any other site, and many of its photos are Shutterstock or Bridgeman pictures licensed to the publisher only. The Greek deck uses free versions of the same subjects where the textbook has them: Periklész in his helmet, the Hérodotosz bust, the Themisztoklész ostraca, a hoplite vase (Falanx), Myron's Discus Thrower (Kr. e. V. század), the School of Athens (Filozófia), Athens reconstructed (Athén) and the Acropolis today. Most pictures are in the public domain. Végvár, Kapuadó, 1335, Visegrád, Kolozsvár, 11 Greek pictures, 9 Cold War pictures (Kétpólusú világ, ENSZ, Vasfüggöny, Kitelepítés, 1955, Afganisztán, Berlin, NSZK, Közel-Kelet) and 15 XXI. század pictures (all but Európai Unió, Euró and 1999) are CC BY or CC BY-SA, so **their credits must stay**: they are in the Szabályok tab and on the printed score sheet.

**Card layout.** The picture is on top. The category and value label covers the picture by only a quarter of its height; the name and the power sit centred in the band between the label and the bottom half-bubbles (`.card.pic .body` in `css/style.css`). The picture height is the largest that fits the longest texts at the current letter sizes: 49% on every card (no power is longer than four lines, and a two-line name has at most two lines of power under it), 44% on the table in narrow windows, where the names are larger. Keep new power texts within these limits; on a quadlet card the line „Négyes: … Sarokkal is illik.” counts too. To check, open `nyomtatas.html` and look for text running into the bottom bubbles. In narrow windows Szabad királyi város and Sarkalatos nemesi jogok still run to three lines on the table.

## 6. Adding the next topic

1. Fill in the cards and the links in the same layout as `kategoriak.xlsx` and `kapcsolatok.xlsx`. Mark the key pairs.
2. `tools/paklik/solve.py` (Python with `ortools`) finds connections and places for the half-bubbles that give exactly those links.
3. Write one sentence for each pair. Each sentence must **name its own subject**, because the essay mode can put it after any other sentence.
4. Choose the powers, calculate the values from section 3, then run the test and the simulation.

## 7. Next steps

1. **Check the history.** Please read the sentences in the Kapcsolatok tab before students use them.
2. **Playtest** each deck with one group.
3. Online play with a room code. The rules are already separate from the screens, so they can be reused on a server.

Open point: the icons were redrawn, because the JPGs in your folder carry stock-photo watermarks.
