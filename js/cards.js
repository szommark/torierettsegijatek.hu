/* Közös rajzoló: ikonok, buborékok, kártyák, illesztések. */
(function () {
  // A pakli a címsorból jön: ?pakli=anjouk
  const ORDER = ['gorogorszag', 'anjouk', 'hunyadiak', 'xxiszazad', 'hideghaboru'];
  const wanted = new URLSearchParams(location.search).get('pakli');
  const deck = window.DECKS[ORDER.includes(wanted) ? wanted : ORDER[0]];
  const byId = Object.fromEntries(deck.cards.map(c => [c.id, c]));
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  // ---- Kategória-ikonok ----
  const leaves = [[6.6, 18.6, 25], [4.4, 15.4, 5], [3.6, 11.6, -12], [4.4, 7.9, -32], [6.9, 4.9, -52]]
    .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="1.35" ry="2.5" transform="rotate(${r} ${x} ${y})"/>`).join('')
    + [[8.6, 16.2, 75], [7, 12.8, 58], [7, 9.2, 38]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="1.1" ry="2.1" transform="rotate(${r} ${x} ${y})"/>`).join('');
  const ICONS = {
    'kultúra': '<path d="M12 2 22 7.2V9H2V7.2zM3.8 10.4h2.8v7.8H3.8zM8.4 10.4h2.8v7.8H8.4zM12.9 10.4h2.8v7.8h-2.8zM17.4 10.4h2.8v7.8h-2.8zM2.6 19.4h18.8V22H2.6z"/>',
    'hadi': '<path d="M5.2 20.5C2.3 13 4 4.6 12.2 2.2c4-1.1 7.6.3 9.3 2.6-2-.5-4-.4-5.700.2C9.800 6.800 6.800 12.500 8 20.500z"/><path fill-rule="evenodd" d="M9.600 21.800c-1-7 .6-13.200 6.400-14.600 3.400-.5 5.400 2 5.600 5.600l.3 3.600h-3l-.8-2.600h-3.600l2.500 3.400-1.200 4.600zM15 11.600h5.200c-.2-1-.5-1.700-1-2.300-1.700.2-3.200 1-4.200 2.300z"/>',
    'politika': `<g>${leaves}</g><g transform="matrix(-1 0 0 1 24 0)">${leaves}</g>`,
    'társadalom': '<circle cx="5" cy="8.200" r="2.700"/><path d="M.5 18.500v-2.300c0-2.600 1.900-4.200 4.500-4.200 1 0 1.900.2 2.600.7-1 1-1.600 2.400-1.600 4v1.800z"/><circle cx="19" cy="8.200" r="2.700"/><path d="M23.500 18.500v-2.300c0-2.600-1.900-4.200-4.500-4.200-1 0-1.900.2-2.600.7 1 1 1.600 2.400 1.600 4v1.800z"/><circle cx="12" cy="8.400" r="3.300"/><path d="M7 20.800v-3.300c0-2.900 2.100-4.700 5-4.700s5 1.800 5 4.700v3.300z"/>',
    'helyszín': '<path fill-rule="evenodd" d="M12 1.800c4.200 0 7.400 3.200 7.400 7.300 0 5-5.200 10-7.400 13.100C9.800 19.100 4.600 14.100 4.600 9.100c0-4.100 3.200-7.300 7.400-7.300zm0 4.400a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>',
    'gazdaság': '<path d="M12 3c5 0 9 1.600 9 3.600S17 10.200 12 10.200 3 8.600 3 6.600 7 3 12 3zM3 9.400c1.600 1.500 5 2.400 9 2.400s7.400-.9 9-2.400v2.800c0 2-4 3.600-9 3.600s-9-1.600-9-3.600zM3 15c1.600 1.500 5 2.400 9 2.400s7.400-.9 9-2.400v2.600c0 2-4 3.600-9 3.600s-9-1.600-9-3.600z"/>'
  };
  // XXI. század: a magyar politika a politika jele, az uniós intézmények az oszlopos épület, az integráció két összefonódó gyűrű.
  ICONS['magyar politika'] = ICONS['politika'];
  ICONS['uniós intézmények'] = ICONS['kultúra'];
  ICONS['európai integráció'] = '<path fill-rule="evenodd" d="M8.500 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 2.400a4.600 4.600 0 1 0 0 9.200 4.600 4.600 0 0 0 0-9.200z"/><path fill-rule="evenodd" d="M15.500 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 2.400a4.600 4.600 0 1 0 0 9.200 4.600 4.600 0 0 0 0-9.200z"/>';
  // Hidegháború: a világpolitika földgömb, a megosztott Európa fal, a dekolonizáció elszakadt lánc.
  ICONS['világpolitika'] = '<path fill-rule="evenodd" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1.200 2.300C8.600 6.500 7.700 9 7.600 11h3.200zm2.400 0V11h3.200c-.1-2-1-4.500-3.200-6.700zM4.300 11h1.900c.1-2 .7-4.200 1.800-6a8 8 0 0 0-3.700 6zm13.500 0h1.900a8 8 0 0 0-3.700-6c1.100 1.800 1.700 4 1.800 6zM4.300 13a8 8 0 0 0 3.700 6c-1.100-1.800-1.700-4-1.800-6zm3.300 0c.1 2 1 4.500 3.200 6.700V13zm5.600 0v6.700c2.200-2.200 3.100-4.700 3.200-6.700zm4.600 0c-.1 2-.7 4.200-1.800 6a8 8 0 0 0 3.700-6z"/>';
  ICONS['megosztott Európa'] = '<path d="M2 4h9v4.500H2zm11 0h9v4.500h-9zM2 10.500h4V15H2zm6 0h8V15H8zm10 0h4V15h-4zM2 17h9v4.500H2zm11 0h9v4.500h-9z"/>';
  ICONS['dekolonizáció és harmadik világ'] = '<path d="M3.500 12.500 7.700 8.300a3.300 3.300 0 0 1 4.700 0l.7.7-1.600 1.600-.7-.7a1 1 0 0 0-1.400 0L5.100 14.100a1 1 0 0 0 0 1.400l.4.4a1 1 0 0 0 1.400 0l1.300-1.300 1.600 1.600-1.300 1.300a3.300 3.300 0 0 1-4.700 0l-.4-.4a3.300 3.300 0 0 1 0-4.700zm17 -1 -4.200 4.200a3.300 3.300 0 0 1-4.700 0l-.7-.7 1.600-1.600.7.7a1 1 0 0 0 1.400 0l4.300-4.200a1 1 0 0 0 0-1.400l-.4-.4a1 1 0 0 0-1.400 0l-1.300 1.300-1.600-1.600 1.300-1.300a3.300 3.300 0 0 1 4.700 0l.4.4a3.300 3.300 0 0 1 0 4.700zM11 1.500h2v3.200h-2zm0 17.800h2v3.200h-2z"/>';
  const icon = cat =>`<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[cat] || ''}</svg>`;

  // ---- Buborékok: félkörök az oldalakon, negyedkörök a sarkokban ----
  // Minden méret a lap oldalának százaléka, így képernyőn és papíron is ugyanott van.
  const GEO = { pitch: 15.3, r: 7, corner: 11 };
  const along = slot => 50 + GEO.pitch * slot;

  /** A lap szélére rajzolt fél buborékok. */
  function edges(c, hide) {
    let h = '';
    for (const t of c.tokens) {
      const th = deck.threads[t.thread];
      if (t.corner) {
        // Minden sarokban a teljes kör számának egy negyede van: csak négy lap közepén olvasható.
        for (const [x, y] of [[0, 0], [100, 0], [0, 100], [100, 100]]) h += `<circle cx="${x}" cy="${y}" r="${GEO.corner}" fill="${th.color}"/><text class="five" x="${x}" y="${y + 6.1}">${Engine.RULES.structureBonus[4]}</text>`;
        continue;
      }
      if (hide) continue;
      for (const side of 'NESW') {
        const p = along(Engine.slotOn(t, side)), d = 3.3; // d: a betű távolsága a lap szélétől
        const [x, y, lx, ly] = { N: [p, 0, p, d], S: [p, 100, p, 100 - d], W: [0, p, d, p], E: [100, p, 100 - d, p] }[side];
        // A kiemelt párok félkörén betű helyett "+" vagy "3" áll, sötét kerettel.
        h += t.mark ? `<circle class="key" cx="${x}" cy="${y}" r="${GEO.r}" fill="${th.color}"/><text class="key" x="${lx}" y="${ly + 2.4}">${t.mark}</text>`
          : `<circle cx="${x}" cy="${y}" r="${GEO.r}" fill="${th.color}"/><text x="${lx}" y="${ly + 1.9}">${th.letter}</text>`;
      }
    }
    const names = hide ? '' : [...new Set(c.tokens.map(t => deck.threads[t.thread].name))].join(', ');
    return `<svg class="edges" viewBox="0 0 100 100" ${names ? `role="img" aria-label="Buborékok: ${names}"` : 'aria-hidden="true"'}>${h}</svg>`;
  }

  /** Összeállt, teljes buborék. Kiemelt párnál a +3 látszik benne. */
  function joined(m, points = true) {
    const th = deck.threads[m.thread];
    if (m.key && points) return `<svg class="bubble key" viewBox="0 0 24 24" role="img" aria-label="Kiemelt pár: +${Engine.RULES.pairBonus} pont"><circle cx="12" cy="12" r="10.8" fill="${th.color}" stroke="#1b201c" stroke-width="2"/><text x="12" y="16.2" font-size="12" fill="#fff">+${Engine.RULES.pairBonus}</text></svg>`;
    return `<svg class="bubble" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="${th.color}" stroke="#1b201c" stroke-width="1.6"/><text x="12" y="16.4" font-size="12.5" fill="#fff">${th.letter}</text></svg>`;
  }

  /** Kis ábra a szabályhoz: 'full' teljes kör, 'key' kiemelt pár, 'color' két szín, 'shift' elcsúszott félkörök. */
  function fitDemo(kind) {
    const [{ color: a }, { color: other }] = Object.values(deck.threads), b = kind === 'color' ? other : a, y2 = kind === 'shift' ? 36 : 22, y1 = kind === 'shift' ? 14 : 22;
    return `<svg class="demo" viewBox="0 0 100 50" aria-hidden="true"><rect x="1" y="1" width="49" height="48" fill="#fdfdfa" stroke="#6f7867"/><rect x="50" y="1" width="49" height="48" fill="#fdfdfa" stroke="#6f7867"/>
      <path d="M50 ${y1 - 10}a10 10 0 0 0 0 20z" fill="${a}"/><path d="M50 ${y2 - 10}a10 10 0 0 1 0 20z" fill="${b}"/>${kind === 'key'
      ? '<circle cx="50" cy="22" r="10" fill="none" stroke="#1b201c" stroke-width="1.6"/><g fill="#fff" font-size="11" font-weight="700" text-anchor="middle"><text x="45.500" y="26">+</text><text x="54.500" y="26">3</text></g>' : ''}</svg>`;
  }

  const fxText = fx => fx.text.replace('@HIRE@', Engine.RULES.hirePrice);

  /** A lap pontszabálya és különleges képessége. */
  function effectHTML(id) {
    const c = byId[id], fx = c.effect && deck.effects[c.effect];
    const quad = Engine.quadOf(c);
    return [
      quad && `<b>Négyes: ${esc(deck.threads[quad].name)}.</b> Lapjai sarokkal is illenek.`,
      fx && `<b>${fx.name}.</b> ${fxText(fx)}`,
      !quad && !fx && 'Nincs külön képessége, de lapokat köthet össze.'
    ].filter(Boolean).join(' ');
  }

  const picture = id => (deck.images[id] ? `img/${deck.id}/${id}.jpg` : '');

  /** Kártya. opts: {big, hideBubbles} */
  function cardHTML(id, opts = {}) {
    const c = byId[id];
    const pic = picture(id);
    return `<span class="card${opts.big ? ' big' : ''}${pic ? ' pic' : ''}" data-cat="${c.cat}">${pic ? `<img class="art" src="${pic}" alt="" draggable="false">` : ''}${edges(c, opts.hideBubbles)}
      <span class="head">${icon(c.cat)}<span class="val" aria-label="${c.value} pont">${c.value}</span></span>
      ${pic ? '<span class="body">' : ''}<span class="name">${!opts.big && deck.hyphens[id] ? esc(deck.hyphens[id]).replace('|', '-<br>') : esc(c.name)}</span>${opts.big ? `<span class="fx">${effectHTML(id)}</span>` : ''}${pic ? '</span>' : ''}</span>`;
  }

  const seam = (x, y, cls, inner) => `<span class="seam ${cls}" style="--x:${x};--y:${y}">${inner}</span>`;

  /** Hol állna össze +3, ha az id lap az (x,y) helyre kerülne? links: az Engine.preview találatai. */
  function pairSeams(id, x, y, links) {
    return links.filter(l => l.key).map(l => {
      const dx = l.x - x, dy = l.y - y, first = dx + dy > 0; // a jobb/alsó szomszédnál az új lap a bal/felső
      const k = Engine.match(byId[first ? id : l.id], byId[first ? l.id : id]).find(q => q.key), p = along(k.slot) / 100;
      return seam(dx ? x + (first ? 1 : 0) : x + p, dy ? y + (first ? 1 : 0) : y + p, 'maybe', joined(k));
    }).join('');
  }

  /** Illesztések egy rácson. get(x,y) -> lapazonosító vagy null. points: látszódjon-e a +3. */
  function seams(get, cols, rows, { breaks = false, points = true } = {}) {
    let h = '';
    const put = (...a) => { h += seam(...a); };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const a = get(x, y);
      if (!a) continue;
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const b = x + dx < cols && y + dy < rows ? get(x + dx, y + dy) : null;
        if (!b) continue;
        const m = Engine.match(byId[a], byId[b]);
        // A teljes kör pontosan ott van, ahol a két félkör összeér. A sarkok negyedkörei maguktól összeállnak.
        m.filter(k => !k.corner).forEach(k => {
          const p = along(k.slot) / 100;
          put(x + (dx ? 1 : p), y + (dy ? 1 : p), k.key && points ? 'plus' : '', joined(k, points));
        });
        if (!m.length && breaks && dx) put(x + 1, y + 0.5, 'broken', '?');
      }
    }
    return h;
  }

  /** Témakör-választó; a váltás újratölti az oldalt (lásd main.js). */
  const deckSelect = () => `<select class="deckpick" aria-label="Témakör">${ORDER.map(id => `<option value="${id}"${id === deck.id ? ' selected' : ''}>${esc(window.DECKS[id].title)}</option>`).join('')}</select>`;

  /** A képek forrásai. licensed: csak azok, amelyeknél kötelező a szerzőt és a licencet feltüntetni. */
  const creditsHTML = licensed => Object.entries(deck.images).filter(([, p]) => !licensed || p.licenseUrl).map(([id, p]) => `${esc(byId[id].name)}: <a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a>, ${esc(p.by)}, ${p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a>, kivágva` : esc(p.license)}`).join('; ') + '.';

  // ---- A szabályok közös részei (Szabályok fül és nyomtatható lap) ----
  const has = f => deck.cards.some(f);
  /** A pakli négyesei: szál -> lapok. */
  const quads = Object.entries(deck.threads).map(([k, th]) => ({ th, cards: deck.cards.filter(c => Engine.quadOf(c) === k) })).filter(q => q.cards.length);
  const quadList = () => quads.map(q => `<span class="sw" style="background:${q.th.color}">${q.th.letter}</span><b>${esc(q.th.name)} (${q.cards.length} lap):</b> ${q.cards.map(c => esc(c.name)).join(', ')}`).join('<br>');
  const fxKinds = new Set(Object.values(deck.effects).map(f => f.kind));
  /** A véletlen húzás a dobópakliból (Hadjáratok), ha van ilyen képesség a pakliban: csak ez éri el a képpel lefelé fekvő maradékot. */
  const fortune = Object.values(deck.effects).find(f => f.kind === 'fortune');
  const underText = () => fortune
    ? `Ezeket a lapokat a dobópakliból választó képességek nem látják, csak a véletlen húzás (${esc(fortune.name)}) érheti el őket.`
    : 'Ezeket a lapokat senki sem nézheti meg, és a dobópakliból választó képességek sem látják.';

  /** A pontozás sorai; csak azok, amelyek ebben a pakliban előfordulnak. */
  const scoringRows = () => {
    const R = Engine.RULES, b = R.structureBonus;
    return [
      ['Minden lap', 'A lap saját értéke, és azoknak a lapoknak az értéke, amelyekhez közvetlenül hozzáér.'],
      ['Azonos kategória', `Ha a lap egyik kint lévőhöz sem illik, de az oldalával egy ugyanolyan kategóriájú lap mellé teheted, leteheted. Ilyenkor a saját értékét és +${R.sameCat} pontot kapod, akárhány ilyen lap mellé kerül; a szomszédok értéke nem számít. Képessége és más bónusza ilyenkor nincs. Ha a lap illeszkedik egy másikhoz, és mellette nem illő, azonos kategóriájú lap is van, azért is összesen +${R.sameCat} pont jár.`],
      ['Kiemelt pár', `+${R.pairBonus} pont, ha egy <b>+</b> és egy <b>3</b> jelű félkör áll össze teljes körré. Mindegy, melyik lap került le előbb.`],
      quads.length && ['Négyes', `A négyes lapjainak sarkaiban azonos színű negyedkörök vannak: ezek a lapok egymáshoz oldallal és sarokkal is illeszkednek. A négyesnek több mint négy lapja van, és bármely négy lapja kiadja a teljes négyest. Csak a teljes négyes ér pontot: ha a most letett lap egyik sarkában a négyes négy lapja 2×2-es blokkban összeér, vagyis mind a négy negyed összeáll, +${b[4]} pont; ekkor olvasható a kör közepén az ${b[4]}-ös. Egy partiban több teljes négyes is összeállhat.<br>${quadList()}`],
      has(c => (deck.effects[c.effect] || {}).bonus?.some(x => x.double)) && [`${icon('gazdaság')} Kétszeres érték`, 'Lerakáskor a lapon megnevezett érintett lapok értéke még egyszer számít.']
    ].filter(Boolean).map(([a, t]) => `<tr><th>${a}</th><td>${t}</td></tr>`).join('');
  };

  /** A képességekben előforduló szavak. */
  const terms = () => [
    ['Párbaj', 'A célpont felfedi a lapját. Vond ki a párbaj erejéből a lap értékét. Ha az eredmény 2 vagy több, a célpont kiesik. Ha 1, kimarad. Ha 0 vagy kevesebb, kivédte.'],
    ['Kimaradás', 'A játékos a következő körében húz, de a húzott lapot a dobópakliba teszi, és nem játszik ki lapot.'],
    ['Kiesés', 'A játékos a forduló végéig nem játszik, a lapja a pakli aljára kerül, a pontjai megmaradnak. Ha már csak ketten játszanak, kiesés helyett kimaradás jár.'],
    ['Pajzs', 'A következő ellened irányuló hatás nem érvényesül, utána a pajzs elvész.'],
    fxKinds.has('immune') && ['Védettség', 'A következő köröd kezdetéig semmilyen hatás nem érhet.'],
    ['Érintett lap', `Amelyhez a lap az oldalával hozzáér, és illik hozzá, vagy a négyesének egy lapja, amelyhez a sarkával ér. Csak az érintett lapok számítanak a pontozásban. A lap olyan lap mellé is kerülhet, amelyhez nem illik, ha legalább egy másikhoz illeszkedik; a nem illő szomszéd értéke nem számít (ha azonos kategóriájú, összesen +${Engine.RULES.sameCat} pont jár).`],
    fxKinds.has('move') && ['Áthelyezés', 'Egy kint lévő lapot új helyre teszel, ahol legalább egy laphoz illik. Hogy mennyi pont jár érte, a lap szövege mondja meg; a mozgatott lap képessége nem lép életbe. Az asztal nem eshet két részre.'],
    fxKinds.has('exchange') && ['Helycsere', 'Két kint lévő lap helyet cserél. Mindkettőnek illenie kell az új helyén legalább egy laphoz. Pont csak az így újonnan összeálló teljes négyesért jár.'],
    ['Dobópakli', `Ha egyik lapod sem tehető le (sem illeszkedéssel, sem azonos kategória mellé), az egyiket képpel felfelé a dobópakliba teszed, és véget ér a köröd. Ha a lapok száma nem osztható a játékosokéval, a pakli maradéka a forduló elején képpel lefelé a dobópakli alá kerül. ${underText()}`],
    (fxKinds.has('salvage') || Object.values(deck.effects).some(f => f.keep || f.steal)) && ['Félreteszed', 'Képpel lefelé magad elé teszed. A következő köröd elején húzás helyett ezt veszed kézbe. Így a köreid között mindig csak egy lap van a kezedben, a párbajban is azt kell felfedned.'],
    Object.values(deck.effects).some(f => f.nodraw) && ['Nem húzol', 'A következő köröd elején nem húzol, a kezedben lévő egy lapot játszod ki.']
  ].filter(Boolean);
  const termsHTML = () => terms().map(([a, t]) => `<b>${a}:</b> ${t}`).join(' ');

  // Az asztalon fekvő kis lap nagyban is látszik, ha rajta áll az egér (érintőképernyőn koppintásra).
  let peek = null, wait = 0;
  const hidePeek = () => { clearTimeout(wait); if (peek) peek.remove(); peek = null; };
  document.addEventListener('mouseover', e => {
    const cell = e.target.closest?.('.cell.filled');
    if (!cell) return hidePeek();
    if (cell === peek?.from) return;
    hidePeek();
    wait = setTimeout(() => {
      if (!cell.isConnected) return;
      const r = cell.getBoundingClientRect(), c = byId[cell.dataset.id], w = 224, h = 310;
      peek = document.createElement('div');
      peek.className = 'peek'; peek.from = cell;
      peek.innerHTML = `${cardHTML(c.id, { big: true, hideBubbles: 'hide' in cell.dataset })}<p>${esc(c.def)}</p>`;
      const x = r.right + 10 + w < innerWidth ? r.right + 10 : Math.max(4, r.left - w - 10);
      peek.style.left = x + 'px'; peek.style.top = Math.max(4, Math.min(r.top, innerHeight - h)) + 'px';
      document.body.append(peek);
    }, 450);
  });
  for (const ev of ['mousedown', 'dragstart', 'scroll']) document.addEventListener(ev, hidePeek, true);

  window.UI = { deck, byId, esc, icon, joined, fitDemo, effectHTML, fxText, cardHTML, seams, pairSeams, deckSelect, creditsHTML, scoringRows, termsHTML, quadList, underText };
})();
