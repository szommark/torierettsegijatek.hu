// Ellenőrzés: node tools/test.js
const assert = require('assert'), fs = require('fs'), path = require('path');
const E = require('../js/engine.js'), Essay = require('../js/essay.js');
const DECKS = Object.fromEntries(['gorogorszag', 'anjouk', 'hunyadiak', 'xxiszazad', 'hideghaboru'].map(id => [id, require(`../data/${id}.js`)]));
let n = 0, label = '';
const test = (name, fn) => { try { fn(); } catch (e) { console.log(`HIBA ${label}${name}`); throw e; } n++; console.log(`ok  ${label}${name}`); };
const partners = (deck, a) => deck.cards.filter(c => c !== a && E.match(a, c).length).map(c => c.id).sort();
const keyPairs = deck => deck.cards.flatMap((a, i) => deck.cards.slice(i + 1).filter(b => E.match(a, b).some(m => m.key)).map(b => [a.id, b.id].sort().join('|'))).sort();

// ---------- Minden pakli ----------
const SIZE = { gorogorszag: [22, 109, 17], anjouk: [26, 82, 19], hunyadiak: [25, 88, 19], xxiszazad: [18, 46, 10], hideghaboru: [29, 87, 16] };
for (const deck of Object.values(DECKS)) {
  const byId = Object.fromEntries(deck.cards.map(c => [c.id, c])), [cards, links, pairs] = SIZE[deck.id];
  label = deck.title + ': ';

  test(`${cards} lap, 0-3 közötti értékek, létező képességek`, () => {
    assert.equal(deck.cards.length, cards);
    assert.equal(Object.keys(byId).length, cards);
    deck.cards.forEach(c => { assert(c.value >= 0 && c.value <= 3, c.id); assert(!c.effect || deck.effects[c.effect], c.id); });
    const tags = new Set(deck.cards.flatMap(c => [c.cat, c.type, ...(c.tags || [])]));
    for (const [id, f] of Object.entries(deck.effects)) {
      assert(deck.cards.some(c => c.effect === id), 'nem használt képesség: ' + id);
      for (const l of [f.of, f.auto, f.plus?.of, f.near?.of, f.vs?.of, ...(f.bonus || []).map(b => b.of || b.double)])
        if (l && l !== '*') l.forEach(t => assert(tags.has(t), `${id}: nincs ilyen címkéjű lap: ${t}`));
    }
  });

  test('a buborékok helye: egy oldalon nincs ütközés, és mind a négy irányban ugyanaz illik', () => {
    const at = (c, side) => c.tokens.filter(t => !t.corner).map(t => t.thread + E.slotOn(t, side));
    for (const c of deck.cards) for (const side of 'NESW') {
      const slots = c.tokens.filter(t => !t.corner).map(t => E.slotOn(t, side));
      assert.equal(new Set(slots).size, slots.length, c.name + ' ' + side);
      slots.forEach(x => assert(Math.abs(x) <= 2));
    }
    const full = (a, sa, b, sb) => at(a, sa).filter(x => at(b, sb).includes(x)).length;
    for (const a of deck.cards) for (const b of deck.cards) if (a !== b) {
      const want = E.match(a, b).filter(m => !m.corner).length;
      for (const [sa, sb] of ['EW', 'WE', 'NS', 'SN']) assert.equal(full(a, sa, b, sb), want, a.name + '-' + b.name + ' ' + sa);
    }
  });

  test('minden szálnak saját színe van', () => {
    const colors = Object.values(deck.threads).map(t => t.color);
    assert.equal(new Set(colors).size, colors.length);
  });

  test(`${links} kapcsolat: minden illeszkedő párhoz van mondat, és nincs felesleges mondat`, () => {
    const got = new Set(deck.cards.flatMap(a => partners(deck, a).map(b => [a.id, b].sort().join('|'))));
    assert.deepEqual([...got].sort(), Object.keys(deck.links).sort());
    assert.equal(got.size, links);
  });

  test(`${pairs} kiemelt pár`, () => {
    assert.equal(keyPairs(deck).length, pairs);
    for (const a of deck.cards) for (const b of deck.cards) if (a !== b) {
      const k = E.match(a, b).filter(m => m.key).length;
      assert(k <= 1); assert.equal(k, E.match(b, a).filter(m => m.key).length);
    }
  });

  test('képek és esszéminták', () => {
    if (Object.keys(deck.images).length) deck.cards.forEach(c => {
      const p = deck.images[c.id];
      assert(p && p.by && p.license && p.url, 'nincs forrás: ' + c.id);
      assert(fs.existsSync(path.join(__dirname, '..', 'img', deck.id, c.id + '.jpg')), 'nincs kép: ' + c.id);
      if (p.license !== 'közkincs') assert(p.licenseUrl, 'nincs licenc: ' + c.id);
    });
    for (const t of deck.essays) {
      [...t.keys, ...t.sample.flat()].forEach(id => assert(id === null || byId[id], t.id + ': ' + id));
      const r = Essay.generate(deck, t.sample);
      assert.equal(r.breaks, 0, `${t.id}: megszakad a minta`);
      assert.deepEqual(t.keys.filter(k => !r.placed.includes(k)), [], t.id);
    }
  });

  test('240 gépi parti végigfut, és egyetlen lap sem vész el vagy duplázódik', () => {
    for (let g = 0; g < 240; g++) {
      const s = E.createGame({ deck, rounds: 2, seed: g, players: Array.from({ length: 2 + g % 5 }, (_, i) => ({ name: 'G' + i, bot: true })) });
      s.botHire = g % 3;
      for (let t = 0; s.phase !== 'over'; t++) {
        assert(t < 600, 'végtelen parti, seed ' + g);
        if (s.phase === 'roundover') { E.startRound(s); continue; }
        if (s.phase === 'choose') E.choose(s, E.botChoose(s));
        else { const m = E.botMove(s); assert(E.play(s, m.cardId, m.x, m.y).ok); }
        const looking = s.phase === 'choose' && ['keep', 'order'].includes(s.pending.step) ? [...s.pending.options, ...s.pending.picked] : [];
        const all = [...Object.values(s.board).map(b => b.id), ...s.draw, ...looking, ...s.discard, ...s.under, ...s.players.flatMap(p => [...p.hand, ...p.aside])];
        assert.equal(new Set(all).size, all.length, 'seed ' + g); assert.equal(all.length, cards, 'seed ' + g);
        s.players.forEach((p, i) => {
          assert(p.hand.length <= 2);
          // Aki nincs soron, annak legfeljebb egy lap van a kezében (amit egy képesség ad, az félre kerül).
          if (i !== s.current && s.phase !== 'over' && s.phase !== 'roundover') assert(p.hand.length <= 1, 'két lap a körön kívül, seed ' + g);
          if (p.out) assert.equal(p.hand.length + p.aside.length, 0);
        });
      }
    }
  });
}

// ---------- Közös segédek ----------
let deck, byId;
const use = id => { deck = DECKS[id]; byId = Object.fromEntries(deck.cards.map(c => [c.id, c])); label = deck.title + ': '; };
const others = (...ids) => deck.cards.map(c => c.id).filter(id => !ids.includes(id));
/** Négy játékos; hands[i] az i. játékos lapjai, a többi lap a pakliban van. */
const setup = (board, hand, { hands = [], ...extra } = {}) => {
  const s = E.createGame({ deck, players: 'ABCD'.split('').slice(0, extra.players || 4).map(x => ({ name: x })), seed: 1, exam: extra.exam });
  s.board = {};
  for (const [k, id] of Object.entries(board)) s.board[k] = { id, by: 0 };
  const used = [...Object.values(board), ...hand, ...hands.flat()], rest = others(...used);
  s.players.forEach((p, i) => { p.hand = i ? hands[i - 1] || [rest.shift()] : hand; });
  s.draw = rest; s.discard = []; s.under = [];
  s.phase = 'play'; s.pending = null;                                       // a kezdő állás (fő lap, dobás) helyett a megadott
  return s;
};
const last = s => [...s.log].reverse().find(e => e.result);
const value = id => byId[id].value;
const withValue = (v, not = () => false, skip = []) => deck.cards.find(c => c.value === v && !not(c) && !skip.includes(c.id)).id;

