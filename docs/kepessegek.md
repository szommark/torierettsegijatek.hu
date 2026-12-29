# Special powers: decisions

Every power counts only the cards that **touch** the card just played: the 4 side neighbours, plus a corner neighbour from the same quadlet. Doubling adds the values of those touching cards once more.

| Deck | Card | Power |
|---|---|---|
| Hunyadi | rendkívüli hadiadó | doubles the touching hadi cards |
| Hunyadi | füstpénz | doubles the touching location cards |
| Anjou | regálé | Királyi jövedelem: +1 for every touching king card (Károly is the only king it fits). No doubling: the Anjou deck has no doubler powers |
| Anjou | kilenced, kapuadó, aranyforint | no power (their doubling was removed); they score through the quadlet and their links |
| Anjou | I. Károly | +2 points for every economic card next to it |
| Anjou | I. Lajos | Hadjáratok: draw a random card from the discard pile, including the leftover cards lying face down under it (if there is any card), score its value, then put it back (a face-up card is shuffled into the pile, a face-down one goes back under it). Replaces Két korona (extra card), which made Lajos the strongest card (38%). With the face-down leftovers his pile is never empty with 4 players: 2.4 points per play, 36% on the winner's side (median 31%) |
| all | quadlet | every deck has one quadlet with more than four cards. Its cards fit each other at the sides and at the corners; any 4 of them in a 2×2 block score +5, and one game can have several blocks. Greek: “A görög világ”, 12 cards (Athén társadalma, Makedón uralom and Görög tudomány, merged). Anjou: “Társadalom és gazdaság”, 8 cards (Társadalom and A király és a földesúr jövedelmei). Hunyadi: “Mátyás állama és az Oszmán Birodalom”, 8 cards (Mátyás udvara és kincstára and Az Oszmán Birodalom). The new corner links have sentences but do not count toward the card values |
| Anjou | Zsigmond | Végvárrendszer: shield against the next effect |
| Anjou | perszonálunió | Közös uralkodó: look through the discard pile and set one card aside. At your next turn the card you draw goes to the discard pile, and the set-aside card comes into your hand (`salvage`, `burn`). Value 3 |
| Anjou | sarkalatos nemesi jogok | Nemesi kiváltság: shield against the next effect |
| both | Szent Korona | Koronázás: +3 for every king card it touches |
| Anjou | Szent Korona-tan | A korona nevében: take a king card off the table (the table must stay one group) and set it aside. At your next turn the card you draw goes to the discard pile, and the king comes into your hand: play it or keep it. Replaces +1 for every touching politika card. Value 3 (the −1 of the earlier round was taken back). At value 3: 35% on the winner's side with Károly in the middle (median 31%); it takes Károly in 52% of its plays, and Károly's player wins 42% of those games (+10.6 from the median, only in this mode; his value is 0) |
| Anjou | bandérium | Zászló alatt: duel 2, +1 for each king or nobility card it touches |
| Anjou | végvár | Védelmi vonal: no effect can hit you until the start of your next turn |
| Anjou | 1301 | everyone shows their strongest card, the lowest is out; if the lowest is I. Károly (value 0), its holder only misses a turn (`spare`). The player of 1301 also shows a card |
| Anjou | 1308 | Királyválasztás: look at the top 3 cards, keep one, put the others back in any order |
| Anjou | 1335 | Kereskedelem és városok: the player chooses: move any card on the table anywhere it fits, or swap two cards on the table (`shift`). Only new key pairs (+3 each) and newly completed quadlet blocks (+5 each) score |
| Anjou | 1351 | Ősiség és kilenced: the same as 1335 (`shift`) |
| Anjou | 1396 | Keresztes hadjárat: duel 3, if you lose or draw you miss your next turn |
| Anjou | Nikápoly | Vereség: if the target holds a hadi card, it goes under the deck and they skip |
| Anjou | Lengyelország | Szövetséges: take a card back from the discard pile |
| Anjou | Visegrád | Kereskedelem és városok, like 1335 (`shift`). Value 2 (the Hunyadi deck has no Visegrád now) |
| Anjou | Képes Krónika | Krónikás: take a card from the discard pile into your hand (changed: no date can touch it) |
| Hunyadi | Mátyás | Központosítás: use the power of one card he touches again |
| Hunyadi | Hunyadi János | Törökverő: duel 3, an Ottoman card always loses |
| Hunyadi | kormányzó | use the effect of any politika card it touches |
| Hunyadi | szultán | everyone puts their card at the bottom of the deck and draws a new one |
| Hunyadi | szekérvár | Mozgó erőd: shield, and the attacker misses their next turn |
| Hunyadi | szpáhi | raid: duel, if you win you steal the card, keep it, and don't draw at your next turn |
| Hunyadi | janicsár | Elit gyalogság: duel 2, or 3 next to the szultán |

