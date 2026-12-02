// Ellenőrzés: node tools/test.js
const assert = require('assert');
const deck = require('../data/gorogorszag.js');
const E = require('../js/engine.js');
const byId = Object.fromEntries(deck.cards.map(c => [c.id, c]));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  ' + name); };

const partners = id => deck.cards.filter(c => c.id !== id && E.match(byId[id], c).length).map(c => c.id).sort();

test('23 lap, egyedi azonosítók, 0-3 közötti értékek', () => {
  assert.equal(deck.cards.length, 23);
  assert.equal(Object.keys(byId).length, 23);
  deck.cards.forEach(c => assert(c.value >= 0 && c.value <= 3, c.id));
});

test('az értékek a képletből jönnek: kapcsolatok száma, kultúra -1, négy kivétel', () => {
  const fix = { periklesz: 2, kleiszthenesz: 1, herodotosz: 1, falanx: -1 };
  deck.cards.forEach(c => {
    const d = partners(c.id).length, base = d <= 4 ? 3 : d <= 6 ? 2 : d <= 9 ? 1 : 0;
    assert.equal(c.value, base - (c.cat === 'kultúra' ? 1 : 0) + (fix[c.id] || 0), c.id);
  });
});

test('Athén a megadott lapokhoz illeszkedik (+ népgyűlés, cserépszavazás)', () => {
  const given = ['ev490', 'ev508', 'ev5sz', 'akropolisz', 'periklesz', 'kleiszthenesz', 'varosallam', 'polisz',
    'arisztokracia', 'demosz', 'demokracia', 'sztrategosz'];
  assert.deepEqual(partners('athen'), [...given, 'nepgyules', 'cserepszavazas'].sort());
});

test('Nagy Sándor pontosan a megadott lapokhoz illeszkedik', () => {
  assert.deepEqual(partners('nagy_sandor'), ['alexandria', 'arisztotelesz', 'falanx', 'hellenizmus']);
});

test('minden illeszkedő párhoz van mondat, és nincs felesleges mondat', () => {
  const pairs = new Set();
  deck.cards.forEach((a, i) => deck.cards.slice(i + 1).forEach(b => {
    if (E.match(a, b).length) pairs.add([a.id, b.id].sort().join('|'));
  }));
  const missing = [...pairs].filter(k => !deck.links[k]);
  const extra = Object.keys(deck.links).filter(k => !pairs.has(k));
  assert.deepEqual({ missing, extra }, { missing: [], extra: [] });
  console.log('    kapcsolatok száma: ' + pairs.size);
});

const setup = (board, hand, extra = {}) => {
  const s = E.createGame({ deck, players: 'ABCD'.split('').map(x => ({ name: x })), seed: 1, ...extra });
  s.board = {};
  for (const [k, id] of Object.entries(board)) s.board[k] = { id, by: 0 };
  s.players[0].hand = hand;
  return s;
};

test('pontozás: saját érték + érintett lapok; új csoport csak saját érték', () => {
  const s = setup({ '2,2': 'athen', '3,2': 'periklesz' }, ['demokracia', 'ev508']);
  assert.equal(E.preview(s, 'ev508', 2, 3).total, 2);          // 2 + 0 (Athén)
  assert.equal(E.preview(s, 'demokracia', 3, 3).total, 2);     // 0 + 2 (Periklész)
  assert.equal(E.preview(s, 'ev508', 3, 3).ok, false);         // Periklész - 508 nem illeszkedik
  assert.equal(E.preview(s, 'ev508', 7, 2).total, 2);          // külön csoport
});

test('kultúra: a csoport kultúra lapjainak négyzete', () => {
  const s = setup({ '2,2': 'platon', '3,2': 'filozofia', '4,2': 'periklesz' }, ['arisztotelesz', 'ev5sz']);
  const p = E.preview(s, 'arisztotelesz', 3, 1);
  assert.equal(p.culture, 9);
  assert.equal(p.total, 2 + 0 + 9);
});

test('társadalom: pár, három negyed, teljes kör, sarok-illesztés, kis bónusz', () => {
  const s = setup({ '2,2': 'polisz' }, ['demosz', 'varosallam']);
  assert.equal(E.preview(s, 'demosz', 3, 2).structure, 2);
  assert.equal(E.preview(s, 'demosz', 3, 3).structure, 2);     // csak a sarkuk ér össze
  assert.equal(E.preview(s, 'demosz', 3, 3).links[0].corner, true);
  s.board['3,3'] = { id: 'demosz' };
  const q = E.preview(s, 'varosallam', 3, 2);
  assert.equal(q.structure, 3); assert.equal(q.attach, 1);
  s.board['3,2'] = { id: 'varosallam' };
  const full = E.preview(s, 'demokracia', 2, 3);
  assert.equal(full.structure, 8); assert.equal(full.attach, 1);
  s.board['2,3'] = { id: 'demokracia' };
  assert.equal(E.preview(s, 'platon', 2, 1).attach, 2);
});

