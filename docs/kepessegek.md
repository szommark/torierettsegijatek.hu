# Special powers: decisions

Doubling works on all 8 neighbours. A card that only touches at the corner needs no connection.

| Deck | Card | Power |
|---|---|---|
| both | rendkívüli hadiadó | doubles hadi cards around it |
| both | füstpénz | doubles location cards around it |
| Anjou | regálé | doubles king cards and the Szent Korona cards around it |
| Anjou | kilenced | doubles bandérium, sarkalatos nemesi jogok, fő- és köznemesség around it |
| Anjou | kapuadó | doubles settlement types and Hungarian locations (Visegrád) around it |
| Anjou | aranyforint | doubles any card around it, at most 4 |
| Anjou | I. Károly | +2 points for every economic card next to it |
| Anjou | I. Lajos | Két korona: draw and play another card at once |
| all | társadalom | quarters: 2 = +1, 3 = +2, full circle = +5, the full circle shows a 5 |
| Anjou | Zsigmond | Végvárrendszer: shield against the next effect |
| Anjou | perszonálunió | if a king is on the table, you can take it into your hand |
| Anjou | sarkalatos nemesi jogok | Nemesi kiváltság: shield against the next effect |
| both | Szent Korona | Koronázás: +3 for every king card it touches |
| Anjou | Szent Korona-tan | A korona tagjai: +1 for every politika card in the group |
| Anjou | bandérium | Zászló alatt: duel 1, +1 for each king or nobility card it touches |
| Anjou | végvár | Védelmi vonal: no effect can hit you until the start of your next turn |
| Anjou | 1301 | everyone shows their strongest card, the lowest is out |
| Anjou | 1308 | Királyválasztás: look at the top 3 cards, keep one, put the others back in any order |
| Anjou | 1335 | Királytalálkozó: choose an ally, neither of you can be a target until your next turn |
| Anjou | 1351 | if your other card is not politika, 1351 goes under the deck without points and you draw another |
| Anjou | 1396 | Keresztes hadjárat: duel 3, if you lose or draw you miss your next turn |
| Anjou | Nikápoly | Vereség: if the target holds a hadi card, it goes under the deck and they skip |
| Anjou | Lengyelország | Szövetséges: look at an opponent's hand, you may swap one card |
| both | Visegrád | Királyi székhely: culture bonus, and +1 for every king card in the group |
| Anjou | Képes Krónika | Krónikás: culture bonus, and +1 for every évszám card in the group |
| Hunyadi | Mátyás | Központosítás: use the power of one card he touches again |
| Hunyadi | Hunyadi János | Törökverő: duel 3, an Ottoman card always loses |
| Hunyadi | kormányzó | use the effect of any politika card it touches |
| Hunyadi | szultán | everyone puts their card at the bottom of the deck and draws a new one |
| Hunyadi | szekérvár | Mozgó erőd: shield, and the attacker misses their next turn |
| Hunyadi | szpáhi | raid: duel, if you win you steal the card, keep it, and don't draw at your next turn |
| Hunyadi | janicsár | Elit gyalogság: duel 2, or 3 next to the szultán |

## Hand rule (correction, all decks)

Every player holds **one** card. The active player draws a second one at the start of the turn and plays one of the two.
If a player already holds two cards at the start of the turn, they don't draw.
A player who loses their card draws a new one at once.

## More powers

| Deck | Card | Power |
|---|---|---|
| Hunyadi | fekete sereg | Állandó hadsereg: duel 2, +1 if it touches an economic card |
| Hunyadi | zsoldos | Zsoldfizetés: duel 1, pay points for +1 strength, at most +2. Price: **3 points** for each +1 (see below) |
| Hunyadi | Corvina | Könyvtár: culture bonus, look at the top 3 cards and put them back in any order |
| Hunyadi | 1443–44 | Hosszú hadjárat: duel 2, if you win you may attack another opponent with strength 1 |
| Hunyadi | 1444 | A király eleste: if the target holds a king card, they are out |
| Hunyadi | 1453 | Faltörő ágyú: duel 2, ignores and destroys shields |
| Hunyadi | 1456 | Déli harangszó: shield, and +1 for every hadi card in the group |
| Hunyadi | 1458–90 | Hosszú uralkodás: draw and play another card at once |
| Hunyadi | Kolozsvár | Álruhás király: culture bonus, look at the card of one opponent |
| Hunyadi | Várna | Vesztett csata: you and the target show your cards, the lower one is out (can be you), tie: nothing |
| Hunyadi | Nándorfehérvár | Az ország kapuja: no effect can hit you until the start of your next turn |
| Hunyadi | Kenyérmező | duel 2, +1 if the target shows an Ottoman card |
| Hunyadi | Oszmán Birodalom | Terjeszkedés: +1 for every location card and every Ottoman card in the group |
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