// ---------- Görögország: pontozás és alapszabályok ----------
use('gorogorszag');
test('az értékek a kapcsolatok számából jönnek: csak a fő lap 0, a többi 1-3, a hangolás legfeljebb ±1', () => {
  const V = require('./ertekek.js');
  for (const [id, dk] of Object.entries(DECKS)) {
    assert.deepEqual(dk.cards.filter(c => c.value === 0).map(c => c.id), [V.MAIN[id]], id);
    dk.cards.forEach(c => {
      assert.equal(c.value, V.finalValue(dk, c), id + ' ' + c.id);
      assert(Math.abs(V.FIX[id][c.id] || 0) <= 1, id + ' ' + c.id);
    });
  }
});
test('négyesek: a négyes lapjai mind illenek egymáshoz, és csak egymáshoz illenek sarokkal', () => {
  // Minden pakliban egy közös négyes van, több mint négy lappal.
  const Q = { gorogorszag: [['polisz', 'arisztokracia', 'demosz', 'demokracia', 'nagy_sandor', 'falanx', 'alexandria', 'hellenizmus', 'platon', 'arisztotelesz', 'filozofia', 'herodotosz']],
    anjouk: [['nemesseg', 'szabad_kiralyi', 'banyavaros', 'mezovaros', 'aranyforint', 'regale', 'kapuado', 'kilenced']],   // egy közös négyes 8 lappal
    hunyadiak: [['corvina', 'kolozsvar', 'hadiado', 'fustpenz', 'janicsar', 'szpahi', 'szultan', 'oszman']],
    xxiszazad: [['europai_tanacs', 'eu_tanacsa', 'parlament', 'bizottsag', 'brusszel']],
    hideghaboru: [['nato', 'varsoi', 'e1949', 'e1955', 'nszk', 'ndk']] };
  for (const [id, sets] of Object.entries(Q)) {
    const dk = DECKS[id], by = Object.fromEntries(dk.cards.map(c => [c.id, c]));
    assert.deepEqual(dk.cards.filter(c => E.quadOf(c)).map(c => c.id).sort(), sets.flat().sort(), id);
    for (const set of sets) {
      assert.equal(new Set(set.map(x => E.quadOf(by[x]))).size, 1, set.join());
      for (const a of set) for (const b of set) if (a !== b) assert(E.match(by[a], by[b]).length, a + '-' + b);
    }
    const colors = sets.map(set => dk.threads[E.quadOf(by[set[0]])].color);
    assert.equal(new Set(colors).size, sets.length, id + ': a négyesek színe különbözik');
  }
});
test('Athén és Nagy Sándor a megadott lapokhoz illeszkedik', () => {
  assert.deepEqual(partners(deck, byId.athen), ['ev490', 'ev508', 'ev5sz', 'akropolisz', 'periklesz', 'kleiszthenesz', 'polisz',
    'arisztokracia', 'demosz', 'demokracia', 'sztrategosz', 'nepgyules', 'cserepszavazas'].sort());
  // A megadott lista (Alexandria, Arisztotelész, Falanx, Hellenizmus), és a közös négyes (A görög világ) többi lapja.
  assert.deepEqual(partners(deck, byId.nagy_sandor), ['alexandria', 'arisztokracia', 'arisztotelesz', 'demokracia', 'demosz', 'falanx', 'filozofia', 'hellenizmus', 'herodotosz', 'platon', 'polisz']);
});
test('a kért szétválasztások: Filozófia és Kleiszthenész', () => {
  // A Filozófia és a Polisz a közös négyes óta sarokkal (és oldallal) illik egymáshoz.
  assert(E.match(byId.filozofia, byId.polisz).every(m => m.corner));
  for (const [a, b] of [['filozofia', 'periklesz'], ['filozofia', 'akropolisz'], ['kleiszthenesz', 'periklesz']])
    assert.equal(E.match(byId[a], byId[b]).length, 0, a + '-' + b);
  assert(!byId.varosallam);
});
test('a kiemelt párok a megadottak, és +3-at érnek', () => {
  assert.deepEqual(keyPairs(deck), `akropolisz|athen athen|polisz akropolisz|periklesz ev5sz|periklesz ev508|kleiszthenesz cserepszavazas|kleiszthenesz arisztokracia|ev508
    demosz|nepgyules demokracia|nepgyules ev490|sztrategosz ev490|falanx ev490|herodotosz filozofia|platon arisztotelesz|filozofia
    arisztotelesz|nagy_sandor alexandria|nagy_sandor hellenizmus|nagy_sandor`.split(/\s+/).sort());
  const s = setup({ '2,2': 'athen' }, ['akropolisz', 'ev508']);
  assert.equal(E.preview(s, 'akropolisz', 3, 2).total, 3 + 0 + 3);
  assert.equal(E.preview(s, 'ev508', 3, 2).pair, 0);
});
test('pontozás: saját érték + érintett lapok; csak a forduló első lapja állhat magában', () => {
  const s = setup({ '2,2': 'athen', '3,2': 'periklesz' }, ['demokracia', 'ev508']);
  assert.equal(E.preview(s, 'ev508', 2, 3).total, value('ev508') + value('athen'));
  assert.equal(E.preview(s, 'demokracia', 3, 3).total, value('demokracia') + value('periklesz'));
  const q = E.preview(s, 'ev508', 3, 3);                                      // Periklész is politikai: buborék nélkül, azonos kategória
  assert(q.ok && q.byCat); assert.equal(q.total, value('ev508') + 1); assert.equal(q.power, 0);
  const p = E.preview(s, 'ev508', 7, 2);
  assert.equal(p.ok, false); assert.equal(p.alone, true);
  const t = setup({}, ['ev508', 'athen']);
  assert.equal(E.preview(t, 'ev508', 7, 2).total, value('ev508'));
});
test('dobópakli: ha egyik lap sem illeszthető, egy lap a dobópakliba kerül, és véget ér a kör', () => {
  const t = setup({ '2,2': 'nagy_sandor' }, ['athen', 'polisz']);
  assert.equal(E.play(t, 'athen', 9, 5).ok, false);                          // magában nem állhat
  assert.equal(t.players[0].hand.length, 2);
  // Csak két üres hely marad; a következő játékos egyik lapja sem illik a mellettük lévő Platónhoz.
  const u = setup({}, ['arisztotelesz', 'akropolisz'], { hands: [['athen']] });
  for (let y = 0; y < E.RULES.rows; y++) for (let x = 0; x < E.RULES.cols; x++) u.board[E.key(x, y)] = { id: 'platon' };
  delete u.board['0,0']; delete u.board['9,5']; u.board['1,0'] = { id: 'filozofia' };
  u.draw = u.draw.filter(id => id !== 'ev490').concat('ev490');                // hadi: a kultúra Platón mellé kategória szerint sem tehető
  assert(E.play(u, 'arisztotelesz', 0, 0).ok);
  assert.equal(u.phase, 'choose'); assert.equal(u.pending.step, 'discard'); assert.deepEqual(u.pending.options.sort(), ['athen', 'ev490']);
  E.choose(u, 'athen');
  assert.deepEqual(u.discard, ['athen']); assert.deepEqual(u.players[1].hand, ['ev490']); assert.equal(u.current, 2);
});
test('visszavétel a dobópakliból (javasolt képesség)', () => {
  const dk = { ...deck, effects: { ...deck.effects, vissza: { name: 'Történetírás', text: 'Vegyél kézbe egy lapot a dobópakliból.', kind: 'salvage' } },
    cards: deck.cards.map(c => (c.id === 'herodotosz' ? { ...c, effect: 'vissza' } : c)) };
  const s = E.createGame({ deck: dk, players: [{ name: 'A' }, { name: 'B' }], seed: 1 });
  s.board = { '2,2': { id: 'filozofia' } }; s.players[0].hand = ['herodotosz', 'athen']; s.discard = ['ev490', 'platon'];
  s.draw = s.draw.filter(id => !['filozofia', 'herodotosz', 'athen', 'ev490', 'platon'].includes(id));
  E.play(s, 'herodotosz', 3, 2);
  assert.deepEqual(s.pending.options, ['ev490', 'platon', null]);
  assert.equal(E.botChoose(s), value('ev490') >= value('platon') ? 'ev490' : 'platon');
  E.choose(s, 'platon');
  // A visszavett lap félre kerül: a körén kívül csak egy lap van a kezében, és a párbajban is csak azt fedheti fel.
  assert.deepEqual(s.players[0].hand, ['athen']); assert.deepEqual(s.players[0].aside, ['platon']); assert.deepEqual(s.discard, ['ev490']);
  while (s.current !== 0 && s.phase !== 'over') {
    if (s.phase === 'play') { const m = E.botMove(s); E.play(s, m.cardId, m.x, m.y); } else E.choose(s, E.botChoose(s));
    if (s.current !== 0) assert.equal(s.players[0].hand.length, 1);
  }
  assert.deepEqual(s.players[0].hand.sort(), ['athen', 'platon']); assert.deepEqual(s.players[0].aside, []);  // húzás helyett ezt vette kézbe
});
test('elég egy laphoz illeszkedni: mellette nem illő lap is lehet, de az nem ér pontot', () => {
  const s = setup({ '4,2': 'athen', '6,2': 'platon' }, ['akropolisz', 'ev490']);
  const p = E.preview(s, 'akropolisz', 5, 2);                                // Athénhoz illik, Platónhoz nem
  assert(p.ok); assert.deepEqual(p.bad, ['platon']); assert.deepEqual(p.links.map(l => l.id), ['athen']);
  assert.equal(p.total, value('akropolisz') + value('athen') + 3);
  const q = setup({ '2,2': 'nepgyules', '4,2': 'athen' }, ['periklesz', 'ev490']);
  const c = E.preview(q, 'periklesz', 3, 2);
  if (!c.links.length) assert.equal(c.ok, false);                            // csak azonos kategória miatt: nem illő szomszéd nem lehet
});
test('kultúra lap: nincs külön kultúra bónusz, úgy számít, mint bármely más lap', () => {
  const s = setup({ '2,2': 'platon', '3,2': 'filozofia', '4,2': 'alexandria' }, ['arisztotelesz', 'hellenizmus']);
  const p = E.preview(s, 'arisztotelesz', 3, 1);                             // oldalt a filozófia, sarokkal Platón és Alexandria (a görög világ)
  assert.deepEqual(p.links.map(l => l.id).sort(), ['alexandria', 'filozofia', 'platon']);
  assert(!('culture' in p)); assert.equal(p.level, 3); assert.equal(p.structure, 0); // három negyed még nem teljes kör
  assert.equal(p.total, value('arisztotelesz') + value('filozofia') + value('platon') + value('alexandria') + p.pair);
  assert(!('culturePerCard' in E.RULES));
});
test('a görög világ (a régi makedón négyes lapjaival): sarokkal is illeszkedik, a teljes kör +5', () => {
  const s = setup({ '2,2': 'nagy_sandor', '3,3': 'alexandria', '3,2': 'hellenizmus' }, ['falanx', 'athen']);
  const p = E.preview(s, 'falanx', 2, 3);
  assert(p.ok); assert.equal(p.level, 4); assert.equal(p.structure, 5);
  assert(p.links.some(l => l.id === 'hellenizmus' && l.corner));
});
test('társadalom: csak a teljes kör ér pontot (+5); sarokkal is illeszthető', () => {
  const s = setup({ '2,2': 'polisz' }, ['demosz', 'arisztokracia']);
  assert.equal(E.preview(s, 'demosz', 3, 2).structure, 0);
  assert.equal(E.preview(s, 'demosz', 3, 3).structure, 0);
  assert.equal(E.preview(s, 'demosz', 3, 3).links[0].corner, true);
  s.board['3,3'] = { id: 'demosz' };
  assert.equal(E.preview(s, 'arisztokracia', 3, 2).structure, 0);
  s.board['3,2'] = { id: 'arisztokracia' };
  assert.equal(E.preview(s, 'demokracia', 2, 3).structure, 5);
});
test('kézben: mindenkinek egy lap, a soron lévőnek kettő', () => {
  const plain = g => g.players[0].hand.find(id => !(E.powerOf(g, id) || {}).kind && E.legalMoves(g, id).length);
  let seed = 1; while (!plain(E.createGame({ deck, players: 'ABCD'.split('').map(x => ({ name: x })), seed }))) seed++;
  const s = E.createGame({ deck, players: 'ABCD'.split('').map(x => ({ name: x })), seed });
  assert.deepEqual(s.players.map(p => p.hand.length), [2, 1, 1, 1]);
  const a = plain(s), m = E.legalMoves(s, a)[0];
  E.play(s, a, m.x, m.y);
  assert.deepEqual(s.players.map(p => p.hand.length), [1, 2, 1, 1]);
});
test('a fő lap (Athén) a forduló elején középen kint van, és nincs a pakliban', () => {
  const s = E.createGame({ deck, players: 'ABC'.split('').map(x => ({ name: x })), seed: 5 });
  assert.deepEqual(s.board, { '4,2': { id: 'athen', by: null } });
  assert(!s.draw.includes('athen') && s.players.every(p => !p.hand.includes('athen')));
  assert.equal(E.preview(s, s.players[0].hand[0], 8, 5).ok, false);        // magában nem állhat
});
test('a fő lappal kezdés kikapcsolható: üres asztal, a fő lap a pakliban van', () => {
  const s = E.createGame({ deck, players: 'ABC'.split('').map(x => ({ name: x })), seed: 5, mainFirst: false });
  assert.deepEqual(s.board, {});
  assert(s.draw.includes('athen') || s.players.some(p => p.hand.includes('athen')));
  assert.equal(s.draw.length + s.discard.length + s.under.length + s.players.reduce((n, p) => n + p.hand.length, 0), deck.cards.length);
  assert(E.preview(s, s.players[0].hand[0], 8, 5).ok);                      // az első lap bárhová kerülhet
});
test('egyenlő osztás: a maradék lap képpel lefelé a dobópakli alá kerül, így mindenki ugyanannyi lapot kap; a fő lap sosem kerül oda', () => {
  for (let n = 2; n <= E.RULES.maxPlayers; n++) for (const mainFirst of [true, false]) for (let seed = 1; seed <= 5; seed++) {
    const s = E.createGame({ deck, players: Array.from({ length: n }, (_, i) => ({ name: 'P' + i })), seed, mainFirst });
    const pile = deck.cards.length - (mainFirst ? 1 : 0);
    assert.equal(s.under.length, pile % n); assert.equal(s.discard.length, 0);
    assert.equal((s.draw.length + s.players.reduce((k, p) => k + p.hand.length, 0)) % n, 0);
    assert(!s.under.includes(deck.main));
    assert.equal(s.log[0].aside, pile % n);
    assert.equal(s.draw.length + s.under.length + s.players.reduce((k, p) => k + p.hand.length, 0), pile);
  }
});
test('fő lap a pakli tetején: osztás után a felső lapok közé kerül (ahány játékos), így az első körben előkerül', () => {
  for (let n = 2; n <= E.RULES.maxPlayers; n++) {
    const seen = new Set();
    for (let seed = 1; seed <= 40; seed++) {
      const s = E.createGame({ deck, players: Array.from({ length: n }, (_, i) => ({ name: 'P' + i })), seed, mainFirst: false, mainTop: true });
      assert.deepEqual(s.board, {}); assert(!s.under.includes(deck.main));
      const starter = s.players[s.current], others = s.players.filter(p => p !== starter);
      assert(others.every(p => !p.hand.includes(deck.main)));                     // az osztásban senki nem kapja meg
      // A kezdő már húzott egyet: vagy nála van (ő húzta a legfelsőt), vagy a következő n-1 lap között.
      const pos = starter.hand.includes(deck.main) ? 0 : s.draw.length - s.draw.indexOf(deck.main);
      assert(pos >= 0 && pos <= n - 1, n + ' ' + seed + ' ' + pos); seen.add(pos);
      assert.equal(s.draw.length + s.discard.length + s.under.length + s.players.reduce((k, p) => k + p.hand.length, 0), deck.cards.length);
    }
    assert.equal(seen.size, n, 'minden hely előfordul ' + n);
  }
  const mid = E.createGame({ deck, players: [{ name: 'A' }, { name: 'B' }], seed: 1, mainFirst: true, mainTop: true });
  assert(mid.mainFirst && !mid.mainTop);                                            // középen kezdéskor nincs a pakliban
});
test('kimaradás: a játékos húz, de a húzott lapot a dobópakliba teszi, a kezében lévő lap marad', () => {
  const s = E.createGame({ deck, players: 'ABC'.split('').map(x => ({ name: x, bot: true })), seed: 3 });
  const next = s.players[(s.current + 1) % 3];
  next.skip = true;
  let hand, top;
  for (let i = 0; i < 10 && !s.log.some(e => e.type === 'skipped'); i++) {       // a soron lévő játszik (akár többször is, ha extra kört kap)
    hand = next.hand.slice(); top = s.draw[s.draw.length - 1];
    if (s.phase === 'choose') E.choose(s, E.botChoose(s)); else { const m = E.botMove(s); E.play(s, m.cardId, m.x, m.y); }
  }
  const ev = s.log.find(e => e.type === 'skipped');
  assert.equal(ev.player, next.id); assert.equal(ev.card, top);
  assert(s.discard.includes(top)); assert.deepEqual(next.hand, hand); assert(!next.skip);
  assert.notEqual(s.current, next.id);
});
const duel = (card, board, at, target, extra) => {
  const s = setup(board, [card, others(card, target, ...Object.values(board)).pop()], { hands: [[target]], ...extra });
  E.play(s, card, ...at);
  if (s.pending && s.pending.step === 'hire') E.choose(s, 0);
  assert.equal(s.phase, 'choose');
  E.choose(s, 1);
  return s;
};
const alex = { '2,2': 'alexandria' };
test('párbaj: 2 vagy több különbség kiesés, 1 kimaradás, 0 kivédve', () => {
  const two = withValue(2, c => ['alexandria', 'nagy_sandor'].includes(c.id)), power = byId.nagy_sandor && deck.effects.hoditas.power;
  assert.equal(power, 3);
  assert.equal(last(duel('nagy_sandor', alex, [3, 2], withValue(1))).result, 'out');
  const s = duel('nagy_sandor', alex, [3, 2], two);
  assert.equal(last(s).result, 'skip');
  assert.equal(s.current, 2); assert.equal(s.players[1].skip, false);       // a kimaradó köre már el is telt
  assert.deepEqual(s.players[1].hand, [two]);                                // nem húzott
  assert.equal(last(duel('nagy_sandor', alex, [3, 2], withValue(3, c => ['alexandria', 'nagy_sandor'].includes(c.id)))).result, 'held');
});
test('két játékosnál kiesés helyett kimaradás jár', () => {
  const s = duel('nagy_sandor', alex, [3, 2], withValue(1), { players: 2 });
  assert.equal(s.players[1].out, false); assert.equal(last(s).result, 'skip'); assert.equal(s.current, 0);
});
test('sztratégosz: minden érintett hadi lap +1 erő', () => {
  const s = setup({ '2,2': 'falanx', '4,2': 'ev490' }, ['sztrategosz', 'athen']);
  E.play(s, 'sztrategosz', 3, 2);
  assert.equal(s.pending.power, 4);
});
test('cserépszavazás: a célpont lapja a pakli aljára kerül, újat húz, és kimarad', () => {
  const s = duel('cserepszavazas', { '2,2': 'demokracia' }, [3, 2], 'platon');
  assert.equal(last(s).dropped, 'platon'); assert.equal(s.draw[0], 'platon');
  assert.equal(s.current, 2); assert.equal(s.players[1].hand.length, 1);
});
test('képesség csak kint lévő laphoz kapcsolva lép életbe; a pajzs egy hatást kivéd', () => {
  const s = setup({}, ['nagy_sandor', 'athen']);
  E.play(s, 'nagy_sandor', 7, 2);                                            // a forduló első lapja: nincs mihez kapcsolódnia
  assert.equal(s.current, 1); assert(s.phase === 'play' || s.pending.step === 'discard');
  const t = setup(alex, ['nagy_sandor', 'athen'], { hands: [['demosz']] });
  t.players[1].shield = { counter: false };
  E.play(t, 'nagy_sandor', 3, 2); E.choose(t, 1);
  assert.equal(last(t).result, 'shield'); assert.equal(t.players[1].shield, null); assert.equal(t.players[1].out, false);
});
test('Periklész: húzás, és azonnal még egy lap; a következő körében nem húz', () => {
  const s = setup({ '2,2': 'demokracia' }, ['periklesz', 'athen'], { players: 2 });
  E.play(s, 'periklesz', 3, 2);
  assert.equal(s.current, 0); assert.equal(s.players[0].hand.length, 2); assert.equal(s.players[0].nodraw, 'periklesz');
  E.play(s, 'athen', 2, 3);
  while (s.current !== 0 && s.phase !== 'over') {
    if (s.phase === 'play') { const m = E.botMove(s); E.play(s, m.cardId, m.x, m.y); } else E.choose(s, E.botChoose(s));
  }
  assert.equal(s.players[0].hand.length, 1); assert.equal(s.players[0].nodraw, false);
  assert.equal(s.log.filter(e => e.type === 'nodraw' && e.player === 0).length, 1);
});
test('Periklész után kimaradás: a kimaradt kör viszi a húzás tilalmát, utána újra két lapból játszik', () => {
  const s = setup({ '2,2': 'demokracia' }, ['periklesz', 'athen'], { players: 2 });
  E.play(s, 'periklesz', 3, 2); E.play(s, 'athen', 2, 3);
  s.players[0].skip = true;
  let turns = 0;
  while (turns < 2 && s.phase !== 'over') {
    const was = s.current;
    if (s.phase === 'play') { const m = E.botMove(s); E.play(s, m.cardId, m.x, m.y); } else E.choose(s, E.botChoose(s));
    if (s.current === 0 && was !== 0) { turns++; if (turns === 1) break; }
  }
  assert(s.log.some(e => e.type === 'skipped' && e.player === 0));
  assert.equal(s.players[0].nodraw, false); assert.equal(s.players[0].hand.length, 2);
});
test('azonos kategória: buborék nélkül is lerakható; összesen +1, a szomszédok számától és értékétől függetlenül, képesség nélkül', () => {
  const s = setup({ '2,2': 'nepgyules', '3,2': 'periklesz' }, ['kleiszthenesz', 'athen']);
  const p = E.preview(s, 'kleiszthenesz', 4, 2);                             // a Periklész nem illik hozzá, de ő is politikai
  assert(p.ok && p.byCat); assert.equal(p.same, 1); assert.equal(p.total, value('kleiszthenesz') + 1);
  assert.equal(E.preview(s, 'athen', 4, 1).ok, false);                       // magában nem állhat
  E.play(s, 'kleiszthenesz', 4, 2);
  assert(!s.log.some(e => e.type === 'pass')); assert.equal(s.players[0].score, value('kleiszthenesz') + 1);
  const big = setup({}, ['kleiszthenesz', 'athen']);                       // hat politikai lap egy sorban: akkor is csak +1
  for (let x = 0; x < 6; x++) big.board[E.key(x, 0)] = { id: 'periklesz' };
  const q = E.preview(big, 'kleiszthenesz', 6, 0);
  assert(q.byCat); assert.equal(q.same, 1); assert.equal(q.total, value('kleiszthenesz') + 1);
  const t = setup({ '3,2': 'demosz', '5,2': 'periklesz' }, ['kleiszthenesz', 'athen']);   // a démoszhoz illik, a Periklészhez nem
  const r = E.preview(t, 'kleiszthenesz', 4, 2);
  assert(r.ok && !r.byCat); assert.deepEqual(r.cats, ['periklesz']); assert.equal(r.same, 1);
  assert.equal(r.total, value('kleiszthenesz') + value('demosz') + r.pair + 1);   // a Periklész értéke nem számít
});
test('kirakó: pontozás a lerakás sorrendjében, vagy mintha minden lap utolsó lenne; a szabálytalan lap 0', () => {
  const cells = [{ id: 'athen', x: 4, y: 2 }, { id: 'akropolisz', x: 5, y: 2 }, { id: 'platon', x: 4, y: 3 }, { id: 'ev490', x: 0, y: 0 }];
  const o = E.scoreLayout(deck, cells, 'order');
  assert.deepEqual(o.rows.map(r => r.p.total), [value('athen'), value('akropolisz') + value('athen') + 3, 0, 0]);
  assert.deepEqual(o.rows[2].p.bad, ['athen']); assert.equal(o.rows[3].p.alone, true);
  assert.equal(o.total, value('athen') + value('akropolisz') + value('athen') + 3);
  const l = E.scoreLayout(deck, cells, 'last');
  // utolsóként Athén mellett Platón is ott van, és nem illik hozzá; az Akropolisz miatt mégis szabályos, ugyanannyit ér
  assert.equal(l.rows[0].p.ok, true); assert.deepEqual(l.rows[0].p.bad, ['platon']);
  assert.equal(l.rows[0].p.total, E.scoreLayout(deck, cells.slice(0, 2), 'last').rows[0].p.total);
  assert.equal(E.scoreLayout(deck, cells.slice(0, 2), 'last').rows[0].p.total, value('athen') + value('akropolisz') + 3);
});
test('kézi húzás: az ember maga húz a pakliból, a gép azonnal', () => {
  const s = E.createGame({ deck, players: [{ name: 'A' }, { name: 'B', bot: true }, { name: 'C', bot: true }], seed: 3, manualDraw: true });
  assert.equal(s.current, 0); assert.equal(s.phase, 'draw'); assert.equal(s.players[0].hand.length, 1);
  assert.throws(() => E.play(s, s.players[0].hand[0], 0, 0));
  const n = s.draw.length; E.drawCard(s);
  assert.equal(s.players[0].hand.length, 2); assert.equal(s.draw.length, n - 1); assert.notEqual(s.phase, 'draw');
  for (let t = 0; t < 50 && !(s.current === 0 && s.phase === 'draw') && s.phase !== 'over'; t++) {
    if (s.phase === 'choose') E.choose(s, E.botChoose(s)); else { const m = E.botMove(s); E.play(s, m.cardId, m.x, m.y); }
    if (s.current !== 0) assert.notEqual(s.phase, 'draw');                    // a gép nem vár
  }
  assert.equal(s.phase, 'draw'); assert.equal(s.players[0].hand.length, 1);
});
test('áthelyezés bárhová: a lap új helyén újra pontot ér, az asztal egy csoport marad; of: csak ilyen lap', () => {
  const dk = { ...deck, effects: { ...deck.effects, athelyez: { name: 'Áthelyezés', text: '', kind: 'move', anywhere: true } },
    cards: deck.cards.map(c => (c.id === 'platon' ? { ...c, effect: 'athelyez' } : c)) };
  const s = setup({ '4,2': 'athen', '5,2': 'akropolisz', '6,2': 'herodotosz' }, ['platon', 'ev490']);
  s.deck = dk; s.byId = Object.fromEntries(dk.cards.map(c => [c.id, c]));
  const m = E.legalMoves(s, 'platon').find(q => q.p.links.length && q.p.links.every(l => l.id === 'herodotosz'));
  assert(m, 'Platón Hérodotosz mellé tehető');
  E.play(s, 'platon', m.x, m.y);
  assert.equal(s.pending.step, 'move');
  const opts = s.pending.options.filter(Boolean);
  assert(opts.length > 0);
  const without = k => { const b = { ...s.board }; delete b[k]; return E.connected(s, b); };
  assert.equal(without('5,2'), false); assert(!opts.some(o => o.id === 'akropolisz'));   // az Akropolisz nélkül szétesne az asztal
  assert(opts.every(o => without(o.from) && o.p.links.length > 0 && o.p.links.every(l => l.id !== o.id)));
  const before = s.players[0].score, o = opts[0];
  E.choose(s, s.pending.options.indexOf(o));
  assert.equal(s.board[E.key(o.x, o.y)].id, o.id); assert(!s.board[o.from]);
  assert.equal(s.players[0].score, before + o.p.total); assert(E.connected(s, s.board));
  const t = setup({ '4,2': 'athen', '5,2': 'akropolisz', '6,2': 'herodotosz', '3,2': 'ev490' }, ['platon', 'polisz']);
  t.deck = { ...dk, effects: { ...dk.effects, athelyez: { ...dk.effects.athelyez, of: ['kultúra'] } } }; t.byId = s.byId;
  const m2 = E.legalMoves(t, 'platon').find(q => q.p.links.length && q.p.links.every(l => l.id === 'herodotosz'));
  E.play(t, 'platon', m2.x, m2.y);
  if (t.phase === 'choose') assert(t.pending.options.filter(Boolean).every(o => t.byId[o.id].cat === 'kultúra'));
});
test('Nagy Sándor: értéke 3, de párbajban 0-val védekezik', () => {
  assert.equal(value('nagy_sandor'), 3);
  const s = duel('falanx', alex, [3, 2], 'nagy_sandor');
  assert.equal(last(s).def, 0); assert.equal(last(s).result, 'out');
});
test('vizsga mód: rossz illesztés -1 pont, a lap kézben marad', () => {
  const s = setup(alex, ['athen', 'periklesz'], { exam: true });
  assert.equal(E.play(s, 'periklesz', 3, 2).ok, false);                    // Athén illene: az Alexandria is helyszín
  assert.equal(s.players[0].score, -1); assert.equal(s.players[0].hand.length, 2);
});

