// A docs/anjou-allapot.html szövegei. A számok a szimulációból jönnek (D), a megállapítások viszont a mostani adatokra épülnek:
// ha a pakli vagy a szabály változik, a szöveget is át kell nézni.
// PREV: az előző kör (a maradék lapok még kimaradtak a játékból; kimaradáskor már húzás és eldobás, Szent Korona-tan 3) ugyanazokkal a magokkal.
// NOSKIP: a kezdő játékos nyerési aránya a húzás-eldobás szabály előtt.
const PREV = {
  mid: { korona_tan: 0.348, karoly: 0.414, szent_korona: 0.277, lajos: 0.335, zsigmond: 0.314, perszonalunio: 0.331, kepes_kronika: 0.302, lengyelorszag: 0.334, e1301: 0.256, e1396: 0.268, banderium: 0.286, nikapoly: 0.314, e1335: 0.333, visegrad: 0.327, e1351: 0.354, e1308: 0.329,
    avg: 44.1, plays: 23.7, seat0: 0.25, disc: 0.69, pile: 0.9, lajosEmpty: 0.599, lajosPow: 0.96, perszTook: 0.308, kepesTook: 0.425, lengyelTook: 0.398, p2: 0.54, p3: 0.342 },
  hand: { korona_tan: 0.327, karoly: 0.281, szent_korona: 0.286, lajos: 0.332, zsigmond: 0.345, perszonalunio: 0.315, kepes_kronika: 0.325, lengyelorszag: 0.32, e1301: 0.263, e1396: 0.272, banderium: 0.298, nikapoly: 0.313, e1335: 0.309, visegrad: 0.337, e1351: 0.336, e1308: 0.318,
    avg: 36.8, plays: 21.1, seat0: 0.27, disc: 3.78, pile: 3.36, lajosEmpty: 0.275, lajosPow: 1.43, perszTook: 0.472, kepesTook: 0.717, lengyelTook: 0.622, p2: 0.551, p3: 0.361 },
  top: { korona_tan: 0.348, karoly: 0.318, szent_korona: 0.24, lajos: 0.331, zsigmond: 0.324, perszonalunio: 0.329, kepes_kronika: 0.308, lengyelorszag: 0.313, e1301: 0.264, e1396: 0.278, banderium: 0.292, nikapoly: 0.325, e1335: 0.336, visegrad: 0.325, e1351: 0.344, e1308: 0.32,
    avg: 37.5, plays: 21.5, seat0: 0.263, disc: 3.18, pile: 2.98, lajosEmpty: 0.359, lajosPow: 1.28, perszTook: 0.436, kepesTook: 0.628, lengyelTook: 0.569 } };
const NOSKIP = { mid: 0.287, hand: 0.298 };
// FACEUP: a kipróbált, elvetett változat: a maradék lapok képpel felfelé a dobópakliban (3000 játék, ugyanazok a magok).
const FACEUP = { mid: { seat0: 0.297, kepesTook: 0.836, lengyelTook: 0.799, perszTook: 0.464, lajosEmpty: 0.342, avg: 46.2 }, hand: { seat0: 0.274 } };
// A változások táblázatának lapjai: a dobópakliból vevő lapok, és amelyek a legtöbbet mozdultak.
const CHANGED = ['lajos', 'perszonalunio', 'kepes_kronika', 'lengyelorszag', 'korona_tan', 'karoly', 'e1351', 'banderium', 'szent_korona'];
const QUAD = ['nemesseg', 'szabad_kiralyi', 'banyavaros', 'mezovaros', 'aranyforint', 'regale', 'kapuado', 'kilenced'];
const PILE = [['lajos', 'empty', 'Lajos (Hadjáratok): pile empty'], ['perszonalunio', 'took', 'Perszonálunió: took a card'], ['kepes_kronika', 'took', 'Képes Krónika: took a card'], ['lengyelorszag', 'took', 'Lengyelország: took a card']];
const PILEKEY = { lajos: 'lajosEmpty', perszonalunio: 'perszTook', kepes_kronika: 'kepesTook', lengyelorszag: 'lengyelTook' };
const RUNTIME = 'about 4 minutes';

