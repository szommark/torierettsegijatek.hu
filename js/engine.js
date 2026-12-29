/*
 * Játékszabályok - felület nélkül. Böngészőben window.Engine, Node alatt require().
 * A hangolható számok mind a RULES objektumban vannak.
 */
(function (root) {
  const RULES = {
    // Egy lap van kézben; a soron lévő játékos a köre elején húz egy másodikat.
    handSize: 1,
    turnHand: 2,
    cols: 10,
    rows: 6,
    minPlayers: 2,
    maxPlayers: 4,
    // Kiemelt pár: ha a "+" és a "3" félkör összeér.
    pairBonus: 3,
    // Négyes: csak a teljes kör ér pontot (a lerakott lap egyik sarkában mind a négy negyedkör összeér).
    structureBonus: { 4: 5 },
    // Azonos kategória: buborék nélkül is lerakható a lap egy azonos kategóriájú lap mellé (oldallal).
    // Ha a lap oldallal érint egy vagy több azonos kategóriájú lapot, amelyhez nem illeszkedik, összesen ennyi pont jár érte
    // (egyszer, a szomszédok számától és értékétől függetlenül). Csak kategória miatt lerakva: saját érték + ennyi, képesség nélkül.
    catPlace: true,
    sameCat: 1,
    // Elég egy buborékos illeszkedés: a lap mellett lehetnek nem illő lapok is (false = minden érintkező oldalnak illenie kell).
    fitOne: true,
    // Párbaj: ekkora különbségtől kiesés, illetve kimaradás.
    duelOut: 2,
    duelSkip: 1,
    // Zsoldos: ennyi pontba kerül +1 erő, és legfeljebb ennyit lehet venni.
    hirePrice: 3,
    hireMax: 2,
    // Vizsga mód: levonás rossz illesztésért.
    wrongPenalty: 1,
    // A pakli fő lapja (deck.main) minden forduló elején középen kint van, így kevesebb lapot kell eldobni.
    // Ez az alapbeállítás; egy partiban a createGame({ mainFirst }) felülírja (a kezdőképernyőn ki-be kapcsolható).
    mainFirst: true,
    // Egyenlő osztás: ha a pakli lapjainak száma nem osztható a játékosok számával, a maradék a forduló elején
    // képpel lefelé félrekerül, és nem játszik. Így mindenki ugyanannyi lapot rak le (a képességek ezt még módosíthatják).
    evenDeal: true
  };

  const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const DIAGS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const key = (x, y) => x + ',' + y;

  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Hányadik helyen (-2..2) van a buborék a lap adott oldalán? E/W: fentről le, N/S: balról jobbra. */
  const slotOn = (t, side) => (t.star ? t.slot * t.sign * (side === 'E' || side === 'S' ? 1 : -1) : t.slot);

  /**
   * Mely buborékok állnak össze teljes körré, ha b az a jobb oldalára (vagy alá) kerül?
   * Az eredmény ugyanaz a másik két irányban is (lásd tools/test.js).
   */
  function match(a, b) {
    const out = [];
    for (const ta of a.tokens) for (const tb of b.tokens) {
      if (ta.thread !== tb.thread) continue;
      if (ta.corner && tb.corner) out.push({ thread: ta.thread, conn: ta.id, corner: true });
      else if (!ta.corner && !tb.corner && slotOn(ta, 'E') === slotOn(tb, 'W')) out.push({ thread: ta.thread, conn: ta.id, slot: slotOn(ta, 'E'),
        key: !!(ta.mark && tb.mark && ta.mark !== tb.mark) });
    }
    return out;
  }

  const linkText = (deck, a, b) => deck.links[[a, b].sort().join('|')] || '';

  function shuffle(arr, rand) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /** manualDraw: az ember játékosok maguk húznak a pakliból (phase 'draw', majd drawCard); a gépi játékosok azonnal húznak.
   *  mainTop (ha a fő lap nincs középen): az osztás után a fő lap a pakli felső lapjai közé kerül, annyi lap közé, ahány
   *  játékos van, így valaki az első körben felhúzza. */
  function createGame({ deck, players, rounds = 1, seed = Date.now(), exam = false, mainFirst = RULES.mainFirst, mainTop = false, manualDraw = false }) {
    const s = {
      deck, exam, rounds, round: 0, rand: rng(seed), mainFirst: !!(mainFirst && deck.main), mainTop: !(mainFirst && deck.main) && !!(mainTop && deck.main), manualDraw,
      byId: Object.fromEntries(deck.cards.map(c => [c.id, c])),
      players: players.map((p, i) => ({ id: i, name: p.name, bot: !!p.bot, score: 0 })),
      log: [], starter: -1, discard: []
    };
    startRound(s);
    return s;
  }

  function startRound(s) {
    s.round++;
    s.board = {};
    s.draw = shuffle(s.deck.cards.map(c => c.id), s.rand);
    s.discard = [];
    if (s.mainFirst) {
      s.draw = s.draw.filter(id => id !== s.deck.main);
      s.board[key(Math.floor((RULES.cols - 1) / 2), Math.floor((RULES.rows - 1) / 2))] = { id: s.deck.main, by: null };
    }
    // Egyenlő osztás: a maradék a pakli aljáról (a húzás a tetejéről megy) képpel lefelé a dobópakli alá kerül (s.under).
    // Ezeket senki sem nézi meg, és a dobópakliból választó képességek sem látják; csak a véletlen húzás (fortune) érheti el.
    // A fő lap (ha a pakliban van) sosem kerül oda.
    const rest = RULES.evenDeal ? s.draw.length % s.players.length : 0;
    const left = s.draw.filter(id => id !== s.deck.main).slice(0, rest);
    s.draw = s.draw.filter(id => !left.includes(id));
    s.under = left;
    s.starter = (s.starter + 1) % s.players.length;
    for (const p of s.players) Object.assign(p, { hand: [], aside: [], skip: false, out: false, shield: null, immune: null, nodraw: false, burn: false });
    if (s.mainTop) s.draw = s.draw.filter(id => id !== s.deck.main);       // az osztásban még nem lehet senkinél
    for (const p of s.players) draw(s, p, RULES.handSize);
    if (s.mainTop) s.draw.splice(s.draw.length - Math.floor(s.rand() * s.players.length), 0, s.deck.main);   // a felső lapok közé (a húzás a végéről megy)
    s.current = s.starter;
    s.extra = false;
    s.pending = null;
    s.log.push({ type: 'round', round: s.round, aside: left.length });
    drawForTurn(s, s.players[s.current]);
    if (s.phase === 'draw') return;
    s.phase = 'play';
    fixStuck(s);
  }

  /** Húzás, amíg n lap nincs a kézben. */
  function draw(s, p, n) {
    while (p.hand.length < n && s.draw.length) p.hand.push(s.draw.pop());
  }

  /** A kör eleji húzás. A félretett lap (visszavétel, elvett lap) húzás helyett kerül a kézbe, így a körén kívül
   *  mindenkinek legfeljebb egy lapja van. Az "alone" lap (1351) csak a megadott fajta lappal maradhat kézben.
   *  nodraw: a "még egy lap" képesség után a következő körében nem húz (ha van lapja). */
  function drawForTurn(s, p, force) {
    if (p.aside && p.aside.length) p.hand.push(...p.aside.splice(0));
    // burn (Szent Korona-tan): a félretett király mellé húzott lap rögtön a dobópakliba kerül, a király marad a kézben.
    if (p.burn) {
      p.burn = false;
      if (s.draw.length) { const id = s.draw.pop(); s.discard.push(id); s.log.push({ type: 'burn', player: p.id, card: id }); }
    }
    if (p.nodraw && !force) {
      const by = p.nodraw; p.nodraw = false;
      if (p.hand.length) { s.log.push({ type: 'nodraw', player: p.id, card: by }); return; }
    }
    // Kézi húzás: az ember játékos maga veszi fel a lapot a pakliból (drawCard).
    if (s.manualDraw && !p.bot && p.hand.length < RULES.turnHand && s.draw.length) { s.phase = 'draw'; return; }
    drawUp(s, p);
  }

  function drawUp(s, p) {
    draw(s, p, RULES.turnHand);
    for (;;) {
      const i = p.hand.findIndex(id => s.byId[id].keepWith);
      if (i < 0 || p.hand.length < 2 || !s.draw.length || is(s.byId[p.hand[1 - i]], s.byId[p.hand[i]].keepWith)) return;
      const [id] = p.hand.splice(i, 1);
      p.hand.push(s.draw.pop());
      s.draw.unshift(id);
      s.log.push({ type: 'dropped', player: p.id, card: id });
    }
  }

  /** Kézi húzás: a soron lévő ember játékos felveszi a lapot a pakliból, utána kijátszik. */
  function drawCard(s) {
    if (s.phase !== 'draw') throw new Error('Most nem lehet húzni.');
    drawUp(s, s.players[s.current]);
    s.phase = 'play';
    fixStuck(s);
  }

  /** A játékos lapja a pakli aljára kerül, és helyette húz. */
  function replaceCard(s, p, id) {
    p.hand.splice(p.hand.indexOf(id), 1);
    s.draw.unshift(id);
    draw(s, p, RULES.handSize);
  }

  const inside = (x, y) => x >= 0 && y >= 0 && x < RULES.cols && y < RULES.rows;
  /** A négyes színe: a sarkokban negyedkörök vannak; az azonos színűek sarokkal is összeérhetnek. */
  const quadOf = c => (c.tokens.find(t => t.corner) || {}).thread || null;
  const sameQuad = (a, b) => !!quadOf(a) && quadOf(a) === quadOf(b);
  /** Illik-e a lapra valamelyik címke? Címke lehet a kategória, a típus és a lap "tags" listája; '*' = bármi. */
  const is = (c, list) => list === '*' || list.some(t => t === c.cat || t === c.type || (c.tags || []).includes(t));
  const powerOf = (s, id) => s.deck.effects[s.byId[id].effect] || null;

  /**
   * Szabályos-e a lerakás? Ha legalább egy szomszédhoz buborékkal illeszkedik, mellette lehetnek nem illő lapok is.
   * Buborék nélkül csak azonos kategóriájú lapok mellé kerülhet, és akkor minden szomszédja ilyen kell legyen.
   * Ha van már lap az asztalon, legalább egyhez kapcsolódnia kell (buborékkal vagy azonos kategóriával).
   * byCat: buborék nélkül, csak az azonos kategória miatt kerül le (ilyenkor nincs képesség és bónusz).
   */
  function check(s, cardId, x, y) {
    if (!inside(x, y) || s.board[key(x, y)]) return { ok: false, links: [], bad: [], cats: [] };
    const c = s.byId[cardId], links = [], bad = [], cats = [];
    for (const [dx, dy] of SIDES) {
      const n = s.board[key(x + dx, y + dy)];
      if (!n) continue;
      const m = match(c, s.byId[n.id]);
      if (m.length) links.push({ id: n.id, x: x + dx, y: y + dy, via: m[0], key: m.some(k => k.key), corner: false });
      else if (RULES.catPlace && s.byId[n.id].cat === c.cat) cats.push(n.id);
      else bad.push(n.id);
    }
    // Egy négyes lapjai a sarkuknál is kapcsolódnak egymáshoz.
    if (quadOf(c)) for (const [dx, dy] of DIAGS) {
      const n = s.board[key(x + dx, y + dy)];
      if (n && sameQuad(c, s.byId[n.id])) links.push({ id: n.id, x: x + dx, y: y + dy, via: { thread: quadOf(c), conn: quadOf(c), corner: true }, key: false, corner: true });
    }
    const alone = !links.length && !cats.length && Object.keys(s.board).length > 0;
    // Ha legalább egy szomszédhoz buborékkal illeszkedik, a nem illő szomszédok nem akadályozzák (pontot nem adnak).
    // Csak azonos kategória miatt (buborék nélkül) viszont minden szomszédnak azonos kategóriájúnak kell lennie.
    return { ok: !alone && ((RULES.fitOne && links.length > 0) || bad.length === 0), links, bad, cats, alone, byCat: !links.length && cats.length > 0 };
  }

  /** Az (x,y) lappal összefüggő csoport mezői. */
  function group(s, board, x, y) {
    const seen = new Set([key(x, y)]), stack = [[x, y]], cells = [];
    while (stack.length) {
      const [cx, cy] = stack.pop();
      const c = s.byId[board[key(cx, cy)].id];
      cells.push({ x: cx, y: cy, id: c.id });
      const go = (nx, ny, diag) => {
        const k = key(nx, ny), n = board[k];
        if (!n || seen.has(k)) return;
        if (diag && !sameQuad(c, s.byId[n.id])) return;
        seen.add(k); stack.push([nx, ny]);
      };
      SIDES.forEach(([dx, dy]) => go(cx + dx, cy + dy, false));
      DIAGS.forEach(([dx, dy]) => go(cx + dx, cy + dy, true));
    }
    return cells;
  }

  /** Összefüggő-e az asztal (oldallal vagy a négyes sarkával érintkező lapok)? */
  function connected(s, board) {
    const keys = Object.keys(board);
    if (keys.length < 2) return true;
    const [x0, y0] = keys[0].split(',').map(Number);
    return group(s, board, x0, y0).length === keys.length;
  }

  /** Az asztal lapjai melletti üres mezők. */
  function near(board) {
    const out = {};
    for (const k of Object.keys(board)) {
      const [x, y] = k.split(',').map(Number);
      for (const [dx, dy] of SIDES) { const q = key(x + dx, y + dy); if (inside(x + dx, y + dy) && !board[q]) out[q] = true; }
    }
    return out;
  }

  /** Az (x,y) lappal oldalról összefüggő, azonos kategóriájú lapok mezői. */
  function catArea(s, board, x, y) {
    const cat = s.byId[board[key(x, y)].id].cat, seen = new Set([key(x, y)]), stack = [[x, y]];
    while (stack.length) {
      const [cx, cy] = stack.pop();
      for (const [dx, dy] of SIDES) {
        const k = key(cx + dx, cy + dy), n = board[k];
        if (n && !seen.has(k) && s.byId[n.id].cat === cat) { seen.add(k); stack.push([cx + dx, cy + dy]); }
      }
    }
    return seen.size;
  }

  /** A lerakott lap sarkaiban legfeljebb hány azonos színű negyedkör találkozik (1-4). */
  function cornerLevel(s, board, x, y) {
    const q = quadOf(s.byId[board[key(x, y)].id]);
    if (!q) return 0;
    let best = 0;
    for (const [px, py] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      let n = 0;
      for (const [cx, cy] of [[px - 1, py - 1], [px, py - 1], [px - 1, py], [px, py]]) {
        const b = board[key(x + cx, y + cy)];
        if (b && quadOf(s.byId[b.id]) === q) n++;
      }
      best = Math.max(best, n);
    }
    return best;
  }

  /** A lap különleges képességéből járó pont az (x,y) helyen. Csak a lerakott laphoz kapcsolódó lapok számítanak. */
  function powerPoints(s, board, id, x, y, links) {
    const fx = powerOf(s, id);
    if (!fx || !fx.bonus || !links.length) return 0;
    let sum = 0;
    for (const b of fx.bonus) {
      if (b.double) {
        // Az érintett lapok értéke még egyszer számít (a legnagyobbak, legfeljebb max darab).
        const gain = links.filter(l => is(s.byId[l.id], b.double)).map(l => s.byId[l.id].value);
        sum += gain.sort((p, q) => q - p).slice(0, b.max || 8).reduce((a, v) => a + v, 0);
      } else {
        const ids = links.map(l => l.id);
        sum += b.n * ids.filter(i => is(s.byId[i], b.of)).length;
      }
    }
    return sum;
  }

  /** A teljes négyesek az asztalon: minden 2x2 blokk, amelynek mind a 4 lapja ugyanabból a négyesből van ("négyes@bal felső mező").
   *  Egy négyesnek több lapja is lehet (Anjouk: 8), ezért egy négyesből több blokk is összeállhat. */
  function fullQuads(s, board) {
    const out = new Set();
    for (const k of Object.keys(board)) {
      const q = quadOf(s.byId[board[k].id]);
      if (!q) continue;
      const [x, y] = k.split(',').map(Number);
      if ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([dx, dy]) => { const b = board[key(x + dx, y + dy)]; return b && quadOf(s.byId[b.id]) === q; })) out.add(q + '@' + k);
    }
    return out;
  }

  /** A pakli kiemelt párjai ("a|b"), paklinként egyszer kiszámolva. */
  const KEY_PAIRS = new WeakMap();
  function isKeyPair(s, a, b) {
    let set = KEY_PAIRS.get(s.deck);
    if (!set) {
      set = new Set();
      const cs = s.deck.cards;
      for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) if (match(cs[i], cs[j]).some(m => m.key)) set.add(cs[i].id + '|' + cs[j].id).add(cs[j].id + '|' + cs[i].id);
      KEY_PAIRS.set(s.deck, set);
    }
    return set.has(a + '|' + b);
  }

  /** Az asztalon oldallal szomszédos kiemelt párok ("a|b"); cells megadásakor csak azok, amelyekben e mezők egyike részt vesz. */
  function keyPairs(s, board, cells) {
    const out = new Set();
    for (const k of cells || Object.keys(board)) {
      const c = board[k]; if (!c) continue;
      const [x, y] = k.split(',').map(Number);
      for (const [dx, dy] of cells ? SIDES : [[1, 0], [0, 1]]) {
        const n = board[key(x + dx, y + dy)];
        if (n && isKeyPair(s, c.id, n.id)) out.add([c.id, n.id].sort().join('|'));
      }
    }
    return out;
  }

  /** A teljes négyes-blokkok, amelyek a megadott mezők valamelyikét tartalmazzák ("négyes@bal felső mező"). */
  function quadsAround(s, board, cells) {
    const out = new Set();
    for (const k of cells) {
      const [x, y] = k.split(',').map(Number);
      for (const [ox, oy] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) {
        const tl = board[key(x + ox, y + oy)], q = tl && quadOf(s.byId[tl.id]);
        if (q && [[1, 0], [0, 1], [1, 1]].every(([dx, dy]) => { const b = board[key(x + ox + dx, y + oy + dy)]; return b && quadOf(s.byId[b.id]) === q; })) out.add(q + '@' + key(x + ox, y + oy));
      }
    }
    return out;
  }

  /** Áthelyezés vagy csere pontja: csak az új kiemelt párok és az újonnan összeálló teljes négyesek számítanak.
   *  Csak a megváltozott mezők (cells) körül kell nézni: máshol az asztal ugyanaz előtte és utána. */
  function shiftPoints(s, before, after, cells) {
    const pb = keyPairs(s, before, cells), qb = quadsAround(s, before, cells);
    let pairs = 0, quads = 0;
    for (const p of keyPairs(s, after, cells)) if (!pb.has(p)) pairs++;
    for (const q of quadsAround(s, after, cells)) if (!qb.has(q)) quads++;
    return { pairs, quads, pts: RULES.pairBonus * pairs + (RULES.structureBonus[4] || 0) * quads };
  }

  /** Áthelyezéskor ennyi pont jár az áthelyezett lapért (fx.score szerint). */
  function moveScore(fx, p) {
    if (fx.score === 'quad') return { ...p, total: p.structure };
    if (fx.score === 'own') return { ...p, total: p.own };
    if (fx.score === 'half') return { ...p, total: Math.floor(p.total / 2) };
    return p;
  }

  /** Mennyit érne a lerakás? Nem változtatja meg az állást. */
  function preview(s, cardId, x, y) {
    const chk = check(s, cardId, x, y);
    if (!chk.ok) return { ...chk, total: 0 };
    const c = s.byId[cardId];
    const board = { ...s.board, [key(x, y)]: { id: cardId } };
    // Azonos kategóriájú, de nem illeszkedő szomszéd(ok): összesen +sameCat, a szomszédok értéke nem számít.
    const same = chk.cats.length ? RULES.sameCat : 0;
    if (chk.byCat) return { ...chk, own: c.value, touched: 0, pair: 0, structure: 0, power: 0, level: 0, area: 0, same, total: c.value + same };
    const touched = chk.links.reduce((a, l) => a + s.byId[l.id].value, 0);
    const level = cornerLevel(s, board, x, y);
    const pair = RULES.pairBonus * chk.links.filter(l => l.key).length;
    const structure = RULES.structureBonus[level] || 0;
    const power = powerPoints(s, board, cardId, x, y, chk.links);
    return {
      ...chk, own: c.value, touched, pair, structure, power, level, area: 0, same,
      total: c.value + touched + pair + structure + power + same
    };
  }

  /**
   * Szabad kirakás pontozása, a játék szabályaival. cells: [{ id, x, y }] a lerakás sorrendjében.
   * mode 'order': minden lap a már előtte kint lévő lapokkal kap pontot (mint a játékban);
   * mode 'last': minden lap úgy, mintha utolsóként került volna a helyére (az összes többi kint van).
   * A szabálytalan lap (nem illik, vagy nem kapcsolódik semmihez) 0 pontot kap, de kint marad.
   */
  function scoreLayout(deck, cells, mode = 'order') {
    const byId = Object.fromEntries(deck.cards.map(c => [c.id, c]));
    const all = Object.fromEntries(cells.map(c => [key(c.x, c.y), { id: c.id }]));
    const rows = cells.map((c, i) => {
      const board = {};
      if (mode === 'last') Object.assign(board, all);
      else cells.slice(0, i).forEach(o => { board[key(o.x, o.y)] = { id: o.id }; });
      delete board[key(c.x, c.y)];
      return { ...c, p: preview({ deck, byId, board }, c.id, c.x, c.y) };
    });
    return { rows, total: rows.reduce((a, r) => a + r.p.total, 0) };
  }

  function legalMoves(s, cardId) {
    const out = [];
    for (let y = 0; y < RULES.rows; y++) for (let x = 0; x < RULES.cols; x++) {
      const p = preview(s, cardId, x, y);
      if (p.ok) out.push({ cardId, x, y, p });
    }
    return out;
  }

  const active = s => s.players.filter(p => !p.out);
  const rivals = s => active(s).filter(p => p.id !== s.current);

  /** Lap kijátszása. Rossz illesztésnél vizsga módban levonás jár, és a játékos újra próbálkozhat. */
  function play(s, cardId, x, y) {
    if (s.phase !== 'play') throw new Error('Most nem lehet lapot kijátszani.');
    const me = s.players[s.current];
    const i = me.hand.indexOf(cardId);
    if (i < 0) throw new Error('Ez a lap nincs a kezedben.');
    const p = preview(s, cardId, x, y);
    if (!p.ok) {
      if (s.exam && p.bad.length) {
        me.score -= RULES.wrongPenalty;
        s.log.push({ type: 'wrong', player: me.id, card: cardId, bad: p.bad });
      }
      return { ok: false, bad: p.bad };
    }
    me.hand.splice(i, 1);
    s.board[key(x, y)] = { id: cardId, by: me.id };
    me.score += p.total;
    s.log.push({ type: 'play', player: me.id, card: cardId, x, y, p });
    if (p.links.length) usePower(s, cardId, x, y);
    else endTurn(s);
    return { ok: true, p };
  }

  /** Az asztalon lévő lap szabályos szomszédai. */
  function linksAt(s, x, y) {
    const { id } = s.board[key(x, y)], board = { ...s.board };
    delete board[key(x, y)];
    return check({ ...s, board }, id, x, y).links;
  }

  const ask = (s, step, options, more) => { s.phase = 'choose'; s.pending = { ...s.pending, ...more, step, options }; };

  /** Az (x,y) helyen lévő lap képességének végrehajtása a soron lévő játékos javára. */
  function usePower(s, id, x, y) {
    const me = s.players[s.current], fx = powerOf(s, id);
    s.pending = null;
    if (!fx || !fx.kind) return endTurn(s);
    const links = linksAt(s, x, y), touching = list => links.filter(l => is(s.byId[l.id], list)).length;
    const note = (type, more) => { s.log.push({ type, player: me.id, card: id, effect: s.byId[id].effect, ...more }); };
    s.pending = { card: id, effect: s.byId[id].effect, x, y };
    const done = () => endTurn(s);
    const foes = rivals(s).filter(q => q.immune == null);

    switch (fx.kind) {
      case 'shield':
        me.shield = { counter: !!fx.counter, card: id };
        note('shield', { counter: !!fx.counter }); return done();
      case 'immune':
        me.immune = me.id; note('immune'); return done();
      case 'extra':
        s.extra = true; if (fx.nodraw) me.nodraw = id;              // a lap, amely miatt a következő körben nem húz
        note('extra'); return done();
      case 'pass': {
        const ring = active(s).filter(q => q.hand.length && q.immune == null);
        const given = ring.map(q => q.hand.splice(Math.floor(s.rand() * q.hand.length), 1)[0]);
        ring.forEach((q, i) => q.hand.push(given[(i - 1 + ring.length) % ring.length]));
        note('pass'); return done();
      }
      case 'refresh': {
        const all = active(s).filter(q => q.immune == null);
        const counts = all.map(q => q.hand.length);
        all.forEach(q => q.hand.splice(0).forEach(c => s.draw.unshift(c)));
        all.forEach((q, i) => draw(s, q, counts[i]));
        note('refresh'); return done();
      }
      case 'lowest': {
        const shown = active(s).filter(q => q.hand.length && q.immune == null).map(q => ({ p: q.id, card: best(s, q), v: s.byId[best(s, q)].value }));
        const min = Math.min(...shown.map(q => q.v)), low = shown.filter(q => q.v === min);
        const ev = { shown };
        // spare: ha a legkisebb lap ilyen (I. Károly), a gazdája kiesés helyett csak kimarad.
        const spare = c => (fx.spare || []).includes(c);
        if (shown.length > 1 && low.length === 1) {
          const t = s.players[low[0].p]; ev.target = t.id;
          // decide: kiesés vagy kimaradás egy játékos döntése. 'top' (közvetett demokrácia): a legnagyobb lap gazdája dönt,
          // ha a legnagyobb lapon holtverseny van, csak kimarad; 'vote' (közvetlen demokrácia): a fordulóban maradt játékosok
          // szavaznak, szavazategyenlőségnél csak kimarad. Pajzsnál vagy két játékosnál nincs mit eldönteni.
          if (fx.decide && !t.shield && active(s).length > 2) {
            if (fx.decide === 'top') {
              const max = Math.max(...shown.map(q => q.v)), top = shown.filter(q => q.v === max);
              if (top.length === 1) return ask(s, 'decide', ['out', 'skip'], { target: t.id, who: top[0].p, ev });
              t.skip = true; ev.result = 'skip'; ev.even = true;
              note('lowest', ev); return done();
            }
            const n = s.players.length, voters = active(s).map(q => q.id).sort((a, b) => (a - s.current + n) % n - (b - s.current + n) % n);
            return ask(s, 'vote', ['out', 'skip'], { target: t.id, who: voters[0], voters, votes: [], ev });
          }
          hit(s, t, ev, () => (spare(low[0].card) ? (t.skip = true, ev.result = 'skip', ev.spared = low[0].card) : knock(s, t, ev)));
        }
        note('lowest', ev); return done();
      }
      case 'fortune': {
        // Véletlen lap a dobópakliból, az alatta képpel lefelé fekvő lapokat is beleértve: az értéke pont, a lap visszakerül
        // a helyére, és a (képpel felfelé lévő) dobópakli összekeveredik.
        const pool = s.discard.concat(s.under || []);
        if (!pool.length) { note('fortune', { drew: null, pts: 0 }); return done(); }
        const got = pool[Math.floor(s.rand() * pool.length)], pts = s.byId[got].value;
        me.score += pts; shuffle(s.discard, s.rand);
        note('fortune', { drew: got, pts }); return done();
      }
      case 'top': {
        const cards = s.draw.splice(-3).reverse();          // az első a pakli teteje
        if (!cards.length) return done();
        return ask(s, fx.keep ? 'keep' : 'order', cards, { picked: [], keep: null });
      }
      case 'salvage': {
        const ids = s.discard.filter(i => is(s.byId[i], fx.of || '*'));
        return ids.length ? ask(s, 'salvage', [...ids, null]) : done();
      }
      case 'take': {
        // Csak olyan lap vehető fel, amely nélkül az asztal egyben marad.
        // notMain: a fő lap nem vehető el (csak kutatási változat, a paklik nem használják).
        const ids = Object.entries(s.board).filter(([k, b]) => is(s.byId[b.id], fx.of) && !(fx.notMain && b.id === s.deck.main) && connected(s, Object.fromEntries(Object.entries(s.board).filter(([q]) => q !== k)))).map(([, b]) => b.id);
        return ids.length ? ask(s, 'take', [...ids, null]) : done();
      }
      case 'reuse': {
        const ids = links.filter(l => is(s.byId[l.id], fx.of)).map(l => l.id)
          .filter(i => powerOf(s, i) && powerOf(s, i).kind !== 'reuse');
        return ids.length ? ask(s, 'reuse', [...new Set(ids)]) : done();
      }
      case 'move': {
        // Egy kint lévő lap új helyre kerül, és újra pontot ér a játékosnak. Alapból e lap mellé, és ehhez illeszkednie kell;
        // anywhere: bárhová, ahol legalább egy laphoz illeszkedik. fitAny: e lap mellé, de elég az új helyén bármelyik szomszédjához
        // illeszkednie (nem kell ehhez a laphoz). of: csak ilyen lap mozdítható. Az asztal egy csoport marad.
        // score: 'quad' = csak a négyes bónusza (ha az új helyén teljes négyes áll össze), 'half' = a pontok fele, 'own' = a saját értéke;
        // alapból a lerakás összes pontja.
        const opts = [];
        for (const k of Object.keys(s.board)) {
          const [cx, cy] = k.split(',').map(Number), cid = s.board[k].id;
          if (cid === id || (fx.of && !is(s.byId[cid], fx.of))) continue;
          if (!fx.anywhere && Math.abs(cx - x) + Math.abs(cy - y) === 1) continue;
          const board = { ...s.board }; delete board[k];
          if (!connected(s, board)) continue;
          const spots = fx.anywhere ? Object.keys(near(board)).map(q => q.split(',').map(Number)) : SIDES.map(([dx, dy]) => [x + dx, y + dy]);
          for (const [nx, ny] of spots) {
            if (nx === cx && ny === cy) continue;
            const p = preview({ ...s, board }, cid, nx, ny);
            if (p.ok && p.links.length && (fx.anywhere || fx.fitAny || p.links.some(l => l.id === id))) opts.push({ id: cid, from: k, x: nx, y: ny, p: moveScore(fx, p) });
          }
        }
        opts.sort((a, b) => b.p.total - a.p.total);
        return opts.length ? ask(s, 'move', [...opts, null]) : done();
      }
      case 'shift': {
        // Áthelyezés vagy csere, a játékos választ. Bármely kint lévő lap (a most lerakott kivételével) új helyre kerülhet, ahol legalább
        // egy laphoz illik, és az asztal egy csoport marad; vagy két kint lévő lap helyet cserél, ha mindkettő illik az új helyén.
        // Pont csak az így létrejövő új kiemelt párokért és teljes négyesekért jár (shiftPoints). A pontot előbb számoljuk (olcsó):
        // a gépi játékos csak pontot érő lépést választ, ezért neki a pont nélküli lépések szabályosságát nem kell vizsgálni.
        const opts = [], cells = Object.keys(s.board).filter(k => s.board[k].id !== id), needAll = !me.bot;
        for (const k of cells) {
          const cid = s.board[k].id, board = { ...s.board }; delete board[k];
          let ok = null;                                                   // az asztal egyben marad-e (lustán, egyszer)
          for (const q of Object.keys(near(board))) {
            if (q === k) continue;
            const sp = shiftPoints(s, s.board, { ...board, [q]: s.board[k] }, [k, q]);
            if (!needAll && !sp.pts) continue;
            if (ok === null) ok = connected(s, board);
            if (!ok) break;
            const [nx, ny] = q.split(',').map(Number), p = preview({ ...s, board }, cid, nx, ny);
            if (!p.ok || !p.links.length) continue;
            opts.push({ type: 'move', id: cid, from: k, to: q, near: p.links.map(l => l.id), ...sp });
          }
        }
        for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) {
          const [ka, kb] = [cells[i], cells[j]], a = s.board[ka], b = s.board[kb], after = { ...s.board, [ka]: b, [kb]: a };
          const sp = shiftPoints(s, s.board, after, [ka, kb]);
          if (!needAll && !sp.pts) continue;
          const fits = (card, at) => { const board = { ...after }; delete board[at]; const [tx, ty] = at.split(',').map(Number), p = preview({ ...s, board }, card.id, tx, ty); return p.ok && p.links.length > 0; };
          if (!fits(a, kb) || !fits(b, ka)) continue;
          opts.push({ type: 'swap', a: a.id, b: b.id, ka, kb, ...sp });
        }
        opts.sort((p, q) => q.pts - p.pts);
        return opts.length ? ask(s, 'shift', [...opts, null]) : done();
      }
      case 'exchange': {
        // Két kint lévő (of szerinti) lap helyet cserél; mindkettőnek illenie kell az új helyén legalább egy laphoz.
        // Pont csak az így újonnan összeálló teljes négyesekért jár.
        const cells = Object.keys(s.board).filter(k => s.board[k].id !== id && (!fx.of || is(s.byId[s.board[k].id], fx.of)));
        const before = fullQuads(s, s.board), opts = [];
        for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) {
          const [ka, kb] = [cells[i], cells[j]], a = s.board[ka], b = s.board[kb];
          const fits = (card, from, to, other) => {
            const board = { ...s.board, [from]: other }; delete board[to];
            const [tx, ty] = to.split(',').map(Number), p = preview({ ...s, board }, card.id, tx, ty);
            return p.ok && p.links.length > 0;
          };
          if (!fits(a, ka, kb, b) || !fits(b, kb, ka, a)) continue;
          const after = fullQuads(s, { ...s.board, [ka]: b, [kb]: a });
          const pts = (RULES.structureBonus[4] || 0) * [...after].filter(q => !before.has(q)).length;
          opts.push({ a: a.id, b: b.id, ka, kb, pts });
        }
        opts.sort((p, q) => q.pts - p.pts);
        return opts.length ? ask(s, 'exchange', [...opts, null]) : done();
      }
      case 'ally':
        return rivals(s).length ? ask(s, 'target', rivals(s).map(q => q.id)) : done();
    }

    // Innentől mindegyik képességnek célpontja van.
    let options = foes;
    if (fx.leader) options = foes.filter(q => q.score === Math.max(...foes.map(r => r.score)));
    if (fx.kind === 'swap') options = me.hand.length ? foes.filter(q => q.hand.length) : [];
    if (fx.kind === 'look' || fx.kind === 'lookswap') options = foes.filter(q => q.hand.length);
    if (fx.kind === 'clash' && !me.hand.length) options = [];
    if (!options.length) return done();
    const power = fx.power == null ? undefined
      : fx.power + (fx.plus ? fx.plus.n * touching(fx.plus.of) : 0) + (fx.near && touching(fx.near.of) ? fx.near.n : 0);
    const ids = options.map(q => q.id);
    if (fx.hire && me.score >= RULES.hirePrice) {
      const max = Math.min(RULES.hireMax, Math.floor(me.score / RULES.hirePrice));
      return ask(s, 'hire', Array.from({ length: max + 1 }, (_, i) => i), { power, targets: ids });
    }
    ask(s, 'target', ids, { power });
  }

  const best = (s, p) => p.hand.slice().sort((a, b) => s.byId[b].value - s.byId[a].value)[0] || null;

  /** Pajzs: kivédi a hatást; a szekérvár a támadót is kihagyatja. */
  function hit(s, t, ev, fn, ignoreShield) {
    if (t.shield && !ignoreShield) {
      ev.result = 'shield';
      if (t.shield.counter && t.id !== s.current) { s.players[s.current].skip = true; ev.counter = true; }
      t.shield = null;
      return;
    }
    if (ignoreShield && t.shield) { t.shield = null; ev.broke = true; }
    fn();
  }

  /** Kiesés. Ha már csak ketten játszanak, helyette kimaradás jár, különben véget érne a forduló. */
  function knock(s, t, ev) {
    if (active(s).length > 2) {
      t.out = true; t.burn = false; ev.result = 'out';
      s.players.forEach(q => { if (q.immune === t.id) q.immune = null; });
      // A kiesett játékos lapjai a pakli aljára kerülnek, így minden fogalom sorra kerülhet.
      shuffle([...t.hand.splice(0), ...t.aside.splice(0)], s.rand).forEach(id => s.draw.unshift(id));
    } else { t.skip = true; ev.result = 'skip'; }
  }

  /** Védekező érték párbajban: a lap értéke, kivéve ha a képessége mást ír (defend, pl. Nagy Sándor 0). */
  const guard = (s, id) => { const fx = powerOf(s, id); return fx && fx.defend != null ? fx.defend : s.byId[id].value; };

  function duel(s, t, fx, ev) {
    const me = s.players[s.current], shown = t.hand.slice().sort((a, b) => guard(s, b) - guard(s, a))[0] || null, c = shown && s.byId[shown];
    if (fx.vs && c && is(c, fx.vs.of)) ev.power += fx.vs.n;
    Object.assign(ev, { shown, def: c ? guard(s, shown) : 0 });
    const diff = ev.power - ev.def;
    if (fx.auto && c && is(c, fx.auto)) { ev.auto = true; knock(s, t, ev); return true; }
    if (diff < RULES.duelSkip) {
      ev.result = 'held';
      if (fx.risk) { me.skip = true; ev.self = true; }
      return false;
    }
    if (fx.steal) {
      if (!c) { ev.result = 'held'; return false; }
      t.hand.splice(t.hand.indexOf(shown), 1); me.aside.push(shown); draw(s, t, RULES.handSize);
      ev.result = 'stolen';
    } else if (diff >= RULES.duelOut) knock(s, t, ev);
    else { t.skip = true; ev.result = 'skip'; }
    return true;
  }

  /** Döntés a függőben lévő képességről. v: a s.pending.options egyik eleme (áthelyezésnél az indexe). */
  function choose(s, v) {
    if (s.phase !== 'choose') throw new Error('Most nincs miről dönteni.');
    const pd = s.pending, me = s.players[s.current], fx = s.deck.effects[pd.effect];
    if (['move', 'exchange', 'shift'].includes(pd.step) ? !(v === null || pd.options[v]) : !pd.options.includes(v)) throw new Error('Érvénytelen választás.');
    const ev = { player: me.id, card: pd.card, effect: pd.effect };
    const done = () => { s.pending = null; endTurn(s); };

    // Kiesés vagy kimaradás: nem a soron lévő, hanem a pd.who játékos dönt, illetve szavaz.
    if (pd.step === 'decide' || pd.step === 'vote') {
      const t = s.players[pd.target], e = { ...pd.ev };
      if (pd.step === 'vote') {
        const votes = [...pd.votes, { p: pd.who, v }];
        if (votes.length < pd.voters.length) return ask(s, 'vote', pd.options, { votes, who: pd.voters[votes.length] });
        const out = votes.filter(q => q.v === 'out').length;
        e.votes = votes; v = out > votes.length - out ? 'out' : 'skip';
      } else e.by = pd.who;
      if (v === 'out') knock(s, t, e); else { t.skip = true; e.result = 'skip'; }
      s.log.push({ type: 'lowest', ...ev, ...e });
      return done();
    }

    if (pd.step === 'hire') {
      me.score -= v * RULES.hirePrice;
      if (v) s.log.push({ ...ev, type: 'hire', n: v, cost: v * RULES.hirePrice });
      return ask(s, 'target', pd.targets, { power: pd.power + v });
    }
    if (pd.step === 'keep') {
      me.aside.push(v);
      return finishOrder(pd.options.filter(i => i !== v), []);
    }
    if (pd.step === 'order') return finishOrder(pd.options.filter(i => i !== v), [...pd.picked, v]);
    if (pd.step === 'discard') {
      me.hand.splice(me.hand.indexOf(v), 1);
      s.discard.push(v);
      s.log.push({ type: 'discard', player: me.id, card: v });
      return done();
    }
    if (pd.step === 'salvage') {
      if (v) {
        s.discard.splice(s.discard.indexOf(v), 1);
        me.aside.push(v);
        if (fx.burn) me.burn = true;   // burn (Perszonálunió): a következő húzott lap a dobópakliba kerül
        s.log.push({ ...ev, type: 'salvage', took: v });
      }
      return done();
    }
    if (pd.step === 'take') {
      if (v) {
        delete s.board[Object.keys(s.board).find(k => s.board[k].id === v)];
        // drop: a kézben maradt lap a dobópakliba kerül, a felvett király a helyére.
        const dropped = fx.drop ? me.hand.splice(0) : [];
        dropped.forEach(id => s.discard.push(id));
        // aside: a lap félrekerül a következő körre; burn: akkor a húzott lap a dobópakliba megy.
        if (fx.aside) { me.aside.push(v); if (fx.burn) me.burn = true; } else me.hand.push(v);
        s.log.push({ ...ev, type: 'take', took: v, dropped, aside: !!fx.aside });
      }
      return done();
    }
    if (pd.step === 'reuse') {
      const [x, y] = Object.keys(s.board).find(k => s.board[k].id === v).split(',').map(Number);
      const pts = powerPoints(s, s.board, v, x, y, linksAt(s, x, y));
      me.score += pts;
      s.log.push({ ...ev, type: 'reuse', used: v, pts });
      return usePower(s, v, x, y);
    }
    if (pd.step === 'shift') {
      const o = v === null ? null : pd.options[v];
      if (o && o.type === 'move') {
        const b = s.board[o.from]; delete s.board[o.from]; s.board[o.to] = b;
        me.score += o.pts;
        const [x, y] = o.to.split(',').map(Number);
        s.log.push({ ...ev, type: 'move', moved: o.id, x, y, near: o.near, pairs: o.pairs, quads: o.quads, p: { total: o.pts } });
      } else if (o) {
        const a = s.board[o.ka]; s.board[o.ka] = s.board[o.kb]; s.board[o.kb] = a;
        me.score += o.pts;
        s.log.push({ ...ev, type: 'exchange', a: o.a, b: o.b, pairs: o.pairs, quads: o.quads, pts: o.pts });
      }
      return done();
    }
    if (pd.step === 'exchange') {
      const o = v === null ? null : pd.options[v];
      if (o) {
        const a = s.board[o.ka]; s.board[o.ka] = s.board[o.kb]; s.board[o.kb] = a;
        me.score += o.pts;
        s.log.push({ ...ev, type: 'exchange', a: o.a, b: o.b, pts: o.pts });
      }
      return done();
    }
    if (pd.step === 'move') {
      const o = v === null ? null : pd.options[v];
      if (o) {
        const b = s.board[o.from];
        delete s.board[o.from]; s.board[key(o.x, o.y)] = b;
        me.score += o.p.total;
        s.log.push({ ...ev, type: 'move', moved: o.id, x: o.x, y: o.y, p: o.p });
      }
      return done();
    }
    const t = s.players[pd.step === 'target' ? v : pd.target];
    Object.assign(ev, { type: 'effect', target: t.id });
    if (pd.step === 'look') return done();
    if (pd.step === 'swap') {
      if (v) { const a = me.hand.pop(), b = t.hand.pop(); me.hand.push(b); t.hand.push(a); }
      s.log.push({ ...ev, result: v ? 'swap' : 'looked' });
      return done();
    }

    // Célpont
    if (fx.kind === 'ally') {
      me.immune = t.immune = me.id;
      s.log.push({ ...ev, result: 'ally' });
      return done();
    }
    let again = null, look = null;
    if (pd.power != null) ev.power = pd.power;
    hit(s, t, ev, () => {
      const c = best(s, t);
      if (fx.kind === 'duel') {
        if (duel(s, t, pd.second ? {} : fx, ev) && fx.chain && !pd.second) {
          const rest = rivals(s).filter(q => q.immune == null && q.id !== t.id).map(q => q.id);
          if (rest.length) again = rest;
        }
      } else if (fx.kind === 'skip') { t.skip = true; ev.result = 'skip'; }
      else if (fx.kind === 'swap') {
        const a = me.hand.pop(), b = t.hand.pop();
        me.hand.push(b); t.hand.push(a); ev.result = 'swap';
      } else if (fx.kind === 'exile') {
        if (c) { ev.dropped = c; replaceCard(s, t, c); }
        t.skip = true; ev.result = 'exile';
      } else if (fx.kind === 'strip') {
        if (c && is(s.byId[c], fx.of)) { ev.dropped = c; replaceCard(s, t, c); t.skip = true; ev.result = 'exile'; } else ev.result = 'missed';
      } else if (fx.kind === 'execute') {
        if (c && is(s.byId[c], fx.of)) { ev.shown = c; knock(s, t, ev); } else ev.result = 'missed';
      } else if (fx.kind === 'clash') {
        const mine = best(s, me), a = s.byId[mine].value, b = c ? s.byId[c].value : 0;
        Object.assign(ev, { mine, shown: c, own: a, def: b });
        if (a === b) ev.result = 'held'; else { ev.loser = a > b ? t.id : me.id; knock(s, a > b ? t : me, ev); }
      } else { look = fx.kind; ev.result = 'looked'; }
    }, fx.ignoreShield);

    if (look) {
      const seen = best(s, t);
      if (look === 'lookswap' && me.hand.length) return ask(s, 'swap', [true, false], { target: t.id, seen });
      s.log.push(ev);
      return ask(s, 'look', [true], { target: t.id, seen });
    }
    s.log.push(ev);
    if (again) return ask(s, 'target', again, { power: fx.chain, second: true });
    done();

    /** A megnézett lapok visszarakása: az elsőnek választott lesz legfelül. */
    function finishOrder(rest, picked) {
      if (rest.length > 1) return ask(s, 'order', rest, { picked });
      [...picked, ...rest].reverse().forEach(id => s.draw.push(id));
      s.log.push({ ...ev, type: 'top', keep: !!fx.keep });
      done();
    }
  }

  function endTurn(s) {
    const me = s.players[s.current];
    s.pending = null;
    if (s.extra) {
      s.extra = false;
      drawForTurn(s, me, true);
      if (s.phase === 'draw') return;
      if (me.hand.length && !me.out) { s.phase = 'play'; return fixStuck(s); }
    }
    advance(s);
  }

  function advance(s) {
    for (;;) {
      const alive = active(s);
      if (alive.length <= 1 || (!s.draw.length && alive.every(p => !p.hand.length && !p.aside.length))) return endRound(s);
      do s.current = (s.current + 1) % s.players.length; while (s.players[s.current].out);
      const me = s.players[s.current];
      s.players.forEach(q => { if (q.immune === me.id) q.immune = null; });
      if (me.skip) {
        me.skip = false;
        me.nodraw = false;                                    // a kimaradt kör volt a "következő kör": a húzás tilalma vele lejár
        // Kimaradáskor is húz, de a húzott lapot lerakás helyett a dobópakliba teszi (így a dobópakli is gyűlik).
        const card = s.draw.length ? s.draw.pop() : null;
        if (card) s.discard.push(card);
        s.log.push({ type: 'skipped', player: me.id, card });
        continue;
      }
      drawForTurn(s, me);
      if (s.phase === 'draw') return;
      if (!me.hand.length) continue;
      s.phase = 'play';
      return fixStuck(s);
    }
  }

  /** Ha egyik lap sem kapcsolható az asztalhoz, a játékos egyet a dobópakliba tesz, és véget ér a köre. */
  function fixStuck(s) {
    const me = s.players[s.current];
    if (me.hand.some(id => legalMoves(s, id).length)) return;
    s.pending = { card: null, effect: null };
    ask(s, 'discard', [...me.hand]);
  }

  function endRound(s) {
    s.phase = s.round >= s.rounds ? 'over' : 'roundover';
    s.log.push({ type: s.phase });
  }

  // ---------- Gépi játékos ----------
  const KIND_WORTH = { duel: 2.5, shield: 1, immune: 1.5, ally: 1, extra: 4, pass: 0.5, swap: 0.5, exile: 2.5, skip: 2.5, refresh: 0.3, lowest: 1.5,
    top: 1.5, take: 3, salvage: 1.5, fortune: 1, reuse: 2, move: 5, exchange: 1, shift: 2, look: 0.3, lookswap: 1, strip: 1, execute: 0.7, clash: 0.5 };

  function botMove(s) {
    const me = s.players[s.current];
    let top = null;
    for (const id of me.hand) for (const m of legalMoves(s, id)) {
      const fx = powerOf(s, id);
      let w = m.p.total + s.rand() * 0.9;
      if (fx && fx.kind) w += m.p.links.length ? KIND_WORTH[fx.kind] + (fx.power > 2 ? 1.5 : 0) : -1; // kár a képesség nélkül elpazarolni
      if (!top || w > top.w) top = { ...m, w };
    }
    return top;
  }

  /** Ki dönt most: a soron lévő játékos, kivéve ha a függő döntés másé (pending.who: kiesés vagy kimaradás). */
  const actor = s => (s.phase === 'choose' && s.pending && s.pending.who != null ? s.pending.who : s.current);

  /** A gépi játékos döntése: a choose() második paramétere. A döntő játékos az actor(s). */
  function botChoose(s) {
    const pd = s.pending, me = s.players[s.current], fx = s.deck.effects[pd.effect], val = id => s.byId[id].value;
    switch (pd.step) {
      case 'target': return pd.options.map(i => s.players[i]).sort((a, b) => fx.kind === 'ally' ? a.score - b.score
        : (fx.ignoreShield ? 0 : !!a.shield - !!b.shield) || (b.score - a.score))[0].id;
      case 'keep': return pd.options.slice().sort((a, b) => val(b) - val(a))[0];
      case 'order': return pd.options.slice().sort((a, b) => val(a) - val(b))[0];   // a következő ellenfél a leggyengébbet kapja
      case 'take': return pd.options[0];
      case 'salvage': return pd.options.filter(Boolean).sort((a, b) => val(b) - val(a))[0] || null;
      case 'discard': return pd.options.slice().sort((a, b) => val(a) - val(b))[0];
      case 'reuse': return pd.options.slice().sort((a, b) => (KIND_WORTH[powerOf(s, b).kind] || 2) - (KIND_WORTH[powerOf(s, a).kind] || 2))[0];
      case 'hire': return pd.options.includes(s.botHire) ? s.botHire : 0;
      case 'swap': return val(pd.seen) > Math.max(...me.hand.map(val));
      case 'move': return pd.options[0] && pd.options[0].p.total > 0 ? 0 : null;   // pont nélkül nem mozdít
      case 'exchange': return pd.options[0] && pd.options[0].pts > 0 ? 0 : null;
      case 'shift': return pd.options[0] && pd.options[0].pts > 0 ? 0 : null;   // pont nélkül nem mozdít
      case 'decide': case 'vote': return pd.who === pd.target ? 'skip' : 'out';   // egy ellenféllel kevesebb a fordulóban
      default: return true;
    }
  }

  const api = { RULES, slotOn, match, linkText, createGame, startRound, drawCard, connected, check, preview, legalMoves, group, cornerLevel, catArea, quadOf,
    play, choose, actor, botMove, botChoose, powerOf, is, key, scoreLayout };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
