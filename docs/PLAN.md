# Töri kártyajáték: plan and design

Three decks are playable:

| Deck | Cards | Links | Key pairs | Address |
|---|---|---|---|---|
| Az ókori Görögország | 22 | 63 | 17 | `index.html?pakli=gorogorszag` |
| Az Anjouk és Luxemburgi Zsigmond | 26 | 69 | 19 | `index.html?pakli=anjouk` |
| A Hunyadiak | 26 | 73 | 19 | `index.html?pakli=hunyadiak` |

To play, open `index.html` in a browser and choose the topic at the top. No install or server is needed. The links and key pairs of the two newer decks are exactly the ones in `kapcsolatok.xlsx`.

## 1. How cards attach: half-bubbles on the sides and corners

Every card is a square. Half-bubbles sit on its four sides, and society cards also have quarter circles in their corners.

**The one rule: put two cards side by side. If the touching sides make at least one full circle of one colour, they fit.** Other half-bubbles on those sides don't matter. Cards are not rotated.

It works the same way on screen and on paper, because positions are percentages of the card's side.

Each side has five places, numbered -2 to 2 (left to right, or top to bottom). Every connection has its own colour and place:

- **Equals** use the same place on all four sides, so every card in the set fits every other one.
- **Centre and members** (Athén, Nagy Sándor) use mirrored places. A member's half meets the centre's half, but two members' halves slide past each other. So Kr. e. 490 and Kleiszthenész both fit Athén, but not each other.
- **Society corners** are quarter circles. Two society cards always fit, also corner to corner, and four of them make the full circle.

The Greek connections are below. Those of the other two decks are listed in the **Szabályok** tab.

| Colour | Connection | Place | Cards |
|---|---|---|---|
| Α Athén | Athén és ami hozzá tartozik | ±2, mirrored | **Athén** (centre) with: Kleiszthenész, Periklész, Polisz, Arisztokrácia, Démosz, Demokrácia, Népgyűlés, Cserépszavazás, Sztratégosz, Kr. e. 490, Kr. e. 508, Kr. e. V. század, Akropolisz |
| Τ Társadalom | Athén társadalma | corners | Polisz, Arisztokrácia, Démosz, Demokrácia |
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

This gives 63 valid pairs, each with its own Hungarian sentence. Check them in the **Kapcsolatok** tab.

Népgyűlés and cserépszavazás are my additions to your Athén list. Your Nagy Sándor list is used exactly as you gave it.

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

1. 2–6 players, chosen on the start screen (4 by default). Everyone holds **one** card. At the start of your turn you draw a second one and play one of the two. If you already hold two, you don't draw.
2. Attach the card to cards on the table, or place it apart to start a new group. If its sides touch several cards, it must fit **all** of them.
3. **Score** = the card's own value + the values of the cards it touches directly + bonuses. Then use the card's power.
4. A player who loses their card because of an effect draws a new one at once.

| Category | Bonus |
|---|---|
| Key pair | +3 for each + and 3 that meet |
| Kultúra | +1 for every culture card in the group, this one included |
| Társadalom | Quarter circles in the corners, so society cards can also join corner to corner. 2 quarters +1, 3 quarters +2, full circle +5. The full circle shows a 5. Each step scores once in a group |
| Gazdaság | Doubles the value of the named cards on the 8 places around it. Cards at its corners need no connection |
| Athén | When placed: +1 for every card in the group that fits Athén but does not touch it |

Powers only work when the card is attached to a group. Every power is printed on its card. The decisions are in `kepessegek.md`.

**Duel:** the target shows their card. Strength minus its value: 2 or more = **out**, 1 = **skips**, 0 or less = held off.

**Skip** means the player draws and plays nothing in their next turn. **Out** lasts until the end of the round, and points are kept. When only two players are still in, a knock-out becomes a skip, so the round never stops early. Lost cards go to the bottom of the deck, so every term still reaches the table.

**Tanuló** mode shows bubbles and possible places. **Vizsga** mode hides both, and a wrong match costs 1 point.

## 3. Card values (0–3)

The fewer connections a card has, the harder it is to place, so the more it is worth:

| Connections | 3–4 | 5–6 | 7–9 | 10+ |
|---|---|---|---|---|
| Value | 3 | 2 | 1 | 0 |

Culture cards get −1 because of their group bonus. These were changed by hand after the simulation:

