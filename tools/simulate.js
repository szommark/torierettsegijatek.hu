// Egyensúly-vizsgálat gépi játékosokkal: node tools/simulate.js [partik] [játékosok] [kultúra-kitevő]
const deck = require('../data/gorogorszag.js');
const E = require('../js/engine.js');
const N = +process.argv[2] || 5000, P = +process.argv[3] || 4;
if (process.argv[4]) E.RULES.cultureExponent = +process.argv[4]; // pl. 1.5
const byId = Object.fromEntries(deck.cards.map(c => [c.id, c]));

const src = { own: 0, touched: 0, culture: 0, structure: 0, attach: 0 };
const per = Object.fromEntries(deck.cards.map(c => [c.id, { n: 0, pts: 0, fresh: 0, win: 0 }]));
const seat = Array(P).fill(0), res = {}, lvl = {};
let score = 0, winner = 0, turns = 0, groups = 0, maxCulture = {}, gap = 0;

for (let g = 0; g < N; g++) {
  const s = E.createGame({ deck, seed: g * 7 + 1, players: Array.from({ length: P }, (_, i) => ({ name: 'G' + i, bot: true })) });
  while (s.phase !== 'over') {
    if (s.phase === 'target') E.chooseTarget(s, E.botTarget(s));
    else { const m = E.botMove(s); E.play(s, m.cardId, m.x, m.y); }
  }
  const sorted = [...s.players].sort((a, b) => b.score - a.score), w = sorted[0];
  seat[w.id]++; winner += w.score; gap += w.score - sorted[1].score;
  score += s.players.reduce((a, p) => a + p.score, 0) / P;
  let best = 0, bl = 0;
  for (const e of s.log) {
    if (e.type === 'play') {
      turns++;
      for (const k in src) src[k] += e.p[k];
      const c = per[e.card]; c.n++; c.pts += e.p.total; if (!e.p.links.length) c.fresh++; if (e.player === w.id) c.win++;
      best = Math.max(best, e.p.culture); bl = Math.max(bl, e.p.level);
    }
    if (e.type === 'effect') res[e.result] = (res[e.result] || 0) + 1;
  }
  maxCulture[best] = (maxCulture[best] || 0) + 1; lvl[bl] = (lvl[bl] || 0) + 1;
  const seen = new Set();
  for (const k in s.board) if (!seen.has(k)) {
    groups++;
    const [x, y] = k.split(',').map(Number);
    E.group(s, s.board, x, y).forEach(c => seen.add(E.key(c.x, c.y)));
  }
}
const f = x => x.toFixed(1), pc = x => (100 * x).toFixed(0) + '%';
const tot = Object.values(src).reduce((a, b) => a + b, 0);
console.log(`${N} parti, ${P} játékos`);
console.log(`átlagpont ${f(score / N)} | győztes ${f(winner / N)} | előny a 2. előtt ${f(gap / N)} | kijátszás/parti ${f(turns / N)} | csoport/parti ${f(groups / N)}`);
console.log('pontforrások:', Object.entries(src).map(([k, v]) => `${k} ${pc(v / tot)}`).join(', '));
console.log('győzelem ülésrend szerint:', seat.map(x => pc(x / N)).join(' '));
console.log('hatások/parti:', Object.entries(res).map(([k, v]) => `${k} ${(v / N).toFixed(2)}`).join(', '));
console.log('legnagyobb kultúra-bónusz:', Object.entries(maxCulture).map(([k, v]) => `${k}: ${pc(v / N)}`).join(', '));
console.log('legnagyobb szerkezet (negyed):', Object.entries(lvl).map(([k, v]) => `${k}: ${pc(v / N)}`).join(', '));
console.log('\nlap              érték  kapcs.  átl.pont  új csoport  győztesnél');
deck.cards.map(c => ({ c, d: deck.cards.filter(o => o !== c && E.match(o, c).length).length, ...per[c.id] }))
  .sort((a, b) => b.win / b.n - a.win / a.n)
  .forEach(r => console.log(r.c.name.padEnd(18), r.c.value, String(r.d).padStart(6), f(r.pts / r.n).padStart(9), pc(r.fresh / r.n).padStart(10), pc(r.win / r.n).padStart(10)));
