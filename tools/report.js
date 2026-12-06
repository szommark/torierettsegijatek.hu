// Egyensúly-jelentés: docs/egyensuly.html
// node tools/report.js <előtte-mappa> <utána-mappa> [változatok-mappa]
//   a mappákban balance_<pakli>.json (a tools/balance.js --json kimenete);
//   a változatok-mappában none_<pakli>.json (fő lap és azonos kategória nélkül), main_<pakli>.json (csak a fő lap középen)
//   nocap_<pakli>.json (azonos kategória felső határ nélkül) és strict_<pakli>.json (minden érintkező oldalnak illenie kell);
//   a none/main/nocap változatok is a szigorú illesztéssel futnak ({"fitOne":false}); cap5_<pakli>.json: a mostani szabály +5-ös felső határral,
//   például: node tools/balance.js anjouk 1500 4 --rules '{"catPlace":false}' --json main_anjouk.json
//   A módosított képességek listája a docs/egyensuly-jegyzet.json "changes" részében van.
const fs = require('fs'), path = require('path');
const { TYPES, typeOf } = require('./kategoriak.js');
const E = require('../js/engine.js');
const [before, after, variantsDir] = process.argv.slice(2);
const MAIN = { gorogorszag: 'athen', anjouk: 'karoly', hunyadiak: 'matyas', xxiszazad: 'eu', hideghaboru: 'hideghaboru' };
const DECKS = ['gorogorszag', 'anjouk', 'hunyadiak', 'xxiszazad', 'hideghaboru'];
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'docs', 'egyensuly-jegyzet.json'), 'utf8'));
const load = (dir, d) => JSON.parse(fs.readFileSync(path.join(dir, `balance_${d}.json`), 'utf8'));
const data = DECKS.map(d => {
  const b = load(before, d), a = load(after, d), bb = Object.fromEntries(b.rows.map(r => [r.id, r]));
  const deck = require(`../data/${d}.js`), by = Object.fromEntries(deck.cards.map(c => [c.id, c]));
  const quads = Object.entries(deck.threads).map(([k, th]) => ({ name: th.name, color: th.color, cards: deck.cards.filter(c => E.quadOf(c) === k).map(c => c.name) })).filter(q => q.cards.length);
  const deg = deck.cards.map(c => ({ id: c.id, name: c.name, n: deck.cards.filter(o => o !== c && E.match(o, c).length).length })).sort((x, y) => y.n - x.n);
  const variant = k => { const p = variantsDir && path.join(variantsDir, `${k}_${d}.json`); return p && fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')).summary : null; };
  const changes = (NOTES.changes || []).filter(c => c[0] === d).map(([, id, text]) => {
    const r = a.rows.find(x => x.id === id), w = bb[id];
    return { name: r.name, text, win: r.win, was: w ? w.win : null, value: r.value, wasValue: w ? w.value : null };
  });
  return { id: d, title: a.summary.title, before: b.summary, after: a.summary, quads, main: deg.find(x => x.id === MAIN[d]), next: deg.filter(x => x.id !== MAIN[d])[0],
    variants: { none: variant('none'), main: variant('main'), nocap: variant('nocap'), strict: variant('strict'), cap5: variant('cap5') }, changes,
    removed: b.rows.filter(r => !by[r.id]).map(r => r.name),
    unplayed: a.rows.filter(r => !r.plays).map(r => r.name),
    rows: a.rows.filter(r => r.plays).map(r => ({ ...r, type: typeOf(d, r.id), was: bb[r.id] ? { value: bb[r.id].value, avg: bb[r.id].avg, win: bb[r.id].win, min: bb[r.id].min, max: bb[r.id].max } : null })) };
});
const typeNames = { parbaj: 'Duel', buntetes: 'Penalty without a duel', vedekezes: 'Defence', pont: 'Point bonus', duplazo: 'Doubler',
  tempo: 'Extra action', kez: 'Hand and deck', nincs: 'No power' };
const types = TYPES.map(t => ({ ...t, en: typeNames[t.id] }));
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Card balance – Töri kártyajáték</title>
<style>
.viz-root { color-scheme: light; --page: #f9f9f9; --surface-1: #ffffff; --text-primary: #191919; --text-secondary: #666666;
  --grid: #e7e7e7; --axis: #c2c2c2; --series-1: #257de0; --series-1-band: #84b9f3; --series-2: #f47230; --ring: rgba(11,11,11,.10); }
@media (prefers-color-scheme: dark) { :root:where(:not([data-theme="light"])) .viz-root { color-scheme: dark; --page: #0b0b0b; --surface-1: #191919;
  --text-primary: #efefef; --text-secondary: #9c9c9c; --grid: #303030; --axis: #474747; --series-1: #338ced; --series-1-band: #1757ac; --series-2: #e76624; --ring: rgba(255,255,255,.10); } }
* { box-sizing: border-box; }
body { margin: 0; }
.viz-root { background: var(--page); color: var(--text-primary); font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; padding: 28px 20px 60px; min-height: 100vh; }
main { max-width: 1080px; margin: 0 auto; }
h1 { font-size: 26px; margin: 0 0 6px; } h2 { font-size: 21px; margin: 40px 0 6px; } h3 { font-size: 16px; margin: 26px 0 4px; }
p, li { max-width: 78ch; } .sub { color: var(--text-secondary); margin: 0 0 12px; }
nav { display: flex; gap: 8px; flex-wrap: wrap; margin: 16px 0; } nav a { color: var(--text-primary); border: 1px solid var(--axis); border-radius: 6px; padding: 4px 10px; text-decoration: none; font-size: 14px; }
.card { background: var(--surface-1); border-radius: 8px; box-shadow: 0 0 0 1px var(--ring); padding: 16px 18px; margin: 12px 0; }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
.tile .label { color: var(--text-secondary); font-size: 13px; } .tile .value { font-size: 26px; font-weight: 600; } .tile .delta { font-size: 13px; color: var(--text-secondary); }
.legend { display: flex; gap: 18px; flex-wrap: wrap; font-size: 13px; color: var(--text-secondary); margin: 4px 0 8px; align-items: center; }
.key { display: inline-flex; align-items: center; gap: 6px; }
svg { display: block; width: 100%; height: auto; overflow: visible; } .key svg { display: inline-block; width: auto; height: auto; flex: none; }
svg text { fill: var(--text-primary); font: 12px system-ui, -apple-system, "Segoe UI", sans-serif; }
svg .sec { fill: var(--text-secondary); } .tick { font-variant-numeric: tabular-nums; }
.hit { fill: transparent; cursor: default; } .hit:hover, .hit:focus { fill: var(--grid); opacity: .55; outline: none; }
table { border-collapse: collapse; width: 100%; font-size: 13px; font-variant-numeric: tabular-nums; }
th, td { text-align: left; padding: 5px 8px; border-bottom: 1px solid var(--grid); vertical-align: top; } th { color: var(--text-secondary); font-weight: 600; }
td.n, th.n { text-align: right; }
details { margin: 10px 0; } summary { cursor: pointer; color: var(--text-secondary); font-size: 14px; }
.tip { position: fixed; pointer-events: none; background: var(--surface-1); color: var(--text-primary); box-shadow: 0 0 0 1px var(--ring), 0 6px 20px rgba(0,0,0,.18);
  border-radius: 6px; padding: 8px 10px; font-size: 13px; max-width: 290px; display: none; z-index: 9; }
.tip b { font-weight: 600; } .tip .k { display: inline-block; width: 12px; height: 2px; vertical-align: middle; margin-right: 6px; }
.up { color: #006c10; } .down { color: #b3261e; }
@media (prefers-color-scheme: dark) { .up { color: #53c556; } .down { color: #eb6263; } }
</style></head>
<body><div class="viz-root"><main>
<h1>Card balance</h1>
<p class="sub">Computer players, ${data[0].after.games} games per deck with ${data[0].after.players} players. <b>Before</b>: the previous version (attach or discard, 2 and 3 quadlet quarters also scored, any first card, the old powers). <b>Now</b>: the main card starts face up in the middle, a card may also go next to a card of the same category (at most +3 for the area; since then a flat +1), a card only has to fit one touching card (touching cards it does not fit score nothing), a card gained by a power is set aside until the player's next turn (so outside their turn everyone holds one card, also in a duel), only a full quadlet scores, the suggested power changes are applied, Nagy Sándor is worth 3, and Hunyadi János no longer links to Kolozsvár. The values are otherwise unchanged. The computer plays greedily, so real students will differ.</p>
<nav>${data.map(d => `<a href="#${d.id}">${d.title}</a>`).join('')}<a href="#quads">Quadlets</a><a href="#links">Link gap</a><a href="#variants">Rule variants</a><a href="#changes">Changed powers</a><a href="#types">Power types</a><a href="#suggestions">Suggestions</a><a href="#method">How the values are set</a></nav>
<div id="summary"></div>
<div id="decks"></div>
<h2 id="quads">Quadlets</h2>
<p class="sub">Four cards with quarter circles of one colour in their corners. They all fit each other, also corner to corner. Only the full circle scores: +5 when the card just played completes all four quarters at one of its corners.</p>
<div class="card" id="quadlist"></div>
<h2 id="links">Link gap</h2>
<p class="sub">The main card should have 3 to 5 more links than the next card, so that it stays the only clear centre of the deck.</p>
<div class="card" id="linkgap"></div>
<h2 id="variants">Rule variants</h2>
<p class="sub">Per game, 4 players, same computer players, the new powers and values in every row. Only the placement rules differ. Each row adds one rule to the row above it; the first four rows still require every touching side to fit. "Placed by category" counts the cards put next to a card of the same category without a bubble link.</p>
<div class="card" id="varianttable"></div>
<h2 id="changes">Changed powers and values</h2>
<p class="sub">The suggestions applied in this version, and how often each card is now on the winner's side. The before column is the previous version with the old rules, so part of every change comes from the new placement rules.</p>
<div class="card" id="changetable"></div>
<h2 id="types">Power types</h2>
<p class="sub">Every card belongs to one type. Average points per play and how often the card is on the winner's side, all three decks together, after the new values.</p>
<div class="card" id="typechart"></div>
<h2 id="suggestions">Suggestions</h2>
<div id="notes"></div>
<h2 id="method">How the values are set</h2>
<div id="method-text"></div>
</main><div class="tip" id="tip" role="status"></div></div>
<script>
const DATA = ${JSON.stringify(data)};
const TYPES = ${JSON.stringify(types)};
const NOTES = ${JSON.stringify(NOTES)};
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const pct = x => Math.round(100 * x) + '%', f1 = x => (Math.round(x * 10) / 10).toFixed(1);
const typeName = id => TYPES.find(t => t.id === id).en;
const tip = document.getElementById('tip');
function showTip(ev, lines) {
  tip.replaceChildren(...lines.map(([strong, rest, color]) => { const d = h('div'); if (color) { const k = h('span', 'k'); k.style.background = color; d.append(k); } if (strong) d.append(h('b', '', strong)); if (rest) d.append(document.createTextNode(strong ? ' ' + rest : rest)); return d; }));
  tip.style.display = 'block';
  const r = ev.target.getBoundingClientRect ? ev.target.getBoundingClientRect() : { left: ev.clientX, top: ev.clientY, width: 0 };
  const x = ev.clientX != null && ev.type.startsWith('pointer') ? ev.clientX : r.left + r.width / 2, y = ev.clientY != null && ev.type.startsWith('pointer') ? ev.clientY : r.top;
  tip.style.left = Math.min(innerWidth - tip.offsetWidth - 8, x + 14) + 'px'; tip.style.top = Math.max(8, y - tip.offsetHeight - 10) + 'px';
}
const hideTip = () => { tip.style.display = 'none'; };
const css = v => getComputedStyle(document.querySelector('.viz-root')).getPropertyValue(v).trim();

// summary tiles
const sum = document.getElementById('summary');
const tiles = h('div', 'tiles'); sum.append(tiles);
for (const d of DATA) {
  const t = h('div', 'card tile');
  t.append(h('div', 'label', d.title), h('div', 'value', f1(d.after.gap)), h('div', 'delta', 'winner\\'s lead over 2nd place (was ' + f1(d.before.gap) + ')'),
    h('div', 'delta', 'average score ' + f1(d.after.avg) + ' (was ' + f1(d.before.avg) + '), winner ' + f1(d.after.winner) + ' (was ' + f1(d.before.winner) + ')'),
    h('div', 'delta', f1(d.after.plays) + ' cards played (was ' + f1(d.before.plays) + '), ' + f1(d.after.discards) + ' discarded (was ' + f1(d.before.discards) + ') per game'),
    h('div', 'delta', f1(d.after.catPlays || 0) + ' of the plays placed by category'));
  tiles.append(t);
}

function axis(svg, x, y0, y1, max, step, fmt, left, width) {
  for (let v = 0; v <= max + 1e-9; v += step) {
    const px = x(v); el('line', { x1: px, x2: px, y1: y0, y2: y1, stroke: css('--grid'), 'stroke-width': 1 }, svg);
    const t = el('text', { x: px, y: y1 + 16, 'text-anchor': 'middle', class: 'sec tick' }, svg); t.textContent = fmt(v);
  }
}

// range chart: points per play
function rangeChart(d, box) {
  const rows = [...d.rows].sort((a, b) => b.avg - a.avg), L = 210, W = 1000, rowH = 22, top = 8, max = 30;
  const H = top + rows.length * rowH + 26;
  const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Points per play for each card in ' + d.title });
  const x = v => L + (W - L - 20) * v / max;
  axis(svg, x, top, top + rows.length * rowH, max, 5, v => v, L, W);
  rows.forEach((r, i) => {
    const cy = top + i * rowH + rowH / 2;
    const hit = el('rect', { x: 0, y: cy - rowH / 2, width: W, height: rowH, class: 'hit', tabindex: 0 }, svg);
    const name = el('text', { x: L - 34, y: cy + 4, 'text-anchor': 'end' }, svg); name.textContent = r.name;
    const val = el('text', { x: L - 12, y: cy + 4, 'text-anchor': 'end', class: 'sec tick' }, svg); val.textContent = r.value;
    el('line', { x1: x(r.min), x2: x(r.max), y1: cy, y2: cy, stroke: css('--axis'), 'stroke-width': 2, 'stroke-linecap': 'round' }, svg);
    el('rect', { x: x(r.p10), y: cy - 4, width: Math.max(2, x(r.p90) - x(r.p10)), height: 8, rx: 4, fill: css('--series-1-band') }, svg);
    if (r.was) el('line', { x1: x(r.was.avg), x2: x(r.was.avg), y1: cy - 7, y2: cy + 7, stroke: css('--series-2'), 'stroke-width': 2, 'stroke-linecap': 'round' }, svg);
    el('circle', { cx: x(r.avg), cy, r: 5, fill: css('--series-1'), stroke: css('--surface-1'), 'stroke-width': 2 }, svg);
    const lines = [[r.name, '· value ' + r.value + (r.was.value !== r.value ? ' (was ' + r.was.value + ')' : '') + ' · ' + r.links + ' links'], ['', typeName(r.type)],
      [f1(r.avg), 'average points per play: base ' + f1(r.base) + ', bonus ' + f1(r.bonus) + ', power ' + f1(r.power), css('--series-1')], [f1(r.was.avg), 'average before', css('--series-2')],
      [r.min + '–' + r.max, 'lowest and highest'], [r.p10 + '–' + r.p90, 'middle 80% of plays', css('--series-1-band')], [pct(r.win), 'on the winner\\'s side (was ' + pct(r.was.win) + ')']];
    for (const ev of ['pointermove', 'focus']) hit.addEventListener(ev, e => showTip(e, lines));
    hit.addEventListener('pointerleave', hideTip); hit.addEventListener('blur', hideTip);
  });
  const lbl = el('text', { x: L - 12, y: top + rows.length * rowH + 16, 'text-anchor': 'end', class: 'sec' }, svg); lbl.textContent = 'points per play';
  box.append(svg);
}

// dumbbell: win share before -> after
function winChart(d, box) {
  const rows = [...d.rows].sort((a, b) => b.win - a.win), L = 210, W = 1000, rowH = 22, top = 8, lo = 0.1, hi = 0.55;
  const H = top + rows.length * rowH + 26;
  const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Share of plays made by the winner, before and after, ' + d.title });
  const x = v => L + (W - L - 20) * (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo);
  for (let v = lo; v <= hi + 1e-9; v += 0.05) {
    const px = x(v); el('line', { x1: px, x2: px, y1: top, y2: top + rows.length * rowH, stroke: css('--grid'), 'stroke-width': 1 }, svg);
    const t = el('text', { x: px, y: top + rows.length * rowH + 16, 'text-anchor': 'middle', class: 'sec tick' }, svg); t.textContent = Math.round(v * 100) + '%';
  }
  const mean = d.rows.reduce((a, r) => a + r.win, 0) / d.rows.length;
  el('line', { x1: x(mean), x2: x(mean), y1: top, y2: top + rows.length * rowH, stroke: css('--axis'), 'stroke-width': 1 }, svg);
  rows.forEach((r, i) => {
    const cy = top + i * rowH + rowH / 2;
    const hit = el('rect', { x: 0, y: cy - rowH / 2, width: W, height: rowH, class: 'hit', tabindex: 0 }, svg);
    const name = el('text', { x: L - 12, y: cy + 4, 'text-anchor': 'end' }, svg); name.textContent = r.name;
    el('line', { x1: x(r.was.win), x2: x(r.win), y1: cy, y2: cy, stroke: css('--axis'), 'stroke-width': 2 }, svg);
    el('circle', { cx: x(r.was.win), cy, r: 4, fill: css('--series-2'), stroke: css('--surface-1'), 'stroke-width': 2 }, svg);
    el('circle', { cx: x(r.win), cy, r: 5, fill: css('--series-1'), stroke: css('--surface-1'), 'stroke-width': 2 }, svg);
    const lines = [[r.name, '· value ' + r.value + (r.was.value !== r.value ? ' (was ' + r.was.value + ')' : '')], ['', typeName(r.type)],
      [pct(r.win), 'on the winner\\'s side now', css('--series-1')], [pct(r.was.win), 'before', css('--series-2')], [pct(mean), 'deck average']];
    for (const ev of ['pointermove', 'focus']) hit.addEventListener(ev, e => showTip(e, lines));
    hit.addEventListener('pointerleave', hideTip); hit.addEventListener('blur', hideTip);
  });
  box.append(svg);
}

// bars: points from the power only (no base points), average per play, with a tick at the highest
function powerChart(d, box) {
  const rows = d.rows.filter(r => r.powerMax > 0).sort((a, b) => b.power - a.power);
  if (!rows.length) { box.append(h('p', 'sub', 'No card in this deck scores points through its power. Its powers attack, defend, give an extra card or change hands.')); return; }
  const L = 210, W = 1000, rowH = 24, top = 8, max = Math.max(4, Math.ceil(Math.max(...rows.map(r => r.powerMax)) / 2) * 2);
  const H = top + rows.length * rowH + 26;
  const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Points from powers per play, ' + d.title });
  const x = v => L + (W - L - 20) * v / max;
  axis(svg, x, top, top + rows.length * rowH, max, max > 10 ? 2 : 1, v => v, L, W);
  rows.forEach((r, i) => {
    const cy = top + i * rowH + rowH / 2;
    const hit = el('rect', { x: 0, y: cy - rowH / 2, width: W, height: rowH, class: 'hit', tabindex: 0 }, svg);
    const name = el('text', { x: L - 12, y: cy + 4, 'text-anchor': 'end' }, svg); name.textContent = r.name;
    const w = Math.max(0, x(r.power) - x(0));
    if (w > 4) el('path', { d: 'M' + x(0) + ',' + (cy - 7) + 'h' + (w - 4) + 'a4,4 0 0 1 4,4v6a4,4 0 0 1 -4,4h-' + (w - 4) + 'z', fill: css('--series-1') }, svg);
    else el('rect', { x: x(0), y: cy - 7, width: Math.max(2, w), height: 14, fill: css('--series-1') }, svg);
    el('line', { x1: x(r.powerMax), x2: x(r.powerMax), y1: cy - 8, y2: cy + 8, stroke: css('--axis'), 'stroke-width': 2, 'stroke-linecap': 'round' }, svg);
    const lines = [[r.name, '· ' + typeName(r.type)], [f1(r.power), 'average points from the power per play', css('--series-1')], [String(r.powerMax), 'highest in one play'],
      [f1(r.base), 'base points (own value + touching cards), not in the bar'], [f1(r.bonus), 'bonus points (key pair, quadlet, same category), not in the bar']];
    for (const ev of ['pointermove', 'focus']) hit.addEventListener(ev, e => showTip(e, lines));
    hit.addEventListener('pointerleave', hideTip); hit.addEventListener('blur', hideTip);
  });
  const lbl = el('text', { x: L - 12, y: top + rows.length * rowH + 16, 'text-anchor': 'end', class: 'sec' }, svg); lbl.textContent = 'points from power';
  box.append(svg);
}

function table(d) {
  const det = h('details'); det.append(h('summary', '', 'Table view'));
  const t = h('table'), head = h('tr');
  ['Card', 'Type', 'Links', 'Value', 'Was', 'Avg', 'Base', 'Bonus', 'Power', 'Power max', 'Avg before', 'Lowest', 'Highest', 'Winner\\'s side', 'Before', 'Placed by category', 'Discarded per game'].forEach((c, i) => head.append(h('th', i > 1 ? 'n' : '', c)));
  t.append(head);
  for (const r of [...d.rows].sort((a, b) => b.avg - a.avg)) {
    const tr = h('tr');
    [r.name, typeName(r.type), r.links, r.value, r.was.value, f1(r.avg), f1(r.base), f1(r.bonus), f1(r.power), r.powerMax, f1(r.was.avg), r.min, r.max, pct(r.win), pct(r.was.win), pct(r.catShare || 0), r.discarded.toFixed(2)].forEach((c, i) => tr.append(h('td', i > 1 ? 'n' : '', c)));
    t.append(tr);
  }
  det.append(t); return det;
}

const decks = document.getElementById('decks');
for (const d of DATA) {
  const s = h('section'); s.id = d.id; decks.append(s);
  s.append(h('h2', '', d.title));
  s.append(h('h3', '', 'Points per play'));
  s.append(h('p', 'sub', 'Sorted by the average. The number after the name is the new value. Hover a row for details.'));
  const c1 = h('div', 'card'); s.append(c1);
  const lg = h('div', 'legend');
  const key = (svgMark, text) => { const k = h('span', 'key'); k.innerHTML = svgMark; k.append(document.createTextNode(text)); return k; };
  lg.append(key('<svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="5" fill="' + css('--series-1') + '"/></svg>', 'average now'),
    key('<svg width="6" height="14" viewBox="0 0 6 14"><line x1="3" x2="3" y1="1" y2="13" stroke="' + css('--series-2') + '" stroke-width="2"/></svg>', 'average before'),
    key('<svg width="22" height="10" viewBox="0 0 22 10"><rect x="0" y="1" width="22" height="8" rx="4" fill="' + css('--series-1-band') + '"/></svg>', 'middle 80% of plays'),
    key('<svg width="22" height="10" viewBox="0 0 22 10"><line x1="1" x2="21" y1="5" y2="5" stroke="' + css('--axis') + '" stroke-width="2" stroke-linecap="round"/></svg>', 'lowest to highest'));
  c1.append(lg); rangeChart(d, c1);
  s.append(h('h3', '', 'Points from powers'));
  s.append(h('p', 'sub', 'Only the points a power adds, without the base points (own value and touching cards) and without key pairs, quadlets and same-category points. Bar: average per play. Grey tick: the highest in one play.'));
  const c3 = h('div', 'card'); s.append(c3);
  const lg3 = h('div', 'legend');
  lg3.append(key('<svg width="22" height="10" viewBox="0 0 22 10"><rect x="0" y="1" width="22" height="8" rx="3" fill="' + css('--series-1') + '"/></svg>', 'average from power'),
    key('<svg width="6" height="14" viewBox="0 0 6 14"><line x1="3" x2="3" y1="1" y2="13" stroke="' + css('--axis') + '" stroke-width="2"/></svg>', 'highest'));
  if (d.rows.some(r => r.powerMax > 0)) c3.append(lg3);
  powerChart(d, c3);
  s.append(h('h3', '', 'How often the card is on the winner\\'s side'));
  s.append(h('p', 'sub', 'Share of the plays of this card that were made by the player who won the game. The grey line is the deck average.'));
  const c2 = h('div', 'card'); s.append(c2);
  const lg2 = h('div', 'legend');
  lg2.append(key('<svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="5" fill="' + css('--series-1') + '"/></svg>', 'now'),
    key('<svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="4" fill="' + css('--series-2') + '"/></svg>', 'before'));
  c2.append(lg2); winChart(d, c2);
  s.append(table(d));
  if (d.removed.length) s.append(h('p', 'sub', 'Removed from this deck: ' + d.removed.join(', ') + '.'));
  if (d.unplayed.length) s.append(h('p', 'sub', 'Not in the charts: ' + d.unplayed.join(', ') + '. The main card starts face up in the middle, so nobody plays it.'));
}

// quadlets
(function () {
  const box = document.getElementById('quadlist'), t = h('table'), head = h('tr');
  ['Deck', 'Quadlet', 'Cards'].forEach(c => head.append(h('th', '', c))); t.append(head);
  for (const d of DATA) for (const q of d.quads) {
    const tr = h('tr'), sw = h('td'), dot = h('span'); dot.style.cssText = 'display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:8px;vertical-align:-1px;background:' + q.color;
    sw.append(dot, document.createTextNode(q.name));
    tr.append(h('td', '', d.title), sw, h('td', '', q.cards.join(', '))); t.append(tr);
  }
  box.append(t);
})();

// link gap
(function () {
  const box = document.getElementById('linkgap'), t = h('table'), head = h('tr');
  ['Deck', 'Main card', 'Links', 'Next card', 'Links', 'Gap', 'Within 3–5?'].forEach((c, i) => head.append(h('th', [2, 4, 5].includes(i) ? 'n' : '', c))); t.append(head);
  for (const d of DATA) {
    const gap = d.main.n - d.next.n, tr = h('tr');
    [d.title, d.main.name, d.main.n, d.next.name, d.next.n, gap, gap >= 3 && gap <= 5 ? 'yes' : gap < 3 ? 'no, too close: see the suggestions' : 'no, too far'].forEach((c, i) => tr.append(h('td', [2, 4, 5].includes(i) ? 'n' : '', c)));
    t.append(tr);
  }
  box.append(t);
})();

// rule variants
(function () {
  const box = document.getElementById('varianttable'), t = h('table'), head = h('tr');
  ['Deck', 'Placement rule', 'Cards played', 'Placed by category', 'Discarded', 'of them while < 6 cards on the table', 'Average score', 'Lead over 2nd'].forEach((c, i) => head.append(h('th', i > 1 ? 'n' : '', c))); t.append(head);
  for (const d of DATA) for (const [v, label] of [[d.variants.none, 'attach or discard, any first card'], [d.variants.main, '+ main card starts in the middle'], [d.variants.nocap, '+ same category, no cap'], [d.variants.strict, '+ same category, at most +3'], [d.after, '+ one fitting side is enough (now)'], [d.variants.cap5, 'now, but same category at most +5 (previous version)']]) {
    if (!v) continue;
    const tr = h('tr');
    [d.title, label, f1(v.plays), f1(v.catPlays || 0), f1(v.discards), f1(v.early || 0), f1(v.avg), f1(v.gap)].forEach((c, i) => tr.append(h('td', i > 1 ? 'n' : '', c)));
    t.append(tr);
  }
  box.append(t);
})();

// changed powers and values
(function () {
  const box = document.getElementById('changetable'), t = h('table'), head = h('tr');
  ['Deck', 'Card', 'Change', 'Value', 'Winner’s side before', 'Now'].forEach((c, i) => head.append(h('th', i > 2 ? 'n' : '', c))); t.append(head);
  for (const d of DATA) for (const c of d.changes) {
    const tr = h('tr');
    [d.title, c.name, c.text, c.wasValue === c.value ? c.value : c.wasValue + ' → ' + c.value, c.was == null ? '–' : pct(c.was), pct(c.win)].forEach((x, i) => tr.append(h('td', i > 2 ? 'n' : '', x)));
    t.append(tr);
  }
  box.append(t);
})();

// power types: bar chart of average points, with win share in text
(function () {
  const box = document.getElementById('typechart');
  const all = DATA.flatMap(d => d.rows);
  const rows = TYPES.map(t => { const rs = all.filter(r => r.type === t.id); return { ...t, n: rs.length, avg: rs.reduce((a, r) => a + r.avg, 0) / rs.length, win: rs.reduce((a, r) => a + r.win, 0) / rs.length, cards: rs }; })
    .filter(r => r.n).sort((a, b) => b.avg - a.avg);
  const L = 210, W = 1000, rowH = 30, top = 6, max = 10, H = top + rows.length * rowH + 26;
  const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Average points per play by power type' });
  const x = v => L + (W - L - 150) * v / max;
  axis(svg, x, top, top + rows.length * rowH, max, 2, v => v, L, W);
  rows.forEach((r, i) => {
    const cy = top + i * rowH + rowH / 2;
    const hit = el('rect', { x: 0, y: cy - rowH / 2, width: W, height: rowH, class: 'hit', tabindex: 0 }, svg);
    const t = el('text', { x: L - 12, y: cy + 4, 'text-anchor': 'end' }, svg); t.textContent = r.en + ' (' + r.n + ')';
    const w = x(r.avg) - x(0);
    el('path', { d: 'M' + x(0) + ',' + (cy - 8) + 'h' + (w - 4) + 'a4,4 0 0 1 4,4v8a4,4 0 0 1 -4,4h-' + (w - 4) + 'z', fill: css('--series-1') }, svg);
    const v = el('text', { x: x(r.avg) + 8, y: cy + 4, class: 'tick' }, svg); v.textContent = f1(r.avg) + ' points · ' + pct(r.win) + ' winner\\'s side';
    const lines = [[r.en, '(' + r.name + ')'], ['', r.desc], [f1(r.avg), 'average points per play', css('--series-1')], [pct(r.win), 'on the winner\\'s side'], ['', r.cards.map(c => c.name).join(', ')]];
    for (const ev of ['pointermove', 'focus']) hit.addEventListener(ev, e => showTip(e, lines));
    hit.addEventListener('pointerleave', hideTip); hit.addEventListener('blur', hideTip);
  });
  box.append(svg);
  const det = h('details'); det.append(h('summary', '', 'Which card has which type'));
  const t = h('table'), head = h('tr'); ['Type', 'What it does', ...DATA.map(d => d.title)].forEach(c => head.append(h('th', '', c))); t.append(head);
  for (const ty of TYPES) {
    const tr = h('tr'); tr.append(h('td', '', ty.en + ' (' + ty.name + ')'), h('td', '', ty.desc));
    for (const d of DATA) tr.append(h('td', '', d.rows.filter(r => r.type === ty.id).map(r => r.name).join(', ') || '–'));
    t.append(tr);
  }
  det.append(t); det.open = true; box.append(det);
})();

for (const [id, list] of [['notes', NOTES.suggestions], ['method-text', NOTES.method]]) {
  const box = document.getElementById(id);
  for (const p of list) {
    if (Array.isArray(p)) { const ul = h('ul'); p.forEach(li => ul.append(h('li', '', li))); box.append(ul); }
    else box.append(h('p', '', p));
  }
}
</script></body></html>`;
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'egyensuly.html'), html);
console.log('docs/egyensuly.html');