// ---------- Anjouk ----------
use('anjouk');
test('gazdaság: nincs duplázás; a társadalom és a gazdaság lapjai egy négyes, sarokkal is illenek', () => {
  const s = setup({ '3,2': 'mezovaros', '4,2': 'banyavaros' }, ['kapuado', 'regale']);
  const p = E.preview(s, 'kapuado', 3, 3);
  assert.equal(p.power, 0);
  assert(p.links.some(l => l.id === 'banyavaros' && l.corner));               // a bányaváros sarokkal érint
  assert.equal(p.total, value('kapuado') + value('mezovaros') + value('banyavaros') + p.pair);
  assert.equal(E.preview(s, 'kapuado', 8, 3).ok, false);
  const t = setup({ '3,2': 'regale', '4,3': 'kapuado', '2,3': 'banyavaros', '3,4': 'karoly' }, ['aranyforint', 'e1301']);
  assert.equal(E.preview(t, 'aranyforint', 3, 3).power, 0);                  // az aranyforintnak sincs képessége
});
test('regálé: +1 minden érintett királyért, duplázás nincs', () => {
  const s = setup({ '3,2': 'banyavaros', '2,2': 'kapuado', '4,2': 'karoly' }, ['regale', 'e1301']);
  assert.equal(E.preview(s, 'regale', 3, 3).power, 0);                       // Károly csak sarokkal érint
  const t = setup({ '2,3': 'karoly', '3,2': 'banyavaros' }, ['regale', 'e1301']);
  assert.equal(E.preview(t, 'regale', 3, 3).power, 1);                       // Károly oldalról érint: +1
});
test('I. Károly és Szent Korona pontjai; Képes Krónika: vissza a dobópakliból', () => {
  let s = setup({ '2,3': 'aranyforint', '4,3': 'kapuado' }, ['karoly', 'e1301']);
  assert.equal(E.preview(s, 'karoly', 3, 3).power, 4);
  s = setup({ '2,3': 'karoly', '4,3': 'zsigmond' }, ['szent_korona', 'e1301']);
  assert.equal(E.preview(s, 'szent_korona', 3, 3).power, 6);
  s = setup({ '2,3': 'karoly' }, ['kepes_kronika', 'e1301']);
  s.discard = ['e1308'];
  E.play(s, 'kepes_kronika', 3, 3); E.choose(s, 'e1308');
  assert.deepEqual(s.players[0].hand, ['e1301']); assert.deepEqual(s.players[0].aside, ['e1308']);
});
test('1335, Visegrád, 1351: bármely lap áthelyezése vagy két lap cseréje; csak az új kiemelt pár és teljes négyes ér pontot', () => {
  for (const id of ['e1335', 'visegrad', 'e1351']) assert.equal(deck.effects[byId[id].effect].kind, 'shift');
  assert.equal(byId.visegrad.value, 2);
  const s = setup({ '2,3': 'karoly', '3,3': 'nemesseg', '4,3': 'aranyforint' }, ['e1335', 'e1301']);
  const m = E.legalMoves(s, 'e1335')[0]; E.play(s, 'e1335', m.x, m.y);
  assert.equal(s.pending.step, 'shift');
  const opts = s.pending.options.filter(Boolean);
  assert(opts.some(o => o.type === 'move') && opts.some(o => o.type === 'swap'));
  assert(opts.some(o => o.type === 'swap' && [o.a, o.b].includes('karoly')));   // politikai lap, sőt a fő lap is mozdítható
  assert(!opts.some(o => o.type === 'move' && o.id === 'karoly'));              // de nem hagyhatja szétesni az asztalt (az 1335 csak hozzá illik)
  assert(!opts.some(o => [o.id, o.a, o.b].includes('e1335')));                  // a most lerakott lap nem
  assert(opts.every(o => o.pts === E.RULES.pairBonus * o.pairs + E.RULES.structureBonus[4] * o.quads));
  const best = opts[0];
  assert(best.pairs >= 1);                                                       // az aranyforint Károly mellé: kiemelt pár
  assert.equal(E.botChoose(s), 0);
  const before = s.players[0].score;
  E.choose(s, 0);
  assert.equal(s.players[0].score, before + best.pts);
  assert(s.log.some(e => (e.type === 'move' || e.type === 'exchange') && e.pairs === best.pairs));
});
test('áthelyezés: a régi kiemelt pár nem ér újra pontot; az új 2x2 négyes +5', () => {
  const linked = (s, id) => E.legalMoves(s, id).find(q => E.preview(s, id, q.x, q.y).links.length);   // a képesség csak illeszkedő lerakásnál indul
  let s = setup({ '2,3': 'karoly', '3,3': 'aranyforint', '4,3': 'nemesseg' }, ['e1351', 'e1301']);
  let m = linked(s, 'e1351'); E.play(s, 'e1351', m.x, m.y);
  const sw = s.pending.options.filter(o => o && o.type === 'swap' && [o.a, o.b].sort().join() === 'aranyforint,karoly');
  assert(sw.length && sw.every(o => o.pairs === 0));                            // a pár eddig is megvolt
  s = setup({ '2,3': 'nemesseg', '3,3': 'aranyforint', '2,4': 'kapuado', '4,3': 'mezovaros' }, ['e1351', 'e1301']);
  m = linked(s, 'e1351'); E.play(s, 'e1351', m.x, m.y);
  const q = s.pending.options.find(o => o && o.type === 'move' && o.id === 'mezovaros' && o.to === '3,4');
  assert(q); assert.equal(q.quads, 1); assert(q.pts >= E.RULES.structureBonus[4]);   // négy különböző lap is teljes négyes
});
test('áthelyezés/csere: a helyi pontszámítás ugyanannyi, mint az egész asztal újraszámolása; a gép csak a pontot érő lépéseket kapja', () => {
  // Teljes számolás (a régi módszer): minden kiemelt pár és minden 2x2 blokk az egész asztalon.
  const pairsAll = b => { const o = new Set(); for (const k of Object.keys(b)) { const [x, y] = k.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [0, 1]]) { const n = b[(x + dx) + ',' + (y + dy)]; if (n && E.match(byId[b[k].id], byId[n.id]).some(m => m.key)) o.add([b[k].id, n.id].sort().join('|')); } } return o; };
  const quadsAll = b => { const o = new Set(); for (const k of Object.keys(b)) { const [x, y] = k.split(',').map(Number), q = E.quadOf(byId[b[k].id]);
    if (q && [[1, 0], [0, 1], [1, 1]].every(([dx, dy]) => { const n = b[(x + dx) + ',' + (y + dy)]; return n && E.quadOf(byId[n.id]) === q; })) o.add(q + '@' + k); } return o; };
  const fresh = (b, a) => [[...pairsAll(a)].filter(p => !pairsAll(b).has(p)).length, [...quadsAll(a)].filter(p => !quadsAll(b).has(p)).length];
  let checked = 0, scoring = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = E.createGame({ deck, players: 'ABCD'.split('').map(x => ({ name: x, bot: true })), seed });
    for (let t = 0; t < 8 + seed && g.phase !== 'over'; t++) { if (g.phase === 'choose') E.choose(g, E.botChoose(g)); else { const m = E.botMove(g); E.play(g, m.cardId, m.x, m.y); } }
    const board = Object.fromEntries(Object.entries(g.board).filter(([, v]) => v.id !== 'e1335' && v.id !== 'e1301').map(([k, v]) => [k, v.id]));
    if (!E.connected({ byId }, Object.fromEntries(Object.entries(board).map(([k, id]) => [k, { id }])))) continue;
    for (const bot of [false, true]) {
      const s = setup(board, ['e1335', 'e1301']); s.players[0].bot = bot;
      const m = E.legalMoves(s, 'e1335').find(q => E.preview(s, 'e1335', q.x, q.y).links.length); if (!m) continue;
      E.play(s, 'e1335', m.x, m.y);
      if (!s.pending || s.pending.step !== 'shift') continue;
      const before = { ...s.board };
      for (const o of s.pending.options.filter(Boolean)) {
        const after = { ...before };
        if (o.type === 'move') { after[o.to] = after[o.from]; delete after[o.from]; } else { after[o.ka] = before[o.kb]; after[o.kb] = before[o.ka]; }
        assert.deepEqual([o.pairs, o.quads], fresh(before, after), JSON.stringify(o)); checked++;
        if (bot) assert(o.pts > 0); else if (o.pts) scoring++;
      }
    }
  }
  assert(checked > 200 && scoring > 0, checked + ' ' + scoring);
});
test('perszonálunió: lap a dobópakliból félre; a következő körben a húzott lap a dobópakliba', () => {
  assert.equal(deck.effects[byId.perszonalunio.effect].kind, 'salvage');
  const s = setup({ '2,3': 'karoly', '3,3': 'lajos' }, ['perszonalunio', 'e1301'], { players: 2 });
  s.discard = ['e1308', 'vegvar'];
  const m = E.legalMoves(s, 'perszonalunio').find(q => E.preview(s, 'perszonalunio', q.x, q.y).links.length); E.play(s, 'perszonalunio', m.x, m.y);
  assert.equal(s.pending.step, 'salvage'); assert.deepEqual(s.pending.options, ['e1308', 'vegvar', null]);
  E.choose(s, 'e1308');
  assert.deepEqual(s.players[0].aside, ['e1308']); assert(s.players[0].burn);
  for (let i = 0; s.current !== 0 && i < 20; i++) {
    if (s.phase === 'choose') E.choose(s, E.botChoose(s)); else { const b = E.botMove(s); E.play(s, b.cardId, b.x, b.y); }
  }
  const burn = s.log.find(e => e.type === 'burn');
  assert.equal(burn.player, 0); assert(s.discard.includes(burn.card));
  assert.deepEqual(s.players[0].hand.slice().sort(), ['e1301', 'e1308']);
});
test('végvár: védettség a következő saját körig', () => {
  const s = setup({ '2,3': 'zsigmond' }, ['vegvar', 'e1301']);
  E.play(s, 'vegvar', 3, 3);
  assert.equal(s.players[0].immune, 0); assert.equal(s.current, 1);
  while (s.current !== 0) {
    if (s.phase === 'choose') E.choose(s, E.botChoose(s));
    else { const m = E.botMove(s); E.play(s, m.cardId, m.x, m.y); }
  }
  assert.equal(s.current, 0); assert.equal(s.players[0].immune, null);
});
test('1301: a legkisebb értékű lap kiesik, holtversenynél senki', () => {
  const s = setup({ '2,3': 'karoly' }, ['e1301', 'e1308'], { hands: [['e1351'], ['lajos'], ['vegvar']] });
  E.play(s, 'e1301', 3, 3);
  assert.deepEqual(s.players.map(p => p.out), [false, false, true, false]);
  const t = setup({ '2,3': 'karoly' }, ['e1301', 'e1308'], { hands: [['e1351'], ['lajos'], ['nemesseg']] });
  E.play(t, 'e1301', 3, 3);
  assert(t.players.every(p => !p.out));
});
test('1301: ha I. Károly a legkisebb lap, a gazdája csak kimarad', () => {
  const s = setup({ '2,3': 'szent_korona' }, ['e1301', 'e1308'], { hands: [['karoly'], ['lajos'], ['vegvar']] });
  E.play(s, 'e1301', 3, 3);
  assert(s.players.every(p => !p.out)); assert(s.log.some(e => e.type === 'skipped' && e.player === 1));   // a köre kimaradt
  assert.equal(s.log.find(e => e.type === 'lowest').spared, 'karoly');
});
test('I. Lajos: véletlen lap a dobópakliból, az értéke pont, a lap a dobópakliban marad', () => {
  const s = setup({ '2,3': 'karoly' }, ['lajos', 'e1301']);
  s.discard = ['vegvar', 'aranyforint'];
  const p = E.preview(s, 'lajos', 3, 3);
  E.play(s, 'lajos', 3, 3);
  const e = s.log.find(x => x.type === 'fortune');
  assert(['vegvar', 'aranyforint'].includes(e.drew)); assert.equal(e.pts, value(e.drew));
  assert.equal(s.players[0].score, p.total + e.pts);
  assert.deepEqual(s.discard.slice().sort(), ['aranyforint', 'vegvar']);
  assert.equal(s.current, 1); assert(!s.players[0].nodraw);                  // nincs több lap és nincs húzástilalom
  const t = setup({ '2,3': 'karoly' }, ['lajos', 'e1301']);
  E.play(t, 'lajos', 3, 3);
  assert.equal(t.log.find(x => x.type === 'fortune').pts, 0);                 // üres dobópakli: semmi
});
test('a képpel lefelé fekvő maradék lapot csak I. Lajos véletlen húzása éri el, a dobópakliból választók nem látják', () => {
  const s = setup({ '2,3': 'karoly' }, ['lajos', 'e1301']);
  s.discard = []; s.under = ['kapuado'];
  E.play(s, 'lajos', 3, 3);
  const e = s.log.find(x => x.type === 'fortune');
  assert.equal(e.drew, 'kapuado'); assert.equal(e.pts, value('kapuado'));
  assert.deepEqual(s.under, ['kapuado']); assert.deepEqual(s.discard, []);    // képpel lefelé a helyén marad
  const t = setup({ '2,3': 'karoly', '2,2': 'lajos' }, ['perszonalunio', 'e1301']);
  t.discard = []; t.under = ['kapuado'];
  E.play(t, 'perszonalunio', 3, 3);
  assert(!t.pending, 'nincs mit választani');
  assert.deepEqual(t.under, ['kapuado']);
});
test('Szent Korona-tan: egy király az asztalról félre; a következő körben a húzott lap a dobópakliba', () => {
  const s = setup({ '2,3': 'szent_korona', '1,3': 'lajos' }, ['korona_tan', 'e1301'], { players: 2 });
  E.play(s, 'korona_tan', 3, 3);
  assert.deepEqual(s.pending.options, ['lajos', null]);
  E.choose(s, 'lajos');
  assert(!s.board['1,3']); assert.deepEqual(s.players[0].aside, ['lajos']); assert.deepEqual(s.players[0].hand, ['e1301']);
  for (let i = 0; s.current !== 0 && i < 20; i++) {
    if (s.phase === 'choose') E.choose(s, E.botChoose(s)); else { const m = E.botMove(s); E.play(s, m.cardId, m.x, m.y); }
  }
  const burn = s.log.find(e => e.type === 'burn');
  assert.equal(burn.player, 0); assert(s.discard.includes(burn.card));
  assert.deepEqual(s.players[0].hand.slice().sort(), ['e1301', 'lajos']); assert(!s.players[0].burn);
  const t = setup({ '2,3': 'szent_korona' }, ['korona_tan', 'e1301']);       // egyetlen kint lévő lap sem király
  E.play(t, 'korona_tan', 3, 3); assert.equal(t.current, 1);
});
test('1308: három lapból egyet kézbe, a többi a választott sorrendben vissza', () => {
  const s = setup({ '2,3': 'karoly' }, ['e1308', 'e1301']);
  const top = s.draw.slice(-3).reverse();
  E.play(s, 'e1308', 3, 3);
  assert.deepEqual(s.pending.options, top);
  E.choose(s, top[1]); E.choose(s, top[2]);
  assert.deepEqual(s.players[0].aside, [top[1]]); assert.equal(s.players[0].hand.length, 1);
  assert.deepEqual([s.players[1].hand[1], s.draw.at(-1)], [top[2], top[0]]);  // a következő játékos már felhúzta a felsőt
});
test('1396: ha nem győz, ő marad ki; bandérium: +1 minden érintett királyért és nemességért', () => {
  const s = duel('e1396', { '2,3': 'zsigmond' }, [3, 3], 'e1308');
  assert.equal(last(s).result, 'held'); assert.equal(s.players[0].skip, true);
  const t = setup({ '2,3': 'karoly', '4,3': 'nemesseg' }, ['banderium', 'e1301']);
  E.play(t, 'banderium', 3, 3); assert.equal(t.pending.power, 4);               // 2-es alaperő + király + nemesség
});
test('Nikápoly: csak hadi lapra hat; Lengyelország: visszavétel a dobópakliból', () => {
  const s = duel('nikapoly', { '2,3': 'zsigmond' }, [3, 3], 'vegvar');
  assert.equal(last(s).dropped, 'vegvar'); assert.equal(s.current, 2);
  assert.equal(last(duel('nikapoly', { '2,3': 'zsigmond' }, [3, 3], 'e1308')).result, 'missed');
  const t = setup({ '2,3': 'lajos' }, ['lengyelorszag', 'e1301']);
  t.discard = ['vegvar'];
  E.play(t, 'lengyelorszag', 3, 3);
  assert.deepEqual(t.pending.options, ['vegvar', null]);
  E.choose(t, 'vegvar');
  assert.deepEqual(t.players[0].hand, ['e1301']); assert.deepEqual(t.players[0].aside, ['vegvar']); assert.deepEqual(t.discard, []);
});

