// Az Anjou-pakli képességeinek kutatása: docs/anjou-kutatas.html
// node tools/anjou-report.js <balance_anjouk.json> <mozgatás-mappa>
//   balance_anjouk.json: node tools/balance.js anjouk 1500 4 --json ...
//   a mozgatás-mappában (node tools/mozgatas.js kimenetei):
//     near_<k>.json és anywhere_<k>.json (k = 0..10, véletlen lapok), spec/<név>.json (egy-egy jelölt lap), combo/<név>.json (javasolt hármasok)
const fs = require('fs'), path = require('path');
const { TYPES, typeOf } = require('./kategoriak.js');
const E = require('../js/engine.js');
const deck = require('../data/anjouk.js');
const [balFile, dir] = process.argv.slice(2);
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const bal = read(balFile);
const byId = Object.fromEntries(deck.cards.map(c => [c.id, c]));
const typeNames = { parbaj: 'Duel', buntetes: 'Penalty without a duel', vedekezes: 'Defence', pont: 'Point bonus', duplazo: 'Doubler',
  tempo: 'Extra action', kez: 'Hand and deck', nincs: 'No power' };
const catNames = { politika: 'Politics (politika)', 'társadalom': 'Society (társadalom)', hadi: 'Military (hadi)', 'kultúra': 'Culture (kultúra)', 'gazdaság': 'Economy (gazdaság)' };
const fxText = c => { const fx = deck.effects[c.effect]; return fx ? `${fx.name}: ${fx.text.replace(/@HIRE@/g, E.RULES.hirePrice)}` : (E.quadOf(c) ? 'No power; quadlet card' : 'No power'); };

// 1. Képességek kategóriánként (a mostani pakli)
const cards = bal.rows.map(r => ({ id: r.id, name: r.name, cat: r.cat, value: r.value, links: r.links, type: typeOf('anjouk', r.id), fx: fxText(byId[r.id]),
  plays: r.plays, avg: r.avg, power: r.power, win: r.win, main: r.id === deck.main }));
const played = cards.filter(c => c.plays);
const deckWin = played.reduce((a, c) => a + c.win, 0) / played.length;

// 2. Arány: k véletlen lap kap áthelyezést
const KS = [0, 1, 2, 3, 4, 5, 6, 8, 10];
const base = read(path.join(dir, 'near_0.json'));
const baseWin = {}; for (const id of Object.keys(base.sets[0].cards)) baseWin[id] = base.sets.reduce((a, s) => a + (s.cards[id] ? s.cards[id].win : 0), 0) / base.sets.length;
const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const sweep = ['near', 'anywhere'].map(v => ({ variant: v, points: KS.map(k => {
  const R = read(path.join(dir, `${v}_${k}.json`)), up = [], sd = [];
  for (const s of R.sets) {
    const ws = Object.values(s.cards).map(c => c.win), m = mean(ws);
    sd.push(Math.sqrt(mean(ws.map(w => (w - m) ** 2))));
    for (const id of s.ids) if (s.cards[id]) up.push(s.cards[id].win - baseWin[id]);
  }
  return { k, avg: R.avg, gap: R.gap, discards: R.discards, moves: R.moves, share: R.moveShare, uplift: mean(up), spread: mean(sd), sets: R.sets.length, games: R.games };
}) }));

// 3. Egy-egy jelölt lap, 4. hármasok
const specNames = {
  perszonalunio_kir: ['Perszonálunió', 'a king, next to this card'], perszonalunio_any: ['Perszonálunió', 'any card, next to this card'],
  visegrad_kir: ['Visegrád', 'a king, next to this card'], visegrad_any: ['Visegrád', 'any card, next to this card'],
  e1335_kir: ['1335', 'a king, next to this card'], e1335_any: ['1335', 'any card, next to this card'],
  lengyelorszag_kir: ['Lengyelország', 'a king, next to this card'], lengyelorszag_any: ['Lengyelország', 'any card, next to this card'],
  zsigmond_any: ['Luxemburgi Zsigmond', 'any card, next to this card'], zsigmond_hely: ['Luxemburgi Zsigmond', 'a place card, anywhere'],
  mezovaros_tel: ['Mezőváros', 'a town card, next to this card'], mezovaros_any: ['Mezőváros', 'any card, next to this card'],
  szabad_kiralyi_any: ['Szabad királyi város', 'any card, next to this card'], kepes_kronika_any: ['Képes Krónika', 'any card, next to this card'],
  kepes_kronika_pol_anyw: ['Képes Krónika', 'a politics card, anywhere'], e1308_kir: ['1308', 'a king, next to this card'] };
