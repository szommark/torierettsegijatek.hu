/* Játéknézet: beállítás, asztal, kéz, célpontválasztás, gépi játékosok. */
(function () {
  const { deck, byId, esc, icon, cardHTML, seams } = UI;
  const R = Engine.RULES;
  const root = document.getElementById('view-game');
  const BOT_DELAY = 1300;

  let s = null;            // a parti állapota
  let selected = null;     // kiválasztott kézilap
  let revealed = null;     // melyik ember játékos látja éppen a lapjait
  let timer = null;
  let notice = '';
  let animated = null;     // az utoljára animált lerakás
  const setup = {
    players: [
      { name: 'Játékos 1', bot: false }, { name: 'Gép 1', bot: true }, { name: 'Gép 2', bot: true }, { name: 'Gép 3', bot: true }
    ],
    rounds: 1, exam: false
  };

  // ---------- Beállítás ----------
  function renderSetup() {
    root.className = 'setup';
    root.innerHTML = `
      <form class="panel" id="setupForm">
        <h2>Új játék</h2>
        <p>Kapcsold össze a lapokat úgy, hogy összefüggő történelmi csoportok jöjjenek létre. ${R.minPlayers}–${R.maxPlayers} játékos, egy képernyőn.</p>
        <fieldset><legend>Játékosok</legend>
          ${setup.players.map((p, i) => `<div class="prow">
            <input aria-label="${i + 1}. játékos neve" data-i="${i}" name="name" value="${esc(p.name)}" maxlength="16" required>
            <select aria-label="${i + 1}. játékos típusa" data-i="${i}" name="bot">
              <option value="0"${p.bot ? '' : ' selected'}>Ember</option><option value="1"${p.bot ? ' selected' : ''}>Gép</option></select>
            ${setup.players.length > R.minPlayers ? `<button type="button" class="quiet" data-del="${i}" aria-label="${esc(p.name)} törlése">Törlés</button>` : ''}
          </div>`).join('')}
          ${setup.players.length < R.maxPlayers ? '<button type="button" class="quiet" id="addP">Játékos hozzáadása</button>' : ''}
        </fieldset>
        <fieldset class="opts"><legend>Játékmód</legend>
          <label><input type="radio" name="exam" value="0"${setup.exam ? '' : ' checked'}> <span><b>Tanuló</b><br>A buborékok és a lehetséges helyek látszanak.</span></label>
          <label><input type="radio" name="exam" value="1"${setup.exam ? ' checked' : ''}> <span><b>Vizsga</b><br>Nincs segítség. A rossz illesztés ${R.wrongPenalty} pont levonás.</span></label>
        </fieldset>
        <label class="rounds">Fordulók száma
          <select name="rounds">${[1, 2, 3].map(n => `<option${n === setup.rounds ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <button class="primary">Játék indítása</button>
      </form>`;
    const form = root.querySelector('form');
    form.oninput = e => {
      const { name, value, dataset } = e.target;
      if (name === 'name') setup.players[dataset.i].name = value;
      if (name === 'bot') {
        const p = setup.players[dataset.i], n = +dataset.i + 1;
        p.bot = value === '1';
        // Az alapértelmezett név kövesse a típust; a beírt név megmarad.
        if (/^(Gép|Játékos) [0-9]+$/.test(p.name)) {
          p.name = (p.bot ? 'Gép ' : 'Játékos ') + n;
          form.querySelector('input[name=name][data-i="' + dataset.i + '"]').value = p.name;
        }
      }
      if (name === 'exam') setup.exam = value === '1';
      if (name === 'rounds') setup.rounds = +value;
    };
    form.onclick = e => {
      if (e.target.id === 'addP') {
        const used = setup.players.map(p => p.name);
        let n = 1; while (used.includes('Gép ' + n)) n++;
        setup.players.push({ name: 'Gép ' + n, bot: true }); renderSetup();
      }
      if (e.target.dataset.del) { setup.players.splice(+e.target.dataset.del, 1); renderSetup(); }
    };
    form.onsubmit = e => {
      e.preventDefault();
      s = Engine.createGame({ deck, players: setup.players.map(p => ({ ...p, name: p.name.trim() || 'Névtelen' })), rounds: setup.rounds, exam: setup.exam });
      selected = revealed = null; notice = '';
      render(); next();
    };
  }

  const humans = () => s.players.filter(p => !p.bot);
  const cur = () => s.players[s.current];
  const name = id => esc(s.players[id].name);

  /** Kinek a lapjai látszanak most? */
  function viewer() {
    if (humans().length === 1) return humans()[0];
    return !cur().bot && revealed === s.current ? cur() : null;
  }

  // ---------- Esemény-szövegek ----------
  function logHTML(e) {
    const who = e.player != null ? `<b>${name(e.player)}</b>` : '';
    const cn = id => `<b>${esc(byId[id].name)}</b>`;
    if (e.type === 'round') return `<p>${e.round}. forduló kezdődik.</p>`;
    if (e.type === 'play') {
      const p = e.p, parts = [['saját', p.own], ['érintett lapok', p.touched], ['kultúra', p.culture], ['szerkezet', p.structure], ['csoportbónusz', p.attach]]
        .filter(x => x[1]).map(x => `${x[0]} ${x[1]}`).join(' + ');
      const facts = p.links.map(l => Engine.linkText(deck, e.card, l.id)).map(t => `<li>${esc(t)}</li>`).join('');
      return `<p class="pts">+${p.total}</p><p>${who}: ${cn(e.card)}${p.links.length ? '' : ' (új csoport)'}</p>
        ${parts ? `<p class="sum">${parts}</p>` : ''}${facts ? `<ul>${facts}</ul>` : `<ul><li>${esc(byId[e.card].def)}</li></ul>`}`;
    }
    if (e.type === 'wrong') return `<p class="pts bad">−${R.wrongPenalty}</p><p>${who}: ${cn(e.card)} nem illeszkedik ide: ${e.bad.map(cn).join(', ')}.</p>`;
    if (e.type === 'shield') return `<p>${who} pajzsot kapott. A következő ellene irányuló hatás nem érvényesül.</p>`;
    if (e.type === 'extra') return `<p>${who} a napidíj miatt még egy lapot játszik ki.</p>`;
    if (e.type === 'reform') return '<p>Területi reform: mindenki átadott egy véletlen lapot a következő játékosnak.</p>';
    if (e.type === 'skipped') return `<p>${who} kimarad${e.drew ? ', csak lapot húz' : ''}.</p>`;
    if (e.type === 'stuck') return `<p>${who} egyik lapja sem tehető le, ezért ${cn(e.card)} kikerül a játékból.</p>`;
    if (e.type === 'roundover' || e.type === 'over') return '<p>Vége a fordulónak.</p>';
    if (e.type === 'effect') {
      const t = `<b>${name(e.target)}</b>`, fx = deck.effects[e.effect].name;
      const duel = e.shown ? `${e.power} az erő, ${t} legerősebb lapja ${cn(e.shown)} (${e.def}). ` : e.power ? `${e.power} az erő. ` : '';
      const end = {
        shield: `${t} pajzsa kivédte.`, swap: `${who} és ${t} lapot cserélt.`,
        exile: `${e.dropped ? `${cn(e.dropped)} a pakli aljára került, és ` : ''}${t} a következő körében csak lapot húz.`,
        skip: `${t} a következő körében csak lapot húz.`, out: `${t} kiesett a fordulóból.`, held: `${t} kivédte.`
      }[e.result];
      return `<p><b>${fx}</b> (${who}): ${duel}${end}</p>`;
    }
    return '';
  }

  // ---------- Asztal ----------
  function boardHTML() {
    const mine = s.phase === 'play' && !cur().bot && viewer() === cur() && selected;
    const lastPlay = [...s.log].reverse().find(e => e.type === 'play' || e.type === 'round');
    const fresh = lastPlay !== animated;
    animated = lastPlay;
    let h = '';
    for (let y = 0; y < R.rows; y++) for (let x = 0; x < R.cols; x++) {
      const b = s.board[Engine.key(x, y)], pos = `style="--x:${x};--y:${y}"`;
      if (b) {
        const last = lastPlay && lastPlay.type === 'play' && lastPlay.x === x && lastPlay.y === y;
        h += `<div class="cell filled${last ? ' last' + (fresh ? ' drop-in' : '') : ''}" ${pos} title="${esc(byId[b.id].def)}">${cardHTML(b.id, { hideBubbles: s.exam })}</div>`;
      } else if (mine) {
        const p = Engine.preview(s, selected, x, y);
        if (s.exam) h += `<button class="cell drop" ${pos} data-x="${x}" data-y="${y}" aria-label="${y + 1}. sor, ${x + 1}. oszlop"></button>`;
        else if (p.ok) h += `<button class="cell drop ${p.links.length ? 'fit' : 'fresh'}" ${pos} data-x="${x}" data-y="${y}"
          aria-label="${y + 1}. sor, ${x + 1}. oszlop: ${p.total} pont${p.links.length ? '' : ', új csoport'}"><span>+${p.total}</span></button>`;
      }
    }
    return h + seams((x, y) => (s.board[Engine.key(x, y)] || {}).id, R.cols, R.rows);
  }

  function handHTML() {
    const c = cur();
    if (s.phase === 'over' || s.phase === 'roundover') {
      const rank = [...s.players].sort((a, b) => b.score - a.score);
      const top = rank.filter(p => p.score === rank[0].score).map(p => esc(p.name));
      return `<div class="msg"><h2>${s.phase === 'over' ? `Győztes: ${top.join(', ')} (${rank[0].score} pont)` : `${s.round}. forduló vége. Vezet: ${top.join(', ')}`}</h2>
        <div class="btns">${s.phase === 'over' ? '<button class="primary" data-act="again">Új játék</button>' : '<button class="primary" data-act="round">Következő forduló</button>'}
        <button data-act="essay">Esszé ebből az asztalból</button></div></div>`;
    }
    if (s.phase === 'target' && !c.bot) {
      const fx = deck.effects[s.pending.effect];
      return `<div class="msg"><h2>${fx.name}: kit választasz?</h2><p>${fx.text}${s.pending.effect === 'parancs' ? ` Most az ereje ${s.pending.power}.` : ''}</p><div class="btns">
        ${s.pending.options.map(i => `<button class="primary" data-target="${i}">${name(i)} (${s.players[i].score} pont${s.players[i].shield ? ', pajzs' : ''})</button>`).join('')}</div></div>`;
    }
    const v = viewer();
    if (!v && !c.bot) return `<div class="msg"><h2>${esc(c.name)} következik</h2><p>Add át a gépet, hogy más ne lássa a lapokat.</p><div class="btns"><button class="primary" data-act="reveal">Mutasd a lapjaimat</button></div></div>`;
    if (!v) return `<div class="msg"><h2>${esc(c.name)} gondolkodik…</h2></div>`;
    const my = v === c && s.phase === 'play';
    const hint = notice || (v.out ? 'Kiestél ebből a fordulóból. A pontjaid megmaradnak.'
      : !my ? `${esc(c.name)} gondolkodik…`
        : selected ? (s.exam ? 'Válassz helyet az asztalon. Minden érintkező lapnak illeszkednie kell.' : 'Válassz helyet az asztalon. A szám a pontodat mutatja.')
          : 'Válassz egy lapot a kezedből.');
    return `<div class="hand">${v.hand.map(id => `<button class="pick${selected === id ? ' on' : ''}" data-card="${id}" draggable="${my}" ${my ? '' : 'disabled'} aria-pressed="${selected === id}">${cardHTML(id, { big: true, hideBubbles: s.exam })}</button>`).join('')}</div>
      <p class="hint" role="status"><b>${my ? (humans().length > 1 ? esc(v.name) + ', te jössz' : 'Te jössz') : esc(v.name)}</b><br>${hint}</p>`;
  }

  function render() {
    root.className = 'playing';
    const ended = s.phase === 'over' || s.phase === 'roundover';
    const scroll = root.querySelector('.boardwrap')?.scrollLeft || 0;
    root.innerHTML = `
      <div class="boardwrap"><div class="board" style="--cols:${R.cols};--rows:${R.rows}">${boardHTML()}</div></div>
      <aside class="side">
        <ol class="players">${s.players.map((p, i) => `<li class="${i === s.current && !ended ? 'now' : ''}${p.out ? ' out' : ''}">
          <span class="pn">${esc(p.name)}</span>
          <span class="st">${p.out ? 'kiesett' : [p.skip && 'kimarad', p.shield && 'pajzs'].filter(Boolean).join(', ')}</span>
          <span class="sc">${p.score}</span></li>`).join('')}</ol>
        <p class="meta"><span>Forduló: ${s.round}/${s.rounds}</span><span>Pakli: ${s.draw.length} lap</span><button class="quiet" data-act="quit">Kilépés</button></p>
        <div class="log" aria-live="polite">${s.log.slice(-14).reverse().map((e, i) => `<div class="ev ${e.type}${i ? '' : ' new'}">${logHTML(e)}</div>`).join('')}</div>
      </aside>
      <div class="tray">${handHTML()}</div>`;
    root.querySelector('.boardwrap').scrollLeft = scroll;
  }

  // ---------- Vezérlés ----------
  function next() {
    clearTimeout(timer);
    if (!s || s.phase === 'over' || s.phase === 'roundover' || !cur().bot) return;
    timer = setTimeout(() => {
      if (s.phase === 'target') Engine.chooseTarget(s, Engine.botTarget(s));
      else { const m = Engine.botMove(s); Engine.play(s, m.cardId, m.x, m.y); }
      render(); next();
    }, BOT_DELAY);
  }

  function place(x, y) {
    if (!selected || s.phase !== 'play' || cur().bot || viewer() !== cur()) return;
    const who = s.current, r = Engine.play(s, selected, x, y);
    if (!r.ok) {
      notice = r.bad.length ? `Ez nem illeszkedik ide: ${r.bad.map(id => esc(byId[id].name)).join(', ')}.` : 'Ide nem tehetsz lapot.';
    } else {
      selected = null; notice = '';
      if (s.current !== who) revealed = null;
    }
    render(); next();
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !s) return;
    const d = b.dataset;
    if (d.card) { selected = selected === d.card ? null : d.card; notice = ''; render(); root.querySelector(`[data-card="${d.card}"]`)?.focus(); }
    else if (d.x) place(+d.x, +d.y);
    else if (d.target) {
      const who = s.current;
      Engine.chooseTarget(s, +d.target);
      if (s.current !== who) revealed = null;
      render(); next();
    } else if (d.act === 'reveal') { revealed = s.current; render(); }
    else if (d.act === 'round') { Engine.startRound(s); revealed = selected = null; render(); next(); }
    else if (d.act === 'again') { s = null; renderSetup(); }
    else if (d.act === 'quit') { if (confirm('Biztosan kilépsz? A parti állása elvész.')) { clearTimeout(timer); s = null; renderSetup(); } }
    else if (d.act === 'essay') EssayView.fromBoard(s.board);
  });

  // Húzd és ejtsd (egérrel); érintőképernyőn koppintással megy.
  root.addEventListener('dragstart', e => {
    const b = e.target.closest?.('[data-card]');
    if (!b) return;
    e.dataTransfer.setData('text/plain', b.dataset.card);
    selected = b.dataset.card; notice = '';
    // A húzott elem nem törlődhet a DOM-ból, ezért csak az asztalt rajzoljuk újra.
    setTimeout(() => { const el = root.querySelector('.board'); if (el) el.innerHTML = boardHTML(); });
  });
  root.addEventListener('dragover', e => { if (e.target.closest('.drop')) e.preventDefault(); });
  root.addEventListener('drop', e => {
    const c = e.target.closest('.drop');
    if (c) { e.preventDefault(); place(+c.dataset.x, +c.dataset.y); }
  });
  root.addEventListener('dragend', () => { if (s) render(); });

  renderSetup();
})();