// ---------- Hunyadiak ----------
use('hunyadiak');
test('Visegrád nincs a pakliban; Corvina és Kolozsvár kapcsolatai', () => {
  assert(!byId.visegrad);
  assert(partners(deck, byId.corvina).includes('oszman'));
  assert(partners(deck, byId.kolozsvar).includes('fustpenz') && partners(deck, byId.kolozsvar).includes('kenyermezo'));
});
test('hadiadó: érintett hadi lapok kétszer; füstpénz: érintett helyszínek kétszer', () => {
  const s = setup({ '3,2': 'fekete_sereg', '2,2': 'szekervar', '4,2': 'csehorszag' }, ['hadiado', 'fustpenz']);
  assert.equal(E.preview(s, 'hadiado', 3, 3).power, value('fekete_sereg'));
  assert.equal(E.preview(s, 'fustpenz', 3, 3).power, 0);
  s.board = { '3,2': { id: 'kolozsvar' }, '2,2': { id: 'corvina' } };
  const p = E.preview(s, 'fustpenz', 3, 3);                                  // a Corvina sarokkal érint (négyes)
  assert.equal(p.power, value('kolozsvar')); assert.equal(p.level, 3); assert.equal(p.structure, 0); // három negyed még nem teljes kör
});
test('Hunyadi János: oszmán lappal mindenképp győz; janicsár a szultán mellett 3-as', () => {
  assert.equal(last(duel('hunyadi_janos', { '2,3': 'szekervar' }, [3, 3], 'szpahi')).result, 'out');
  const s = setup({ '2,3': 'szultan' }, ['janicsar', 'varna']);
  E.play(s, 'janicsar', 3, 3); assert.equal(s.pending.power, 3);
});
test('szekérvár pajzsa: a támadó kimarad; 1453: a pajzs nem véd, és elvész', () => {
  const s = setup({ '2,3': 'szultan' }, ['janicsar', 'varna'], { hands: [['e1444']] });
  s.players[1].shield = { counter: true };
  E.play(s, 'janicsar', 3, 3); E.choose(s, 1);
  assert.equal(last(s).counter, true); assert.equal(s.players[0].skip, true);
  const t = setup({ '2,3': 'szultan' }, ['e1453', 'varna'], { hands: [['hunyadi_janos']] });
  t.players[1].shield = { counter: true };
  E.play(t, 'e1453', 3, 3); E.choose(t, 1);
  assert.equal(t.players[1].shield, null); assert.equal(last(t).broke, true); assert.equal(last(t).result, 2 - value('hunyadi_janos') >= 2 ? 'out' : 'skip');
});
test('szpáhi: győzelemnél elveszi a lapot', () => {
  const s = duel('szpahi', { '2,3': 'szultan' }, [3, 3], 'hunyadi_janos');
  assert.equal(last(s).result, 'stolen'); assert.deepEqual(s.players[0].aside, ['hunyadi_janos']);
  assert.equal(s.players[0].hand.length, 1); assert.equal(s.players[1].hand.length, 2);  // az elvett lap félre kerül; ő húzott helyette, és most ő jön
});
test('zsoldos: pontért vehető erő', () => {
  const s = setup({ '2,3': 'fekete_sereg' }, ['zsoldos', 'varna'], { hands: [['hunyadi_janos']] });
  s.players[0].score = 20;
  E.play(s, 'zsoldos', 3, 3);
  const before = s.players[0].score;
  assert.deepEqual(s.pending.options, [0, 1, 2]);
  E.choose(s, 2); assert.equal(s.pending.power, 4); assert.equal(before - s.players[0].score, 2 * E.RULES.hirePrice);
  E.choose(s, 1); assert.equal(last(s).result, 'out');
  const t = setup({ '2,3': 'fekete_sereg' }, ['zsoldos', 'varna']);
  t.players[0].score = -20; E.play(t, 'zsoldos', 3, 3); assert.equal(t.pending.step, 'target');
});
test('1443–44: győzelem után még egy ellenfél 1-es erővel', () => {
  const s = setup({ '2,3': 'szekervar' }, ['e1443', 'varna'], { hands: [['matyas'], ['szultan'], ['e1444']] });
  byId.matyas && E.play(s, 'e1443', 3, 3);
  E.choose(s, 2);                                                             // 2 - 1 = 1: győzelem
  assert.equal(last(s).result, 'skip');
  assert.deepEqual([s.pending.options, s.pending.power, s.pending.second], [[1, 3], 1, true]);
  E.choose(s, 3); assert.equal(last(s).result, 'held'); assert(s.phase === 'play' || s.pending.step === 'discard');
});
test('1444: csak uralkodóra hat; Várna: a kisebb lap esik ki, akár a sajátod', () => {
  assert.equal(last(duel('e1444', { '2,3': 'varna' }, [3, 3], 'kormanyzo')).result, 'out');
  assert.equal(last(duel('e1444', { '2,3': 'varna' }, [3, 3], 'szpahi')).result, 'missed');
  const s = setup({ '2,3': 'e1444' }, ['varna', 'hunyadi_janos'], { hands: [['szpahi']] });
  E.play(s, 'varna', 3, 3); E.choose(s, 1);
  assert.equal(last(s).loser, 0); assert.equal(s.players[0].out, true); assert.equal(s.current, 1);
});
test('Mátyás: egy érintett lap képessége újra; a pontot érő képesség is', () => {
  const s = setup({ '2,3': 'csehorszag', '3,2': 'fustpenz', '3,1': 'kolozsvar' }, ['matyas', 'szpahi']);
  const p = E.preview(s, 'matyas', 3, 3); assert(p.ok);
  E.play(s, 'matyas', 3, 3);
  assert.deepEqual(s.pending.options.slice().sort(), ['csehorszag', 'fustpenz']);
  E.choose(s, 'fustpenz');
  const pts = s.log.find(e => e.type === 'reuse').pts;
  assert.equal(pts, value('kolozsvar'));
  assert.equal(s.players[0].score, p.total + pts); assert.equal(s.current, 1);
});
test('osztrák tartományok: egy lap új helyre, és újra pontot ér', () => {
  const s = setup({ '2,3': 'matyas', '7,1': 'csehorszag' }, ['osztrak', 'szpahi']);
  E.play(s, 'osztrak', 3, 3);
  const before = s.players[0].score, i = s.pending.options.findIndex(o => o && o.id === 'csehorszag'), o = s.pending.options[i];
  assert(!s.pending.options.some(q => q && q.id === 'matyas'));               // ő már mellette van
  E.choose(s, i);
  assert(!s.board['7,1']); assert.equal(s.board[E.key(o.x, o.y)].id, 'csehorszag');
  assert.equal(s.players[0].score, before + o.p.total); assert(o.p.total >= value('csehorszag') + value('osztrak') + 3);
});
test('szultán: mindenki új lapot kap; Corvina: visszavétel a dobópakliból; Kolozsvár: megnézés', () => {
  const s = setup({ '2,3': 'janicsar' }, ['szultan', 'varna'], { hands: [['szpahi']] });
  E.play(s, 'szultan', 3, 3);
  assert(s.players.every(p => !p.hand.includes('varna') && !p.hand.includes('szpahi')));
  const t = setup({ '2,3': 'matyas' }, ['corvina', 'varna']);
  t.discard = ['e1444']; t.draw = t.draw.filter(id => id !== 'e1444');
  E.play(t, 'corvina', 3, 3); assert.deepEqual(t.pending.options, ['e1444', null]);
  E.choose(t, 'e1444'); assert.deepEqual(t.players[0].hand, ['varna']); assert.deepEqual(t.players[0].aside, ['e1444']);
  const u = duel('kolozsvar', { '2,3': 'matyas' }, [3, 3], 'szpahi');
  assert.deepEqual([u.pending.step, u.pending.seen], ['look', 'szpahi']); E.choose(u, true); assert.equal(u.current, 1);
});
test('1456 és Oszmán Birodalom: pont az érintett lapokért', () => {
  const s = setup({ '2,3': 'hunyadi_janos', '2,2': 'szekervar' }, ['e1456', 'varna']);
  assert.equal(E.preview(s, 'e1456', 3, 3).power, 1);                         // csak Hunyadi János érinti
  E.play(s, 'e1456', 3, 3); assert(!s.players[0].shield);                    // pajzs már nincs
  const t = setup({ '2,3': 'szultan', '2,2': 'szpahi' }, ['oszman', 'varna']);
  assert.equal(E.preview(t, 'oszman', 3, 3).power, 2);                        // a szpáhi sarokkal érint (oszmán négyes)
});

