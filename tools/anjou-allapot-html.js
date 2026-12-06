// docs/anjou-allapot.html a tools/anjou-allapot.js data kimenetéből. Hívás: node tools/anjou-allapot.js html <mappa>
// Két játékmód: mid = I. Károly középen kezd (alap), hand = I. Károly a pakliban van.
// A mérce: a győztes oldal a pakli mediánjához képest; kézi értékváltoztatás csak 10 pont eltéréstől.
const fs = require('fs'), path = require('path');
const LIMIT = 0.10;

module.exports = function build(dir, outFile) {
  const E = require('../js/engine.js'), deck = require('../data/anjouk.js');
  const R = k => { const f = path.join(dir, k + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
  const byId = Object.fromEntries(deck.cards.map(c => [c.id, c]));
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
  const MIN = 0.05;   // ennél ritkábban (partinként) kijátszott lap nem számít a mediánba
  const winsOf = (r, d = deck) => d.cards.filter(c => r.cards[c.id] && r.cards[c.id].win != null && r.cards[c.id].plays >= MIN).map(c => r.cards[c.id].win);
  const stats = (r, d) => { const w = winsOf(r, d), med = median(w);
    return { median: med, spread: sd(w), lo: Math.min(...w), hi: Math.max(...w), outside: w.filter(x => Math.abs(x - med) >= LIMIT - 1e-9).length, counted: w.length }; };
  const pc = x => (100 * x).toFixed(0) + '%', pp = x => (x > 0 ? '+' : x < 0 ? '−' : '±') + Math.abs(100 * x).toFixed(1), f1 = x => x.toFixed(1), f2 = x => x.toFixed(2);

  const GROUPS = [
    ['duel', 'Duel', ['banderium', 'e1396']],
    ['penalty', 'Penalty without a duel', ['nikapoly', 'e1301']],
    ['defence', 'Defence', ['zsigmond', 'nemesi_jogok', 'vegvar']],
    ['points', 'Point bonus', ['karoly', 'szent_korona', 'lajos', 'regale']],
    ['hand', 'Hand and deck', ['korona_tan', 'perszonalunio', 'e1308', 'kepes_kronika', 'lengyelorszag']],
    ['move', 'Move or swap any card', ['e1335', 'visegrad', 'e1351']],
    ['none', 'No power', ['nemesseg', 'szabad_kiralyi', 'banyavaros', 'mezovaros', 'aranyforint', 'kapuado', 'kilenced']],
  ];
  const groupOf = Object.fromEntries(GROUPS.flatMap(([g, , ids]) => ids.map(id => [id, g])));
  const fx = c => deck.effects[c.effect];
  const keysOf = c => deck.cards.filter(o => o !== c && E.match(o, c).some(m => m.key)).map(o => o.name);
  const linksOf = c => deck.cards.filter(o => o !== c && E.match(o, c).length).length;

  const info = deck.cards.map(c => ({ id: c.id, name: c.name, cat: c.cat, type: c.type, value: c.value, links: linksOf(c), keys: keysOf(c),
    quad: E.quadOf(c) ? (deck.quads && deck.quads[E.quadOf(c)] ? deck.quads[E.quadOf(c)].name : 'Társadalom és gazdaság') : '', group: groupOf[c.id] || 'none', main: c.id === deck.main,
    power: fx(c) ? `${fx(c).name}: ${fx(c).text.replace(/@HIRE@/g, E.RULES.hirePrice)}` : 'No power',
    essays: deck.essays.filter(e => e.keys.includes(c.id)).map(e => e.title) }));

  const MODES = [['mid', 'Károly in the middle', 'default: I. Károly starts face up in the middle'], ['hand', 'Károly in the deck', 'start-screen option: I. Károly is shuffled into the deck'], ['top', 'Károly near the top', 'start-screen option: after the deal I. Károly goes among the top cards, as deep as there are players']];
  const modes = {};
  for (const [m, label, note] of MODES) {
    const base = R(m + '_base4'); if (!base) continue;
    const st = stats(base);
    const cards = Object.fromEntries(deck.cards.map(c => { const b = base.cards[c.id], off = R(`${m}_off_${c.id}`), o = off && off.cards[c.id];
      return [c.id, { ...b, dev: b.win != null && b.plays >= MIN ? b.win - st.median : null, offWin: o ? o.win : null, offAvg: o ? o.avg : null,
        worth: o && b.win != null && o.win != null ? b.win - o.win : null, worthPts: o && b.avg != null && o.avg != null ? b.avg - o.avg : null }]; }));
    const players = [2, 3, 4].map(P => { const r = P === 4 ? base : R(`${m}_p${P}`); if (!r) return null;
      return { P, ...r.game, seat: r.seat, fair: 1 / P, starter: r.seat[0], ...stats(r) }; }).filter(Boolean);
    const vals = fs.readdirSync(dir).filter(f => f.startsWith(m + '_val_')).map(f => { const r = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      const [id, v] = Object.entries(r.spec.values)[0], s2 = stats(r);
      return { id, name: byId[id].name, from: byId[id].value, to: v, before: base.cards[id].win, after: r.cards[id].win, avgBefore: base.cards[id].avg, avgAfter: r.cards[id].avg,
        karolyBefore: base.cards.karoly.win, karolyAfter: r.cards.karoly.win, medianAfter: s2.median }; });
    const variant = (k, label) => { const r = R(`${m}_${k}`); if (!r) return null; return { k, label, ...r.game, ...stats(r), seat: r.seat, cards: r.cards }; };
    const variants = [
      { k: 'now', label: 'Now', ...base.game, ...st, cards: base.cards },
      variant('off_all', 'No powers at all'),
      variant('bot_calm', 'Computer values moves, swaps, duels and 1301 lower'),
    ].filter(Boolean);
    modes[m] = { id: m, label, note, game: base.game, seat: base.seat, ...st, cards, players, vals, variants };
  }
  const G = modes.mid.variants[0] && R('mid_base4').spec.games;

  const TXT = require('./anjou-allapot-text.js');
  const D = { G, G2: (R('mid_p2') || {}).spec?.games, prev: TXT.PREV, changed: TXT.CHANGED, LIMIT, info, groups: GROUPS.map(([id, name, ids]) => ({ id, name, ids })), modes, order: MODES.map(m => m[0]) };
  const C = Object.fromEntries(info.map(c => [c.id, c]));
  const html = page(D, TXT(D, { pc, pp, f1, f2, C }));
  fs.writeFileSync(outFile, html);
  console.log('írva:', outFile);
};

function page(D, T) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anjou deck as it is now – Töri kártyajáték</title>
<style>
.viz-root { color-scheme: light; --page: #f9f9f9; --surface-1: #ffffff; --text-primary: #191919; --text-secondary: #666666;
  --grid: #e7e7e7; --axis: #c2c2c2; --series-1: #257de0; --series-2: #f47230; --series-3: #00b894; --band: rgba(37,125,224,.08); --ring: rgba(11,11,11,.10); }
@media (prefers-color-scheme: dark) { :root:where(:not([data-theme="light"])) .viz-root { color-scheme: dark; --page: #0b0b0b; --surface-1: #191919;
  --text-primary: #efefef; --text-secondary: #9c9c9c; --grid: #303030; --axis: #474747; --series-1: #338ced; --series-2: #e76624; --series-3: #00a888; --band: rgba(51,140,237,.14); --ring: rgba(255,255,255,.10); } }
* { box-sizing: border-box; } body { margin: 0; }
.viz-root { background: var(--page); color: var(--text-primary); font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; padding: 28px 20px 60px; min-height: 100vh; }
main { max-width: 1080px; margin: 0 auto; }
h1 { font-size: 26px; margin: 0 0 6px; } h2 { font-size: 21px; margin: 44px 0 6px; } h3 { font-size: 16px; margin: 22px 0 4px; }
p, li { max-width: 80ch; } .sub { color: var(--text-secondary); margin: 0 0 12px; }
nav { display: flex; gap: 8px; flex-wrap: wrap; margin: 16px 0; } nav a { color: var(--text-primary); border: 1px solid var(--axis); border-radius: 6px; padding: 4px 10px; text-decoration: none; font-size: 14px; }
.card { background: var(--surface-1); border-radius: 8px; box-shadow: 0 0 0 1px var(--ring); padding: 16px 18px; margin: 12px 0; }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
.tilerow { margin: 10px 0 4px; font-size: 14px; font-weight: 600; }
.tile .label { color: var(--text-secondary); font-size: 13px; } .tile .value { font-size: 26px; font-weight: 600; font-variant-numeric: tabular-nums; } .tile .delta { font-size: 13px; color: var(--text-secondary); }
.legend { display: flex; gap: 18px; flex-wrap: wrap; font-size: 13px; color: var(--text-secondary); margin: 4px 0 8px; align-items: center; }
.key { display: inline-flex; align-items: center; gap: 6px; } .swatch { display: inline-block; width: 12px; height: 12px; border-radius: 3px; } .swatch.band { background: var(--band); box-shadow: 0 0 0 1px var(--axis) inset; }
.dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; }
svg { display: block; width: 100%; height: auto; overflow: visible; }
svg text { fill: var(--text-primary); font: 12px system-ui, -apple-system, "Segoe UI", sans-serif; } svg .sec { fill: var(--text-secondary); } .tick { font-variant-numeric: tabular-nums; }
.hit { fill: transparent; } .hit:hover, .hit:focus { fill: var(--grid); opacity: .55; outline: none; }
table { border-collapse: collapse; width: 100%; font-size: 13px; font-variant-numeric: tabular-nums; }
th, td { text-align: left; padding: 5px 8px; border-bottom: 1px solid var(--grid); vertical-align: top; } th { color: var(--text-secondary); font-weight: 600; }
td.n, th.n { text-align: right; } .nw { white-space: nowrap; } tr.cat td { padding-top: 14px; font-weight: 600; border-bottom-color: var(--axis); }
.scroll { overflow-x: auto; } details { margin: 10px 0; } summary { cursor: pointer; color: var(--text-secondary); font-size: 14px; }
.seg { display: inline-flex; border: 1px solid var(--axis); border-radius: 6px; overflow: hidden; margin: 6px 0; }
.seg button { font: inherit; font-size: 14px; background: none; color: var(--text-primary); border: 0; padding: 5px 12px; cursor: pointer; }
.seg button[aria-pressed="true"] { background: var(--text-primary); color: var(--page); }
.tip { position: fixed; pointer-events: none; background: var(--surface-1); color: var(--text-primary); box-shadow: 0 0 0 1px var(--ring), 0 6px 20px rgba(0,0,0,.18);
  border-radius: 6px; padding: 8px 10px; font-size: 13px; max-width: 340px; display: none; z-index: 9; } .tip b { font-weight: 600; }
.find { border-left: 3px solid var(--series-1); padding: 2px 0 2px 12px; margin: 14px 0; } .find h3 { margin: 0 0 4px; } .find p { margin: 4px 0; }
.find.warn { border-left-color: var(--series-2); }
ol.sum li { margin: 6px 0; }
</style></head>
<body><div class="viz-root"><main>
<h1>The Anjou deck as it is now</h1>
<p class="sub">${T.intro}</p>
<nav><a href="#summary">Summary</a><a href="#changes">This round's changes</a><a href="#balance">Card balance</a><a href="#powers">Powers in play</a><a href="#health">Game health</a><a href="#findings">Findings</a><a href="#tests">Tests</a><a href="#deck">The deck</a><a href="#method">Method</a></nav>
<div id="tiles"></div>

<h2 id="summary">Summary</h2>
${T.summary}

<h2 id="changes">This round's changes</h2>
${T.changes}
<div class="card scroll" id="changetable"></div>

<h2 id="balance">Card balance</h2>
<p class="sub">${T.balance}</p>
<div class="legend"><span class="key"><span class="dot" style="background:var(--series-1)"></span>Károly in the middle</span><span class="key"><span class="dot" style="background:var(--series-2)"></span>Károly in the deck</span><span class="key"><span class="dot" style="background:var(--series-3)"></span>Károly near the top</span><span class="key"><span class="swatch band"></span>within 10 points of the median: value stays</span></div>
<div class="card" id="devplot"></div>

<h2 id="powers">Powers in play</h2>
<p class="sub">${T.powers}</p>
<div class="legend"><span class="key"><span class="dot" style="background:var(--series-1)"></span>Károly in the middle</span><span class="key"><span class="dot" style="background:var(--series-2)"></span>Károly in the deck</span><span class="key"><span class="dot" style="background:var(--series-3)"></span>Károly near the top</span><span class="key">right of the line: the power helps the card</span></div>
<div class="card" id="worthplot"></div>
<div class="seg" role="group" aria-label="Game mode for the tables"><button data-m="mid" aria-pressed="true">Károly in the middle</button><button data-m="hand" aria-pressed="false">Károly in the deck</button><button data-m="top" aria-pressed="false">Károly near the top</button></div>
<div class="card scroll" id="powertable"></div>
<details><summary>Show the points table</summary><div class="card scroll" id="pointtable"></div></details>

<h2 id="health">Game health</h2>
<p class="sub">${T.health}</p>
<div class="card scroll" id="playertable"></div>
<p class="sub">${T.seats}</p>

<h2 id="findings">Findings</h2>
${T.findings}

<h2 id="tests">Tests</h2>
${T.tests}
<div class="card scroll" id="valtable"></div>
<div class="card scroll" id="vartable"></div>

<h2 id="deck">The deck</h2>
<p class="sub">${T.deck}</p>
<div class="card scroll" id="decktable"></div>

<h2 id="method">Method</h2>
${T.method}
</main></div>
<div class="tip" id="tip" role="tooltip"></div>
<script>
const D = ${JSON.stringify(D)};
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const tip = document.getElementById('tip');
function showTip(ev, lines) { tip.innerHTML = lines.join('<br>'); tip.style.display = 'block';
  const r = ev.target.getBoundingClientRect ? ev.target.getBoundingClientRect() : { left: 0, top: 0 }, x = ev.clientX ?? r.left, y = ev.clientY ?? r.top;
  tip.style.left = Math.min(window.innerWidth - tip.offsetWidth - 8, x + 14) + 'px'; tip.style.top = Math.max(8, y - tip.offsetHeight - 10) + 'px'; }
const hideTip = () => { tip.style.display = 'none'; };
const hover = (node, lines) => { node.setAttribute('tabindex', '0'); node.addEventListener('pointermove', e => showTip(e, lines)); node.addEventListener('focus', e => showTip(e, lines)); node.addEventListener('pointerleave', hideTip); node.addEventListener('blur', hideTip); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pc = x => x == null ? '–' : (100 * x).toFixed(0) + '%', pc1 = x => x == null ? '–' : (100 * x).toFixed(1) + '%', f1 = x => x == null ? '–' : x.toFixed(1), f2 = x => x == null ? '–' : x.toFixed(2);
const pp = x => x == null ? '–' : (x > 0 ? '+' : x < 0 ? '−' : '±') + Math.abs(100 * x).toFixed(1);
const rg = (a, b) => '<span class="nw">' + pc(a) + '–' + pc(b) + '</span>';
function table(head, rows, num = []) { const t = h('table'), tr = h('tr'); head.forEach((c, i) => tr.append(h('th', num.includes(i) ? 'n' : '', c))); t.append(tr);
  rows.forEach(r => { const row = h('tr', r.cls || ''); (r.cells || r).forEach((c, i) => { const td = h('td', num.includes(i) && !r.span ? 'n' : ''); if (r.span) td.colSpan = head.length; td.innerHTML = c; row.append(td); }); t.append(row); }); return t; }
const I = Object.fromEntries(D.info.map(c => [c.id, c]));
const M = D.modes, MS = D.order.filter(m => M[m]);
const COL = { mid: 'var(--series-1)', hand: 'var(--series-2)', top: 'var(--series-3)' };
const out = (m, c) => c && c.dev != null && Math.abs(c.dev) >= D.LIMIT - 1e-9;

// Csempék, módonként egy sor
(function () {
  const root = document.getElementById('tiles');
  for (const m of MS) { const x = M[m], g = x.game; root.append(h('div', 'tilerow', x.label + ' (' + x.note + ')'));
    const t = h('div', 'tiles'); root.append(t);
    const add = (label, value, delta) => { const d = h('div', 'card tile'); d.append(h('div', 'label', label), h('div', 'value', value), h('div', 'delta', delta)); t.append(d); };
    add('Average score (4 players)', f1(g.avg), 'winner ' + f1(g.winner) + ', lead over 2nd ' + f1(g.gap));
    add("Winner's side, median card", pc(x.median), 'cards range ' + pc(x.lo) + '–' + pc(x.hi));
    add('Cards 10+ points from the median', x.outside + ' of ' + x.counted, D.info.filter(c => out(m, x.cards[c.id])).map(c => c.name).join(', ') || 'none');
    add('Discards per game', f2(g.discards), f2(g.early) + ' early, ' + f2(g.salvages) + ' taken back');
    add('Starter wins', pc(x.seat[0]), 'fair share 25%'); }
})();

// Az új és változott képességek
(function () {
  const ids = D.changed, rows = [];
  for (const id of ids) for (const m of MS) { const c = M[m].cards[id];
    rows.push([MS.indexOf(m) ? '' : '<b>' + esc(I[id].name) + '</b>', M[m].label, c.plays == null ? '–' : f2(c.plays), pc1(c.win), D.prev[m] ? pc1(D.prev[m][id]) : '–', pp(c.dev), c.offWin == null ? '–' : pc1(c.offWin), f1(c.avg), f1(c.power)]); }
  document.getElementById('changetable').append(table(['Card', 'Mode', 'Plays / game', "Winner's side", 'Last round', 'From the median', 'Power off', 'Points / play', 'of which power'], rows, [2, 3, 4, 5, 6, 7, 8]));
})();

// Pontdiagram: eltérés a módszer mediánjától, laponként két pont
function dotPlot(target, cards, val, opts) {
  const W = 780, row = 22, L = 190, R = 50, T = 26, H = T + cards.length * row + 8;
  const all = cards.flatMap(c => MS.map(m => val(m, c)).filter(v => v != null));
  const ext = Math.max(opts.min, ...all.map(Math.abs)) + 0.01, lo = -Math.ceil(ext * 20) / 20, hi = -lo, x = v => L + (W - L - R) * (v - lo) / (hi - lo);
  const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': opts.label }, document.getElementById(target));
  if (opts.band) el('rect', { x: x(-opts.band), y: T - 6, width: x(opts.band) - x(-opts.band), height: cards.length * row + 6, fill: 'var(--band)' }, svg);
  for (let v = lo; v <= hi + 1e-9; v += 0.05) { const z = Math.abs(v) < 1e-9;
    el('line', { x1: x(v), x2: x(v), y1: T - 6, y2: T + cards.length * row, stroke: z ? 'var(--axis)' : 'var(--grid)' }, svg);
    el('text', { x: x(v), y: T - 11, 'text-anchor': 'middle', class: 'sec tick' }, svg).textContent = z ? opts.zero : pp(v); }
  cards.forEach((c, i) => { const y = T + i * row + row / 2, vs = MS.map(m => val(m, c));
    el('text', { x: L - 10, y: y + 4, 'text-anchor': 'end' }, svg).textContent = c.name;
    const ok = vs.filter(v => v != null); if (ok.length >= 2) el('line', { x1: x(Math.min(...ok)), x2: x(Math.max(...ok)), y1: y, y2: y, stroke: 'var(--axis)', 'stroke-width': 2 }, svg);
    MS.forEach((m, j) => { if (vs[j] == null) return; el('circle', { cx: x(vs[j]), cy: y, r: 5, fill: COL[m], stroke: 'var(--surface-1)', 'stroke-width': 2 }, svg); });
    hover(el('rect', { x: 0, y: y - row / 2, width: W, height: row, class: 'hit' }, svg), opts.tip(c)); });
}
(function () {
  const cs = D.info.filter(c => MS.some(m => M[m].cards[c.id].dev != null)).sort((a, b) => {
    const s = c => { const v = MS.map(m => M[m].cards[c.id].dev).filter(v => v != null); return v.reduce((p, q) => p + q, 0) / v.length; }; return s(b) - s(a); });
  dotPlot('devplot', cs, (m, c) => M[m].cards[c.id].dev, { min: 0.12, band: D.LIMIT, zero: 'median', label: "Winner's side per card, from the median",
    tip: c => ['<b>' + esc(c.name) + '</b> (' + c.cat + ', value ' + c.value + ', ' + c.links + ' links)', ...MS.map(m => { const x = M[m].cards[c.id];
      return M[m].label + ': ' + (x.dev == null ? 'hardly played' : pc1(x.win) + ' (' + pp(x.dev) + ' from ' + pc1(M[m].median) + '), ' + f1(x.avg) + ' points per play'); }), esc(c.power)] });
  const ws = D.info.filter(c => MS.some(m => M[m].cards[c.id].worth != null)).sort((a, b) => {
    const s = c => { const v = MS.map(m => M[m].cards[c.id].worth).filter(v => v != null); return v.reduce((p, q) => p + q, 0) / v.length; }; return s(b) - s(a); });
  dotPlot('worthplot', ws, (m, c) => M[m].cards[c.id].worth, { min: 0.06, zero: '0', label: "Worth of each power: winner's side with minus without",
    tip: c => ['<b>' + esc(c.name) + '</b>', esc(c.power), ...MS.map(m => { const x = M[m].cards[c.id];
      return M[m].label + ': ' + (x.worth == null ? 'not measured' : pc1(x.win) + ' with, ' + pc1(x.offWin) + ' without (' + pp(x.worth) + ')'); })] });
})();

// Módváltós táblázatok
const LAB = { held: 'held off', skip: 'skip', out: 'out', shield: 'blocked by a shield', tie: 'tie, nobody', missed: 'no hadi card', exile: 'hit', took: 'took a card', kept: 'kept a card',
  immune: 'protected', moved: 'moved', swapped: 'swapped', self: 'own player out', spared: 'Károly only skipped', drew: 'drew a card', empty: 'discard pile empty' };
function outcomes(c) { const r = c.res || {}, n = Object.values(r).reduce((a, b) => a + b, 0);
  if (!n) return '–';
  let s = Object.entries(r).sort((a, b) => b[1] - a[1]).map(([k, v]) => (k.startsWith('took_') ? 'took ' + esc(I[k.slice(5)].name) : LAB[k] || k) + ' ' + Math.round(100 * v / Math.max(1, c.n)) + '%').join(', ');
  if (c.absorbed) s += '; shield stopped an attack in ' + Math.round(100 * c.absorbed / Math.max(1, c.n)) + '% of plays';
  if (c.pw != null) s += '; average strength ' + c.pw.toFixed(1);
  return s; }
function renderMode(m) {
  const x = M[m], rows = [];
  for (const g of D.groups) { if (g.id === 'none') continue; rows.push({ cls: 'cat', span: true, cells: [g.name] });
    for (const id of g.ids) { const c = x.cards[id]; if (!c.n) { rows.push([esc(I[id].name), '–', '–', 'not played in this mode', '–', '–']); continue; }
      rows.push([esc(I[id].name), pc(c.fired), f1(c.power), outcomes(c), pp(c.worth), c.worthPts == null ? '–' : (c.worthPts >= 0 ? '+' : '−') + Math.abs(c.worthPts).toFixed(1)]); } }
  const pt = document.getElementById('powertable'); pt.innerHTML = '';
  pt.append(table(['Card', 'Power used (fits a card)', 'Power points / play', 'What happens (share of plays)', "Winner's side: with − without", 'Points / play: with − without'], rows, [1, 2, 4, 5]));
  const rows2 = D.info.filter(c => x.cards[c.id].n).sort((a, b) => x.cards[b.id].avg - x.cards[a.id].avg).map(i => { const c = x.cards[i.id];
    return [esc(i.name), i.value, i.links, f2(c.plays), f1(c.avg), f1(c.base), f1(c.bonus), f1(c.power), pc(c.pair), pc(c.byCat), f2(c.discarded), pc(c.win)]; });
  const tt = document.getElementById('pointtable'); tt.innerHTML = '';
  tt.append(table(['Card', 'Value', 'Links', 'Plays / game', 'Points / play', 'Base', 'Bonus', 'Power', 'Plays with a key pair', 'Placed by category only', 'Discarded / game', "Winner's side"], rows2, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]));
}
document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.seg button').forEach(o => o.setAttribute('aria-pressed', o === b)); renderMode(b.dataset.m); }));
renderMode('mid');

// Játékosszám, módonként
(function () {
  const rows = [];
  for (const m of MS) { rows.push({ cls: 'cat', span: true, cells: [M[m].label] });
    for (const p of M[m].players) rows.push([p.P, f1(p.avg), f1(p.winner), f1(p.gap), f1(p.plays), f2(p.discards), f2(p.outs), pc(p.starter) + ' <span class="sub">(' + pc(p.fair) + ')</span>', pc(p.median), (100 * p.spread).toFixed(1), rg(p.lo, p.hi), p.outside]); }
  document.getElementById('playertable').append(table(['Players', 'Avg score', 'Winner', 'Lead', 'Cards played', 'Discards', 'Knock-outs', 'Starter wins (fair)', "Winner's side median", 'Spread (pts)', 'Range', 'Cards 10+ from median'], rows, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11]));
})();

// Értékpróbák és változatok
(function () {
  const rows = MS.flatMap(m => M[m].vals.map(v => [M[m].label, esc(v.name), v.from + ' → ' + v.to, pc1(v.before) + ' → ' + pc1(v.after), pp(v.after - v.before), f1(v.avgBefore) + ' → ' + f1(v.avgAfter), pc1(v.karolyBefore) + ' → ' + pc1(v.karolyAfter)]));
  const vt = document.getElementById('valtable'); vt.append(h('b', '', 'Value changed by 1'));
  if (!rows.length) vt.append(h('p', 'sub', 'No value test this round: no card was 10 points from the median.')); else vt.append(table(['Mode', 'Card', 'Value', "Winner's side", 'Change', 'Points / play', 'I. Károly'], rows, [4]));
  const rows2 = [];
  for (const m of MS) { rows2.push({ cls: 'cat', span: true, cells: [M[m].label] });
    for (const v of M[m].variants) rows2.push([esc(v.label), f1(v.avg), f1(v.gap), f2(v.discards), f2(v.outs), pc(v.median), (100 * v.spread).toFixed(1), rg(v.lo, v.hi), v.outside,
      pc1(v.cards.korona_tan.win), pc1(v.cards.karoly.win), f2(v.cards.karoly.plays), pc1(v.cards.lajos.win)]); }
  const at = document.getElementById('vartable'); at.append(h('b', '', 'Rule and computer variants'));
  at.append(table(['Variant', 'Avg score', 'Lead', 'Discards', 'Knock-outs', 'Median', 'Spread (pts)', 'Range', 'Cards 10+ from median', 'Szent Korona-tan', 'I. Károly', 'Károly plays / game', 'I. Lajos'], rows2, [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12]));
})();

// A pakli táblázata, képességcsoportonként
(function () {
  const rows = [];
  for (const g of D.groups) { rows.push({ cls: 'cat', span: true, cells: [g.name + ' (' + g.ids.length + ')'] });
    for (const id of g.ids) { const c = I[id];
      rows.push([esc(c.name) + (c.main ? ' <span class="sub">(main card)</span>' : ''), c.cat, c.type, c.value, c.links, c.keys.length ? esc(c.keys.join(', ')) : '–', c.quad || '–', esc(c.power), c.essays.length]); } }
  document.getElementById('decktable').append(table(['Card', 'Category', 'Type', 'Value', 'Links', 'Key pairs (+3) with', 'Quadlet', 'Power', 'Essays'], rows, [3, 4, 8]));
})();
</script>
</body></html>`;
}