const singles = fs.readdirSync(path.join(dir, 'spec')).filter(f => f.endsWith('.json')).map(f => {
  const R = read(path.join(dir, 'spec', f)), key = f.replace('.json', ''), id = Object.keys(R.spec)[0], c = R.cards[id];
  return { key, card: specNames[key][0], power: specNames[key][1], before: baseWin[id], win: c.win, avg: c.avg, rate: c.moveRate, gap: R.gap, games: R.games };
}).sort((a, b) => Math.abs(a.win - deckWin) - Math.abs(b.win - deckWin));
const comboNames = { A_kir3: 'Perszonálunió + Visegrád + 1335 (a king, next to the card)', B_pv_lengy: 'Perszonálunió + Visegrád (a king) + Lengyelország (any card)',
  C_p_vany_1335: 'Perszonálunió + 1335 (a king) + Visegrád (any card)', D_p_1335_mezo: 'Perszonálunió + 1335 (a king) + Mezőváros (a town card)',
  E_pv: 'Perszonálunió + Visegrád (a king), only two cards', F_pv1335_lengy: 'Perszonálunió + Visegrád + 1335 (a king) + Lengyelország (any card), four cards' };
const cbase = read(path.join(dir, 'combo', '0_base.json'));
const comboRow = (key, R) => {
  const ws = Object.entries(R.cards).filter(([id]) => id !== deck.main).map(([, c]) => c.win), m = mean(ws);
  return { key, name: key === '0_base' ? 'Now: no move powers' : comboNames[key], avg: R.avg, gap: R.gap, discards: R.discards, moves: R.moves, share: R.moveShare,
    spread: Math.sqrt(mean(ws.map(w => (w - m) ** 2))), lo: Math.min(...ws), hi: Math.max(...ws),
    cards: Object.keys(R.spec || {}).map(id => ({ name: byId[id].name, before: cbase.cards[id].win, win: R.cards[id].win, rate: R.cards[id].moveRate })),
    karoly: R.cards[deck.main] ? R.cards[deck.main].win : null, games: R.games };
};
const combos = [comboRow('0_base', cbase), ...Object.keys(comboNames).map(k => comboRow(k, read(path.join(dir, 'combo', k + '.json'))))];

const suggestion = [
  { name: 'Perszonálunió', cat: 'politika', value: byId.perszonalunio.value, was: fxText(byId.perszonalunio),
    text: 'Perszonálunió: Tegyél e lap mellé egy kint lévő király lapot, ha illik ide. Újra megkapod érte a pontokat.',
    why: 'One king wore two crowns: I. (Nagy) Lajos also became King of Poland (1370), Luxemburgi Zsigmond King of Bohemia and of the Germans. The king card “moves over” to the union. It also ends the old power that took a king, often the main card I. Károly, into a hand: Károly then scored as a played card and was on the winner\'s side 42% of the time.' },
  { name: 'Visegrád', cat: 'kultúra', value: byId.visegrad.value, was: fxText(byId.visegrad),
    text: 'Királyi székhely: Tegyél e lap mellé egy kint lévő király lapot, ha illik ide. Újra megkapod érte a pontokat.',
    why: 'I. Károly moved the royal seat to Visegrád (1323), and the kings lived there until Zsigmond moved to Buda. Visegrád was one of the weakest cards (28–30%); with the move power it reaches the deck average.' },
  { name: '1335', cat: 'politika', value: byId.e1335.value, was: fxText(byId.e1335),
    text: 'Királytalálkozó: Tegyél e lap mellé egy kint lévő király lapot, ha illik ide. Újra megkapod érte a pontokat.',
    why: 'In 1335 the Hungarian, Czech and Polish kings met at Visegrád. Bringing a king card to the meeting is the event itself. Its old power (an ally that no effect can hit) was a defence; the Anjou deck keeps three other defence cards.' },
];

