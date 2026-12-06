const fs = require('fs'), path = require('path');
const REPO = process.argv[2];
const { C, F, ESSAYS, META, HYPH } = require('./content.js'), CONN = require('./conns.js');
const links = JSON.parse(fs.readFileSync('user_links.json', 'utf8')), cards = JSON.parse(fs.readFileSync('user_cards.json', 'utf8'));
const IMG = fs.existsSync('images.json') ? JSON.parse(fs.readFileSync('images.json', 'utf8')) : {};
const FIX = JSON.parse(fs.readFileSync('fix.json', 'utf8'));
const q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const MULTI = ['magyar hely', 'nemesi jogok'];
const MAIN = { anjouk: 'karoly', hunyadiak: 'matyas', xxiszazad: 'eu', hideghaboru: 'hideghaboru' };
for (const id of process.argv[3] ? [process.argv[3]] : ['anjouk', 'hunyadiak', 'xxiszazad', 'hideghaboru']) {
  const m = META[id], cn = CONN[id], sol = JSON.parse(fs.readFileSync(cn.sol, 'utf8'));
  const cat = Object.fromEntries(cards[m.topic].map(c => [c[0], c[1]]));
  const byX = Object.fromEntries(C[id].map(c => [c[1], c]));
  const ls = links.filter(l => l[0] === m.topic);
  const tok = Object.fromEntries(C[id].map(c => [c[1], []]));
  const conLines = [];
  sol.forEach((r, i) => {
    const [cid, th, name] = cn.rows[i], slot = r.slot * (r.flip === -1 ? -1 : 1);
    conLines.push(`    ${cid}: { thread: '${th}', slot: ${slot},${r.kind === 'star' ? ' star: true,' : ''} name: ${q(name)} }`);
    const mark = n => r.plus.includes(n) ? ':+' : r.three.includes(n) ? ':3' : '';
    r.A.forEach(n => tok[n].push(cid + (r.kind === 'star' ? '+' : '') + mark(n)));
    r.B.forEach(n => tok[n].push(cid + '-' + mark(n)));
  });
  const soc = Object.keys(cat).filter(n => cat[n] === 'társadalom');
  if (soc.length && !(cn.quads || {}).T) { conLines.push(`    T: { thread: 'T', corner: true, name: 'A társadalom rétegei és a települések' }`); soc.forEach(n => tok[n].push('T')); }
  const threads = { ...cn.threads };
  for (const [k, [name, color, list]] of Object.entries(cn.quads || {})) {
    threads[k] = [name, color];
    conLines.push(`    ${k}: { thread: '${k}', corner: true, name: ${q(name)} }`);
    list.forEach(n => { if (!tok[n]) throw new Error('no card ' + n); tok[n].push(k); });
  }
  // valueIgnore: kapcsolatok, amelyek a lap értékébe nem számítanak bele (Anjouk: a közös négyes sarokkapcsolatai, hogy az értékek maradjanak).
  const skip = new Set((cn.valueIgnore || []).map(p => p.slice().sort().join('|')));
  const deg = n => ls.filter(l => (l[1] === n || l[2] === n) && !skip.has([l[1], l[2]].sort().join('|'))).length;
  const cardLines = [], used = new Set();
  let type = '';
  for (const [cid, x, name, ty, tags, fx, def, detail] of C[id]) {
    if (!cat[x]) throw new Error('no category ' + x);
    // A fő lap 0, minden más 1-3: kevés kapcsolat = több pont, a szimuláció legfeljebb ±1-et igazít.
    const d = deg(x), base = d <= 4 ? 3 : d <= 6 ? 2 : 1;
    const value = cid === MAIN[id] ? 0 : Math.max(1, Math.min(3, base + ((FIX[id] || {})[cid] || 0)));
    let t = tags; const tl = MULTI.filter(k => t.includes(k) && (t = t.replace(k, ''), true)).concat(t.split(' ').filter(Boolean));
    const more = [tl.length ? `tags: [${tl.map(q).join(', ')}]` : ''].filter(Boolean).join(', ');
    if (ty !== type) { type = ty; cardLines.push(`    // --- ${{ 'személy': 'személyek', fogalom: 'fogalmak', 'évszám': 'évszámok', 'helyszín': 'helyszínek' }[ty]} ---`); }
    cardLines.push(`    card(${q(cid)}, ${q(name)}, ${q(ty)}, ${q(cat[x])}, ${value}, ${q(tok[x].join(' '))}, ${fx ? q(fx) : 'null'},\n      ${q(def)},\n      ${q(detail)}${more ? `, { ${more} }` : ''}),`);
  }
  const val = v => v === null ? 'null' : typeof v === 'string' ? q(v) : Array.isArray(v) ? '[' + v.map(val).join(', ') + ']' : typeof v === 'object' ? '{ ' + Object.entries(v).map(([k, w]) => `${/^\w+$/.test(k) ? k : q(k)}: ${val(w)}`).join(', ') + ' }' : String(v);
  const fxLines = Object.entries(F[id]).map(([k, f]) => { const { name, text, ...r } = f; return `    ${k}: { name: ${q(name)}, text: ${q(text)}${Object.keys(r).length ? ',\n      ' + val(r).slice(2, -2) : ''} }`; });
  const linkLines = ls.map(l => `  link(${q(byX[l[1]][0])}, ${q(byX[l[2]][0])}, ${q(l[4])});`);
  const ess = ESSAYS[id].map(e => `    { id: ${q(e.id)}, title: ${q(e.title)},\n      prompt: ${q(e.prompt)},\n      keys: ${val(e.keys)},\n      sample: [\n${e.sample.map(r => '        ' + val(r)).join(',\n')}\n      ] }`);
  const img = Object.entries(IMG[id] || {}).map(([k, v]) => `    ${k}: ${val(v)}`);
  const out = `/*
 * Pakli: ${m.title} (forrás: docs/kapcsolatok.xlsx)
 *
 * A buborékok, a jelölések és az ellenőrzés leírása a gorogorszag.js elején van.
 * A kapcsolatok és a kiemelt párok pontosan egyeznek a táblázattal: node tools/test.js
 *
 * Különleges képességek ("effects"):
 *   bonus   pont lerakáskor. n: ennyi pont minden érintett lapért, of: milyen lapokért;
 *           double: ezeknek az érintett lapoknak az értéke kétszer számít (max: legfeljebb ennyi lapé)
 *   kind    mi történik a lerakás után (lásd usePower a js/engine.js fájlban)
 * Az "of" kategória, típus vagy a lapok "tags" listájának eleme, '*' = bármi.
 */
(function (root) {
  const threads = {
${Object.entries(threads).map(([k, [n, c]]) => `    ${k}: { name: ${q(n)}, letter: '${k}', color: '${c}' }`).join(',\n')}
  };

  const connectors = {
${conLines.join(',\n')}
  };
  const token = t => {
    const [, id, sign, mark] = /^(\\w+)([+-]?)(?::([+3]))?$/.exec(t);
    return { id, ...connectors[id], sign: sign === '-' ? -1 : 1, mark };
  };
  const card = (id, name, type, cat, value, tokens, effect, def, detail, more) =>
    ({ id, name, type, cat, value, tokens: tokens.split(' ').map(token), effect, def, detail, ...more });

  const cards = [
${cardLines.join('\n').replace(/,$/, '')}
  ];

  // A lapok különleges képességei. Csak akkor lépnek életbe, ha a lap egy kint lévő laphoz kapcsolódik.
  const effects = {
${fxLines.join(',\n')}
  };

  const L = {};
  const link = (a, b, s) => { L[[a, b].sort().join('|')] = s; };
${linkLines.join('\n')}

  // Esszéfeladatok: a kulcslapok csak emlékeztetők, nem hivatalos pontozás.
  const essays = [
${ess.join(',\n')}
  ];

  // Hosszú nevek elválasztása az asztal kis lapjain.
  const hyphens = ${val(HYPH[id])};
  // Ezek a szavak mondat közben is nagybetűsek maradnak az esszében.
  const proper = /^(${m.proper})/;

  // Képek: img/${id}/<lap>.jpg. Mind a Wikimedia Commonsról való, közkincs vagy szabad licencű.
  const images = {
${img.join(',\n')}
  };

  const deck = { id: ${q(id)}, title: ${q(m.title)}, main: ${q(MAIN[id])}, threads, connectors, cards, effects, links: L, essays, hyphens, proper, images${cn.valueIgnore ? `,
    // Kapcsolatok, amelyek nem számítanak bele a lapok értékébe (lásd tools/paklik/conns.js valueIgnore).
    valueIgnore: ${val(cn.valueIgnore.map(p => p.map(x => byX[x][0])))}` : ''} };
  if (typeof module === 'object' && module.exports) module.exports = deck;
  else (root.DECKS = root.DECKS || {})[deck.id] = deck;
})(typeof window !== 'undefined' ? window : globalThis);
`;
  fs.writeFileSync(path.join(REPO, 'data', id + '.js'), out);
}
