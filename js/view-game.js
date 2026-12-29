/* Játéknézet: beállítás, asztal, kéz, célpontválasztás, gépi játékosok. */
(function () {
  const { deck, byId, esc, effectHTML, fxText, cardHTML, seams, pairSeams, deckSelect } = UI;
  const R = Engine.RULES;
  const root = document.getElementById('view-game');
  const BOT_DELAY = 1300;

  let s = null;            // a parti állapota
  let selected = null;     // kiválasztott kézilap
  let shiftFrom = null;    // áthelyezés vagy csere: a kiválasztott kint lévő lap helye ("x,y")
  let revealed = null;     // melyik ember játékos látja éppen a lapjait
  let timer = null;
  let notice = '';
  let animated = null;     // az utoljára animált lerakás
  let showPile = false;    // a dobópakli lapjai látszanak
  const setup = {
    // Minden férőhelynek van neve és típusa; a játékba az első "count" darab kerül.
    seats: Array.from({ length: R.maxPlayers }, (_, i) => ({ name: (i ? 'Gép ' : 'Játékos ') + (i + 1), bot: i > 0 })),
    count: 4, rounds: 1, exam: false, start: R.mainFirst ? 'mid' : 'deck'   // a fő lap: középen, a pakli tetején, bárhol a pakliban
  };
  let quitAsked = false;   // az Új játék gomb egyszer rákérdez

  // ---------- Beállítás ----------
  function renderSetup() {
    root.className = 'setup';
    root.innerHTML = `
      <form class="panel" id="setupForm">
        <h2>Új játék</h2>
        <p>Kapcsold a lapjaidat a kint lévő lapokhoz úgy, hogy valódi történelmi kapcsolatok jöjjenek létre. Mindenki ugyanazon a képernyőn játszik.</p>
        <label class="rounds">Témakör ${deckSelect()}</label>
        <fieldset class="pcount"><legend>Játékosok száma</legend><div>
          ${Array.from({ length: R.maxPlayers - R.minPlayers + 1 }, (_, i) => R.minPlayers + i).map(n => `<label><input type="radio" name="count" value="${n}"${n === setup.count ? ' checked' : ''}><span>${n}</span></label>`).join('')}
        </div></fieldset>
        <fieldset><legend>Ki játszik?</legend>
          ${setup.seats.slice(0, setup.count).map((p, i) => `<div class="prow">
            <input aria-label="${i + 1}. játékos neve" data-i="${i}" name="name" value="${esc(p.name)}" maxlength="16" required>
            <select aria-label="${i + 1}. játékos típusa" data-i="${i}" name="bot">
              <option value="0"${p.bot ? '' : ' selected'}>Ember</option><option value="1"${p.bot ? ' selected' : ''}>Gép</option></select>
          </div>`).join('')}
        </fieldset>
        <fieldset class="opts"><legend>Játékmód</legend>
          <label><input type="radio" name="exam" value="0"${setup.exam ? '' : ' checked'}> <span><b>Tanuló</b><br>A buborékok és a lehetséges helyek látszanak.</span></label>
          <label><input type="radio" name="exam" value="1"${setup.exam ? ' checked' : ''}> <span><b>Vizsga</b><br>Nincs segítség. A rossz illesztés ${R.wrongPenalty} pont levonás.</span></label>
        </fieldset>
        ${deck.main ? `<fieldset class="opts"><legend>Kezdés</legend>
          <label><input type="radio" name="start" value="mid"${setup.start === 'mid' ? ' checked' : ''}> <span><b>${esc(byId[deck.main].name)} középen kezd</b><br>Minden forduló elején ez a lap képpel felfelé középen van, és nincs a pakliban. Így ritkábban kell lapot eldobni.</span></label>
          <label><input type="radio" name="start" value="top"${setup.start === 'top' ? ' checked' : ''}> <span><b>${esc(byId[deck.main].name)} a pakli tetején</b><br>Osztás után a pakli felső lapjai közé keveredik (annyi lap közé, ahány játékos van), így valaki az első körben felhúzza. Az első lap bárhová kerülhet.</span></label>
          <label><input type="radio" name="start" value="deck"${setup.start === 'deck' ? ' checked' : ''}> <span><b>${esc(byId[deck.main].name)} a pakliban</b><br>A többi lappal együtt keveredik, bármikor előkerülhet. Az első lap bárhová kerülhet.</span></label>
        </fieldset>` : ''}
        <label class="rounds">Fordulók száma
          <select name="rounds">${[1, 2, 3].map(n => `<option${n === setup.rounds ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
        <button class="primary">Játék indítása</button>
      </form>`;
    const form = root.querySelector('form');
    form.oninput = e => {
      const { name, value, dataset } = e.target;
      if (name === 'count') { setup.count = +value; renderSetup(); root.querySelector('input[name=count]:checked').focus(); return; }
      if (name === 'name') setup.seats[dataset.i].name = value;
      if (name === 'bot') {
        const p = setup.seats[dataset.i], n = +dataset.i + 1;
        p.bot = value === '1';
        // Az alapértelmezett név kövesse a típust; a beírt név megmarad.
        if (/^(Gép|Játékos) [0-9]+$/.test(p.name)) {
          p.name = (p.bot ? 'Gép ' : 'Játékos ') + n;
          form.querySelector('input[name=name][data-i="' + dataset.i + '"]').value = p.name;
        }
      }
      if (name === 'exam') setup.exam = value === '1';
      if (name === 'rounds') setup.rounds = +value;
      if (name === 'start') setup.start = value;
    };
    form.onsubmit = e => {
      e.preventDefault();
      s = Engine.createGame({ deck, players: setup.seats.slice(0, setup.count).map(p => ({ ...p, name: p.name.trim() || 'Névtelen' })), rounds: setup.rounds, exam: setup.exam, mainFirst: setup.start === 'mid', mainTop: setup.start === 'top', manualDraw: true });
      selected = revealed = shiftFrom = null; showPile = false; notice = ''; quitAsked = false;
      render(); next();
    };
  }

  const humans = () => s.players.filter(p => !p.bot);
  const cur = () => s.players[s.current];
  const actor = () => s.players[Engine.actor(s)];                          // aki most dönt (kiesésről más is dönthet)
  const under = () => (s.under || []).length;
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
    if (e.type === 'round') return `<p>${e.round}. forduló kezdődik.${e.aside ? ` ${e.aside} lap a pakli aljáról képpel lefelé a dobópakli alá került, hogy mindenki ugyanannyiszor játsszon.` : ''}</p>`;
    if (e.type === 'play') {
      const p = e.p, parts = [['saját', p.own], ['érintett lapok', p.touched], ['kiemelt pár', p.pair], ['négyes', p.structure], ['azonos kategória', p.same], ['képesség', p.power]]
        .filter(x => x[1]).map(x => `${x[0]} ${x[1]}`).join(' + ');
      const facts = p.links.map(l => Engine.linkText(deck, e.card, l.id)).map(t => `<li>${esc(t)}</li>`).join('');
      return `<p class="pts">+${p.total}</p><p>${who}: ${cn(e.card)}${p.links.length ? '' : p.byCat ? ' (azonos kategóriájú lap mellé, képesség nélkül)' : ' (a forduló első lapja)'}</p>
        ${parts ? `<p class="sum">${parts}</p>` : ''}${facts ? `<ul>${facts}</ul>` : `<ul><li>${esc(byId[e.card].def)}</li></ul>`}`;
    }
    if (e.type === 'wrong') return `<p class="pts bad">−${R.wrongPenalty}</p><p>${who}: ${cn(e.card)} nem illeszkedik ide: ${e.bad.map(cn).join(', ')}.</p>`;
    const fx = e.effect ? `<b>${deck.effects[e.effect].name}</b> (${who}): ` : '';
    const gain = n => (n ? `<p class="pts">+${n}</p>` : '');
    if (e.type === 'shield') return `<p>${fx}pajzsot kapott. A következő ellene irányuló hatás nem érvényesül${e.counter ? ', és a támadó kimarad' : ''}.</p>`;
    if (e.type === 'immune') return `<p>${fx}a következő köréig semmilyen hatás nem érheti.</p>`;
    if (e.type === 'extra') return `<p>${fx}még egy lapot játszik ki.</p>`;
    if (e.type === 'pass') return `<p>${fx}mindenki átadta a lapját a következő játékosnak.</p>`;
    if (e.type === 'refresh') return `<p>${fx}mindenki a pakli aljára tette a lapját, és újat húzott.</p>`;
    if (e.type === 'lowest') {
      const out = (e.votes || []).filter(q => q.v === 'out').length;
      const how = e.spared ? ` (${cn(e.spared)} nem esik ki, csak kimarad)` : e.even ? ' (a legnagyobb lapon holtverseny van, ezért csak kimarad)'
        : e.votes ? ` (szavazás: ${out} a kiesésre, ${e.votes.length - out} a kimaradásra)` : e.by != null ? ` (${name(e.by)} döntése)` : '';
      return `<p>${fx}${e.shown.map(q => `${name(q.p)}: ${cn(q.card)} (${q.v})`).join(', ')}. ${e.target == null ? 'Holtverseny, senki sem esik ki.'
        : `<b>${name(e.target)}</b> ${{ out: 'kiesett a fordulóból', skip: 'kimarad a következő köréből', shield: 'pajzsa kivédte' }[e.result]}${how}.`}</p>`;
    }
    if (e.type === 'top') return `<p>${fx}megnézte a pakli felső lapjait${e.keep ? ', és egyet félretett a következő körére' : ''}.</p>`;
    if (e.type === 'take') return e.aside ? `<p>${fx}${cn(e.took)} lekerült az asztalról, és félretette. A következő körében a húzott lapja a dobópakliba kerül, a király a kezébe.</p>`
      : `<p>${fx}${cn(e.took)} az asztalról a kezébe került${(e.dropped || []).length ? `, ${e.dropped.map(cn).join(', ')} a dobópakliba` : ''}.</p>`;
    if (e.type === 'burn') return `<p>${who} a félretett királyt veszi kézbe, ezért a húzott lapja, ${cn(e.card)} a dobópakliba került.</p>`;
    if (e.type === 'fortune') return e.drew ? `${gain(e.pts)}<p>${fx}a dobópakliból ezt húzta: ${cn(e.drew)} (${e.pts} pont). ${(s.under || []).includes(e.drew) ? 'A lap képpel lefelé visszakerült a dobópakli alá.' : 'A lap visszakerült a dobópakliba.'}</p>`
      : `<p>${fx}a dobópakli üres, nem jár pont.</p>`;
    if (e.type === 'reuse') return `${gain(e.pts)}<p>${fx}${cn(e.used)} képességét használja.</p>`;
    const why = e => e.pairs == null ? '' : [e.pairs && `${e.pairs} új kiemelt pár`, e.quads && `${e.quads} új teljes négyes`].filter(Boolean).join(', ').replace(/^(.+)$/, ' ($1)');
    if (e.type === 'move') return `${gain(e.p.total)}<p>${fx}${cn(e.moved)} új helyre került${(e.near || []).length ? ': ' + e.near.map(cn).join(', ') + ' mellé' : ''}${why(e)}.</p>`;
    if (e.type === 'exchange') return `${gain(e.pts)}<p>${fx}${cn(e.a)} és ${cn(e.b)} helyet cserélt${why(e)}.</p>`;
    if (e.type === 'hire') return `<p class="pts bad">−${e.cost}</p><p>${fx}+${e.n} erőt vett.</p>`;
    if (e.type === 'dropped') return `<p>${who}: ${cn(e.card)} nem politikai lap mellett volt, ezért a pakli aljára került, és újat húzott helyette.</p>`;
    if (e.type === 'skipped') return `<p>${who} kimarad${e.card ? `: a húzott lapot (${cn(e.card)}) a dobópakliba teszi` : ''}.</p>`;
    if (e.type === 'nodraw') return `<p>${who} ebben a körben nem húz (${cn(e.card)} miatt).</p>`;
    if (e.type === 'discard') return `<p>${who} egyik lapja sem illeszthető, ezért ${cn(e.card)} a dobópakliba került.</p>`;
    if (e.type === 'salvage') return `<p>${fx}a dobópakliból félretette ezt a lapot: ${cn(e.took)}. A következő körében húzás helyett ezt veszi kézbe.</p>`;
    if (e.type === 'roundover' || e.type === 'over') return '<p>Vége a fordulónak.</p>';
    if (e.type === 'effect') {
      const t = `<b>${name(e.target)}</b>`, loser = e.loser == null ? t : `<b>${name(e.loser)}</b>`;
      const duel = (e.power != null ? `${e.power} az erő. ` : '') + (e.mine ? `${who} lapja ${cn(e.mine)} (${e.own}). ` : '') + (e.broke ? `${t} pajzsa elveszett. ` : '')
        + (e.shown ? `${t} lapja ${cn(e.shown)}${e.def == null ? '' : ` (${e.def})`}. ` : '');
      const end = {
        shield: `${t} pajzsa kivédte${e.counter ? `, és ${who} kimarad a következő köréből` : ''}.`, swap: `${who} és ${t} lapot cserélt.`,
        exile: `${e.dropped ? `${cn(e.dropped)} a pakli aljára került, ` : ''}${t} kimarad a következő köréből.`,
        skip: `${loser} kimarad a következő köréből.`, out: `${loser} kiesett a fordulóból.`,
        held: e.mine ? 'Döntetlen, nem történik semmi.' : `${t} kivédte${e.self ? `, ezért ${who} kimarad a következő köréből` : ''}.`,
        stolen: `${who} elvette ${t} lapját, és félretette a következő körére.`, missed: `${t} lapjára nem érvényes.`, looked: `${who} megnézte ${t} lapját.`, ally: `${who} és ${t} szövetséges lett, egyiküket sem érheti hatás.`
      }[e.result];
      return `<p>${fx}${duel}${end}</p>`;
    }
    return '';
  }

  // ---------- Asztal ----------
  /** Az ember játékos áthelyez vagy cserél (1335, 1351, Visegrád): a lapokat az asztalon választja ki. */
  const shifting = () => s.phase === 'choose' && s.pending && s.pending.step === 'shift' && !cur().bot;
  /** Az áthelyezés/csere lehetőségei a kiválasztott lapra: üres hely → pont, másik lap helye → pont. */
  function shiftTargets(from) {
    const moves = {}, swaps = {};
    s.pending.options.forEach((o, i) => { if (!o) return;
      if (o.type === 'move' && o.from === from) moves[o.to] = { i, pts: o.pts };
      if (o.type === 'swap' && (o.ka === from || o.kb === from)) swaps[o.ka === from ? o.kb : o.ka] = { i, pts: o.pts }; });
    return { moves, swaps };
  }
  function shiftBoardHTML() {
    const opts = s.pending.options.filter(Boolean), help = !s.exam;
    const can = new Set(opts.flatMap(o => o.type === 'move' ? [o.from] : [o.ka, o.kb]));
    const t = shiftFrom ? shiftTargets(shiftFrom) : { moves: {}, swaps: {} };
    let h = '';
    for (let y = 0; y < R.rows; y++) for (let x = 0; x < R.cols; x++) {
      const k = Engine.key(x, y), b = s.board[k], pos = `style="--x:${x};--y:${y}"`;
      if (b) {
        const played = b.id === s.pending.card, sw = t.swaps[k], cls = [k === shiftFrom && 'on', help && !shiftFrom && can.has(k) && 'can', help && sw && 'swap'].filter(Boolean).join(' ');
        const badge = help && sw ? `<span class="score">+${sw.pts}</span>` : '';
        h += played ? `<div class="cell filled" ${pos} data-id="${b.id}"${s.exam ? ' data-hide' : ''}>${cardHTML(b.id, { hideBubbles: s.exam })}</div>`
          : `<button class="cell filled pickable ${cls}" ${pos} data-shift="${k}" aria-pressed="${k === shiftFrom}" aria-label="${esc(byId[b.id].name)}${help && sw ? `: csere, ${sw.pts} pont` : ''}">${cardHTML(b.id, { hideBubbles: s.exam })}${badge}</button>`;
      } else if (shiftFrom) {
        const m = t.moves[k];
        if (help && m) h += `<button class="cell drop fit" ${pos} data-sx="${x}" data-sy="${y}" aria-label="${y + 1}. sor, ${x + 1}. oszlop: ${m.pts} pont"><span>+${m.pts}</span></button>`;
        else if (!help) h += `<button class="cell drop" ${pos} data-sx="${x}" data-sy="${y}" aria-label="${y + 1}. sor, ${x + 1}. oszlop"></button>`;
      }
    }
    return h + seams((x, y) => (s.board[Engine.key(x, y)] || {}).id, R.cols, R.rows);
  }
  function boardHTML() {
    if (shifting()) return shiftBoardHTML();
    const mine = s.phase === 'play' && !cur().bot && viewer() === cur() && selected;
    const lastPlay = [...s.log].reverse().find(e => e.type === 'play' || e.type === 'round');
    const fresh = lastPlay !== animated;
    animated = lastPlay;
    let h = '';
    for (let y = 0; y < R.rows; y++) for (let x = 0; x < R.cols; x++) {
      const b = s.board[Engine.key(x, y)], pos = `style="--x:${x};--y:${y}"`;
      if (b) {
        const last = lastPlay && lastPlay.type === 'play' && lastPlay.x === x && lastPlay.y === y;
        h += `<div class="cell filled${last ? ' last' + (fresh ? ' drop-in' : '') : ''}" ${pos} data-id="${b.id}"${s.exam ? ' data-hide' : ''}>${cardHTML(b.id, { hideBubbles: s.exam })}</div>`;
      } else if (mine) {
        const p = Engine.preview(s, selected, x, y);
        if (s.exam) h += `<button class="cell drop" ${pos} data-x="${x}" data-y="${y}" aria-label="${y + 1}. sor, ${x + 1}. oszlop"></button>`;
        else if (p.ok) h += `<button class="cell drop ${p.links.length ? 'fit' : 'fresh'}" ${pos} data-x="${x}" data-y="${y}"
          aria-label="${y + 1}. sor, ${x + 1}. oszlop: ${p.total} pont"><span>+${p.total}</span></button>${pairSeams(selected, x, y, p.links)}`;
      }
    }
    return h + seams((x, y) => (s.board[Engine.key(x, y)] || {}).id, R.cols, R.rows);
  }

  /** Döntés a kijátszott lap képességéről. Az értékek a s.pending.options indexei. */
  function chooseHTML() {
    const pd = s.pending, fx = deck.effects[pd.effect];
    const box = (title, text, inner) => `<div class="msg choose"><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}${inner}</div>`;
    const btns = list => `<div class="btns">${list.map(([i, label, quiet]) => `<button${quiet ? '' : ' class="primary"'} data-choice="${i}">${label}</button>`).join('')}</div>`;
    const big = id => cardHTML(id, { big: true, hideBubbles: s.exam });
    const pick = ids => `<div class="hand">${ids.map(id => `<button class="pick" data-choice="${pd.options.indexOf(id)}">${big(id)}</button>`).join('')}</div>`;
    const cards = pd.options.filter(Boolean), none = pd.options.indexOf(null);
    switch (pd.step) {
      case 'target': return box(`${fx.name}: kit választasz?`, pd.second ? `Győztél, ezért még egy ellenfelet megtámadhatsz ${pd.power}-es erővel.` : `${fxText(fx)}${pd.power == null ? '' : ` Most az erőd ${pd.power}.`}`,
        btns(pd.options.map((id, i) => [i, `${name(id)} (${[s.players[id].score + ' pont', s.players[id].shield && 'pajzs'].filter(Boolean).join(', ')})`])));
      case 'hire': return box(`${fx.name}: fizetsz zsoldot?`, '', btns(pd.options.map((n, i) => [i, n ? `${n * R.hirePrice} pontért ${pd.power + n}-es erő` : `Nem fizetek, marad ${pd.power}-es erő`, !n])));
      case 'keep': return box('Melyik lapot teszed félre?', 'A következő körödben húzás helyett ezt veszed kézbe.', pick(cards));
      case 'order': return box(pd.picked.length ? 'Melyik legyen a következő?' : 'Melyik lap legyen a pakli tetején?', '', pick(cards));
      case 'take': { const held = s.players[s.current].hand;
        if (fx.aside) return box('Melyik királyt teszed félre?', 'A következő körödben a húzott lapod a dobópakliba kerül, a király a kezedbe. Utána kijátszhatod vagy megtarthatod.', pick(cards) + btns([[none, 'Egyiket sem', true]]));
        return box('Melyik királyt veszed kézbe?', fx.drop && held.length ? `Ha felveszel egy királyt, a kezedben lévő ${held.map(id => '<b>' + esc(byId[id].name) + '</b>').join(', ')} a dobópakliba kerül.` : '', pick(cards) + btns([[none, 'Egyiket sem', true]])); }
      case 'discard': return box('Egyik lapod sem illeszthető', 'Melyiket teszed a dobópakliba? A köröd ezzel véget ér.', pick(cards));
      case 'salvage': return box('Melyik lapot teszed félre a dobópakliból?', fx.burn ? 'A következő körödben a húzott lapod a dobópakliba kerül, ez a lap a kezedbe.' : 'A következő körödben húzás helyett ezt veszed kézbe.', pick(cards) + btns([[none, 'Egyiket sem', true]]));
      case 'reuse': return box('Melyik lap képességét használod?', '', pick(cards));
      case 'move': {
        // Laponként a legtöbb pontot érő hely (legfeljebb 8 lap), a mellette lévő illő lapokkal leírva.
        const first = pd.options.map((o, i) => [o, i]).filter(([o], i) => o && pd.options.findIndex(q => q && q.id === o.id) === i).slice(0, 8);
        const at = o => o.p.links.map(l => esc(byId[l.id].name)).join(', ') + ' mellé';
        return box('Melyik lapot viszed új helyre?', fxText(fx), btns([...first.map(([o, i]) => [i, `${esc(byId[o.id].name)} → ${at(o)}: +${o.p.total}`]), [none, 'Egyiket sem', true]]));
      }
      case 'exchange': {
        // A legtöbb pontot érő cserék elöl (legfeljebb 10).
        const list = pd.options.map((o, i) => [o, i]).filter(([o]) => o).slice(0, 10);
        return box('Melyik két lap cseréljen helyet?', fxText(fx), btns([...list.map(([o, i]) => [i, `${esc(byId[o.a].name)} ⇄ ${esc(byId[o.b].name)}: +${o.pts}`]), [none, 'Egyiket sem', true]]));
      }
      case 'shift': {
        // Kézi áthelyezés vagy csere: a lapokat az asztalon választja ki a játékos (shiftBoardHTML).
        const from = shiftFrom && s.board[shiftFrom], t = from ? shiftTargets(shiftFrom) : null, n = t ? Object.keys(t.moves).length + Object.keys(t.swaps).length : 0;
        const text = !from ? 'Kattints arra a kint lévő lapra, amelyet áthelyeznél vagy cserélnél (a most lerakott lap kivételével).' + (s.exam ? '' : ' A szaggatott keretes lapok mozdíthatók.')
          : `Kiválasztva: <b>${esc(byId[from.id].name)}</b>. Kattints egy üres helyre, ahová áthelyezed, vagy egy másik lapra, amellyel helyet cserél. `
            + (s.exam ? '' : n ? 'A keretes helyek és lapok szabályosak; a szám a pontot mutatja. ' : 'Ez a lap most sehová sem tehető. ') + 'A lapra újra kattintva visszavonod.' + (notice ? `</p><p class="warn"><b>${notice}</b>` : '');
        return box(`${fx.name}: áthelyezés vagy csere`, `${fxText(fx)}</p><p>${text}`, btns([[none, 'Kihagyom', true]]));
      }
      case 'swap': return box(`${name(pd.target)} lapja: cseréltek?`, '', `<div class="hand">${big(pd.seen)}</div>` + btns([[0, 'Csere'], [1, 'Megtartom a sajátomat', true]]));
      case 'look': return box(`${name(pd.target)} lapja`, '', `<div class="hand">${big(pd.seen)}</div>` + btns([[0, 'Rendben']]));
      case 'decide': case 'vote': {
        // Kiesés vagy kimaradás: a felfedett lapok nyilvánosak, ezért a döntő játékosnak nem kell egyedül néznie a képernyőt.
        const shown = pd.ev.shown.map(q => `${name(q.p)}: ${esc(byId[q.card].name)} (${q.v})`).join(', ');
        const so = pd.step === 'vote' && pd.votes.length ? ` Eddig ${pd.votes.filter(q => q.v === 'out').length} szavazat a kiesésre, ${pd.votes.filter(q => q.v === 'skip').length} a kimaradásra.` : '';
        return box(`${fx.name}: ${name(pd.who)} ${pd.step === 'vote' ? 'szavaz' : 'dönt'}`, `${shown}.</p><p>${name(pd.target)} lapja a legkisebb. Essen ki a fordulóból, vagy csak a következő köréből maradjon ki?${so}`,
          btns([[0, 'Essen ki'], [1, 'Csak maradjon ki', true]]));
      }
    }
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
    if (s.phase === 'choose' && !actor().bot) return chooseHTML();
    if (s.phase === 'choose' && actor() !== c) return `<div class="msg"><h2>${esc(actor().name)} ${s.pending.step === 'vote' ? 'szavaz' : 'dönt'}…</h2></div>`;
    const v = viewer();
    if (!v && !c.bot) return `<div class="msg"><h2>${esc(c.name)} következik</h2><p>Add át a gépet, hogy más ne lássa a lapokat.</p><div class="btns"><button class="primary" data-act="reveal">Mutasd a lapjaimat</button></div></div>`;
    if (!v) return `<div class="msg"><h2>${esc(c.name)} gondolkodik…</h2></div>`;
    const my = v === c && s.phase === 'play', drawing = v === c && s.phase === 'draw';
    const noDraw = my && (() => { for (let i = s.log.length - 1; i >= 0; i--) { const e = s.log[i]; if (e.player !== v.id) continue; if (e.type === 'nodraw') return e; if (e.type === 'play') return null; } return null; })();
    const fits = my && selected && !s.exam && Engine.legalMoves(s, selected).length;
    const hint = notice || (v.out ? 'Kiestél ebből a fordulóból. A pontjaid megmaradnak.'
      : drawing ? 'Húzz egy lapot: kattints a paklira.'
      : !my ? `${esc(c.name)} gondolkodik…`
        : selected ? (s.exam ? 'Válassz helyet az asztalon. Legalább egy érintkező laphoz illeszkednie kell.' : fits ? 'Tedd egy bekeretezett helyre. A szám a pontodat mutatja.'
          : Object.keys(s.board).length ? 'Ez a lap most egyik kint lévő laphoz sem illik, és azonos kategóriájú lap mellé sem tehető. Válaszd a másikat.'
            : 'Ez a forduló első lapja: kattints bármelyik helyre.')
          : noDraw ? `Ebben a körödben nem húzol, mert az előző körödben kijátszottad: ${esc(byId[noDraw.card].name)} (${esc(deck.effects[byId[noDraw.card].effect].name)}). Játszd ki a kezedben lévő lapot.` : 'Válassz egy lapot a kezedből.');
    return `<div class="hand">${v.hand.map(id => `<button class="pick${selected === id ? ' on' : ''}" data-card="${id}" draggable="${my}" ${my ? '' : 'disabled'} aria-pressed="${selected === id}">${cardHTML(id, { big: true, hideBubbles: s.exam })}</button>`).join('')}</div>
      <p class="hint" role="status"><b>${my || drawing ? (humans().length > 1 ? esc(v.name) + ', te jössz' : 'Te jössz') : esc(v.name)}</b><br>${hint}${my && selected ? `<span class="info">${effectHTML(selected)}</span>` : ''}${(v.aside || []).length ? `<span class="info">Félretéve a következő körödre: ${v.aside.map(id => `<b>${esc(byId[id].name)}</b>`).join(', ')}${v.burn ? '. A húzott lapod a dobópakliba kerül.' : ''}</span>` : ''}</p>`;
  }

  /** A pakli (képpel lefelé) és a dobópakli (a legfelső lap képpel felfelé). */
  function pilesHTML() {
    const v = viewer(), canDraw = s.phase === 'draw' && v && v === cur(), top = s.discard[s.discard.length - 1];
    return `<div class="piles">
      <button class="pile deckpile${canDraw ? ' ready' : ''}" data-act="draw"${canDraw ? '' : ' disabled'} aria-label="Pakli: ${s.draw.length} lap${canDraw ? '. Kattints a húzáshoz.' : ''}">
        ${s.draw.length ? '<span class="back"></span>' : '<span class="empty"></span>'}<span class="cnt">${s.draw.length}</span><span class="lbl">Pakli</span></button>
      <button class="pile discardpile${showPile ? ' on' : ''}" data-act="pile" aria-expanded="${showPile}" aria-label="Dobópakli: ${s.discard.length + under()} lap${under() ? `, ebből ${under()} képpel lefelé alul` : ''}. Kattints, hogy lásd a lapjait.">
        ${top ? cardHTML(top, { hideBubbles: s.exam }) : under() ? '<span class="back"></span>' : '<span class="empty"></span>'}<span class="cnt">${s.discard.length + under()}</span><span class="lbl">Dobópakli</span></button>
    </div>`;
  }

  function pileListHTML() {
    return `<div class="msg pilelist"><h2>Dobópakli: ${s.discard.length + under()} lap</h2>${under() ? `<p>Legalul ${under()} lap fekszik képpel lefelé (a pakli maradéka a forduló elejéről). Ezeket csak a véletlen húzás érheti el.</p>` : ''}
      ${s.discard.length ? `<p>Ide kerülnek a lapok, amelyeket senki sem tudott letenni. A legutóbbi van elöl. Néhány képesség innen vesz vissza lapot.</p>
        <div class="hand">${s.discard.slice().reverse().map(id => cardHTML(id, { big: true, hideBubbles: s.exam })).join('')}</div>` : `<p>${under() ? 'Képpel felfelé még nincs rajta lap.' : 'Még üres.'} Ide kerül a lap, ha valaki egyik lapját sem tudja letenni.</p>`}
      <div class="btns"><button class="primary" data-act="pile">Bezár</button></div></div>`;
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
          <span class="st">${p.out ? 'kiesett' : [p.skip && 'kimarad', p.aside && p.aside.length && 'félretett lap', p.shield && 'pajzs', p.immune != null && 'védett'].filter(Boolean).join(', ')}</span>
          <span class="sc">${p.score}</span></li>`).join('')}</ol>
        <p class="meta"><span>Forduló: ${s.round}/${s.rounds}</span><button class="quiet" data-act="quit">${quitAsked ? 'Biztos? A parti elvész.' : 'Új játék'}</button></p>
        <div class="log" aria-live="polite">${s.log.slice(-14).reverse().map((e, i) => `<div class="ev ${e.type}${i ? '' : ' new'}">${logHTML(e)}</div>`).join('')}</div>
      </aside>
      <div class="tray">${pilesHTML()}${showPile ? pileListHTML() : handHTML()}</div>`;
    root.querySelector('.boardwrap').scrollLeft = scroll;
    root.querySelector('.choose')?.scrollIntoView({ block: 'nearest' });
  }

  // ---------- Vezérlés ----------
  function next() {
    clearTimeout(timer);
    if (!s || s.phase === 'over' || s.phase === 'roundover' || !(s.phase === 'choose' ? actor() : cur()).bot) return;
    timer = setTimeout(() => {
      if (s.phase === 'choose') Engine.choose(s, Engine.botChoose(s));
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

  /** Áthelyezés/csere kattintásai: első kattintás a mozgatandó lap, a második az üres hely vagy a cserepár. */
  function shiftClick(d) {
    if (!shifting()) return;
    const k = d.shift || Engine.key(+d.sx, +d.sy);
    if (d.shift && !shiftFrom) { shiftFrom = k; notice = ''; return render(); }
    if (d.shift && k === shiftFrom) { shiftFrom = null; notice = ''; return render(); }
    const t = shiftTargets(shiftFrom), hit = d.shift ? t.swaps[k] : t.moves[k];
    if (!hit) {
      notice = d.shift ? 'Ez a csere nem szabályos: mindkét lapnak illenie kell legalább egy szomszédjához az új helyén, és az asztalnak egyben kell maradnia.'
        : 'Ide nem teheted: a lapnak illenie kell legalább egy szomszédjához, és az asztalnak egyben kell maradnia.';
      return render();
    }
    const who = s.current; shiftFrom = null; notice = '';
    Engine.choose(s, hit.i);
    if (s.current !== who) revealed = null;
    render(); next();
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !s) return;
    const d = b.dataset;
    if (d.card) { selected = selected === d.card ? null : d.card; notice = ''; render(); root.querySelector(`[data-card="${d.card}"]`)?.focus(); }
    else if (d.x) place(+d.x, +d.y);
    else if (d.shift || d.sx) shiftClick(d);
    else if (d.choice) {
      const who = s.current, i = +d.choice, o = s.pending.options[i];
      Engine.choose(s, ['move', 'exchange', 'shift'].includes(s.pending.step) && o ? i : o);
      shiftFrom = null; notice = '';
      if (s.current !== who) revealed = null;
      render(); next();
    } else if (d.act === 'reveal') { revealed = s.current; render(); }
    else if (d.act === 'draw') { if (s.phase === 'draw') { Engine.drawCard(s); notice = ''; render(); next(); } }
    else if (d.act === 'pile') { showPile = !showPile; render(); }
    else if (d.act === 'round') { Engine.startRound(s); revealed = selected = null; render(); next(); }
    else if (d.act === 'again') { s = null; renderSetup(); }
    else if (d.act === 'quit') {
      if (quitAsked) { clearTimeout(timer); s = null; renderSetup(); window.scrollTo(0, 0); }
      else { quitAsked = true; b.textContent = 'Biztos? A parti elvész.'; setTimeout(() => { quitAsked = false; const q = root.querySelector('[data-act=quit]'); if (q) q.textContent = 'Új játék'; }, 4000); }
    }
    else if (d.act === 'essay') EssayView.fromBoard(s.board);
  });

  // Húzd és ejtsd (egérrel); érintőképernyőn koppintással megy.
  root.addEventListener('dragstart', e => {
    const b = e.target.closest?.('[data-card]');
    if (!b) return;
    e.dataTransfer.setData('application/x-tori-lap', b.dataset.card);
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

  window.GameView = { running: () => !!s && s.phase !== 'over' };
  renderSetup();
})();
