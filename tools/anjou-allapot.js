// Az Anjou-pakli mostani állapotának kutatása: docs/anjou-allapot.html
// node tools/anjou-allapot.js data <mappa> [partik] [szűrő partik] -> a szimulációk (párhuzamosan) a mappába, egy JSON változatonként.
//   Az alapjátékok (4 játékos) a teljes partiszámmal futnak (alapból 3000), a többi változat a szűrő partiszámmal (alapból 1000).
// node tools/anjou-allapot.js html <mappa>            -> docs/anjou-allapot.html a mappa adataiból
// (node tools/anjou-allapot.js job '<spec>' <ki.json> -> egy változat; a data hívja)
// Csak az Anjou-pakli. Változatok két módban (fő lap középen / a pakliban): 2-4 játékos; laponként a képesség nélkül (mennyit ér);
// a gép az áthelyezést és a párbajt kevesebbre becsülő változata. A harmadik mód (a fő lap a pakli tetején) csak alapjátékkal fut.
const fs = require('fs'), path = require('path'), vm = require('vm');
const { execFile } = require('child_process');
const repo = path.join(__dirname, '..');
const [mode, a1, a2, a3] = process.argv.slice(2);

// ---------- Egy változat lefuttatása ----------
function engineWith(botWorth, noDuelBonus) {
  if (!botWorth && !noDuelBonus) return require('../js/engine.js');
  let src = fs.readFileSync(path.join(repo, 'js/engine.js'), 'utf8');
  if (noDuelBonus) src = src.replace('(fx.power > 2 ? 1.5 : 0)', '0');   // erős párbajért nincs külön kedv
  for (const [k, v] of Object.entries(botWorth || {})) src = src.replace(new RegExp(`(KIND_WORTH = \\{[^}]*\\b${k}: )[\\d.]+`), `$1${v}`);
  const ctx = { module: { exports: {} } }; ctx.globalThis = ctx;
  vm.runInNewContext(src, ctx);
  return ctx.module.exports;
}

function variantDeck(spec) {
  const orig = require(`../data/${spec.deck}.js`);
  const vals = spec.values || {}, off = new Set(spec.off === 'all' ? orig.cards.map(c => c.id) : spec.off || []);
  // fx: képességek felülírása, pl. { korona_neveben: { notMain: true } }
  const effects = { ...orig.effects }; for (const [k, v] of Object.entries(spec.fx || {})) effects[k] = { ...effects[k], ...v };
  return { ...orig, effects, cards: orig.cards.map(c => ({ ...c, ...(c.id in vals ? { value: vals[c.id] } : {}), ...(off.has(c.id) ? { effect: null } : {}) })) };
}