const data = { title: deck.title, games: bal.summary.games, players: bal.summary.players, deckWin, cards, sweep, singles, combos, suggestion,
  types: TYPES.map(t => ({ id: t.id, en: typeNames[t.id] })), catNames, ideal: 3, pool: deck.cards.length - 1 };

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anjou deck: powers and moving cards – Töri kártyajáték</title>
<style>
.viz-root { color-scheme: light; --page: #f9f9f9; --surface-1: #ffffff; --text-primary: #191919; --text-secondary: #666666;
  --grid: #e7e7e7; --axis: #c2c2c2; --series-1: #257de0; --series-1-band: #84b9f3; --series-2: #f47230; --band: rgba(37,125,224,.10); --ring: rgba(11,11,11,.10); }
@media (prefers-color-scheme: dark) { :root:where(:not([data-theme="light"])) .viz-root { color-scheme: dark; --page: #0b0b0b; --surface-1: #191919;
  --text-primary: #efefef; --text-secondary: #9c9c9c; --grid: #303030; --axis: #474747; --series-1: #338ced; --series-1-band: #1757ac; --series-2: #e76624; --band: rgba(51,140,237,.16); --ring: rgba(255,255,255,.10); } }
* { box-sizing: border-box; }
body { margin: 0; }
.viz-root { background: var(--page); color: var(--text-primary); font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; padding: 28px 20px 60px; min-height: 100vh; }
main { max-width: 1080px; margin: 0 auto; }
h1 { font-size: 26px; margin: 0 0 6px; } h2 { font-size: 21px; margin: 40px 0 6px; } h3 { font-size: 16px; margin: 22px 0 4px; }
p, li { max-width: 78ch; } .sub { color: var(--text-secondary); margin: 0 0 12px; }
nav { display: flex; gap: 8px; flex-wrap: wrap; margin: 16px 0; } nav a { color: var(--text-primary); border: 1px solid var(--axis); border-radius: 6px; padding: 4px 10px; text-decoration: none; font-size: 14px; }
.card { background: var(--surface-1); border-radius: 8px; box-shadow: 0 0 0 1px var(--ring); padding: 16px 18px; margin: 12px 0; }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; }
.tile .label { color: var(--text-secondary); font-size: 13px; } .tile .value { font-size: 26px; font-weight: 600; } .tile .delta { font-size: 13px; color: var(--text-secondary); }
.legend { display: flex; gap: 18px; flex-wrap: wrap; font-size: 13px; color: var(--text-secondary); margin: 4px 0 8px; align-items: center; }
.key { display: inline-flex; align-items: center; gap: 6px; } .swatch { display: inline-block; width: 16px; height: 2px; } .swatch.band { height: 10px; background: var(--band); }
.grid2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 12px; }
svg { display: block; width: 100%; height: auto; overflow: visible; }
svg text { fill: var(--text-primary); font: 12px system-ui, -apple-system, "Segoe UI", sans-serif; }
svg .sec { fill: var(--text-secondary); } .tick { font-variant-numeric: tabular-nums; }
.hit { fill: transparent; } .hit:hover, .hit:focus { fill: var(--grid); opacity: .55; outline: none; }
table { border-collapse: collapse; width: 100%; font-size: 13px; font-variant-numeric: tabular-nums; }
th, td { text-align: left; padding: 5px 8px; border-bottom: 1px solid var(--grid); vertical-align: top; } th { color: var(--text-secondary); font-weight: 600; }
td.n, th.n { text-align: right; } tr.best td { font-weight: 600; } tr.cat td { padding-top: 14px; font-weight: 600; border-bottom-color: var(--axis); }
.scroll { overflow-x: auto; }
details { margin: 10px 0; } summary { cursor: pointer; color: var(--text-secondary); font-size: 14px; }
.tip { position: fixed; pointer-events: none; background: var(--surface-1); color: var(--text-primary); box-shadow: 0 0 0 1px var(--ring), 0 6px 20px rgba(0,0,0,.18);
  border-radius: 6px; padding: 8px 10px; font-size: 13px; max-width: 300px; display: none; z-index: 9; }
.tip b { font-weight: 600; } .tip .k { display: inline-block; width: 12px; height: 2px; vertical-align: middle; margin-right: 6px; }
.up { color: #006c10; } .down { color: #b3261e; }
@media (prefers-color-scheme: dark) { .up { color: #53c556; } .down { color: #eb6263; } }
.sugg h3 { margin-top: 0; } .sugg .hu { font-size: 15px; border-left: 3px solid var(--series-1); padding-left: 10px; margin: 8px 0; }
</style></head>
<body><div class="viz-root"><main>
<h1>Anjou deck: powers by category and moving cards</h1>
<p class="sub">${deck.title}. Computer players, 4 players per game. Current rules: the main card starts in the middle, one fitting side is enough, same-category placement at most +3 (the rule at the time of this research), gained cards are set aside. “Winner's side” is the share of a card's plays made by the player who won that game; the deck average is <b>${Math.round(100 * deckWin)}%</b>. A card is balanced if it stays within ±4 points of that.</p>
<nav><a href="#cats">Powers by category</a><a href="#ideal">How many move powers</a><a href="#single">Candidate cards</a><a href="#combos">Combinations</a><a href="#suggest">Suggested cards</a><a href="#method">Method</a></nav>
<div class="tiles" id="tiles"></div>

<h2 id="cats">Powers by category</h2>
<p class="sub">Which kind of power each card category has. The cell shows how many cards, their average points per play and how often they are on the winner's side (${bal.summary.games} games).</p>
<div class="card scroll" id="catmatrix"></div>
<h3>Every card, by category</h3>
<p class="sub">Bars: winner's side per card. The shaded band is the balanced range (deck average ±4 points). Hover a bar for the card's power.</p>
<div class="card" id="catbars"></div>
<details><summary>Show the card table</summary><div class="card scroll" id="cardtable"></div></details>

<h2 id="ideal">How many cards should move a card on the table?</h2>
<p class="sub">A move power takes a card that is already on the table and puts it in a new place, where it scores again for the player. We gave this power to <i>k</i> randomly chosen cards (replacing their own power), 8 different random choices for every <i>k</i>, ${sweep[0].points[0].games} games each. Two forms were tested: <b>next to this card</b> (the moved card must fit the card just played) and <b>anywhere</b> (it may go to any place where it fits).</p>
<div class="legend"><span class="key"><span class="swatch" style="background:var(--series-1)"></span>next to this card</span><span class="key"><span class="swatch" style="background:var(--series-2)"></span>anywhere</span><span class="key"><span class="swatch band"></span>balanced range</span></div>
<div class="grid2"><div class="card"><b>How much a move card gains</b><div class="sub">winner's side compared with the same card without the move power, points</div><div id="chartUp"></div></div>
<div class="card"><b>Lead of the winner over second place</b><div class="sub">points per game</div><div id="chartGap"></div></div></div>
<div class="card scroll" id="sweeptable"></div>
<div id="idealtext"></div>

<h2 id="single">Candidate cards, one at a time</h2>
<p class="sub">Each row gives one Anjou card a move power instead of its own (2000 games). Sorted by how close the card gets to the deck average.</p>
<div class="card scroll" id="singletable"></div>

<h2 id="combos">Combinations of three</h2>
<p class="sub">The ideal number is three, so the best candidates were tested together (3000 games each). Spread is the standard deviation of the winner's side over the cards; I. Károly is left out because he only plays when a power takes him into a hand.</p>
<div class="card scroll" id="combotable"></div>

<h2 id="suggest">Suggested cards</h2>
<div id="suggestions"></div>

<h2 id="method">Method</h2>
<div class="card"><ul>
<li>The computer plays greedily: it picks the move with the most points and treats a move power as worth about 5 points. It does not plan ahead, so students will use the powers differently.</li>
<li>A move is legal only if the table stays one connected group without the moved card, and the card fits at least one card at its new place. The moved card scores everything it would score there as a new card (own value, touching cards, key pairs, quadlet, its power points).</li>
<li>Tools: <code>node tools/balance.js anjouk 1500 4</code> (cards and categories), <code>node tools/mozgatas.js anjouk --k 3 --sets 8 --games 600 --variant near</code> (random move cards), <code>node tools/mozgatas.js anjouk --spec '{"visegrad":{"of":["király"]}}' --games 2000</code> (a chosen card), <code>node tools/anjou-report.js</code> (this page).</li>
<li>Nothing in the deck was changed yet: the suggested cards are only simulated.</li></ul></div>
</main><div class="tip" id="tip" role="status"></div></div>
<script>
const D = ${JSON.stringify(data)};
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const pct = x => Math.round(100 * x) + '%', f1 = x => (Math.round(x * 10) / 10).toFixed(1), pp = x => (x >= 0 ? '+' : '−') + Math.abs(100 * x).toFixed(1);
const tip = document.getElementById('tip');
function showTip(ev, lines) {
  tip.replaceChildren(...lines.map(([strong, rest, color]) => { const d = h('div'); if (color) { const k = h('span', 'k'); k.style.background = color; d.append(k); } if (strong) d.append(h('b', '', strong)); if (rest) d.append(document.createTextNode(strong ? ' ' + rest : rest)); return d; }));
  tip.style.display = 'block';
  const r = ev.target.getBoundingClientRect(), x = ev.type.startsWith('pointer') ? ev.clientX : r.left + r.width / 2, y = ev.type.startsWith('pointer') ? ev.clientY : r.top;
  tip.style.left = Math.min(innerWidth - tip.offsetWidth - 8, x + 14) + 'px'; tip.style.top = Math.max(8, y - tip.offsetHeight - 10) + 'px';
}
const hideTip = () => { tip.style.display = 'none'; };
const hover = (node, lines) => { node.setAttribute('tabindex', '0'); node.addEventListener('pointermove', e => showTip(e, lines)); node.addEventListener('focus', e => showTip(e, lines)); node.addEventListener('pointerleave', hideTip); node.addEventListener('blur', hideTip); };
const table = (head, rows, opts = {}) => { const t = h('table'), tr = h('tr'); head.forEach((c, i) => tr.append(h('th', (opts.num || []).includes(i) ? 'n' : '', c))); t.append(tr);
  rows.forEach(r => { const row = h('tr', r.cls || ''); r.cells.forEach((c, i) => { const td = h('td', (opts.num || []).includes(i) ? 'n' : ''); if (c instanceof Node) td.append(c); else td.textContent = c; row.append(td); }); t.append(row); }); return t; };

// tiles
(function () {
  const near3 = D.sweep[0].points.find(p => p.k === D.ideal), any1 = D.sweep[1].points.find(p => p.k === 1), A = D.combos.find(c => c.key === 'A_kir3'), B0 = D.combos[0];
  const tiles = [['Ideal number of move cards', D.ideal + ' of ' + D.pool, 'about 1 card in 8, form “next to this card”'],
    ['Moves per game at that number', f1(near3.moves), pct(near3.share) + ' of all points'],
    ['One “anywhere” card gains', pp(any1.uplift) + ' points', 'on the winner\\'s side: too strong'],
    ['Suggested three cards', 'lead ' + f1(A.gap), 'now ' + f1(B0.gap) + ' points over 2nd place']];
  const box = document.getElementById('tiles');
  for (const [l, v, d] of tiles) { const t = h('div', 'card tile'); t.append(h('div', 'label', l), h('div', 'value', v), h('div', 'delta', d)); box.append(t); }
})();

// powers by category: matrix
(function () {
  const cats = Object.keys(D.catNames), types = D.types.filter(t => D.cards.some(c => c.type === t.id));
  const t = h('table'), head = h('tr'); head.append(h('th', '', 'Category'), h('th', 'n', 'Cards'));
  types.forEach(ty => head.append(h('th', '', ty.en))); head.append(h('th', 'n', 'Avg points'), h('th', 'n', 'Winner\\'s side')); t.append(head);
  for (const cat of cats) {
    const cs = D.cards.filter(c => c.cat === cat), pl = cs.filter(c => c.plays), tr = h('tr');
    tr.append(h('td', '', D.catNames[cat]), h('td', 'n', cs.length));
    for (const ty of types) {
      const g = cs.filter(c => c.type === ty.id), gp = g.filter(c => c.plays), td = h('td');
      if (g.length) { td.append(h('b', '', g.length + '× '), document.createTextNode(g.map(c => c.name).join(', '))); if (gp.length) td.append(h('div', 'sub', f1(gp.reduce((a, c) => a + c.avg, 0) / gp.length) + ' pts, ' + pct(gp.reduce((a, c) => a + c.win, 0) / gp.length))); }
      tr.append(td);
    }
    tr.append(h('td', 'n', f1(pl.reduce((a, c) => a + c.avg, 0) / pl.length)), h('td', 'n', pct(pl.reduce((a, c) => a + c.win, 0) / pl.length)));
    t.append(tr);
  }
  document.getElementById('catmatrix').append(t);
})();

// winner's side per card, grouped by category
(function () {
  const rows = []; for (const cat of Object.keys(D.catNames)) { rows.push({ head: D.catNames[cat] }); D.cards.filter(c => c.cat === cat && c.plays).sort((a, b) => b.win - a.win).forEach(c => rows.push(c)); }
  const L = 190, W = 1000, rowH = 22, top = 4, H = top + rows.length * rowH + 26, max = 0.5, x = v => L + (W - L - 60) * v / max;
  const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Winner\\'s side per card, grouped by category' });
  el('rect', { x: x(D.deckWin - 0.04), y: top, width: x(D.deckWin + 0.04) - x(D.deckWin - 0.04), height: rows.length * rowH, fill: 'var(--band)' }, svg);
  for (let v = 0; v <= max + 1e-9; v += 0.1) { el('line', { x1: x(v), x2: x(v), y1: top, y2: top + rows.length * rowH, stroke: 'var(--grid)' }, svg); el('text', { x: x(v), y: H - 6, 'text-anchor': 'middle', class: 'sec tick' }, svg).textContent = pct(v); }
  el('line', { x1: x(D.deckWin), x2: x(D.deckWin), y1: top, y2: top + rows.length * rowH, stroke: 'var(--axis)', 'stroke-dasharray': '3 3' }, svg);
  rows.forEach((r, i) => {
    const cy = top + i * rowH + rowH / 2;
    if (r.head) { el('text', { x: 0, y: cy + 4, 'font-weight': '600' }, svg).textContent = r.head; return; }
    el('text', { x: 12, y: cy + 4 }, svg).textContent = r.name;
    el('rect', { x: L, y: cy - 6, width: Math.max(1, x(r.win) - L), height: 12, rx: 3, fill: 'var(--series-1)' }, svg);
    el('text', { x: x(r.win) + 6, y: cy + 4, class: 'sec tick' }, svg).textContent = pct(r.win);
    const hit = el('rect', { x: 0, y: cy - rowH / 2, width: W, height: rowH, class: 'hit' }, svg);
    hover(hit, [[r.name, '(' + r.value + ' points, ' + r.links + ' links)'], ['', r.fx], ['Winner\\'s side', pct(r.win)], ['Average per play', f1(r.avg) + ' points, of it from the power ' + f1(r.power)]]);
  });
  document.getElementById('catbars').append(svg);
  const typeName = id => D.types.find(t => t.id === id).en;
  document.getElementById('cardtable').append(table(['Category', 'Card', 'Value', 'Links', 'Power type', 'Power', 'Avg points', 'From power', 'Winner\\'s side'],
    D.cards.slice().sort((a, b) => a.cat.localeCompare(b.cat) || b.win - a.win).map(c => ({ cells: [c.cat, c.name + (c.main ? ' (main card)' : ''), c.value, c.links, typeName(c.type), c.fx, c.plays ? f1(c.avg) : '–', c.plays ? f1(c.power) : '–', c.plays ? pct(c.win) : 'not played'] })), { num: [2, 3, 6, 7, 8] }));
})();

// sweep charts
function lineChart(id, key, fmt, band, label) {
  const W = 480, H = 260, L = 46, R = 96, T = 12, B = 34, ks = D.sweep[0].points.map(p => p.k), kmax = Math.max(...ks);
  const vals = D.sweep.flatMap(s => s.points.map(p => p[key])).concat(band ? band : []);
  let lo = Math.min(0, ...vals), hi = Math.max(...vals); const raw = (hi - lo) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw); lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step; const nt = Math.round((hi - lo) / step);
  const x = k => L + (W - L - R) * k / kmax, y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
  const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': label });
  if (band) el('rect', { x: L, y: y(band[1]), width: W - L - R, height: y(band[0]) - y(band[1]), fill: 'var(--band)' }, svg);
  for (let i = 0; i <= nt; i++) { const v = lo + i * step; el('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: 'var(--grid)' }, svg); el('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'sec tick' }, svg).textContent = fmt(v); }
  ks.forEach(k => { el('text', { x: x(k), y: H - 16, 'text-anchor': 'middle', class: 'sec tick' }, svg).textContent = k; });
  el('text', { x: (L + W - R) / 2, y: H - 2, 'text-anchor': 'middle', class: 'sec' }, svg).textContent = 'number of cards with a move power';
  el('line', { x1: x(D.ideal), x2: x(D.ideal), y1: T, y2: H - B, stroke: 'var(--axis)', 'stroke-dasharray': '3 3' }, svg);
  el('text', { x: x(D.ideal) + 4, y: T + 10, class: 'sec' }, svg).textContent = 'ideal: ' + D.ideal;
  const cols = ['var(--series-1)', 'var(--series-2)'], names = ['next to this card', 'anywhere'];
  D.sweep.forEach((s, i) => {
    el('path', { d: s.points.map((p, j) => (j ? 'L' : 'M') + x(p.k) + ' ' + y(p[key])).join(' '), fill: 'none', stroke: cols[i], 'stroke-width': 2 }, svg);
    s.points.forEach(p => el('circle', { cx: x(p.k), cy: y(p[key]), r: 4, fill: cols[i], stroke: 'var(--surface-1)', 'stroke-width': 2 }, svg));
    const lp = s.points[s.points.length - 1]; el('text', { x: x(lp.k) + 8, y: y(lp[key]) + 4, class: 'sec' }, svg).textContent = names[i];
  });
  ks.forEach((k, j) => { const hit = el('rect', { x: x(k) - (W - L - R) / kmax / 2, y: T, width: (W - L - R) / kmax, height: H - T - B, class: 'hit' }, svg);
    hover(hit, [[k + ' move cards', ''], ...D.sweep.map((s, i) => [names[i] + ':', fmt(s.points[j][key]), cols[i]])]); });
  document.getElementById(id).append(svg);
}
lineChart('chartUp', 'uplift', v => (Math.round(100 * v) === 0 ? '0' : (v > 0 ? '+' : '−') + Math.abs(Math.round(100 * v))), [-0.04, 0.04], 'Win share gain of the move cards by number of move cards');
lineChart('chartGap', 'gap', v => f1(v), null, 'Lead of the winner over second place by number of move cards');
(function () {
  const rows = []; D.sweep.forEach(s => s.points.forEach(p => rows.push({ cls: s.variant === 'near' && p.k === D.ideal ? 'best' : '', cells: [s.variant === 'near' ? 'next to this card' : 'anywhere', p.k, f1(p.avg), f1(p.gap), p.discards.toFixed(2), f1(p.moves), pct(p.share), p.k ? pp(p.uplift) : '–', (100 * p.spread).toFixed(1)] })));
  document.getElementById('sweeptable').append(table(['Form', 'Move cards', 'Avg score', 'Lead over 2nd', 'Discards', 'Moves per game', 'Share of points', 'Gain of a move card', 'Spread of cards'], rows, { num: [1, 2, 3, 4, 5, 6, 7, 8] }));
  const n = D.sweep[0].points, a = D.sweep[1].points, g = k => n.find(p => p.k === k);
  const box = document.getElementById('idealtext'), c = h('div', 'card'), ul = h('ul');
  [['Ideal: ' + D.ideal + ' cards of ' + D.pool + ' (about 1 in 8), with the form “next to this card”.', ''],
   ['', 'With 3 cards a move happens ' + f1(g(3).moves) + ' times per game, so most games see at least one, and moves give ' + pct(g(3).share) + ' of the points.'],
   ['', 'Up to 3 cards the spread between strong and weak cards does not grow (' + (100 * g(0).spread).toFixed(1) + ' → ' + (100 * g(3).spread).toFixed(1) + '), and the lead over second place rises only from ' + f1(g(0).gap) + ' to ' + f1(g(3).gap) + '. From 4 cards on the spread grows (' + (100 * g(4).spread).toFixed(1) + ') and the lead reaches ' + f1(g(4).gap) + '.'],
   ['', 'A move card in this form gains ' + pp(g(3).uplift) + ' points on the winner\\'s side, inside the balanced ±4 range.'],
   ['', 'The form “anywhere” is too strong already on one card: ' + pp(a[1].uplift) + ' points, and the lead jumps to ' + f1(a[2].gap) + ' with two cards. Use it only with a cost, or not at all.']]
    .forEach(([b, t]) => { const li = h('li'); if (b) li.append(h('b', '', b)); if (t) li.append(document.createTextNode(t)); ul.append(li); });
  c.append(ul); box.append(c);
})();

// candidates and combinations
document.getElementById('singletable').append(table(['Card', 'Moves', 'Winner\\'s side before', 'With move power', 'Avg points', 'Moves per play', 'Lead over 2nd'],
  D.singles.map(s => ({ cells: [s.card, s.power, pct(s.before), pct(s.win), f1(s.avg), s.rate.toFixed(2), f1(s.gap)] })), { num: [2, 3, 4, 5, 6] }));
document.getElementById('combotable').append(table(['Cards with a move power', 'Avg score', 'Lead over 2nd', 'Discards', 'Moves per game', 'Spread', 'Weakest–strongest', 'The move cards (before → now)'],
  D.combos.map(c => ({ cls: c.key === 'A_kir3' ? 'best' : '', cells: [c.name, f1(c.avg), f1(c.gap), c.discards.toFixed(2), f1(c.moves), (100 * c.spread).toFixed(1), pct(c.lo) + '–' + pct(c.hi), c.cards.map(x => x.name + ' ' + pct(x.before) + ' → ' + pct(x.win)).join(', ') || '–'] })), { num: [1, 2, 3, 4, 5] }));

(function () {
  const box = document.getElementById('suggestions'), A = D.combos.find(c => c.key === 'A_kir3'), B0 = D.combos[0];
  const intro = h('p', 'sub', 'Give these three cards the power “bring a king next to this card”, and nothing else in the deck changes. Together: lead over second place ' + f1(B0.gap) + ' → ' + f1(A.gap) + ', discards ' + B0.discards.toFixed(2) + ' → ' + A.discards.toFixed(2) + ', ' + f1(A.moves) + ' moves per game, and each of the three cards stays within 2 points of the deck average.');
  box.append(intro);
  for (const s of D.suggestion) {
    const c = h('div', 'card sugg'), r = A.cards.find(x => x.name === s.name);
    c.append(h('h3', '', s.name + ' (' + s.cat + ', value ' + s.value + ')'), h('div', 'hu', s.text), h('p', 'sub', 'Now: ' + s.was), h('p', '', s.why),
      h('p', 'sub', 'Winner\\'s side ' + pct(r.before) + ' → ' + pct(r.win) + '; the move works in ' + Math.round(100 * r.rate) + '% of its plays.'));
    box.append(c);
  }
  const n = h('div', 'card'), ul = h('ul');
  ['There are only three kings (I. Károly, I. Lajos, Zsigmond). That keeps the three powers rare: each works in about a third to half of its plays. If you want moves more often, Lengyelország with “any card next to this card” is the fourth option (it reaches 37%, so lower its value from 2 to 1).',
   'I. Károly is then never played, because no power takes him off the table into a hand. He stays the centre of the table, which is what the main card is for.',
   'If you prefer a free move (“anywhere”), make it cost something, for example the moved card scores only its own value. Without a cost one such card gains 14–17 points on the winner\\'s side.']
    .forEach(t => ul.append(h('li', '', t)));
  n.append(h('b', '', 'Notes')); n.append(ul); box.append(n);
})();
</script></body></html>`;
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'anjou-kutatas.html'), html);
console.log('docs/anjou-kutatas.html');
