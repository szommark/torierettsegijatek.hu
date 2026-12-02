/*
 * Játékszabályok - felület nélkül. Böngészőben window.Engine, Node alatt require().
 * A hangolható számok mind a RULES objektumban vannak.
 */
(function (root) {
  const RULES = {
    handSize: 2,
    cols: 10,
    rows: 6,
    minPlayers: 4,
    maxPlayers: 6,
    // Kultúra: a csoportban lévő KULTÚRA lapok száma ezen a hatványon.
    cultureExponent: 2,
    // Társadalom: hány negyed találkozik egy sarokpontban -> egyszeri bónusz.
    structureBonus: { 2: 2, 3: 3, 4: 8 },
    // Kis bónusz, ha új lap kerül egy olyan csoporthoz, amelyben már van szerkezet.
    structureAttach: { 2: 1, 3: 1, 4: 2 },
    // Párbaj: ekkora különbségtől kiesés, illetve kimaradás.
    duelOut: 2,
    duelSkip: 1,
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

  /** Két lap közös buborékjai: [{thread, kind:'star'|'pair', ring:'a'|'b'}] */
  function match(a, b) {
    const out = [];
    for (const ta of a.tokens) for (const tb of b.tokens) {
      const [ca, sa] = ta.split(':'), [cb, sb] = tb.split(':');
      if (ca !== cb) continue;
      if (sa === 'disc' && sb === 'disc') out.push({ thread: ca, kind: 'pair' });
      else if (sa === 'ring' && sb === 'dot') out.push({ thread: ca, kind: 'star', ring: 'a' });
      else if (sa === 'dot' && sb === 'ring') out.push({ thread: ca, kind: 'star', ring: 'b' });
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
    for (const p of s.players) Object.assign(p, { hand: [], skip: false, out: false, shield: false });
    for (const p of s.players) refill(s, p);
    s.current = s.starter;
    s.phase = 'play';
    s.extra = false;
    s.pending = null;
    s.log.push({ type: 'round', round: s.round });
  }

  function refill(s, p) {
    let n = 0;
    while (p.hand.length < RULES.handSize && s.draw.length) { p.hand.push(s.draw.pop()); n++; }
    return n;
  }

  const inside = (x, y) => x >= 0 && y >= 0 && x < RULES.cols && y < RULES.rows;
  const isSociety = c => c.cat === 'társadalom';

  /** Szabályos-e a lerakás? Minden érintkező oldalnak illeszkednie kell. */
  function check(s, cardId, x, y) {
    if (!inside(x, y) || s.board[key(x, y)]) return { ok: false, links: [], bad: [] };
    const c = s.byId[cardId], links = [], bad = [];
    for (const [dx, dy] of SIDES) {
      const n = s.board[key(x + dx, y + dy)];
      if (!n) continue;
      const m = match(c, s.byId[n.id]);
      if (m.length) links.push({ id: n.id, x: x + dx, y: y + dy, via: m[0], corner: false });
      else bad.push(n.id);
    }
    // A társadalmi lapok a sarkuknál is kapcsolódhatnak egymáshoz.
    if (isSociety(c)) for (const [dx, dy] of DIAGS) {
      const n = s.board[key(x + dx, y + dy)];
      if (n && isSociety(s.byId[n.id])) links.push({ id: n.id, x: x + dx, y: y + dy, via: { thread: 'T', kind: 'pair' }, corner: true });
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
    let structure = 0, culture = 0;
    if (isSociety(c)) for (let l = before + 1; l <= after; l++) structure += RULES.structureBonus[l] || 0;
    const attach = chk.links.length ? (RULES.structureAttach[before] || 0) : 0;
    if (c.cat === 'kultúra')
      culture = Math.pow(cells.filter(k => s.byId[k.id].cat === 'kultúra').length, RULES.cultureExponent);
    return {
      ...chk, own: c.value, touched, culture, structure, attach, level: after, size: cells.length,
      total: c.value + touched + culture + structure + attach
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
    const c = s.byId[cardId];
    if (c.effect && p.links.length) startEffect(s, c, p);
    else endTurn(s);
    return { ok: true, p };
  }

  function startEffect(s, c, p) {
    const me = s.players[s.current], fx = c.effect;
    if (fx === 'pajzs') {
      me.shield = true;
      s.log.push({ type: 'shield', player: me.id });
      return endTurn(s);
    }
    if (fx === 'napidij') {
      s.extra = true;
      s.log.push({ type: 'extra', player: me.id });
      return endTurn(s);
    }
    if (fx === 'reform') {
      const ring = active(s).filter(q => q.hand.length);
      const given = ring.map(q => q.hand.splice(Math.floor(s.rand() * q.hand.length), 1)[0]);
      ring.forEach((q, i) => q.hand.push(given[(i - 1 + ring.length) % ring.length]));
      s.log.push({ type: 'reform', player: me.id });
      return endTurn(s);
    }
    let options = rivals(s);
    if (fx === 'nepgyules') {
      const top = Math.max(...options.map(q => q.score));
      options = options.filter(q => q.score === top);
    }
    if (fx === 'csere') options = me.hand.length ? options.filter(q => q.hand.length) : [];
    if (!options.length) return endTurn(s);
    let power = c.value;
    if (fx === 'parancs') power += p.links.filter(l => s.byId[l.id].cat === 'hadi').length;
    s.phase = 'target';
    s.pending = { card: c.id, effect: fx, power, options: options.map(q => q.id) };
  }

  function chooseTarget(s, pid) {
    if (s.phase !== 'target' || !s.pending.options.includes(pid)) throw new Error('Érvénytelen célpont.');
    const { effect: fx, power, card } = s.pending, me = s.players[s.current], t = s.players[pid];
    s.pending = null;
    const ev = { type: 'effect', effect: fx, player: me.id, target: t.id, card };
    if (t.shield) {
      t.shield = false;
      ev.result = 'shield';
    } else if (fx === 'csere') {
      const a = me.hand.pop();
      const b = t.hand.splice(Math.floor(s.rand() * t.hand.length), 1)[0];
      me.hand.push(b); t.hand.push(a);
      ev.result = 'swap';
    } else if (fx === 'nepgyules') {
      t.skip = true; ev.result = 'skip';
    } else if (fx === 'szamuzetes') {
      if (t.hand.length) {
        ev.dropped = t.hand.splice(Math.floor(s.rand() * t.hand.length), 1)[0];
        s.draw.unshift(ev.dropped);
      }
      t.skip = true; ev.result = 'exile';
    } else { // párbaj: hoditas, roham, parancs
      const best = t.hand.slice().sort((a, b) => s.byId[b].value - s.byId[a].value)[0];
      const def = best ? s.byId[best].value : 0;
      Object.assign(ev, { power, shown: best || null, def });
      if (power - def >= RULES.duelOut) {
        t.out = true; ev.result = 'out';
        // A kiesett játékos lapjai a pakli aljára kerülnek, így minden fogalom sorra kerülhet.
        shuffle(t.hand.splice(0), s.rand).forEach(id => s.draw.unshift(id));
      } else if (power - def >= RULES.duelSkip) { t.skip = true; ev.result = 'skip'; }
      else ev.result = 'held';
    }
    s.log.push(ev);
    endTurn(s);
  }

  function endTurn(s) {
    const me = s.players[s.current];
    refill(s, me);
    if (s.extra) {
      s.extra = false;
      if (me.hand.length) { s.phase = 'play'; return fixStuck(s); }
    }
    advance(s);
  }

  function advance(s) {
    for (;;) {
      const alive = active(s);
      if (alive.length <= 1 || (!s.draw.length && alive.every(p => !p.hand.length))) return endRound(s);
      do s.current = (s.current + 1) % s.players.length; while (s.players[s.current].out);
      const me = s.players[s.current];
      const drew = refill(s, me);
      if (me.skip) {
        me.skip = false;
        s.log.push({ type: 'skipped', player: me.id, drew });
        continue;
      }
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
  const FX_WORTH = { hoditas: 4, roham: 2.5, parancs: 2, szamuzetes: 3.5, nepgyules: 2.5, napidij: 4, pajzs: 1, reform: 0.5, csere: 0.5 };

  function botMove(s) {
    const me = s.players[s.current];
    let best = null;
    for (const id of me.hand) for (const m of legalMoves(s, id)) {
      const c = s.byId[id];
      let w = m.p.total + s.rand() * 0.9;
      if (c.effect && m.p.links.length) w += FX_WORTH[c.effect];
      else if (c.effect) w -= 1; // kár a hatás nélkül elpazarolni
      if (!best || w > best.w) best = { ...m, w };
    }
    return best;
  }

  function botTarget(s) {
    return s.pending.options.map(i => s.players[i])
      .sort((a, b) => (a.shield - b.shield) || (b.score - a.score))[0].id;
  }

  const api = { RULES, match, linkText, createGame, startRound, check, preview, legalMoves, group, structureLevel,
    play, chooseTarget, botMove, botTarget, key };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