const duel = (hand, card = 'nagy_sandor', board = { '2,2': 'alexandria' }, at = [3, 2]) => {
  const s = setup(board, [card, 'athen']);
  s.players[1].hand = hand;
  E.play(s, card, ...at);
  assert.equal(s.phase, 'target');
  E.chooseTarget(s, 1);
  return s;
};
test('Nagy Sándor: különbség >1 kiesés, =1 kimaradás, 0 kivédve', () => {
  const last = s => s.log.filter(e => e.type === 'effect').pop().result;
  assert.equal(last(duel(['polisz', 'demokracia'])), 'out');
  assert.equal(last(duel(['polisz', 'periklesz'])), 'skip');
  assert.equal(last(duel(['ev490', 'demokracia'])), 'held');
});
test('a kimaradó játékos csak lapot húz', () => {
  const s = duel(['polisz', 'periklesz']);
  assert.equal(s.current, 2);
  assert.equal(s.players[1].skip, false);
  assert.equal(s.log.filter(e => e.type === 'skipped').length, 1);
});
test('sztratégosz: minden érintett hadi lap +1 erő', () => {
  const s = setup({ '2,2': 'falanx', '4,2': 'ev490' }, ['sztrategosz', 'athen']);
  E.play(s, 'sztrategosz', 3, 2);
  assert.equal(s.pending.power, 4);
});
test('cserépszavazás: lapot veszít, majd csak visszahúz', () => {
  const s = setup({ '2,2': 'demokracia' }, ['cserepszavazas', 'athen']);
  E.play(s, 'cserepszavazas', 3, 2);
  E.chooseTarget(s, 1);
  const ev = s.log.find(e => e.result === 'exile');
  assert(ev.dropped); assert.equal(s.draw[0], ev.dropped);
  assert.equal(s.current, 2); assert.equal(s.players[1].hand.length, 2);
});
test('hatás csak csoporthoz kapcsolva lép életbe', () => {
  const s = setup({ '2,2': 'alexandria' }, ['nagy_sandor', 'athen']);
  E.play(s, 'nagy_sandor', 7, 2);
  assert.equal(s.phase, 'play'); assert.equal(s.current, 1);
});
test('a pajzs egy hatást kivéd', () => {
  const s = setup({ '2,2': 'alexandria' }, ['nagy_sandor', 'athen']);
  s.players[1].hand = ['polisz', 'demokracia']; s.players[1].shield = true;
  E.play(s, 'nagy_sandor', 3, 2); E.chooseTarget(s, 1);
  assert.equal(s.players[1].out, false); assert.equal(s.players[1].shield, false);
});
test('Periklész: azonnal még egy lap', () => {
  const s = setup({ '2,2': 'demokracia' }, ['periklesz', 'athen']);
  E.play(s, 'periklesz', 3, 2);
  assert.equal(s.current, 0); assert.equal(s.players[0].hand.length, 2);
});
test('vizsga mód: rossz illesztés -1 pont, a lap kézben marad', () => {
  const s = setup({ '2,2': 'alexandria' }, ['athen', 'platon'], { exam: true });
  assert.equal(E.play(s, 'athen', 3, 2).ok, false);
  assert.equal(s.players[0].score, -1); assert.equal(s.players[0].hand.length, 2);
});

test('300 gépi parti végigfut, és egyetlen lap sem vész el vagy duplázódik', () => {
  for (let g = 0; g < 300; g++) {
    const s = E.createGame({ deck, rounds: 2, seed: g, players: Array.from({ length: 4 + g % 3 }, (_, i) => ({ name: 'G' + i, bot: true })) });
    for (let t = 0; s.phase !== 'over'; t++) {
      assert(t < 400, 'végtelen parti, seed ' + g);
      if (s.phase === 'roundover') { E.startRound(s); continue; }
      if (s.phase === 'target') E.chooseTarget(s, E.botTarget(s));
      else { const m = E.botMove(s); assert(E.play(s, m.cardId, m.x, m.y).ok); }
      const gone = s.log.slice(s.log.map(e => e.type).lastIndexOf('round')).filter(e => e.type === 'stuck').length;
      const all = [...Object.values(s.board).map(b => b.id), ...s.draw, ...s.players.flatMap(p => p.hand)];
      assert.equal(new Set(all).size, all.length); assert.equal(all.length + gone, 23);
      s.players.forEach(p => assert(p.hand.length <= 2));
    }
  }
});

console.log(`\n${n} teszt rendben`);