function sim(spec) {
  const E = engineWith(spec.botWorth, spec.noDuelBonus), deck = variantDeck(spec), G = spec.games, P = spec.players;
  if (spec.rules) Object.assign(E.RULES, spec.rules);
  const st = Object.fromEntries(deck.cards.map(c => [c.id, { n: 0, sum: 0, base: 0, bonus: 0, power: 0, win: 0, discarded: 0, byCat: 0, pair: 0, fired: 0, res: {}, pw: [], scoring: 0, absorbed: 0 }]));
  const g0 = { avg: 0, winner: 0, gap: 0, plays: 0, discards: 0, early: 0, salvages: 0, catPlays: 0, quads: 0, keyPairs: 0, outs: 0, skips: 0, aside: 0,
    burns: 0, kingsTaken: 0, kingsReplayed: 0, fortunePts: 0, discardPile: 0 };
  const seat = Array(P).fill(0), outBy = Array(P).fill(0);
  for (let g = 0; g < G; g++) {
    const s = E.createGame({ deck, seed: g * 7 + 1, mainFirst: spec.mainFirst !== false, mainTop: !!spec.mainTop, players: Array.from({ length: P }, (_, i) => ({ name: 'G' + i, bot: true })) });
    for (let t = 0; s.phase !== 'over' && t < 3000; t++) {
      if (s.phase === 'choose') E.choose(s, E.botChoose(s));
      else { const m = E.botMove(s); E.play(s, m.cardId, m.x, m.y); }
    }
    const sorted = [...s.players].sort((a, b) => b.score - a.score), w = sorted[0];
    g0.avg += s.players.reduce((a, p) => a + p.score, 0) / P; g0.winner += w.score; g0.gap += w.score - sorted[1].score; seat[w.id]++;
    let open = null, onTable = 0; const shieldOf = {}, taken = {};
    const close = () => { if (!open) return; const t = st[open.card]; t.n++; t.sum += open.base + open.bonus + open.power; t.base += open.base; t.bonus += open.bonus; t.power += open.power; if (open.player === w.id) t.win++; open = null; };
    for (const e of s.log) {
      const t = e.card && st[e.card];
      if (e.type === 'play') {
        close(); g0.plays++; onTable++;
        if (taken[e.card] === e.player) { g0.kingsReplayed++; delete taken[e.card]; }
        if (e.p.byCat) { g0.catPlays++; t.byCat++; }
        if (e.p.pair) { t.pair++; g0.keyPairs += e.p.pair / E.RULES.pairBonus; }
        if (e.p.structure) g0.quads++;
        const fx = deck.effects[deck.cards.find(c => c.id === e.card).effect];
        if (fx && e.p.links.length) t.fired++;
        open = { card: e.card, player: e.player, base: e.p.own + e.p.touched, bonus: e.p.pair + e.p.structure + (e.p.same || 0), power: e.p.power };
      } else if (e.type === 'move' || e.type === 'exchange') {
        // Áthelyezés vagy csere (shift): pont csak az új kiemelt párokért és az új teljes négyesekért jár.
        const pts = e.type === 'move' ? e.p.total : e.pts;
        if (open) open.power += pts;
        if (pts > 0) t.scoring++;
        g0.quads += e.quads || 0; g0.keyPairs += e.pairs || 0; g0.shiftPairs = (g0.shiftPairs || 0) + (e.pairs || 0); g0.shiftQuads = (g0.shiftQuads || 0) + (e.quads || 0);
        const k = e.type === 'move' ? 'moved' : 'swapped'; t.res[k] = (t.res[k] || 0) + 1;
      }
      else if (e.type === 'reuse' && open) open.power += e.pts;
      else if (e.type === 'discard') { g0.discards++; st[e.card].discarded++; if (onTable < 6) g0.early++; }
      else if (e.type === 'round') { onTable = s.mainFirst ? 1 : 0; g0.aside += e.aside || 0; }
      else if (e.type === 'salvage') { g0.salvages++; t.res.took = (t.res.took || 0) + 1; }
      else if (e.type === 'top') t.res.kept = (t.res.kept || 0) + 1;
      else if (e.type === 'extra') t.res.extra = (t.res.extra || 0) + 1;
      else if (e.type === 'fortune') { if (open) open.power += e.pts; g0.fortunePts += e.pts; const k = e.drew ? 'drew' : 'empty'; t.res[k] = (t.res[k] || 0) + 1; }
      else if (e.type === 'take') { g0.kingsTaken++; taken[e.took] = e.player; const k = 'took_' + e.took; t.res[k] = (t.res[k] || 0) + 1; }
      else if (e.type === 'burn') g0.burns++;
      else if (e.type === 'immune') t.res.immune = (t.res.immune || 0) + 1;
      else if (e.type === 'shield') { shieldOf[e.player] = e.card; t.res.shield = (t.res.shield || 0) + 1; }
      else if (e.type === 'effect' || e.type === 'lowest') {
        // 1301: a saját játékosa is kieshet; I. Károly gazdája csak kimarad (spared)
        const r = e.spared ? 'spared' : e.type === 'lowest' && e.target === e.player && (e.result === 'out' || e.result === 'skip') ? 'self' : e.result || 'tie';
        t.res[r] = (t.res[r] || 0) + 1;
        if (e.power != null) t.pw.push(e.power);
        if (r === 'shield' && e.target != null && shieldOf[e.target]) { st[shieldOf[e.target]].absorbed++; delete shieldOf[e.target]; }
        if (r === 'out' || r === 'self') { g0.outs++; outBy[e.target]++; }
        if (r === 'skip' || r === 'exile' || e.self) g0.skips++;
      }
    }
    close();
    g0.discardPile += s.discard.length;
  }
  const r2 = x => +x.toFixed(3);
  const cards = Object.fromEntries(Object.entries(st).map(([id, t]) => [id, { plays: r2(t.n / G), avg: t.n ? r2(t.sum / t.n) : null, base: t.n ? r2(t.base / t.n) : null,
    bonus: t.n ? r2(t.bonus / t.n) : null, power: t.n ? r2(t.power / t.n) : null, win: t.n ? +(t.win / t.n).toFixed(4) : null, n: t.n,
    discarded: r2(t.discarded / G), byCat: t.n ? r2(t.byCat / t.n) : 0, pair: t.n ? r2(t.pair / t.n) : 0, fired: t.n ? r2(t.fired / t.n) : 0,
    res: t.res, pw: t.pw.length ? r2(t.pw.reduce((a, b) => a + b, 0) / t.pw.length) : null, scoring: t.scoring, absorbed: t.absorbed }]));
  const game = Object.fromEntries(Object.entries(g0).map(([k, v]) => [k, +(v / G).toFixed(3)]));
  return { spec, game, seat: seat.map(x => +(x / G).toFixed(4)), cards };
}

