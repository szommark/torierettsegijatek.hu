// A docs/anjou-allapot.html szövegei. A számok a szimulációból jönnek (D), a megállapítások viszont a mostani adatokra épülnek:
// ha a pakli vagy a szabály változik, a szöveget is át kell nézni.
// PREV: az előző kör (Szent Korona-tan 2-es értékkel, kimaradáskor nincs húzás, 6 játékosig) ugyanazokkal a magokkal.
const PREV = {
  mid: { korona_tan: 0.336, karoly: 0.394, szent_korona: 0.244, lajos: 0.332, zsigmond: 0.334, perszonalunio: 0.298, kepes_kronika: 0.268, lengyelorszag: 0.310,
    e1301: 0.261, e1396: 0.262, banderium: 0.275, nikapoly: 0.335, e1335: 0.344, visegrad: 0.331, e1351: 0.361, avg: 44.7, plays: 24.1, seat0: 0.287, disc: 0.68, median: 0.310, p2: 0.545, p3: 0.365 },
  hand: { korona_tan: 0.318, karoly: 0.286, szent_korona: 0.276, lajos: 0.324, zsigmond: 0.338, perszonalunio: 0.307, kepes_kronika: 0.292, lengyelorszag: 0.327,
    e1301: 0.264, e1396: 0.270, banderium: 0.291, nikapoly: 0.308, e1335: 0.315, visegrad: 0.340, e1351: 0.344, avg: 37.4, plays: 21.5, seat0: 0.298, disc: 3.80, median: 0.307, p2: 0.565, p3: 0.397 } };
