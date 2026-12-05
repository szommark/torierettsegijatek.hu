// Áthelyező képességek kutatása: hány lapnak legyen olyan képessége, amely egy kint lévő lapot új helyre visz?
// node tools/mozgatas.js <pakli> --k 3 --sets 6 --games 600 --variant near|anywhere --json ki.json
//   k véletlen lap (a fő lapon kívül) képessége helyére áthelyezés kerül; sets különböző véletlen választás átlaga.
// node tools/mozgatas.js <pakli> --spec '{"perszonalunio":{"kind":"move","of":["király"]}}' --games 1500 --json ki.json
//   megadott lapok megadott képességgel (a javasolt lapok kipróbálása).
// Kimenet: átlagpont, előny a 2. helyhez, dobások, áthelyezések és az értük kapott pontok aránya, laponként a győztes részesedése.
const fs = require('fs');
const E = require('../js/engine.js');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args.splice(i, 2)[1]; };
const K = +opt('--k', 0), SETS = +opt('--sets', 1), G = +opt('--games', 600), P = +opt('--players', 4), SEED = +opt('--seed', 1);
const variant = opt('--variant', 'near'), out = opt('--json', null), spec = opt('--spec', null);
const name = args[0] || 'anjouk';
const orig = require(`../data/${name}.js`);
const MOVE = {
  near: { name: 'Áthelyezés', text: 'Tegyél e lap mellé egy kint lévő lapot, ha illik ide. Újra megkapod érte a pontokat.', kind: 'move' },
  anywhere: { name: 'Áthelyezés', text: 'Vigyél új helyre egy kint lévő lapot, ahol illik. Újra megkapod érte a pontokat.', kind: 'move', anywhere: true },
};

/** Kis, determinisztikus véletlen a lapok kiválasztásához. */
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function withPowers(map) {
  const effects = { ...orig.effects };
  for (const [id, fx] of Object.entries(map)) effects['mozgat_' + id] = fx;
  return { ...orig, effects, cards: orig.cards.map(c => (c.id in map ? { ...c, effect: 'mozgat_' + c.id } : c)) };
}

function run(deck, seed0) {
  const st = Object.fromEntries(deck.cards.map(c => [c.id, { n: 0, win: 0, sum: 0, moves: 0, movePts: 0 }]));
  let avg = 0, gap = 0, discards = 0, moves = 0, movePts = 0, total = 0, plays = 0;
  for (let g = 0; g < G; g++) {
    const s = E.createGame({ deck, seed: seed0 + g * 7, players: Array.from({ length: P }, (_, i) => ({ name: 'G' + i, bot: true })) });
    for (let t = 0; s.phase !== 'over' && t < 2000; t++) {
      if (s.phase === 'choose') E.choose(s, E.botChoose(s));
      else { const m = E.botMove(s); E.play(s, m.cardId, m.x, m.y); }
    }
    const sorted = [...s.players].sort((a, b) => b.score - a.score), w = sorted[0];
    avg += s.players.reduce((a, p) => a + p.score, 0) / P; gap += w.score - sorted[1].score; total += s.players.reduce((a, p) => a + p.score, 0);
    let open = null;
    for (const e of s.log) {
      if (e.type === 'play') { plays++; open = e.card; const t = st[e.card]; t.n++; t.sum += e.p.total; if (e.player === w.id) t.win++; }
      else if (e.type === 'move') { moves++; movePts += e.p.total; if (open) { st[open].moves++; st[open].movePts += e.p.total; st[open].sum += e.p.total; } }
      else if (e.type === 'discard') discards++;
    }
  }
  const cards = Object.fromEntries(Object.entries(st).filter(([, t]) => t.n).map(([id, t]) => [id, { plays: +(t.n / G).toFixed(3), win: +(t.win / t.n).toFixed(4), avg: +(t.sum / t.n).toFixed(2), moveRate: +(t.moves / t.n).toFixed(3) }]));
  return { avg: avg / G, gap: gap / G, discards: discards / G, moves: moves / G, movePts: movePts / G, moveShare: movePts / Math.max(1, total), plays: plays / G, cards };
}

const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
let result;
if (spec) {
  const map = JSON.parse(spec);
  for (const [id, fx] of Object.entries(map)) map[id] = { ...MOVE[fx.anywhere ? 'anywhere' : 'near'], ...fx };
  result = { spec: map, ...run(withPowers(map), SEED * 1000) };
} else {
  const pick = rng(SEED * 7919 + K * 31 + (variant === 'anywhere' ? 5 : 0));
  const pool = orig.cards.filter(c => c.id !== orig.main).map(c => c.id);
  const sets = [];
  for (let i = 0; i < SETS; i++) {
    const ids = pool.slice().sort(() => pick() - 0.5).slice(0, K);
    const r = run(withPowers(Object.fromEntries(ids.map(id => [id, MOVE[variant]]))), SEED * 1000 + i * 100000);
    sets.push({ ids, ...r });
  }
  result = { k: K, variant, games: G, sets, avg: mean(sets.map(x => x.avg)), gap: mean(sets.map(x => x.gap)), discards: mean(sets.map(x => x.discards)),
    moves: mean(sets.map(x => x.moves)), moveShare: mean(sets.map(x => x.moveShare)) };
}
result.games = G; result.players = P; result.deck = name;
if (out) fs.writeFileSync(out, JSON.stringify(result));
console.log(`${name} k=${result.k ?? '-'} ${result.variant ?? 'spec'}: átlag ${result.avg.toFixed(1)}, előny ${result.gap.toFixed(1)}, dobás ${result.discards.toFixed(2)}, áthelyezés/parti ${result.moves.toFixed(2)}, pontarány ${(100 * result.moveShare).toFixed(1)}%`);
