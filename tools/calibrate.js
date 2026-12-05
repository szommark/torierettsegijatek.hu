// Értékek hangolása: a kapcsolatok számából induló szabály (tools/ertekek.js: a fő lap 0, a többi 1-3),
// majd a kilógó lapok legfeljebb ±1-gyel. A győztesnél lévő kijátszások aránya a mérce.
// node tools/calibrate.js <munkamappa> [partik] [tűrés]   -> <munkamappa>/calibration.json (a pakli fájljai nem változnak)
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const repo = path.join(__dirname, '..'), dir = process.argv[2], N = process.argv[3] || '1500', TOL = +(process.argv[4] || 0.04);
const V = require('./ertekek.js');
const out = {};
for (const d of Object.keys(V.MAIN)) {
  const deck = require(path.join(repo, 'data', d + '.js'));
  const rule = Object.fromEntries(deck.cards.map(c => [c.id, V.ruleValue(deck, c)]));
  let vals = { ...rule }, hist = [];
  for (let round = 0; round < 5; round++) {
    const vf = path.join(dir, `vals_${d}.json`), jf = path.join(dir, `cal_${d}_${round}.json`);
    fs.writeFileSync(vf, JSON.stringify(vals));
    execFileSync('node', [path.join(repo, 'tools/balance.js'), d, N, '4', '--values', vf, '--json', jf]);
    const r = JSON.parse(fs.readFileSync(jf, 'utf8'));
    const mean = r.rows.reduce((a, x) => a + x.win, 0) / r.rows.length;
    const spread = Math.sqrt(r.rows.reduce((a, x) => a + (x.win - mean) ** 2, 0) / r.rows.length);
    hist.push({ round, mean: +mean.toFixed(3), spread: +spread.toFixed(3), summary: r.summary, vals: { ...vals } });
    console.log(d, 'round', round, 'mean win', mean.toFixed(3), 'spread', spread.toFixed(3), JSON.stringify(r.summary));
    let changed = 0;
    for (const x of r.rows) {
      if (x.id === V.MAIN[d]) continue;
      let v = vals[x.id];
      if (x.win > mean + TOL) v--; else if (x.win < mean - TOL) v++;
      v = Math.max(1, Math.min(3, rule[x.id] + 1, Math.max(rule[x.id] - 1, v)));
      if (v !== vals[x.id]) { console.log('   ', x.name, vals[x.id], '->', v, '(win', (100 * x.win).toFixed(0) + '%)'); vals[x.id] = v; changed++; }
    }
    if (!changed) break;
  }
  const best = hist.reduce((a, b) => (b.spread < a.spread ? b : a));
  out[d] = { rule, hist, best: best.vals, bestRound: best.round };
  console.log(d, 'best round', best.round, 'spread', best.spread);
}
fs.writeFileSync(path.join(dir, 'calibration.json'), JSON.stringify(out, null, 1));