// A változások táblázatának lapjai: Szent Korona-tan és akiket érint, a kimaradást okozó és a dobópakliból vevő lapok.
const CHANGED = ['korona_tan', 'karoly', 'lajos', 'zsigmond', 'szent_korona', 'perszonalunio', 'kepes_kronika', 'lengyelorszag', 'e1301', 'e1396', 'banderium', 'nikapoly'];
const QUAD = ['nemesseg', 'szabad_kiralyi', 'banyavaros', 'mezovaros', 'aranyforint', 'regale', 'kapuado', 'kilenced'];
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
  const P = PREV, G2 = D.G2 || D.G;
  const p3m = pl('mid', 3), p3h = pl('hand', 3), p2m = pl('mid', 2), p2h = pl('hand', 2);

  const intro = `Az Anjouk és Luxemburgi Zsigmond, the deck in <code>data/anjouk.js</code> after this round's changes: <b>a skipped player still draws</b> but puts the card on the discard pile, <b>Szent Korona-tan is back at value 3</b>, a new start option puts <b>I. Károly near the top of the deck</b>, and the game is for <b>2–4 players</b>. The changes of the earlier rounds stay: one 8-card quadlet (“Társadalom és gazdaság”), 1335, 1351 and Visegrád move or swap any card, Perszonálunió takes a card from the discard pile, Lajos: Hadjáratok, I. Károly only skips in 1301, no doubler powers. `
    + `Computer players, ${D.G} games for each mode's main run and ${G2} for every other variant, 4 players unless stated, in three modes: <b>Károly in the middle</b> (the default), <b>Károly in the deck</b> and <b>Károly near the top</b>. `
    + `“Winner's side” is the share of a card's plays made by the player who won that game. The yardstick is the deck's <b>median</b> card (${pc(mid.median)}, ${pc(hand.median)} and ${pc(top.median)}); a value is changed by hand only if a card is at least <b>10 points</b> from it in both main modes. Differences under about 1.5 points are noise (2.5 points in the ${G2}-game variants).`;

  const summary = `<ol class="sum">
<li><b>No value changes.</b> Only one card touches the 10-point line: I. Károly with Károly in the middle, ${pp(c('mid', 'karoly').dev)}. He is the main card, his value is already 0, and in the other two modes he is ${pp(c('hand', 'karoly').dev)} and ${pp(c('top', 'karoly').dev)}. His rise comes from Szent Korona-tan, which now takes him back more often (finding 1).</li>
<li><b>Szent Korona-tan at value 3 stays inside the line:</b> ${pc1(c('mid', kt).win)} with Károly in the middle (${pp(c('mid', kt).dev)}; ${pc1(P.mid.korona_tan)} at value 2), ${pc1(c('hand', kt).win)} in the deck and ${pc1(c('top', kt).win)} near the top.</li>
<li><b>Drawing when skipped makes the turn order fairer.</b> The starting seat now wins ${pc(mid.seat[0])} with Károly in the middle (${pc(P.mid.seat0)} before) and ${pc(hand.seat[0])} in the deck (${pc(P.hand.seat0)}); the fair share is 25%. About ${f2(mid.game.skips)} turns per game are skipped, and each now sends a card to the discard pile.</li>
<li><b>Károly near the top sits between the other two modes.</b> ${f2(top.game.discards)} discards per game (${f2(mid.game.discards)} in the middle, ${f2(hand.game.discards)} in the deck), average score ${f1(top.game.avg)}, and Károly himself is close to the median (${pc(c('top', 'karoly').win)}, ${pp(c('top', 'karoly').dev)}). Szent Korona is the lowest card in this mode (${pp(c('top', 'szent_korona').dev)}), still inside the line.</li>
<li><b>2–4 players.</b> With 2 and 3 players every card stays inside the line, except I. Károly with Károly in the middle and 3 players, as in every earlier round. The starting seat's edge is smaller than last round with each player count.</li>
<li><b>The research is faster.</b> Moves and swaps are now scored only around the cards they touch, the computer does not build the full option list, and only the Anjou deck is tested; the whole research ran in ${RUNTIME}.</li>
</ol>`;

  const changes = `<p class="sub">The cards this round's rules touch most: Szent Korona-tan and the kings it takes back, the cards that make a player skip (1301, 1396, Bandérium, Nikápoly), and the cards that use the discard pile, which now gets the skipped players' cards. “Last round” is the same card in the last research (Szent Korona-tan at 2, no draw when skipped); the near-the-top mode is new, so it has none. “Power off” is the same card with no power (its value and links stay).</p>`;

  const balance = `Each card's winner's side, measured from its mode's median (the vertical line). The shaded band is ±10 points: inside it, the value stays. Sorted by the average of the three modes. Hover a row for the numbers. Cards played fewer than 0.05 times per game are left out of the median.`;

  const powers = `Each power was switched off on its own card (the card keeps its value and links, ${G2} games each), with Károly in the middle and in the deck; the near-the-top mode has only its main run. The chart shows how much the power adds to the card's winner's side; a dot left of the line means the card does better without its power. The tables below the chart show how often the power is used (a card placed only by category has no power) and what happens; switch the mode with the buttons.`;

  const health = `${D.G} games in the 4-player rows, ${G2} in the others. Scores fall with more players because the same cards are shared out. The last column counts cards at least 10 points from that row's median.`;
  const seats = `<b>Turn order.</b> With 4 players the starting seat wins ${pc(mid.seat[0])} with Károly in the middle, ${pc(hand.seat[0])} in the deck and ${pc(top.seat[0])} near the top (fair 25%). With 3 players ${pc(p3m.starter)} and ${pc(p3h.starter)} (fair 33%; last round ${pc(P.mid.p3)} and ${pc(P.hand.p3)}), with 2 players ${pc(p2m.starter)} and ${pc(p2h.starter)} (fair 50%; last round ${pc(P.mid.p2)} and ${pc(P.hand.p2)}). `
    + `The powers decide who gains from going first: with all powers off the order flips, and the starter wins only ${v('mid', 'off_all') ? pc(v('mid', 'off_all').seat[0]) : '–'} with Károly in the middle, the last seat ${v('mid', 'off_all') ? pc(v('mid', 'off_all').seat[3]) : '–'}. `
    + `<b>Player count and the 10-point line:</b> with Károly in the middle ${p3m.outside} card is outside it with 3 players and ${p2m.outside} with 2; with Károly in the deck ${p3h.outside} and ${p2h.outside}. The card outside is I. Károly, who is already at 0.`;

  const sk = m => M[m].game.skips;
  const findings = [
    find('1. Szent Korona-tan at 3, and I. Károly', `<p>A korona nevében takes a king off the table and puts it into its player's hand. With Károly in the middle Szent Korona-tan takes Károly in ${pc(took('mid', 'karoly'))} of its plays (Lajos ${pc(took('mid', 'lajos'))}, Zsigmond ${pc(took('mid', 'zsigmond'))}). Károly is then played ${f2(c('mid', 'karoly').plays)} times per game for ${f1(c('mid', 'karoly').avg)} points, and his player wins ${pc1(c('mid', 'karoly').win)} of those games (${pc1(P.mid.karoly)} last round), ${pp(c('mid', 'karoly').dev)} from the median.</p>
<p>That is on the line, but only in this mode (${pp(c('hand', 'karoly').dev)} in the deck, ${pp(c('top', 'karoly').dev)} near the top), and Károly's value is 0, so there is nothing to lower. The cause is the power of Szent Korona-tan, now at value 3: its own winner's side is ${pc1(c('mid', kt).win)} (${pp(c('mid', kt).dev)}), and its power is worth ${pp(c('mid', kt).worth)}. If Károly in the middle goes clearly past the line, the option from the earlier research is that Szent Korona-tan may not take the main card.</p>`),
    find('2. A skipped player draws and discards', `<p>A player who must skip a turn (1301, 1396, Bandérium, Nikápoly) now draws the top card and puts it on the discard pile. ${f2(sk('mid'))} turns per game are skipped with Károly in the middle, ${f2(sk('hand'))} in the deck. The deck runs out at the same pace whoever is skipped, and the skipped player falls behind by one card.</p>
<ul><li>Turn order: the starter wins ${pc1(mid.seat[0])} instead of ${pc1(P.mid.seat0)} with Károly in the middle, ${pc1(hand.seat[0])} instead of ${pc1(P.hand.seat0)} in the deck. The seats are now ${mid.seat.map(pc).join(', ')} (middle).</li>
<li>Cards played per game: ${f1(mid.game.plays)} instead of ${f1(P.mid.plays)} (middle), ${f1(hand.game.plays)} instead of ${f1(P.hand.plays)} (deck); the average score is ${f1(mid.game.avg)} and ${f1(hand.game.avg)} (before ${f1(P.mid.avg)} and ${f1(P.hand.avg)}).</li>
<li>The skipped cards feed the discard pile, so Lajos, Perszonálunió, Képes Krónika and Lengyelország have more to take. Lajos's pile is still empty in ${pc(res('mid', 'lajos', 'empty'))} of his plays with Károly in the middle.</li>
<li>Edge cases: a round can end one turn earlier, so the last seats may get one card fewer; near the top, a player skipped in round 1 may discard I. Károly.</li></ul>`),
    find('3. Károly near the top: the new start option', `<p>After the deal I. Károly is put among the top cards of the deck, as deep as there are players, so one of the first draws brings him. He is played ${f2(c('top', 'karoly').plays)} times per game (more than any other card) for ${f1(c('top', 'karoly').avg)} points, and his player wins ${pc1(c('top', 'karoly').win)}.</p>
<ul><li>Discards per game: ${f2(top.game.discards)}, ${f2(top.game.early)} of them while the table has fewer than 6 cards (middle ${f2(mid.game.discards)}, deck ${f2(hand.game.discards)}).</li>
<li>Average score ${f1(top.game.avg)}, lead over 2nd ${f1(top.game.gap)}; full quadlet blocks ${f2(top.game.quads)} per game.</li>
<li>Cards from ${pc(top.lo)} to ${pc(top.hi)}, all within ${(100 * maxDev('top')).toFixed(1)} points of the median; the lowest is Szent Korona (${pc1(c('top', 'szent_korona').win)}), the highest Szent Korona-tan (${pc1(c('top', kt).win)}).</li></ul>
<p>It is a softer version of “Károly in the deck”: the opening is slower than with the middle start, but the main card cannot get lost at the bottom of the deck.</p>`),
    find('4. Moving, swapping and the quadlet', `<p>The powers of the last round behave as before. 1335, Visegrád and 1351 score with their move or swap in ${pc(scoring('mid', 'e1335'))}, ${pc(scoring('mid', 'visegrad'))} and ${pc(scoring('mid', 'e1351'))} of their plays with Károly in the middle; their winner's side is ${pc1(c('mid', 'e1335').win)}, ${pc1(c('mid', 'visegrad').win)} and ${pc1(c('mid', 'e1351').win)} (last round ${pc1(P.mid.e1335)}, ${pc1(P.mid.visegrad)}, ${pc1(P.mid.e1351)}). The power is worth ${pp(c('mid', 'e1335').worth)}, ${pp(c('mid', 'visegrad').worth)} and ${pp(c('mid', 'e1351').worth)}. The 8-card quadlet gives ${f2(mid.game.quads)} full blocks per game; its cards are between ${range(QUAD.map(id => c('mid', id).win))}.</p>`),
    find('5. Perszonálunió and I. Lajos', `<p>Perszonálunió takes a card in ${pc(res('mid', 'perszonalunio', 'took'))} of its plays with Károly in the middle and ${pc(res('hand', 'perszonalunio', 'took'))} in the deck (${pc1(c('mid', 'perszonalunio').win)} and ${pc1(c('hand', 'perszonalunio').win)} on the winner's side; last round ${pc1(P.mid.perszonalunio)} and ${pc1(P.hand.perszonalunio)}). Lajos's Hadjáratok gives ${f1(c('mid', 'lajos').power)} points per play with the middle start and ${f1(c('hand', 'lajos').power)} with the deck start; Lajos is ${pc1(c('mid', 'lajos').win)} and ${pc1(c('hand', 'lajos').win)}.</p>`),
    find('6. 1301, 1396 and Szent Korona', `<p><b>1301 (Trónharcok)</b> still knocks out its own player in ${pc(res('mid', 'e1301', 'self'))} of its plays (an opponent in ${pc(res('mid', 'e1301', 'out'))}); it is ${pc1(c('mid', 'e1301').win)}, ${pc1(c('mid', 'e1301').offWin)} without the power. <b>1396 (Keresztes hadjárat)</b> is ${pc1(c('mid', 'e1396').win)}, ${pc1(c('mid', 'e1396').offWin)} without the power. <b>Szent Korona</b> (Koronázás) is ${pc1(c('mid', 'szent_korona').win)} with the middle start and ${pc1(c('top', 'szent_korona').win)} near the top (${pp(c('top', 'szent_korona').dev)}). All are inside the line, so their values stay.</p>`),
    find('7. Things to tidy', `<ul><li><code>docs/egyensuly.html</code> and its notes are from before the last two rounds' changes.</li>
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
<li>Speed: a move or swap is scored only around the cards it touches (new key pairs next to them, 2×2 blocks that include them); the table is checked for staying in one group only for options that score; the computer skips the option list a human player sees. The same games give the same scores as full scoring (a test in <code>tools/test.js</code> checks this). Only the Anjou deck is run, with 2–4 players; the whole research took ${RUNTIME} on 8 cores. (The 2 hours of the last round were mostly the computer asleep.)</li>
<li>Reproduce: <code>node tools/anjou-allapot.js data &lt;folder&gt; ${D.G} ${G2}</code>, then <code>node tools/anjou-allapot.js html &lt;folder&gt;</code>. The texts are in <code>tools/anjou-allapot-text.js</code>; check them if the deck changes.</li>
</ul>`;
  return { intro, summary, changes, balance, powers, health, seats, findings, tests, deck, method };
}
module.exports = text;
module.exports.PREV = PREV;
module.exports.CHANGED = CHANGED;
