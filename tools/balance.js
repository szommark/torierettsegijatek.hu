// Lapok szerinti pontstatisztika gépi játékosokkal.
// node tools/balance.js [pakli] [partik] [játékosok] [--values ertekek.json] [--effects kepessegek.json] [--json ki.json]
// --values:  { "lapId": érték } próbaértékek a pakli értékei helyett (a fájlok nem változnak).
// --effects: { "lapId": { name, text, kind, ... } } próbaképességek egyes lapokra.
// Pont egy kijátszásért: alap = saját érték + az érintett lapok értéke; bónusz = kiemelt pár + kultúra + négyes;
// képesség = a képességből kapott pont (kétszeres érték, laponkénti pont, újrahasznált képesség, áthelyezett lap).
const fs = require('fs');
const E = require('../js/engine.js');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; };
const valuesFile = opt('--values'), effectsFile = opt('--effects'), jsonOut = opt('--json');
const name = args[0] || 'gorogorszag', N = +args[1] || 1500, P = +args[2] || 4;
// --rules '{"mainFirst":false}': szabályváltozat kipróbálása (a RULES értékei felülíródnak erre a futásra).
const rulesOver = opt('--rules'); if (rulesOver) Object.assign(E.RULES, JSON.parse(rulesOver));
const orig = require(`../data/${name}.js`);
const over = valuesFile ? JSON.parse(fs.readFileSync(valuesFile, 'utf8')) : {};
const fxOver = effectsFile ? JSON.parse(fs.readFileSync(effectsFile, 'utf8')) : {};
const effects = { ...orig.effects };
for (const [id, fx] of Object.entries(fxOver)) effects['proba_' + id] = fx;
const deck = { ...orig, effects, cards: orig.cards.map(c => ({ ...c, ...(c.id in over ? { value: over[c.id] } : {}), ...(c.id in fxOver ? { effect: 'proba_' + c.id } : {}) })) };

const stats = Object.fromEntries(deck.cards.map(c => [c.id, { n: 0, sum: 0, min: Infinity, max: -Infinity, base: 0, bonus: 0, power: 0, pmax: 0, pair: 0, win: 0, discarded: 0, cat: 0, pts: [] }]));
let winner = 0, avg = 0, gap = 0, discards = 0, salvages = 0, plays = 0, catPlays = 0, early = 0;
for (let g = 0; g < N; g++) {
  const s = E.createGame({ deck, seed: g * 7 + 1, players: Array.from({ length: P }, (_, i) => ({ name: 'G' + i, bot: true })) });
  while (s.phase !== 'over') {
    if (s.phase === 'choose') E.choose(s, E.botChoose(s));
    else { const m = E.botMove(s); E.play(s, m.cardId, m.x, m.y); }
  }
  const sorted = [...s.players].sort((a, b) => b.score - a.score), w = sorted[0];
  winner += w.score; gap += w.score - sorted[1].score; avg += s.players.reduce((a, p) => a + p.score, 0) / P;
  // A képesség később kapott pontjai (újrahasznált képesség, áthelyezés) a kijátszott laphoz tartoznak.
  let open = null, onTable = 0;
  const close = () => {
    if (!open) return;
    const t = stats[open.card], v = open.base + open.bonus + open.power;
    t.n++; t.sum += v; t.base += open.base; t.bonus += open.bonus; t.power += open.power; t.pair += open.pair; t.pts.push(v);
    t.pmax = Math.max(t.pmax, open.power); if (v < t.min) t.min = v; if (v > t.max) t.max = v;
    if (open.player === w.id) t.win++;
    open = null;
  };
  for (const e of s.log) {
    if (e.type === 'play') {
      close(); plays++; onTable++;
      if (e.p.byCat) { catPlays++; stats[e.card].cat++; }
      open = { card: e.card, player: e.player, base: e.p.own + e.p.touched, bonus: e.p.pair + e.p.structure + (e.p.same || 0), power: e.p.power, pair: e.p.pair };
    } else if (e.type === 'reuse' && open) open.power += e.pts;
    else if (e.type === 'move' && open) open.power += e.p.total;
    else if (e.type === 'exchange' && open) open.power += e.pts;
    else if (e.type === 'fortune' && open) open.power += e.pts;
    else if (e.type === 'discard') { discards++; stats[e.card].discarded++; if (onTable < 6) early++; }
    else if (e.type === 'round') onTable = E.RULES.mainFirst && deck.main ? 1 : 0;
    else if (e.type === 'take') onTable--;
    else if (e.type === 'salvage') salvages++;
  }
  close();
}
const q = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
const links = c => deck.cards.filter(o => o !== c && E.match(o, c).length).length;
const r2 = x => +x.toFixed(2);
const rows = deck.cards.map(c => {
  const t = stats[c.id];
  return { id: c.id, name: c.name, cat: c.cat, type: c.type, value: c.value, links: links(c), effect: c.effect, quad: E.quadOf(c), plays: t.n,
    avg: r2(t.sum / t.n), min: t.min, max: t.max, p10: q(t.pts, 0.1), p90: q(t.pts, 0.9),
    base: r2(t.base / t.n), bonus: r2(t.bonus / t.n), power: r2(t.power / t.n), powerMax: t.pmax, pair: r2(t.pair / t.n),
    win: +(t.win / t.n).toFixed(3), discarded: +(t.discarded / N).toFixed(3), catShare: +(t.cat / Math.max(1, t.n)).toFixed(3) };
});
const summary = { deck: name, title: deck.title, games: N, players: P, avg: +(avg / N).toFixed(1), winner: +(winner / N).toFixed(1), gap: +(gap / N).toFixed(1),
  plays: +(plays / N).toFixed(1), discards: +(discards / N).toFixed(2), early: +(early / N).toFixed(2), salvages: +(salvages / N).toFixed(2), catPlays: +(catPlays / N).toFixed(2) };
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ summary, rows }, null, 1));
console.log(`${deck.title}: ${N} parti, ${P} játékos | átlag ${summary.avg} | győztes ${summary.winner} | előny ${summary.gap} | kijátszás ${summary.plays} | dobás ${summary.discards} | visszavétel ${summary.salvages} | kategória szerint ${summary.catPlays}`);
console.log('lap'.padEnd(26), 'ért', 'kapcs', 'átlag', ' min', ' max', 'alap', 'bónusz', 'képes', 'kép.max', 'győztesnél', 'dobva/parti');
for (const r of [...rows].sort((a, b) => b.avg - a.avg))
  console.log(r.name.padEnd(26), String(r.value).padStart(3), String(r.links).padStart(5), r.avg.toFixed(1).padStart(5), String(r.min).padStart(4), String(r.max).padStart(4),
    r.base.toFixed(1).padStart(4), r.bonus.toFixed(1).padStart(6), r.power.toFixed(1).padStart(5), String(r.powerMax).padStart(7), (100 * r.win).toFixed(0).padStart(9) + '%', r.discarded.toFixed(2).padStart(10));