function text(D, { pc, pp, f1, f2, C }) {
  const M = D.modes, mid = M.mid, hand = M.hand, top = M.top;
  const c = (m, id) => M[m].cards[id];
  const res = (m, id, k) => (c(m, id).res[k] || 0) / Math.max(1, c(m, id).n);
  const v = (m, k) => M[m].variants.find(x => x.k === k);
  const pl = (m, P) => M[m].players.find(x => x.P === P);
  const find = (title, body, warn) => `<div class="find${warn ? ' warn' : ''}"><h3>${title}</h3>${body}</div>`;
  const kt = 'korona_tan', pc1 = x => x == null ? '–' : (100 * x).toFixed(1) + '%';
  const took = (m, id) => res(m, kt, 'took_' + id);
  const scoring = (m, id) => c(m, id).scoring / Math.max(1, c(m, id).n);
  const range = (xs, f = pc) => { const s = xs.slice().sort((a, b) => a - b); return f(s[0]) + '–' + f(s[s.length - 1]); };
  const maxDev = m => Math.max(...D.info.filter(i => c(m, i.id).dev != null).map(i => Math.abs(c(m, i.id).dev)));
  const P = PREV, G2 = D.G2 || D.G, MODES = [['mid', 'middle'], ['hand', 'deck'], ['top', 'near the top']];
  const p3m = pl('mid', 3), p3h = pl('hand', 3), p2m = pl('mid', 2), p2h = pl('hand', 2);
  const left = m => M[m].game.aside;

  const intro = `Az Anjouk és Luxemburgi Zsigmond, the deck in <code>data/anjouk.js</code> after this round's change: the cards left over by the even deal (when the deck does not divide by the number of players) now lie <b>face down under the discard pile</b> instead of leaving the game: nobody looks at them, the cards that choose from the pile do not see them, and only I. Lajos's random draw (Hadjáratok) can hit them. With 4 players that is ${left('mid')} card with Károly in the middle and ${left('hand')} with Károly in the deck or near the top. The earlier changes stay: a skipped player draws and discards, Szent Korona-tan at value 3, three start options, 2–4 players, one 8-card quadlet, move-or-swap on 1335, 1351 and Visegrád, Perszonálunió takes from the discard pile, no doubler powers. `
    + `Computer players, ${D.G} games for each mode's main run and ${G2} for every other variant, 4 players unless stated, in three modes: <b>Károly in the middle</b> (the default), <b>Károly in the deck</b> and <b>Károly near the top</b>. `
    + `“Winner's side” is the share of a card's plays made by the player who won that game. The yardstick is the deck's <b>median</b> card (${pc(mid.median)}, ${pc(hand.median)} and ${pc(top.median)}); a value is changed by hand only if a card is at least <b>10 points</b> from it in both main modes. Differences under about 1.5 points are noise (2.5 points in the ${G2}-game variants).`;

  const summary = `<ol class="sum">
<li><b>No value changes.</b> Only I. Károly with Károly in the middle touches the 10-point line (${pp(c('mid', 'karoly').dev)}; last round +10.0). He is the main card at value 0 already, and in the other two modes he is ${pp(c('hand', 'karoly').dev)} and ${pp(c('top', 'karoly').dev)}.</li>
<li><b>I. Lajos gains most.</b> His pile is never empty now (${pc(P.mid.lajosEmpty)} of his plays found it empty last round with Károly in the middle), so Hadjáratok gives ${f1(c('mid', 'lajos').power)} points per play instead of ${f1(P.mid.lajosPow)}. He is ${pc1(c('mid', 'lajos').win)} on the winner's side (${pp(c('mid', 'lajos').dev)}), ${pc1(c('hand', 'lajos').win)} in the deck (${pp(c('hand', 'lajos').dev)}), inside the line.</li>
<li><b>The cards that choose from the pile are unchanged:</b> Képes Krónika finds a card in ${pc(res('mid', 'kepes_kronika', 'took'))} of its plays, Lengyelország ${pc(res('mid', 'lengyelorszag', 'took'))}, Perszonálunió ${pc(res('mid', 'perszonalunio', 'took'))}, as last round.</li>
<li><b>Turn order stays fair.</b> The starter wins ${pc1(mid.seat[0])} with Károly in the middle (fair 25%; ${pc1(P.mid.seat0)} last round). Face-up leftovers, tried first, had raised it to ${pc1(FACEUP.mid.seat0)}, because Képes Krónika (${pc(FACEUP.mid.kepesTook)}), Lengyelország (${pc(FACEUP.mid.lengyelTook)}) and Perszonálunió (${pc(FACEUP.mid.perszTook)}) could then take them. In the deck ${pc1(hand.seat[0])}, near the top ${pc1(top.seat[0])}.</li>
<li><b>Károly near the top still sits between the other two modes</b>: ${f2(top.game.discards)} discards per game (${f2(mid.game.discards)} in the middle, ${f2(hand.game.discards)} in the deck), all cards within ${(100 * maxDev('top')).toFixed(1)} points of the median.</li>
</ol>`;

  const changes = `<p class="sub">The cards that take from the discard pile, and the cards that moved most since the last round. “Last round” is the same card in the last research, when the leftover cards were out of the game. “Power off” is the same card with no power (its value and links stay).</p>`;

  const balance = `Each card's winner's side, measured from its mode's median (the vertical line). The shaded band is ±10 points: inside it, the value stays. Sorted by the average of the three modes. Hover a row for the numbers. Cards played fewer than 0.05 times per game are left out of the median.`;

  const powers = `Each power was switched off on its own card (the card keeps its value and links, ${G2} games each), with Károly in the middle and in the deck; the near-the-top mode has only its main run. The chart shows how much the power adds to the card's winner's side; a dot left of the line means the card does better without its power. The tables below the chart show how often the power is used (a card placed only by category has no power) and what happens; switch the mode with the buttons.`;

  const health = `${D.G} games in the 4-player rows, ${G2} in the others. Scores fall with more players because the same cards are shared out. The last column counts cards at least 10 points from that row's median.`;
  const seats = `<b>Turn order.</b> With 4 players the starting seat wins ${pc(mid.seat[0])} with Károly in the middle, ${pc(hand.seat[0])} in the deck and ${pc(top.seat[0])} near the top (fair 25%). With 3 players ${pc(p3m.starter)} and ${pc(p3h.starter)} (fair 33%; last round ${pc(P.mid.p3)} and ${pc(P.hand.p3)}), with 2 players ${pc(p2m.starter)} and ${pc(p2h.starter)} (fair 50%; last round ${pc(P.mid.p2)} and ${pc(P.hand.p2)}). `
    + `The powers decide who gains from going first: with all powers off the order flips, and the starter wins only ${v('mid', 'off_all') ? pc(v('mid', 'off_all').seat[0]) : '–'} with Károly in the middle, the last seat ${v('mid', 'off_all') ? pc(v('mid', 'off_all').seat[3]) : '–'}. `
    + `<b>Player count and the 10-point line:</b> with Károly in the middle ${p3m.outside} card is outside it with 3 players and ${p2m.outside} with 2; with Károly in the deck ${p3h.outside} and ${p2h.outside}.`;

  const pileRow = m => PILE.map(([id, k, label]) => `${label} ${pc(res(m, id, k))} (${pc(P[m][PILEKEY[id]])})`).join('; ');
  const findings = [
    find('1. The leftover cards lie face down under the discard pile', `<p>The even deal takes the remainder from the bottom of the deck: with 4 players ${left('mid')} card with Károly in the middle, ${left('hand')} with Károly in the deck or near the top (25 and 26 cards). Those cards now go face down under the discard pile. Only Hadjáratok (I. Lajos: a random card from the pile, scored and put back) can hit them; a face-down card goes back face down. The other discard-pile cards choose from the face-up cards only. Share of plays, last round (leftovers out of the game) in brackets:</p>
<ul>${MODES.map(([m, n]) => `<li>Károly ${n === 'near the top' ? n : 'in the ' + n}: ${pileRow(m)}.</li>`).join('')}</ul>
<p>So the pile is never empty for Lajos, and his power gives ${f1(c('mid', 'lajos').power)} points per play with Károly in the middle (${f1(P.mid.lajosPow)} last round), ${f1(c('hand', 'lajos').power)} in the deck (${f1(P.hand.lajosPow)}). Lajos is ${pc1(c('mid', 'lajos').win)}, ${pc1(c('hand', 'lajos').win)} and ${pc1(c('top', 'lajos').win)} on the winner's side in the three modes (last round ${pc1(P.mid.lajos)}, ${pc1(P.hand.lajos)}, ${pc1(P.top.lajos)}), ${pp(c('mid', 'lajos').worth)} from his power with Károly in the middle: inside the line, so his value stays 1.</p>`),
    find('2. Turn order', `<p>The starter wins ${pc1(mid.seat[0])} with Károly in the middle; the seats are ${mid.seat.map(pc).join(', ')}. Last round ${pc1(P.mid.seat0)}, before the skip draw ${pc1(NOSKIP.mid)}. With the leftovers face up on the discard pile (tried first) it was ${pc1(FACEUP.mid.seat0)}: probably because the one card waiting in a small pile went to whoever first played a card that chooses from the pile, more often an early seat (not measured directly). Face down, that card is reached only at random, and the order is fair again. With Károly in the deck ${pc1(hand.seat[0])} (face up ${pc1(FACEUP.hand.seat0)}), near the top ${pc1(top.seat[0])}. 3 players: ${pc1(p3m.starter)} (${pc1(P.mid.p3)}), 2 players: ${pc1(p2m.starter)} (${pc1(P.mid.p2)}).</p>`),
    find('3. Szent Korona-tan and I. Károly', `<p>With Károly in the middle Szent Korona-tan takes Károly in ${pc(took('mid', 'karoly'))} of its plays (Lajos ${pc(took('mid', 'lajos'))}, Zsigmond ${pc(took('mid', 'zsigmond'))}). Károly is then played ${f2(c('mid', 'karoly').plays)} times per game for ${f1(c('mid', 'karoly').avg)} points, and his player wins ${pc1(c('mid', 'karoly').win)} of those games (${pc1(P.mid.karoly)} last round), ${pp(c('mid', 'karoly').dev)} from the median: on the line, but only in this mode (${pp(c('hand', 'karoly').dev)} in the deck, ${pp(c('top', 'karoly').dev)} near the top), and his value is 0. Szent Korona-tan is ${pc1(c('mid', kt).win)} (${pp(c('mid', kt).dev)}), its power worth ${pp(c('mid', kt).worth)}. If Károly in the middle goes clearly past the line, the option from the earlier research is that Szent Korona-tan may not take the main card.</p>`),
    find('4. Károly near the top', `<p>After the deal I. Károly is put among the top cards of the deck, as deep as there are players. He is played ${f2(c('top', 'karoly').plays)} times per game for ${f1(c('top', 'karoly').avg)} points, and his player wins ${pc1(c('top', 'karoly').win)}. Discards per game: ${f2(top.game.discards)}, ${f2(top.game.early)} of them while the table has fewer than 6 cards. Cards from ${pc(top.lo)} to ${pc(top.hi)}; the lowest is ${pc1(c('top', 'e1396').win)} for 1396.</p>`),
    find('5. Moving, swapping and the quadlet', `<p>1335, Visegrád and 1351 score with their move or swap in ${pc(scoring('mid', 'e1335'))}, ${pc(scoring('mid', 'visegrad'))} and ${pc(scoring('mid', 'e1351'))} of their plays with Károly in the middle; their winner's side is ${pc1(c('mid', 'e1335').win)}, ${pc1(c('mid', 'visegrad').win)} and ${pc1(c('mid', 'e1351').win)} (last round ${pc1(P.mid.e1335)}, ${pc1(P.mid.visegrad)}, ${pc1(P.mid.e1351)}), the power worth ${pp(c('mid', 'e1335').worth)}, ${pp(c('mid', 'visegrad').worth)} and ${pp(c('mid', 'e1351').worth)}. The 8-card quadlet gives ${f2(mid.game.quads)} full blocks per game; its cards are between ${range(QUAD.map(id => c('mid', id).win))}.</p>`),
    find('6. 1301, 1396 and Szent Korona', `<p><b>1301 (Trónharcok)</b> still knocks out its own player in ${pc(res('mid', 'e1301', 'self'))} of its plays (an opponent in ${pc(res('mid', 'e1301', 'out'))}); it is ${pc1(c('mid', 'e1301').win)}, ${pc1(c('mid', 'e1301').offWin)} without the power, the lowest card with Károly in the middle (${pp(c('mid', 'e1301').dev)}). <b>1396 (Keresztes hadjárat)</b> is ${pc1(c('mid', 'e1396').win)}, ${pc1(c('mid', 'e1396').offWin)} without the power. <b>Szent Korona</b> is ${pc1(c('mid', 'szent_korona').win)} with the middle start and ${pc1(c('top', 'szent_korona').win)} near the top. All are inside the line, so their values stay.</p>`),
    find('7. Things to tidy', `<ul><li><code>docs/egyensuly.html</code> and its notes are from before the last rounds' changes.</li>
<li>The move-or-swap dialog lists the 12 best options; a player who wants a 0-point move may not find it in the list.</li>
<li>The computer values the move-or-swap power at 2 points when it chooses a card (<code>KIND_WORTH</code> shift); in play it gives ${f1(c('mid', 'e1335').power)}–${f1(c('mid', 'visegrad').power)}.</li></ul>`),
  ].join('\n');

  const tests = `<p class="sub">No card was 10 points from the median in both main modes, so this round has no value test. The variants (${G2} games each, same seeds) switch all powers off and use a computer that values moves, swaps, duels and 1301 lower. The last columns follow Szent Korona-tan and the two kings.</p>`;
  const deck = `26 cards: 12 politika, 4 társadalom, 4 gazdaság, 4 hadi, 2 kultúra; 82 links (11 of them, between the old quadlets, do not count for the values), 19 key pairs (+3), one quadlet of 8 cards. Grouped by what the power does. “Links” is the number of cards a card fits; “Essays” is in how many of the 3 essay tasks it is a key card.`;
  const method = `<ul>
<li>Computer players play greedily: the highest-scoring placement, plus a bonus for using a power (<code>KIND_WORTH</code> in <code>js/engine.js</code>). They never move or swap for 0 points and do not plan ahead. Real students will differ.</li>
<li>Every variant uses the same seeds, so differences between variants are not from different shuffles. The three main runs have ${D.G} games (about ${Math.round(c('mid', 'nemesseg').n)} plays per card, standard error about 0.9 points); the player-count runs, the power-off runs and the computer variant have ${G2} games (standard error about 1.5 points), enough to spot a card near the line, which would then get a full run.</li>
<li>The yardstick is the median card, not the average, so one extreme card does not move it. The 10-point line is checked with 4 players.</li>
<li>“Winner's side” favours cards that remove opponents or bring a card back, because the winner plays more cards.</li>
<li>A power switched off also changes when the computer plays the card, so the “power worth” includes the computer's judgment of the power.</li>
<li>Speed: a move or swap is scored only around the cards it touches; the table is checked for staying in one group only for options that score; the computer skips the option list a human player sees. Only the Anjou deck is run, with 2–4 players; the whole research took ${RUNTIME} on 8 cores.</li>
<li>Reproduce: <code>node tools/anjou-allapot.js data &lt;folder&gt; ${D.G} ${G2}</code>, then <code>node tools/anjou-allapot.js html &lt;folder&gt;</code>. The texts are in <code>tools/anjou-allapot-text.js</code>; check them if the deck changes.</li>
</ul>`;
  return { intro, summary, changes, balance, powers, health, seats, findings, tests, deck, method };
}
module.exports = text;
module.exports.PREV = PREV;
module.exports.CHANGED = CHANGED;