// ---------- A változatok listája ----------
// Két játékmód: mid = a fő lap (I. Károly) középen kezd; hand = a fő lap a pakliban van, kézbe kerülhet.
// top = a fő lap osztás után a pakli felső lapjai közé kerül (annyi közé, ahány játékos van); ebből csak az alapjáték fut.
// Értékpróba csak annak a lapnak jár, amely a mediántól legalább 10 ponttal eltér (VALUE_TESTS, kézzel töltendő: [[lap, érték]]).
const VALUE_TESTS = [];
function jobs(G, G2) {
  const deck = require('../data/anjouk.js'), J = {};
  for (const [m, mainFirst, mainTop] of [['mid', true, false], ['hand', false, false], ['top', false, true]]) {
    const base = { deck: 'anjouk', games: G, players: 4, mainFirst, mainTop }, screen = { ...base, games: G2 };
    J[m + '_base4'] = base;
    if (m === 'top') continue;
    for (const P of [2, 3]) J[`${m}_p${P}`] = { ...screen, players: P };
    J[m + '_off_all'] = { ...screen, off: 'all' };
    for (const c of deck.cards) if (c.effect && (mainFirst ? c.id !== deck.main : true)) J[`${m}_off_${c.id}`] = { ...screen, off: [c.id] };
    J[m + '_bot_calm'] = { ...screen, botWorth: { move: 1, exchange: 0.5, shift: 1, duel: 1, lowest: 0.5 }, noDuelBonus: true };
    for (const [id, v] of VALUE_TESTS) J[`${m}_val_${id}_${v}`] = { ...base, values: { [id]: v } };
  }
  return J;
}

if (mode === 'job') {
  fs.writeFileSync(a2, JSON.stringify(sim(JSON.parse(a1))));
} else if (mode === 'data') {
  const dir = a1, G = +a2 || 3000, G2 = +a3 || Math.min(G, 1000), J = Object.entries(jobs(G, G2)).sort((a, b) => b[1].games - a[1].games),   // a hosszú futások elöl
    todo = J.filter(([k]) => !fs.existsSync(path.join(dir, k + '.json')));
  fs.mkdirSync(dir, { recursive: true });
  let i = 0, running = 0; const t0 = Date.now(), N = require('os').cpus().length;
  const next = () => {
    while (running < N && i < todo.length) {
      const [k, spec] = todo[i++]; running++;
      execFile('node', [__filename, 'job', JSON.stringify(spec), path.join(dir, k + '.json')], { maxBuffer: 1e8 }, err => {
        running--; console.log(err ? `HIBA ${k}: ${err.message}` : `kész ${k} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); next();
      });
    }
  };
  next();
} else if (mode === 'html') {
  require('./anjou-allapot-html.js')(a1, path.join(repo, 'docs/anjou-allapot.html'));
} else console.log('node tools/anjou-allapot.js data <mappa> [partik] | html <mappa>');
