# Töri kártyajáték: plan and design

Sample deck: **Az ókori Görögország**, 23 cards from `kategóriák.xlsx`. To play, open `index.html` in a browser. No install or server is needed.

## 1. How cards attach: the taxonomy

Each card has three layers.

| Layer | What it decides | On the card |
|---|---|---|
| **Category** (politika, hadi, kultúra, társadalom, helyszín) | the special effect | icon |
| **Theme** | which story the card belongs to | bubble **colour** and Greek letter |
| **Role** in the theme | what it can join | bubble **size** |

There are three bubble sizes and two matching rules:

- **Ring + dot** (gyűrű + pötty) is whole and part. The dot fits inside the ring. Two dots never match.
- **Disc + disc** (korong + korong) is a pair of equals.

Size matters because colour alone would be wrong. Kr. e. 490 and Kleiszthenész both belong to Athén, but not to each other. Both have a blue dot, and only Athén has the blue ring.

| Theme | Ring | Dots | Discs |
|---|---|---|---|
| Α Athén | Athén | Kr. e. 490, Kr. e. 508, Kr. e. V. század, Akropolisz, Periklész, Kleiszthenész, sztratégosz, all 5 society cards, népgyűlés\*, cserépszavazás\* | |
| Τ Társadalom | | | városállam, polisz, arisztokrácia, démosz, demokrácia |
| Δ Demokrácia | Kr. e. 508 | Kleiszthenész, cserépszavazás, demokrácia, arisztokrácia | demokrácia, démosz, népgyűlés, cserépszavazás, Kleiszthenész, Periklész |
| Κ Klasszikus kor | | | Kr. e. V. század, Akropolisz, Periklész, Hérodotosz, filozófia |
| Π Perzsa háborúk | sztratégosz | Periklész | Kr. e. 490, falanx, sztratégosz, Hérodotosz |
| Φ Filozófia | | | filozófia, Platón, Arisztotelész, polisz |
| Η Hellenizmus | Nagy Sándor | falanx, Arisztotelész, Alexandria, hellenizmus | hellenizmus, Alexandria, filozófia |

\* My additions to your Athén list. Your Nagy Sándor list is used exactly as you gave it.

This gives 72 valid pairs. Each has its own Hungarian sentence, which the game shows when the pair is made and the essay mode reuses. You can check every pair in the **Kapcsolatok** tab.

## 2. Rules

1. 4–6 players, at most 2 cards in hand. Play one, score, resolve its effect, draw back to 2.
2. Attach the card to cards on the table, or place it apart to start a new group. If it touches several cards, it must match **all** of them.
3. **Score** = the card's own value + the values of the cards it touches + bonuses.

| Category | Bonus |
|---|---|
| Kultúra | (number of culture cards in the group)²: 1, 4, 9, 16, 25, 36 |
| Társadalom | Quarter circles in the corners, so society cards can also join corner to corner. One-time bonus when quarters meet: 2 quarters +2, 3 quarters +3, full circle +8. Afterwards anyone who attaches a card to that group gets +1, or +2 for a full circle. |
| Politika, hadi | Individual effects, below. They only work when the card is attached to a group. |

| Card | Effect |
|---|---|
| Nagy Sándor (3) | Duel with strength 3. The target shows their strongest card. Difference of 2 or more: **out of the round**. Difference of 1: **skips**. |
| Falanx (2) | The same duel with strength 2. |
| Sztratégosz (2) | Duel with strength 2, +1 for each military card it touches. |
| Kr. e. 490 (3) | Marathon: a shield against the next effect aimed at you. |
| Cserépszavazás (1) | The target loses a random card and skips. |
| Népgyűlés (2) | Votes against the leading opponent, who skips. |
| Kleiszthenész (2) | Territorial reform: everyone passes a random card to the next player. |
| Kr. e. 508 (2) | Swap your remaining card with a target's random card. |
| Periklész (2) | Napidíj: draw and play another card at once. |

**Skip** means the player only draws back to 2 and plays nothing. **Out** lasts until the end of the round, and points are kept. Lost cards go to the bottom of the deck, so every term still reaches the table.

**Tanuló** mode shows bubbles and possible places. **Vizsga** mode hides both, and a wrong match costs 1 point.

## 3. Card values (0–3)

The fewer connections a card has, the harder it is to place, so the more it is worth:

| Connections | 3–4 | 5–6 | 7–9 | 10+ |
|---|---|---|---|---|
| Value | 3 | 2 | 1 | 0 |

Culture cards get −1 because of their squared bonus. There are four hand-made exceptions: Periklész +2, Kleiszthenész +1, Hérodotosz +1, falanx −1.

| Value | Cards |
|---|---|
| 3 | Nagy Sándor, Kr. e. 490, Alexandria |
| 2 | Periklész, Kleiszthenész, Platón, Arisztotelész, városállam, arisztokrácia, népgyűlés, falanx, sztratégosz, hellenizmus, Kr. e. 508, Akropolisz |
| 1 | Hérodotosz, polisz, démosz, cserépszavazás, Kr. e. V. század |
| 0 | Athén, demokrácia, filozófia |

### What the simulation shows

Computer players, 1500 games with 4 players. They play greedily, so real students will differ.

- Average score 40, winner 57, about 3 groups on the table at the end.
- About 0.4 players are knocked out per game, and 1.8 skips come from duels and votes. Nobody is out for long.
- The full society circle is completed in 66% of games.
- Non-culture cards are balanced: the player who plays one wins 20–26% of the time (25% is neutral).
- **Culture is strong:** 34% of all points, and its players win 33–36% of the time. One late card can score 36.

If culture feels too dominant in class, set `cultureExponent` to `1.5` in `js/engine.js`. In an 800-game test the winner's lead fell from 13.5 to 6.6 points.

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
| `data/gorogorszag.js` | cards, bubbles, values, all sentences, essay tasks |
| `js/engine.js` | rules, with every adjustable number in `RULES` at the top |
| `js/essay.js` | essay generator |
| `js/cards.js`, `js/view-*.js`, `css/style.css` | drawing and screens |
| `tools/test.js` | `node tools/test.js` checks the rules, your two examples and that every pair has a sentence |
| `tools/simulate.js` | `node tools/simulate.js 1500 4` gives the balance report |

## 6. Adding the next topic

1. Fill in the same spreadsheet layout for the topic.
2. Choose 5–7 themes. For each, ask: is there one centre (ring and dots), or are the cards equals (discs)?
3. Give each card 1–4 bubbles. Aim for 3–10 connections, with one or two hubs.
4. Write one sentence for each pair. Each sentence must **name its own subject**, because the essay mode can put it after any other sentence.
5. Calculate the values from section 3, then run the test and the simulation.

## 7. Next steps

1. **Check the history.** I wrote the sentences from general knowledge, so please read them in the Kapcsolatok tab before students use them. The loosest links are Akropolisz–filozófia and Periklész–filozófia.
2. **Playtest** with one group, and watch the culture bonus and how it feels to be knocked out.
3. Topic picker and a second deck.
4. Printable cards.
5. Online play with a room code. The rules are already separate from the screens, so they can be reused on a server.

Open points:

- `gazdaság` and `ország` are empty in the spreadsheet. A coin icon is ready. A possible economy effect is trade: swap a card with the deck.
- The icons were redrawn, because the JPGs in your folder carry stock-photo watermarks.

Decided:

- The small society bonus goes to whoever attaches a card, not to the player who built the structure. This keeps the paper version simple, because nobody has to track ownership.
