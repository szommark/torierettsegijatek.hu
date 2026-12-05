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
    maxPlayers: 6,
    // Kiemelt pár: ha a "+" és a "3" félkör összeér.
    pairBonus: 3,
    // Kultúra: ennyi pont a csoport minden KULTÚRA lapjáért, a most letettet is számolva.
    culturePerCard: 1,
    // Athén: ennyi pont a csoport minden olyan lapjáért, amely illik hozzá, de nem érinti.
    hubPerCard: 1,
    // Társadalom: hány negyed találkozik egy sarokpontban -> egyszeri bónusz.
    structureBonus: { 2: 1, 3: 2, 4: 5 },
    // Párbaj: ekkora különbségtől kiesés, illetve kimaradás.
    duelOut: 2,
    duelSkip: 1,
    // Zsoldos: ennyi pontba kerül +1 erő, és legfeljebb ennyit lehet venni.
    hirePrice: 3,
    hireMax: 2,
    // Vizsga mód: levonás rossz illesztésért.
    wrongPenalty: 1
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

  function createGame({ deck, players, rounds = 1, seed = Date.now(), exam = false }) {
    const s = {
      deck, exam, rounds, round: 0, rand: rng(seed),
      byId: Object.fromEntries(deck.cards.map(c => [c.id, c])),
      players: players.map((p, i) => ({ id: i, name: p.name, bot: !!p.bot, score: 0 })),
      log: [], starter: -1
    };
    startRound(s);
    return s;
  }

  function startRound(s) {
    s.round++;
    s.board = {};
    s.draw = shuffle(s.deck.cards.map(c => c.id), s.rand);
    s.starter = (s.starter + 1) % s.players.length;
    for (const p of s.players) Object.assign(p, { hand: [], skip: false, out: false, shield: null, immune: null });
    for (const p of s.players) draw(s, p, RULES.handSize);
    s.current = s.starter;
    s.extra = false;
    s.pending = null;
    s.log.push({ type: 'round', round: s.round });
    drawForTurn(s, s.players[s.current]);
    s.phase = 'play';
  }

  /** Húzás, amíg n lap nincs a kézben. */
  function draw(s, p, n) {
    while (p.hand.length < n && s.draw.length) p.hand.push(s.draw.pop());
  }

  /** A kör eleji húzás. Akinek már két lapja van, nem húz. Az "alone" lap (1351) csak a megadott fajta lappal maradhat kézben. */
  function drawForTurn(s, p) {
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

  /** A játékos lapja a pakli aljára kerül, és helyette húz. */
  function replaceCard(s, p, id) {
    p.hand.splice(p.hand.indexOf(id), 1);
    s.draw.unshift(id);
    draw(s, p, RULES.handSize);
  }

  const inside = (x, y) => x >= 0 && y >= 0 && x < RULES.cols && y < RULES.rows;
  const isSociety = c => c.cat === 'társadalom';
  /** Illik-e a lapra valamelyik címke? Címke lehet a kategória, a típus és a lap "tags" listája; '*' = bármi. */
  const is = (c, list) => list === '*' || list.some(t => t === c.cat || t === c.type || (c.tags || []).includes(t));
  const powerOf = (s, id) => s.deck.effects[s.byId[id].effect] || null;

  /** Szabályos-e a lerakás? Minden érintkező oldalnak illeszkednie kell. */
  function check(s, cardId, x, y) {
    if (!inside(x, y) || s.board[key(x, y)]) return { ok: false, links: [], bad: [] };
    const c = s.byId[cardId], links = [], bad = [];
    for (const [dx, dy] of SIDES) {
      const n = s.board[key(x + dx, y + dy)];
      if (!n) continue;
      const m = match(c, s.byId[n.id]);
      if (m.length) links.push({ id: n.id, x: x + dx, y: y + dy, via: m[0], key: m.some(k => k.key), corner: false });
      else bad.push(n.id);
    }
    // A társadalmi lapok a sarkuknál is kapcsolódhatnak egymáshoz.
    if (isSociety(c)) for (const [dx, dy] of DIAGS) {
      const n = s.board[key(x + dx, y + dy)];
      if (n && isSociety(s.byId[n.id])) links.push({ id: n.id, x: x + dx, y: y + dy, via: { thread: 'T', conn: 'T', corner: true }, key: false, corner: true });
    }
    return { ok: bad.length === 0, links, bad };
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
        if (diag && !(isSociety(c) && isSociety(s.byId[n.id]))) return;
        seen.add(k); stack.push([nx, ny]);
      };
      SIDES.forEach(([dx, dy]) => go(cx + dx, cy + dy, false));
      DIAGS.forEach(([dx, dy]) => go(cx + dx, cy + dy, true));
    }
    return cells;
  }

  /** Legfeljebb hány társadalmi negyed találkozik egy sarokpontban (1-4). */
  function structureLevel(s, cells) {
    const pts = {};
    let best = 0;
    for (const c of cells) if (isSociety(s.byId[c.id]))
      for (const [px, py] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const k = key(c.x + px, c.y + py);
        pts[k] = (pts[k] || 0) + 1;
        best = Math.max(best, pts[k]);
      }
    return best;
  }

  /** A lap különleges képességéből járó pont az (x,y) helyen. Csak csoporthoz kapcsolva jár. */
  function powerPoints(s, board, id, x, y, links) {
    const fx = powerOf(s, id);
    if (!fx || !fx.bonus || !links.length) return 0;
    let sum = 0;
    for (const b of fx.bonus) {
      if (b.double) {
        // Kétszeres érték a nyolc szomszéd közül: az oldalával érintkező lap egyszer már számított.
        const gain = [];
        for (const [dx, dy] of [...SIDES, ...DIAGS]) {
          const n = board[key(x + dx, y + dy)];
          if (n && is(s.byId[n.id], b.double)) gain.push(s.byId[n.id].value * (dx && dy && !links.some(l => l.id === n.id) ? 2 : 1));
        }
        sum += gain.sort((p, q) => q - p).slice(0, b.max || 8).reduce((a, v) => a + v, 0);
      } else {
        const ids = b.where === 'group' ? group(s, board, x, y).map(c => c.id) : links.map(l => l.id);
        sum += b.n * ids.filter(i => is(s.byId[i], b.of)).length;
      }
    }
    return sum;
  }

  /** Mennyit érne a lerakás? Nem változtatja meg az állást. */
  function preview(s, cardId, x, y) {
    const chk = check(s, cardId, x, y);
    if (!chk.ok) return { ...chk, total: 0 };
    const c = s.byId[cardId];
    const touched = chk.links.reduce((a, l) => a + s.byId[l.id].value, 0);
    const before = chk.links.length
      ? Math.max(...chk.links.map(l => structureLevel(s, group(s, s.board, l.x, l.y)))) : 0;
    const board = { ...s.board, [key(x, y)]: { id: cardId } };
    const cells = group(s, board, x, y);
    const after = structureLevel(s, cells);
    const pair = RULES.pairBonus * chk.links.filter(l => l.key).length;
    let structure = 0, culture = 0, hub = 0;
    if (isSociety(c)) for (let l = before + 1; l <= after; l++) structure += RULES.structureBonus[l] || 0;
    if (c.cat === 'kultúra') culture = RULES.culturePerCard * cells.filter(k => s.byId[k.id].cat === 'kultúra').length;
    if (c.hub) hub = RULES.hubPerCard * cells.filter(k => k.id !== c.id && !chk.links.some(l => l.id === k.id) && match(c, s.byId[k.id]).length).length;
    const power = powerPoints(s, board, cardId, x, y, chk.links);
    return {
      ...chk, own: c.value, touched, pair, culture, structure, hub, power, level: after, size: cells.length,
      total: c.value + touched + pair + culture + structure + hub + power
    };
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
        s.extra = true; note('extra'); return done();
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
        if (shown.length > 1 && low.length === 1) { ev.target = low[0].p; hit(s, s.players[low[0].p], ev, () => knock(s, s.players[low[0].p], ev)); }
        note('lowest', ev); return done();
      }
      case 'top': {
        const cards = s.draw.splice(-3).reverse();          // az első a pakli teteje
        if (!cards.length) return done();
        return ask(s, fx.keep ? 'keep' : 'order', cards, { picked: [], keep: null });
      }
      case 'take': {
        const ids = Object.values(s.board).map(b => b.id).filter(i => is(s.byId[i], fx.of));
        return ids.length ? ask(s, 'take', [...ids, null]) : done();
      }
      case 'reuse': {
        const ids = links.filter(l => is(s.byId[l.id], fx.of)).map(l => l.id)
          .filter(i => powerOf(s, i) && powerOf(s, i).kind !== 'reuse');
        return ids.length ? ask(s, 'reuse', [...new Set(ids)]) : done();
      }
      case 'move': {
        const opts = [];
        for (const k of Object.keys(s.board)) {
          const [cx, cy] = k.split(',').map(Number), cid = s.board[k].id;
          if (cid === id || Math.abs(cx - x) + Math.abs(cy - y) === 1) continue;
          const board = { ...s.board }; delete board[k];
          for (const [dx, dy] of SIDES) {
            const p = preview({ ...s, board }, cid, x + dx, y + dy);
            if (p.ok && p.links.some(l => l.id === id)) opts.push({ id: cid, from: k, x: x + dx, y: y + dy, p });
          }
        }
        opts.sort((a, b) => b.p.total - a.p.total);
        return opts.length ? ask(s, 'move', [...opts, null]) : done();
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
      t.out = true; ev.result = 'out';
      s.players.forEach(q => { if (q.immune === t.id) q.immune = null; });
      // A kiesett játékos lapjai a pakli aljára kerülnek, így minden fogalom sorra kerülhet.
      shuffle(t.hand.splice(0), s.rand).forEach(id => s.draw.unshift(id));
    } else { t.skip = true; ev.result = 'skip'; }
  }

  function duel(s, t, fx, ev) {
    const me = s.players[s.current], shown = best(s, t), c = shown && s.byId[shown];
    if (fx.vs && c && is(c, fx.vs.of)) ev.power += fx.vs.n;
    Object.assign(ev, { shown, def: c ? c.value : 0 });
    const diff = ev.power - ev.def;
    if (fx.auto && c && is(c, fx.auto)) { ev.auto = true; knock(s, t, ev); return true; }
    if (diff < RULES.duelSkip) {
      ev.result = 'held';
      if (fx.risk) { me.skip = true; ev.self = true; }
      return false;
    }
    if (fx.steal) {
      if (!c) { ev.result = 'held'; return false; }
      t.hand.splice(t.hand.indexOf(shown), 1); me.hand.push(shown); draw(s, t, RULES.handSize);
      ev.result = 'stolen';
    } else if (diff >= RULES.duelOut) knock(s, t, ev);
    else { t.skip = true; ev.result = 'skip'; }
    return true;
  }

  /** Döntés a függőben lévő képességről. v: a s.pending.options egyik eleme (áthelyezésnél az indexe). */
  function choose(s, v) {
    if (s.phase !== 'choose') throw new Error('Most nincs miről dönteni.');
    const pd = s.pending, me = s.players[s.current], fx = s.deck.effects[pd.effect];
    if (pd.step === 'move' ? !(v === null || pd.options[v]) : !pd.options.includes(v)) throw new Error('Érvénytelen választás.');
    const ev = { player: me.id, card: pd.card, effect: pd.effect };
    const done = () => { s.pending = null; endTurn(s); };

    if (pd.step === 'hire') {
      me.score -= v * RULES.hirePrice;
      if (v) s.log.push({ ...ev, type: 'hire', n: v, cost: v * RULES.hirePrice });
      return ask(s, 'target', pd.targets, { power: pd.power + v });
    }
    if (pd.step === 'keep') {
      me.hand.push(v);
      return finishOrder(pd.options.filter(i => i !== v), []);
    }
    if (pd.step === 'order') return finishOrder(pd.options.filter(i => i !== v), [...pd.picked, v]);
    if (pd.step === 'take') {
      if (v) {
        delete s.board[Object.keys(s.board).find(k => s.board[k].id === v)];
        me.hand.push(v);
        s.log.push({ ...ev, type: 'take', took: v });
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
      drawForTurn(s, me);
      if (me.hand.length && !me.out) { s.phase = 'play'; return fixStuck(s); }
    }
    advance(s);
  }

  function advance(s) {
    for (;;) {
      const alive = active(s);
      if (alive.length <= 1 || (!s.draw.length && alive.every(p => !p.hand.length))) return endRound(s);
      do s.current = (s.current + 1) % s.players.length; while (s.players[s.current].out);
      const me = s.players[s.current];
      s.players.forEach(q => { if (q.immune === me.id) q.immune = null; });
      if (me.skip) {
        me.skip = false;
        s.log.push({ type: 'skipped', player: me.id });
        continue;
      }
      drawForTurn(s, me);
      if (!me.hand.length) continue;
      s.phase = 'play';
      return fixStuck(s);
    }
  }

  /** Ha sehová sem tehető lap (betelt az asztal), egy lap kikerül a játékból. */
  function fixStuck(s) {
    const me = s.players[s.current];
    if (me.hand.some(id => legalMoves(s, id).length)) return;
    s.log.push({ type: 'stuck', player: me.id, card: me.hand.pop() });
    endTurn(s);
  }

  function endRound(s) {
    s.phase = s.round >= s.rounds ? 'over' : 'roundover';
    s.log.push({ type: s.phase });
  }

  // ---------- Gépi játékos ----------
  const KIND_WORTH = { duel: 2.5, shield: 1, immune: 1.5, ally: 1, extra: 4, pass: 0.5, swap: 0.5, exile: 2.5, skip: 2.5, refresh: 0.3, lowest: 1.5,
    top: 1.5, take: 3, reuse: 2, move: 5, look: 0.3, lookswap: 1, strip: 1, execute: 0.7, clash: 0.5 };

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

  /** A gépi játékos döntése: a choose() második paramétere. */
  function botChoose(s) {
    const pd = s.pending, me = s.players[s.current], fx = s.deck.effects[pd.effect], val = id => s.byId[id].value;
    switch (pd.step) {
      case 'target': return pd.options.map(i => s.players[i]).sort((a, b) => fx.kind === 'ally' ? a.score - b.score
        : (fx.ignoreShield ? 0 : !!a.shield - !!b.shield) || (b.score - a.score))[0].id;
      case 'keep': return pd.options.slice().sort((a, b) => val(b) - val(a))[0];
      case 'order': return pd.options.slice().sort((a, b) => val(a) - val(b))[0];   // a következő ellenfél a leggyengébbet kapja
      case 'take': return pd.options[0];
      case 'reuse': return pd.options.slice().sort((a, b) => (KIND_WORTH[powerOf(s, b).kind] || 2) - (KIND_WORTH[powerOf(s, a).kind] || 2))[0];
      case 'hire': return pd.options.includes(s.botHire) ? s.botHire : 0;
      case 'swap': return val(pd.seen) > Math.max(...me.hand.map(val));
      case 'move': return 0;
      default: return true;
    }
  }

  const api = { RULES, slotOn, match, linkText, createGame, startRound, check, preview, legalMoves, group, structureLevel,
    play, choose, botMove, botChoose, powerOf, is, key };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
