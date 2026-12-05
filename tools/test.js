// Ellenőrzés: node tools/test.js
const assert = require('assert'), fs = require('fs'), path = require('path');
const E = require('../js/engine.js'), Essay = require('../js/essay.js');
const DECKS = Object.fromEntries(['gorogorszag', 'anjouk', 'hunyadiak'].map(id => [id, require(`../data/${id}.js`)]));
let n = 0, label = '';
const test = (name, fn) => { try { fn(); } catch (e) { console.log(`HIBA ${label}${name}`); throw e; } n++; console.log(`ok  ${label}${name}`); };
const partners = (deck, a) => deck.cards.filter(c => c !== a && E.match(a, c).length).map(c => c.id).sort();
const keyPairs = deck => deck.cards.flatMap((a, i) => deck.cards.slice(i + 1).filter(b => E.match(a, b).some(m => m.key)).map(b => [a.id, b.id].sort().join('|'))).sort();

// ---------- Minden pakli ----------
const SIZE = { gorogorszag: [22, 63, 17], anjouk: [26, 69, 19], hunyadiak: [26, 73, 19] };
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
        const gone = s.log.slice(s.log.map(e => e.type).lastIndexOf('round')).filter(e => e.type === 'stuck').length;
        const looking = s.phase === 'choose' && ['keep', 'order'].includes(s.pending.step) ? [...s.pending.options, ...s.pending.picked] : [];
        const all = [...Object.values(s.board).map(b => b.id), ...s.draw, ...looking, ...s.players.flatMap(p => p.hand)];
        assert.equal(new Set(all).size, all.length, 'seed ' + g); assert.equal(all.length + gone, cards, 'seed ' + g);
        s.players.forEach(p => {
          assert(p.hand.length <= 2);
          // Aki nincs soron, annak egy lapja van; kettő csak akkor marad, ha egy képesség adta.
          if (p.out) assert.equal(p.hand.length, 0);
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
  s.draw = rest;
  return s;
};
const last = s => [...s.log].reverse().find(e => e.result);
const value = id => byId[id].value;
const withValue = (v, not = () => false, skip = []) => deck.cards.find(c => c.value === v && !not(c) && !skip.includes(c.id)).id;

// ---------- Görögország: pontozás és alapszabályok ----------
use('gorogorszag');
test('az értékek a képletből jönnek: kapcsolatok száma, kultúra -1, három kivétel', () => {
  const fix = { periklesz: 1, herodotosz: 1, falanx: -1 };
  deck.cards.forEach(c => {
    const d = partners(deck, c).length, base = d <= 4 ? 3 : d <= 6 ? 2 : d <= 9 ? 1 : 0;
    assert.equal(c.value, base - (c.cat === 'kultúra' ? 1 : 0) + (fix[c.id] || 0), c.id);
  });
});
test('Athén és Nagy Sándor a megadott lapokhoz illeszkedik', () => {
  assert.deepEqual(partners(deck, byId.athen), ['ev490', 'ev508', 'ev5sz', 'akropolisz', 'periklesz', 'kleiszthenesz', 'polisz',
    'arisztokracia', 'demosz', 'demokracia', 'sztrategosz', 'nepgyules', 'cserepszavazas'].sort());
  assert.deepEqual(partners(deck, byId.nagy_sandor), ['alexandria', 'arisztotelesz', 'falanx', 'hellenizmus']);
});
test('a kért szétválasztások: Filozófia és Kleiszthenész', () => {
  for (const [a, b] of [['filozofia', 'periklesz'], ['filozofia', 'akropolisz'], ['filozofia', 'polisz'], ['kleiszthenesz', 'periklesz']])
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
test('pontozás: saját érték + érintett lapok; új csoport csak saját érték', () => {
  const s = setup({ '2,2': 'athen', '3,2': 'periklesz' }, ['demokracia', 'ev508']);
  assert.equal(E.preview(s, 'ev508', 2, 3).total, 2);
  assert.equal(E.preview(s, 'demokracia', 3, 3).total, 3);
  assert.equal(E.preview(s, 'ev508', 3, 3).ok, false);
  assert.equal(E.preview(s, 'ev508', 7, 2).total, 2);
});
test('kultúra: +1 a csoport minden kultúra lapjáért, a távoliakért is', () => {
  const s = setup({ '2,2': 'platon', '3,2': 'filozofia', '4,2': 'alexandria' }, ['arisztotelesz', 'hellenizmus']);
  const p = E.preview(s, 'arisztotelesz', 3, 1);
  assert.equal(p.culture, 3); assert.equal(p.total, 2 + 1 + 3 + 3);
  assert.equal(E.preview(s, 'hellenizmus', 5, 2).culture, 3);
});
test('Athén: +1 minden hozzá illő lapért, amely csak közvetve kapcsolódik', () => {
  const s = setup({ '2,2': 'periklesz', '3,2': 'nepgyules', '4,2': 'demosz', '2,3': 'herodotosz', '8,5': 'ev490' }, ['athen', 'polisz']);
  const p = E.preview(s, 'athen', 1, 2);
  assert.equal(p.touched, 2); assert.equal(p.hub, 2); assert.equal(p.total, 4);
  assert.equal(E.preview(s, 'athen', 7, 1).hub, 0);
});
test('társadalom: két negyed +1, három +2, teljes kör +5; sarokkal is illeszthető', () => {
  const s = setup({ '2,2': 'polisz' }, ['demosz', 'arisztokracia']);
  assert.equal(E.preview(s, 'demosz', 3, 2).structure, 1);
  assert.equal(E.preview(s, 'demosz', 3, 3).structure, 1);
  assert.equal(E.preview(s, 'demosz', 3, 3).links[0].corner, true);
  s.board['3,3'] = { id: 'demosz' };
  assert.equal(E.preview(s, 'arisztokracia', 3, 2).structure, 2);
  s.board['3,2'] = { id: 'arisztokracia' };
  assert.equal(E.preview(s, 'demokracia', 2, 3).structure, 5);
});
test('kézben: mindenkinek egy lap, a soron lévőnek kettő', () => {
  const s = E.createGame({ deck, players: 'ABCD'.split('').map(x => ({ name: x })), seed: 3 });
  assert.deepEqual(s.players.map(p => p.hand.length), [2, 1, 1, 1]);
  const a = s.players[0].hand[0];
  E.play(s, a, 4, 3);
  assert.deepEqual(s.players.map(p => p.hand.length), [1, 2, 1, 1]);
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
  assert.equal(last(duel('nagy_sandor', alex, [3, 2], 'demosz')).result, 'out');
  const s = duel('nagy_sandor', alex, [3, 2], 'polisz');
  assert.equal(last(s).result, 'skip');
  assert.equal(s.current, 2); assert.equal(s.players[1].skip, false);       // a kimaradó köre már el is telt
  assert.deepEqual(s.players[1].hand, ['polisz']);                           // nem húzott
  assert.equal(last(duel('nagy_sandor', alex, [3, 2], 'ev490')).result, 'held');
});
test('két játékosnál kiesés helyett kimaradás jár', () => {
  const s = duel('nagy_sandor', alex, [3, 2], 'demosz', { players: 2 });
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
test('képesség csak csoporthoz kapcsolva lép életbe; a pajzs egy hatást kivéd', () => {
  const s = setup(alex, ['nagy_sandor', 'athen']);
  E.play(s, 'nagy_sandor', 7, 2);
  assert.equal(s.phase, 'play'); assert.equal(s.current, 1);
  const t = setup(alex, ['nagy_sandor', 'athen'], { hands: [['demosz']] });
  t.players[1].shield = { counter: false };
  E.play(t, 'nagy_sandor', 3, 2); E.choose(t, 1);
  assert.equal(last(t).result, 'shield'); assert.equal(t.players[1].shield, null); assert.equal(t.players[1].out, false);
});
test('Periklész: húzás, és azonnal még egy lap', () => {
  const s = setup({ '2,2': 'demokracia' }, ['periklesz', 'athen']);
  E.play(s, 'periklesz', 3, 2);
  assert.equal(s.current, 0); assert.equal(s.players[0].hand.length, 2);
});
test('vizsga mód: rossz illesztés -1 pont, a lap kézben marad', () => {
  const s = setup(alex, ['athen', 'platon'], { exam: true });
  assert.equal(E.play(s, 'athen', 3, 2).ok, false);
  assert.equal(s.players[0].score, -1); assert.equal(s.players[0].hand.length, 2);
});

// ---------- Anjouk ----------
use('anjouk');
test('gazdaság: kétszeres érték a nyolc szomszédból, sarkon kapcsolat nélkül is', () => {
  // A kapuadó I. Károlyhoz ér; a bányaváros csak a sarkánál van.
  const s = setup({ '3,2': 'karoly', '4,3': 'banyavaros' }, ['kapuado', 'regale']);
  const p = E.preview(s, 'kapuado', 3, 3);
  assert.equal(p.ok, false);                                                  // a bányaváros oldalával is érintkezne
  s.board = { '3,2': { id: 'karoly' }, '4,2': { id: 'banyavaros' } };
  const q = E.preview(s, 'kapuado', 3, 3);
  assert.equal(q.power, 2 * value('banyavaros'));
  assert.equal(q.total, value('kapuado') + value('karoly') + 3 + 2 * value('banyavaros'));
  s.board = { '3,2': { id: 'mezovaros' } };
  assert.equal(E.preview(s, 'kapuado', 3, 3).power, value('mezovaros'));      // az érintett lap egyszer már számított
  assert.equal(E.preview(s, 'kapuado', 8, 3).power, 0);
});
test('regálé: királyok és a Szent Korona lapok', () => {
  const s = setup({ '3,2': 'karoly', '4,2': 'szent_korona', '2,2': 'lajos' }, ['regale', 'kilenced']);
  assert.equal(E.preview(s, 'regale', 3, 3).power, value('karoly') + 2 * value('szent_korona') + 2 * value('lajos'));
});
test('kilenced: nemesség, nemesi jogok, bandérium; aranyforint: bármely legfeljebb 4 lap', () => {
  const s = setup({ '3,2': 'nemesseg', '2,2': 'nemesi_jogok', '4,2': 'banderium' }, ['kilenced', 'aranyforint']);
  assert.equal(E.preview(s, 'kilenced', 3, 3).power, value('nemesseg') + 2 * value('nemesi_jogok') + 2 * value('banderium'));
  const ids = ['e1301', 'karoly', 'e1335', 'e1308', 'vegvar', 'e1396'], at = ['2,2', '3,2', '4,2', '2,4', '4,4', '9,5'];
  const t = setup(Object.fromEntries(ids.map((id, i) => [at[i], id])), ['aranyforint', 'kilenced']);
  assert.equal(E.preview(t, 'aranyforint', 3, 3).power, [2 * value('e1301'), 2 * value('e1335'), 2 * value('e1308'), 2 * value('vegvar')].reduce((a, b) => a + b));
});
test('I. Károly, Szent Korona, Szent Korona-tan, Visegrád, Képes Krónika pontjai', () => {
  let s = setup({ '2,3': 'aranyforint', '4,3': 'kapuado' }, ['karoly', 'e1301']);
  assert.equal(E.preview(s, 'karoly', 3, 3).power, 4);
  s = setup({ '2,3': 'karoly', '4,3': 'zsigmond' }, ['szent_korona', 'e1301']);
  assert.equal(E.preview(s, 'szent_korona', 3, 3).power, 6);
  s = setup({ '2,3': 'karoly', '3,3': 'szent_korona' }, ['korona_tan', 'e1301']);
  assert.equal(E.preview(s, 'korona_tan', 4, 3).power, 3);                    // magát is számolva
  s = setup({ '2,3': 'karoly', '2,2': 'lajos' }, ['visegrad', 'kepes_kronika']);
  assert.equal(E.preview(s, 'visegrad', 3, 3).power, 2);
  s = setup({ '2,3': 'karoly', '2,4': 'e1308' }, ['visegrad', 'kepes_kronika']);
  assert.equal(E.preview(s, 'kepes_kronika', 3, 3).power, 1);
});
test('perszonálunió: egy király az asztalról kézbe; a következő körben nincs húzás', () => {
  const s = setup({ '2,3': 'lajos' }, ['perszonalunio', 'e1301']);
  E.play(s, 'perszonalunio', 3, 3);
  assert.deepEqual(s.pending.options, ['lajos', null]);
  E.choose(s, 'lajos');
  assert.deepEqual(s.players[0].hand, ['e1301', 'lajos']); assert(!s.board['2,3']);
});
test('végvár: védettség a következő saját körig; 1335: a szövetségesnek is', () => {
  const s = setup({ '2,3': 'zsigmond' }, ['vegvar', 'e1301']);
  E.play(s, 'vegvar', 3, 3);
  assert.equal(s.players[0].immune, 0); assert.equal(s.current, 1);
  const t = setup({ '2,3': 'karoly' }, ['e1335', 'e1301']);
  E.play(t, 'e1335', 3, 3); E.choose(t, 2);
  assert.deepEqual(t.players.map(p => p.immune), [0, null, 0, null]);
  for (let i = 0; i < 3; i++) E.play(t, t.players[t.current].hand[0], 8, 2 * i);  // új csoportok
  assert.equal(t.current, 0); assert.deepEqual(t.players.map(p => p.immune), [null, null, null, null]);
});
test('1301: a legkisebb értékű lap kiesik, holtversenynél senki', () => {
  const s = setup({ '2,3': 'karoly' }, ['e1301', 'e1308'], { hands: [['e1351'], ['lajos'], ['vegvar']] });
  E.play(s, 'e1301', 3, 3);
  assert.deepEqual(s.players.map(p => p.out), [false, false, true, false]);
  const t = setup({ '2,3': 'karoly' }, ['e1301', 'e1308'], { hands: [['e1351'], ['lajos'], ['nemesseg']] });
  E.play(t, 'e1301', 3, 3);
  assert(t.players.every(p => !p.out));
});
test('1308: három lapból egyet kézbe, a többi a választott sorrendben vissza', () => {
  const s = setup({ '2,3': 'karoly' }, ['e1308', 'e1301']);
  const top = s.draw.slice(-3).reverse();
  E.play(s, 'e1308', 3, 3);
  assert.deepEqual(s.pending.options, top);
  E.choose(s, top[1]); E.choose(s, top[2]);
  assert(s.players[0].hand.includes(top[1]));
  assert.deepEqual([s.players[1].hand[1], s.draw.at(-1)], [top[2], top[0]]);  // a következő játékos már felhúzta a felsőt
});
test('1351: nem politikai lap mellől a pakli aljára kerül', () => {
  const s = setup({}, ['vegvar', 'banyavaros'], { hands: [['e1351']] });
  s.draw = [...s.draw.filter(id => id !== 'mezovaros' && id !== 'e1308'), 'e1308', 'mezovaros'];
  E.play(s, 'vegvar', 3, 3);
  assert.deepEqual(s.players[1].hand, ['mezovaros', 'e1308']); assert.equal(s.draw[0], 'e1351');
  const t = setup({}, ['vegvar', 'banyavaros'], { hands: [['e1351']] });
  t.draw = [...t.draw.filter(id => id !== 'e1308'), 'e1308'];
  E.play(t, 'vegvar', 3, 3);
  assert.deepEqual(t.players[1].hand, ['e1351', 'e1308']);
});
test('1396: ha nem győz, ő marad ki; bandérium: +1 minden érintett királyért és nemességért', () => {
  const s = duel('e1396', { '2,3': 'zsigmond' }, [3, 3], 'e1308');
  assert.equal(last(s).result, 'held'); assert.equal(s.players[0].skip, true);
  const t = setup({ '2,3': 'karoly', '4,3': 'nemesseg' }, ['banderium', 'e1301']);
  E.play(t, 'banderium', 3, 3); assert.equal(t.pending.power, 3);
});
test('Nikápoly: csak hadi lapra hat; Lengyelország: megnézés és csere', () => {
  const s = duel('nikapoly', { '2,3': 'zsigmond' }, [3, 3], 'vegvar');
  assert.equal(last(s).dropped, 'vegvar'); assert.equal(s.current, 2);
  assert.equal(last(duel('nikapoly', { '2,3': 'zsigmond' }, [3, 3], 'e1308')).result, 'missed');
  const t = duel('lengyelorszag', { '2,3': 'lajos' }, [3, 3], 'vegvar');
  assert.equal(t.pending.step, 'swap'); assert.equal(t.pending.seen, 'vegvar');
  const mine = t.players[0].hand[0];
  E.choose(t, true);
  assert.deepEqual([t.players[0].hand, t.players[1].hand[0]], [['vegvar'], mine]);
});

// ---------- Hunyadiak ----------
use('hunyadiak');
test('Visegrád: Corvina, Mátyás, 1458–90; Corvina és Kolozsvár új kapcsolatai', () => {
  assert.deepEqual(partners(deck, byId.visegrad), ['corvina', 'e1458', 'matyas']);
  assert(partners(deck, byId.corvina).includes('oszman'));
  assert(partners(deck, byId.kolozsvar).includes('fustpenz') && partners(deck, byId.kolozsvar).includes('kenyermezo'));
});
test('hadiadó: hadi lapok kétszer; füstpénz: helyszínek kétszer', () => {
  const s = setup({ '3,2': 'fekete_sereg', '2,2': 'szekervar', '4,2': 'csehorszag' }, ['hadiado', 'fustpenz']);
  assert.equal(E.preview(s, 'hadiado', 3, 3).power, value('fekete_sereg') + 2 * value('szekervar'));
  assert.equal(E.preview(s, 'fustpenz', 3, 3).power, 2 * value('csehorszag'));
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
  assert.equal(t.players[1].shield, null); assert.equal(last(t).broke, true); assert.equal(last(t).result, 'skip');
});
test('szpáhi: győzelemnél elveszi a lapot', () => {
  const s = duel('szpahi', { '2,3': 'szultan' }, [3, 3], 'hunyadi_janos');
  assert.equal(last(s).result, 'stolen'); assert(s.players[0].hand.includes('hunyadi_janos'));
  assert.equal(s.players[0].hand.length, 2); assert.equal(s.players[1].hand.length, 2);  // ő húzott helyette, és most ő jön
});
test('zsoldos: pontért vehető erő', () => {
  const s = setup({ '2,3': 'fekete_sereg' }, ['zsoldos', 'varna'], { hands: [['hunyadi_janos']] });
  s.players[0].score = 20;
  E.play(s, 'zsoldos', 3, 3);
  const before = s.players[0].score;
  assert.deepEqual(s.pending.options, [0, 1, 2]);
  E.choose(s, 2); assert.equal(s.pending.power, 3); assert.equal(before - s.players[0].score, 2 * E.RULES.hirePrice);
  E.choose(s, 1); assert.equal(last(s).result, 'out');
  const t = setup({ '2,3': 'fekete_sereg' }, ['zsoldos', 'varna']);
  t.players[0].score = -20; E.play(t, 'zsoldos', 3, 3); assert.equal(t.pending.step, 'target');
});
test('1443–44: győzelem után még egy ellenfél 1-es erővel', () => {
  const s = setup({ '2,3': 'szekervar' }, ['e1443', 'varna'], { hands: [['matyas'], ['hunyadi_janos'], ['e1444']] });
  byId.matyas && E.play(s, 'e1443', 3, 3);
  E.choose(s, 2);                                                             // 2 - 1 = 1: győzelem
  assert.equal(last(s).result, 'skip');
  assert.deepEqual([s.pending.options, s.pending.power, s.pending.second], [[1, 3], 1, true]);
  E.choose(s, 3); assert.equal(last(s).result, 'held'); assert.equal(s.phase, 'play');
});
test('1444: csak uralkodóra hat; Várna: a kisebb lap esik ki, akár a sajátod', () => {
  assert.equal(last(duel('e1444', { '2,3': 'varna' }, [3, 3], 'kormanyzo')).result, 'out');
  assert.equal(last(duel('e1444', { '2,3': 'varna' }, [3, 3], 'szpahi')).result, 'missed');
  const s = setup({ '2,3': 'e1444' }, ['varna', 'hunyadi_janos'], { hands: [['szpahi']] });
  E.play(s, 'varna', 3, 3); E.choose(s, 1);
  assert.equal(last(s).loser, 0); assert.equal(s.players[0].out, true); assert.equal(s.current, 1);
});
test('Mátyás: egy érintett lap képessége újra; a pontot érő képesség is', () => {
  const s = setup({ '2,3': 'csehorszag', '3,2': 'fustpenz', '4,1': 'varna' }, ['matyas', 'szpahi']);
  const p = E.preview(s, 'matyas', 3, 3); assert(p.ok);
  E.play(s, 'matyas', 3, 3);
  assert.deepEqual(s.pending.options.slice().sort(), ['csehorszag', 'fustpenz']);
  E.choose(s, 'fustpenz');
  const pts = s.log.find(e => e.type === 'reuse').pts;
  assert.equal(pts, 2 * value('varna') + 2 * value('csehorszag'));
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
test('szultán: mindenki új lapot kap; Corvina: három lap sorba rakva; Kolozsvár: megnézés', () => {
  const s = setup({ '2,3': 'janicsar' }, ['szultan', 'varna'], { hands: [['szpahi']] });
  E.play(s, 'szultan', 3, 3);
  assert(s.players.every(p => !p.hand.includes('varna') && !p.hand.includes('szpahi')));
  const t = setup({ '2,3': 'matyas' }, ['corvina', 'varna']), top = t.draw.slice(-3).reverse();
  E.play(t, 'corvina', 3, 3); E.choose(t, top[2]); E.choose(t, top[0]);
  assert.deepEqual([t.players[1].hand[1], t.draw.at(-1), t.draw.at(-2)], [top[2], top[0], top[1]]);
  const u = duel('kolozsvar', { '2,3': 'matyas' }, [3, 3], 'szpahi');
  assert.deepEqual([u.pending.step, u.pending.seen], ['look', 'szpahi']); E.choose(u, true); assert.equal(u.current, 1);
});
test('1456 és Oszmán Birodalom: pont a csoport lapjaiért', () => {
  const s = setup({ '2,3': 'hunyadi_janos', '2,2': 'szekervar' }, ['e1456', 'varna']);
  assert.equal(E.preview(s, 'e1456', 3, 3).power, 3);                         // Hunyadi János, szekérvár és maga
  E.play(s, 'e1456', 3, 3); assert(s.players[0].shield);
  const t = setup({ '2,3': 'szultan', '2,2': 'szpahi' }, ['oszman', 'varna']);
  assert.equal(E.preview(t, 'oszman', 3, 3).power, 3);
});

label = '';
console.log(`\n${n} teszt rendben`);