## Discard pile (all decks)

Each round starts with the main card face up in the middle (this can be switched off on the start screen). A card must fit at least one card already on the table (it may also touch cards it does not fit; they score nothing), or go next to cards of the same category only (side to side). A card placed only by category scores its own value +1 (once, however many same-category cards it touches; their values do not count), and has no power. A card that fits another card and also touches a same-category card it does not fit gets the same +1, once. If you cannot place any card, put one of your cards on the discard pile; your turn ends. Cards that take a card back: Hérodotosz (Greek), Képes Krónika and Lengyelország (Anjou), Corvina (Hunyadi).

A card gained by a power (taken back from the discard pile, kept from the top of the deck by 1308, won in a duel by Szpáhi) is **set aside** face down. At your next turn you take it into your hand instead of drawing. So outside your turn you always hold exactly one card, and a duel target cannot choose between two.

Human players draw by clicking the face-down deck at the start of their turn. The discard pile lies face up next to it; click it to see every discarded card, newest first.

## Move powers (research)

A move power takes a card already on the table and puts it in a new place where it fits; the player scores it again. Two forms exist in the engine: **next to this card** (default: the moved card must touch and fit the card just played) and **anywhere** (`anywhere: true`). `of` limits which cards can move (for example only kings). The table must stay one connected group. The Anjou research (`docs/anjou-kutatas.html`) found 3 cards of 25 with the "next to this card" form ideal; "anywhere" is too strong. **Before the move-or-swap power** (history): the Anjou deck had three: Perszonálunió, 1335 and Visegrád. Each moved one of the 8 gazdaság and társadalom cards, which form the two quadlets, anywhere it fits a card (`anywhere: true`), and the moved card scores only the full-quadlet bonus (`score: 'quad'`). With all points the "anywhere" form was too strong (40–43% on the winner's side, deck average 31%); half the points 36–37%, own value only 33–35%. With the quadlet bonus only: Perszonálunió 31%, 1335 31%, Visegrád 30%, and a scoring move happens about once in 14 games (the computer moves only for +5; a player may also move for 0 points). **Exchange (1351):** two of the same 8 cards swap places (`kind: exchange`). Both must fit at least one card at the new place, and only a full quadlet that the swap completes scores (+5 each). The computer swaps only for points; a player may also swap for 0. With 3000 games: 1351 34% on the winner's side (44–45% with its old "keep only next to politika" rule). Other `score` options in the engine: 'half', 'own'; without it the moved card scores all its points (Osztrák tartományok, Hunyadi).

**Move or swap (`kind: shift`, now):** these powers scored too rarely (about 2% of plays), so 1335, 1351 and Visegrád now share one power. The player chooses one: move **any** card on the table (not the card just played) to any free place where it fits at least one card, or swap **any two** cards on the table if both fit at their new places. The table must stay one connected group. Nothing scores for the card itself: only the side-touching key pairs that did not exist before (+3 each, `RULES.pairBonus`) and the 2×2 quadlet blocks that the move completes (+5 each). The computer takes the option with the most points and skips if none scores. A human player does it by hand on the table: click the card to move, then an empty place (move) or another card (swap); a 0-point option is allowed, and the player may skip. In learner mode the movable cards, the legal places and the swap partners are marked with their points; in exam mode nothing is marked, and an illegal choice only shows why (no penalty), so the player can try again. The two Anjou quadlets are merged into one 8-card quadlet, so any four of those cards in a 2×2 block score, and their corners fit each other. The 11 new corner links between the old quadlets have a sentence each in `tools/paklik/user_links.json`, but they do not count toward the card values (`valueIgnore` in `conns.js`), so the values stayed. Perszonálunió got a new power instead (see the table above). With 3000 games (4 players, Károly in the middle): 1335, Visegrád and 1351 score with their power in 49%, 53% and 56% of their plays (before 1.5–2.7%), about 2.5 points per play, and are 34%, 33% and 36% on the winner's side (median 31%). Full quadlet blocks rose from 0.28 to 2.4 per game, the average score from 38.4 to 44.7. No card is 10 points from the median in either mode, so no value changed (`docs/anjou-allapot.html`).

## Greek deck

| Card | Power |
|---|---|
| Nagy Sándor | Hódítás: duel 3. Value 3, but when a player holding him is attacked in a duel, he defends with 0 |
| Periklész | Napidíj: draw and play another card at once; no draw at your next turn |
| Hérodotosz | Történetírás: take a card back from the discard pile |

## Hand rule (correction, all decks)

Every player holds **one** card. The active player draws a second one at the start of the turn and plays one of the two.
If a player already holds two cards at the start of the turn, they don't draw.
A player who loses their card draws a new one at once.

## More powers

| Deck | Card | Power |
|---|---|---|
| Hunyadi | fekete sereg | Állandó hadsereg: duel 3, +1 if it touches an economic card |
| Hunyadi | zsoldos | Zsoldfizetés: duel 2, pay points for +1 strength, at most +2. Price: **3 points** for each +1 (see below) |
| Hunyadi | Corvina | Könyvtár: take a card back from the discard pile |
| Hunyadi | 1443–44 | Hosszú hadjárat: duel 2, if you win you may attack another opponent with strength 1 |
| Hunyadi | 1444 | A király eleste: if the target holds a king card, they are out |
| Hunyadi | 1453 | Faltörő ágyú: duel 2, ignores and destroys shields |
| Hunyadi | 1456 | Déli harangszó: +1 for every touching hadi card (no shield any more) |
| Hunyadi | 1458–90 | Hosszú uralkodás: draw and play another card at once; no draw at your next turn |
| Hunyadi | Kolozsvár | Álruhás király: look at the card of one opponent |
| Hunyadi | Várna | Vesztett csata: you and the target show your cards, the lower one is out (can be you), tie: nothing |
| Hunyadi | Nándorfehérvár | Az ország kapuja: no effect can hit you until the start of your next turn |
| Hunyadi | Kenyérmező | duel 2, +1 if the target shows an Ottoman card |
| Hunyadi | Oszmán Birodalom | Terjeszkedés: +1 for every touching location card and Ottoman card |
| Hunyadi | Csehország | Prágai fogság: the target misses their next turn |
| Hunyadi | osztrák tartományok | Új székhely: move a card that is already on the table next to it if it fits, and score that card again with its bonuses |
| Hunyadi | 1444 | counts as ruler: Mátyás, kormányzó, szultán, Hunyadi János |

## Price of the zsoldos

The simulation (about 3,900 games for each case) shows how much the extra strength is worth when it is free:

| Players | +2 strength is worth |
|---|---|
| 2–3 | about 3–4.5 points |
| 4–5 | about 1–1.5 points |

So +1 is worth about 2 points at most. The price is 3, the minimum you gave, so it only pays off in the right situation, for example after seeing the target's card with Kolozsvár. To change it, edit `hirePrice` in `js/engine.js`. The text on the card follows it, but the PDF has to be made again.

## Cold War deck (Hidegháború, playable)

The links, values and powers are in `docs/kapcsolatok.xlsx` (sheet Hidegháború, and Értékek rows 84–112, where column H holds the value in the game and the check says OK); the game data is `data/hideghaboru.js`. The colour table on the Hidegháború sheet lists the bubbles of the game (the 16 connectors of `sol_h.json` and the quadlet). Every power uses a kind the engine already has (`js/engine.js`, `usePower`), so no engine change was needed. The values follow the link rule only: no value is corrected (see the simulation below).

Three tags drive the powers. Name them on the cards or in the rules, because players cannot guess them:

| Tag | Cards |
|---|---|
| kommunista (communist camp) | Hruscsov, Vorosilov, Varsói Szerződés, NDK, Mao Ce-tung, Kuba, Vietnam |
| nyugati (western camp) | Truman, Kennedy, NATO, NSZK |
| tömb (bloc) | NATO, Varsói Szerződés |

| Card | Value | Power | Engine |
|---|---|---|---|
| hidegháború (main) | 0 | Fegyverkezési verseny: +1 for every touching hadi card | `bonus` n 1 of hadi |
| Harry S. Truman | 1 | Truman-elv: duel 2, 3 against a communist card | `duel` power 2, `vs` kommunista |
| Nyikita Sz. Hruscsov | 2 | Kockázatos játszma: duel 3, if you do not win you miss your next turn | `duel` power 3, `risk` |
| John F. Kennedy | 3 | Tengeri zárlat: if the target holds a communist card, it goes under the deck, the target draws and skips | `strip` of kommunista |
| Kliment J. Vorosilov | 3 | Szövetséges ellenőrzés: swap your remaining card with the target's | `swap` |
| Mahatma Gandhi | 3 | Erőszakmentesség: no effect can hit you until the start of your next turn (was: shield) | `immune` |
| Mao Ce-tung | 3 | Kulturális forradalom: everyone passes their card to the next player | `pass` |
| kétpólusú világ | 2 | Két pólus: you and the target show your cards, the lower one is out, tie: nothing | `clash` |
| szuperhatalom | 1 | Nagyhatalmi nyomás: duel 2, +1 for every touching hadi card | `duel` power 2, `plus` hadi |
| ENSZ | 2 | Nemzetközi rendezés: move or swap (like 1335) | `shift` |
| NATO | 2 | Kollektív védelem: no effect can hit you until the start of your next turn (was: shield with counter) | `immune` |
| Varsói Szerződés | 1 | Testvéri segítség: duel 2, +1 for every touching communist card | `duel` power 2, `plus` kommunista |
| vasfüggöny | 2 | no power | – |
| berlini fal | 3 | A fal mögött: no effect can hit you until the start of your next turn | `immune` |
| kitelepítés | 3 | Kitelepítés: the target's card goes under the deck, the target draws and skips | `exile` |
| 1945 | 1 | Potsdami döntések: look at the top 3 cards, keep one, put the others back in any order | `top` `keep` |
| 1947 | 1 | A hidegháború kezdete: use the power of a touching card again | `reuse` of * |
| 1948 | 2 | Berlini blokád: the target misses their next turn | `skip` |
| 1949 | 2 | Új szövetségek: draw and play another card at once; no draw at your next turn | `extra` `nodraw` |
| 1955 | 2 | Két tömb: duel 2, 3 next to NATO or Varsói Szerződés | `duel` power 2, `near` tömb |
| Észak- és Dél-Korea | 2 | Koreai háború: duel 2, if you win you may attack another opponent with strength 1 | `duel` power 2, `chain` 1 |
| Vietnam | 1 | Gerillaháború: duel 2, 3 against a western card | `duel` power 2, `vs` nyugati |
| Afganisztán | 2 | A birodalmak temetője: duel 2, a communist card always loses | `duel` power 2, `auto` kommunista |
| Kuba | 1 | Rakétaválság: everyone shows their card, the lowest is out; if it is the main card, its holder only skips | `lowest`, `spare` the main card's id |
| Berlin | 1 | Légihíd: take a card back from the discard pile | `salvage` |
| NSZK | 1 | Gazdasági csoda: doubles the touching megosztott Európa cards | `bonus` double |
| NDK | 1 | Állambiztonság: look at the card of one opponent | `look` |
| Közel-Kelet | 3 | Válságövezet: everyone puts their card at the bottom of the deck and draws a new one | `refresh` |
| Izrael | 3 | Megelőző csapás: duel 2, ignores and destroys shields | `duel` power 2, `ignoreShield` |

Mix: 9 duels, 5 punishments without a duel, 3 defences, 6 hand-and-deck powers, 1 move-or-swap, 2 extra-step powers, 1 points, 1 doubler, 1 without a power. To watch in the first simulation: Kuba and 1947 are strong powers on value-1 cards, and three powers hit communist cards (Truman, Kennedy, Afganisztán) but only one hits western cards (Vietnam), so the communist cards may be weak in duels.

**Simulation** (3000 games, 4 players, both start modes: `node tools/balance.js hideghaboru 3000 4`, and the same with `--rules '{"mainFirst":false}'`). With the designed powers the two shields were the strongest cards, because the deck has 9 duels. NATO (shield with counter) was 54.5% and 47.2% on the winner's side (median 38.5% and 35.5%): +16 and +12 points, over the line in both modes. Gandhi (shield) was +11 and +9. Value 1 for NATO did not help (+11, +10), because its strength is its power. With only NATO changed, Gandhi became the only shield and crossed the line (+13.7 and +8.8 with an immune NATO, +13.0 and +10.3 with a duel NATO). So both got `immune`, like berlini fal. Now no card is 10 points from the median in either mode (median 38.8% and 35.9%), and no value is changed. Highest: 1948 (+7.0, +3.1) and Gandhi (+3.4, +1.2). Lowest: Kétpólusú világ (−9.4, −5.1), Észak- és Dél-Korea (−7.0, −4.1) and Szuperhatalom (−6.6, −4.9). Kuba (−5.1, −2.2) and 1947 (−2.8, −0.1) are not too strong. Average score 32.8 and 28.7, winner 53.1 and 43.4. The mix is now 9 duels, 5 punishments, 3 defences (all `immune`), 6 hand-and-deck powers, 1 move-or-swap, 2 extra steps, 1 points power, 1 doubler and 1 card without a power.

## Hungary in the 21st century (Magyarország a XXI. században, playable)

The deck is in the game (`data/xxiszazad.js`, `index.html?pakli=xxiszazad`). Its links, values and powers are in `docs/kapcsolatok.xlsx` (sheet XXI. század, and Értékek rows 114–131); the card texts and powers are in `tools/paklik/content.js`. Every power uses a kind the engine already has; Képviselet and Népszavazás add `decide` to `lowest`, because there a player, not the card, decides between out and skip. The powers name the three categories: magyar politika, európai integráció, uniós intézmények. The quadlet is „Az unió intézményei” (Európai Tanács, Európai Unió Tanácsa, Európai Parlament, Európai Bizottság, Brüsszel).

| Card | Value | Power | Engine |
|---|---|---|---|
| Európai Unió (main) | 0 | Közösségi jog: +2 for every touching uniós intézmények card | `bonus` n 2 |
| Medgyessy Péter | 2 | Száznapos program: draw and play another card at once; no draw at your next turn | `extra` `nodraw` |
| Gyurcsány Ferenc | 2 | Őszödi beszéd: look at an opponent's card and swap it with yours if you want | `lookswap` |
| közvetett demokrácia | 3 | Képviselet: everyone shows their card; the holder of the highest card decides whether the holder of the lowest is out or only skips. If two or more share the highest card, the lowest only skips; if two or more share the lowest, nothing happens | `lowest` `decide` top |
| közvetlen demokrácia | 3 | Népszavazás: everyone shows their card; every player still in the round votes whether the holder of the lowest is out or only skips. A tied vote means only a skip; if two or more share the lowest, nothing happens | `lowest` `decide` vote |
| integráció | 2 | Közeledés: move a card on the table next to it if it fits, and score that card again | `move` |
| euró | 3 | Közös pénz: doubles the touching európai integráció cards | `bonus` double |
| schengeni egyezmény | 3 | Szabad mozgás: swap your remaining card with the target's | `swap` |
| Európai Tanács | 1 | Csúcstalálkozó: use the power of a touching card again | `reuse` of * |
| Európai Unió Tanácsa | 3 | Soros elnökség: everyone passes their card to the next player | `pass` |
| Európai Parlament | 1 | Választás: the opponent with the most points misses their next turn | `skip` `leader` |
| Európai Bizottság | 1 | Kötelezettségszegési eljárás: duel 2, 3 against a magyar politika card | `duel` power 2, `vs` |
| 1957 | 3 | Római szerződés: +1 for every touching európai integráció and uniós intézmények card | `bonus` n 1 |
| 1992 | 3 | Három pillér: look at the top 3 cards, keep one, put the others back in any order | `top` `keep` |
| 1999 | 3 | Kollektív védelem: shield, and the attacker misses their next turn | `shield` `counter` |
| 2004 | 1 | Csatlakozás: take a card back from the discard pile | `salvage` |
| 2012 | 3 | Alaptörvény: no effect can hit you until the start of your next turn | `immune` |
| Brüsszel | 2 | Székhely: move or swap (like 1335) | `shift` |

Mix: 1 duel, 3 punishments without a duel, 2 defences, 5 hand-and-deck powers, 1 move, 1 move-or-swap, 2 extra-step powers, 2 points, 1 doubler. A quieter deck than the others, as fits the period. The two democracy cards were one card („Közvetett és közvetlen demokrácia”, Népszavazás with `spare` eu) until they were split; the Európai Unió rule went with it, so the holder of the main card (value 0) can now be put out too. In the game the decision is asked only if the lowest card's holder has no shield and at least 3 players are still in the round (with 2 a player only skips anyway). The decider may be someone other than the player whose turn it is (`pending.who`, `Engine.actor`); the screen names who decides or votes, because the shown cards are public. A computer player decides or votes for out, except on itself. Simulation (3000 games, 4 players, both start modes): no card is 10 points from the median (30% and 31.5%) on the winner's side in both modes, so no value is corrected. Strongest: 1992 (41% and 41%, +11 in the first mode only) and Euró (37% and 36%); weakest: Közvetlen demokrácia (22% and 24%) and Schengeni egyezmény (25%). Közvetett demokrácia is 27% and 28%.