| Deck | Corrections |
|---|---|
| Greek | Periklész +1, Hérodotosz +1, falanx −1 |
| Anjou | I. Károly +2, I. Lajos +1, Zsigmond +1, fő- és köznemesség +1, perszonálunió −1, aranyforint −1 |
| Hunyadi | Mátyás +2, Hunyadi János +1, 1456 −1 |

### What the simulation shows

Computer players, 1500 games per deck with 4 players. They play greedily, so real students will differ.

| | Greek | Anjou | Hunyadi |
|---|---|---|---|
| Average score | 34.8 | 45.7 | 39.7 |
| Winner's score | 45.6 | 58.3 | 54.4 |
| Lead over second place | 6.6 | 8.2 | 8.3 |
| Points from key pairs | 24% | 20% | 20% |
| Strongest cards (on the winner's side; 25% is average) | Periklész 41%, Kr. e. 490 38%, Nagy Sándor 36% | Perszonálunió 43%, I. Lajos 42%, I. Károly 36% | 1456 44%, 1458–90 38%, Oszmán Birodalom 36% |

Perszonálunió, I. Lajos, Periklész and 1458–90 are strong because they give an extra card. If they feel too strong in class, lower their values first.

All general numbers are in `RULES` at the top of `js/engine.js`.

## 4. Essay mode (Esszéíró)

- One **row** is one paragraph, read from left to right.
- Two cards **side by side** produce the sentence that links them.
- A card **below** another links the paragraph to the previous one.
- A red **?** marks neighbours with no connection. The text then starts a new thought.
- The first card in a row is defined, so a different order gives a different text.
- There are three tasks with a sample layout each, and a checklist (date, place, person, terms, paragraphs, coherence, missing key cards). The checklist is a reminder, not official exam scoring.
- After a game, **Esszé ebből az asztalból** turns the finished table into an essay.

## 5. Files

| File | Content |
|---|---|
| `data/*.js` | one file per deck: cards, bubbles, values, powers, all sentences, essay tasks, picture credits |
| `img/anjouk`, `img/hunyadiak` | card pictures (640 × 384) |
| `js/engine.js` | rules, with every general number in `RULES` at the top |
| `js/essay.js` | essay generator |
| `js/cards.js`, `js/view-*.js`, `css/style.css` | drawing and screens |
| `nyomtatas.html?pakli=…`, `kartyak-*.pdf` | printable cards (6 × 6 cm), tokens, helper cards, short rules and score sheet |
| `tools/test.js` | `node tools/test.js` checks the rules, the powers, that the drawn half-bubbles give exactly the listed pairs, and that every pair has a sentence |
| `tools/simulate.js` | `node tools/simulate.js anjouk 1500 4` gives the balance report |
| `tools/serve.js` | small local server for testing |
| `tools/paklik/` | the source of the two newer decks. `content.js` has the texts, powers and essay tasks, `fix.json` the value corrections, `user_links.json` the links from the Excel file. `node gen.js ../..` in that folder writes `data/anjouk.js` and `data/hunyadiak.js` again and **overwrites changes made directly in them** |

### Pictures

They come from Wikimedia Commons. The textbook site (nkp.hu) blocks downloads, and many of its photos are licensed to the publisher only. Most pictures are in the public domain. Végvár, Kapuadó, 1335, Visegrád (both decks) and Kolozsvár are CC BY-SA, so **their credits must stay**: they are in the Szabályok tab and on the printed score sheet. The Greek deck has no pictures yet.

## 6. Adding the next topic

1. Fill in the cards and the links in the same layout as `kategoriak.xlsx` and `kapcsolatok.xlsx`. Mark the key pairs.
2. `tools/paklik/solve.py` (Python with `ortools`) finds connections and places for the half-bubbles that give exactly those links.
3. Write one sentence for each pair. Each sentence must **name its own subject**, because the essay mode can put it after any other sentence.
4. Choose the powers, calculate the values from section 3, then run the test and the simulation.

## 7. Next steps

1. **Check the history.** Please read the sentences in the Kapcsolatok tab before students use them.
2. **Playtest** each deck with one group.
3. Pictures for the Greek deck.
4. Online play with a room code. The rules are already separate from the screens, so they can be reused on a server.

Open point: the icons were redrawn, because the JPGs in your folder carry stock-photo watermarks.