// ---------- XXI. század ----------
use('xxiszazad');
const lowestEv = s => [...s.log].reverse().find(e => e.type === 'lowest');
test('közvetett demokrácia: a legnagyobb lap gazdája dönt a legkisebb lap gazdájáról', () => {
  const s = setup({ '2,3': 'parlament' }, ['kozvetett', 'euro'], { hands: [['e2004'], ['medgyessy'], ['brusszel']] });
  E.play(s, 'kozvetett', 3, 3);
  assert.deepEqual([s.pending.step, s.pending.who, s.pending.target, E.actor(s)], ['decide', 0, 1, 0]);
  assert.equal(E.botChoose(s), 'out');
  E.choose(s, 'out');
  assert(s.players[1].out); assert.deepEqual([lowestEv(s).by, lowestEv(s).result], [0, 'out']);
  const t = setup({ '2,3': 'parlament' }, ['kozvetett', 'medgyessy'], { hands: [['e2004'], ['euro'], ['brusszel']] });
  E.play(t, 'kozvetett', 3, 3);
  assert.deepEqual([t.pending.who, E.actor(t)], [2, 2]);                     // nem a soron lévő játékos dönt
  E.choose(t, 'skip');
  assert(!t.players[1].out); assert.deepEqual([lowestEv(t).by, lowestEv(t).result], [2, 'skip']);
  assert(t.log.some(e => e.type === 'skipped' && e.player === 1));
});
test('közvetett demokrácia: holtverseny a legnagyobb lapon csak kimaradás, a legkisebben senki; pajzs és két játékos', () => {
  const s = setup({ '2,3': 'parlament' }, ['kozvetett', 'medgyessy'], { hands: [['e2004'], ['euro'], ['schengen']] });
  E.play(s, 'kozvetett', 3, 3);
  assert.notEqual(s.phase, 'choose'); assert(!s.players[1].out); assert(lowestEv(s).even); assert.equal(lowestEv(s).result, 'skip');
  const t = setup({ '2,3': 'parlament' }, ['kozvetett', 'euro'], { hands: [['e2004'], ['bizottsag'], ['brusszel']] });
  E.play(t, 'kozvetett', 3, 3);
  assert.notEqual(t.phase, 'choose'); assert.equal(lowestEv(t).target, undefined); assert(t.players.every(p => !p.out && !p.skip));
  const u = setup({ '2,3': 'parlament' }, ['kozvetett', 'euro'], { hands: [['e2004'], ['medgyessy'], ['brusszel']] });
  u.players[1].shield = { counter: false, card: 'e1999' };
  E.play(u, 'kozvetett', 3, 3);
  assert.notEqual(u.phase, 'choose'); assert.equal(lowestEv(u).result, 'shield'); assert(!u.players[1].shield);
  const v = setup({ '2,3': 'parlament' }, ['kozvetett', 'euro'], { hands: [['e2004']], players: 2 });
  E.play(v, 'kozvetett', 3, 3);
  assert.notEqual(v.phase, 'choose'); assert(!v.players[1].out); assert.equal(lowestEv(v).result, 'skip');   // ketten nincs kiesés
});
test('közvetlen demokrácia: mindenki szavaz, szavazategyenlőségnél csak kimarad', () => {
  const s = setup({ '2,3': 'e1999' }, ['kozvetlen', 'euro'], { hands: [['e2004'], ['medgyessy'], ['brusszel']] });
  E.play(s, 'kozvetlen', 3, 3);
  assert.deepEqual([s.pending.step, s.pending.voters, s.pending.target], ['vote', [0, 1, 2, 3], 1]);
  const who = [];
  for (const v of ['out', 'skip', 'skip', 'out']) { who.push(E.actor(s)); E.choose(s, v); }
  assert.deepEqual(who, [0, 1, 2, 3]);
  assert(!s.players[1].out); assert.equal(lowestEv(s).result, 'skip'); assert.equal(lowestEv(s).votes.length, 4);
  const t = setup({ '2,3': 'e1999' }, ['kozvetlen', 'euro'], { hands: [['e2004'], ['medgyessy'], ['brusszel']] });
  E.play(t, 'kozvetlen', 3, 3);
  const bot = [];
  while (t.phase === 'choose') { bot.push(E.botChoose(t)); E.choose(t, bot[bot.length - 1]); }
  assert.deepEqual(bot, ['out', 'skip', 'out', 'out']);                      // a gép csak a saját kiesése ellen szavaz
  assert(t.players[1].out); assert.equal(lowestEv(t).result, 'out');
});

label = '';
console.log(`\n${n} teszt rendben`);
