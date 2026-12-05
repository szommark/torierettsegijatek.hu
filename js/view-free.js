/* Kirakó nézet: a lapok szabadon rakhatók bárhová, a pontokat a játék szabályai szerint számoljuk. */
(function () {
  const { deck, byId, esc, icon, cardHTML, seams } = UI;
  const R = Engine.RULES;
  const root = document.getElementById('view-free');
  const STORE = 'tori-kirako-' + deck.id;
  const CATS = [...new Set(deck.cards.map(c => c.cat))];

  // cells: a lerakás sorrendjében; mode: 'order' (mint a játékban) vagy 'last' (minden lap utolsóként)
  let st = { cells: [], mode: 'order' };
  let held = null;  // a kiválasztott lap
  let focus = null; // a részletesen mutatott lap
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved && Array.isArray(saved.cells) && saved.cells.every(c => byId[c.id] && c.x >= 0 && c.y >= 0 && c.x < R.cols && c.y < R.rows)) st = saved;
  } catch { /* nincs mentés, vagy a tárolás le van tiltva */ }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(st)); } catch { /* nem baj */ } };

  const at = (x, y) => st.cells.find(c => c.x === x && c.y === y);
  const where = id => st.cells.find(c => c.id === id);

  /** Lerakás: a lap a sor végére kerül (ő lesz a legutóbbi). Foglalt helyen a két lap helyet cserél. */
  function put(id, x, y) {
    const from = where(id), there = at(x, y);
    if (there && there.id === id) { held = null; return render(); }
    st.cells = st.cells.filter(c => c.id !== id);
    if (there) {
      st.cells = st.cells.filter(c => c !== there);
      if (from) st.cells.push({ id: there.id, x: from.x, y: from.y });
    }
    st.cells.push({ id, x, y });
    held = null; focus = id; save(); render();
  }
  function remove(id) { st.cells = st.cells.filter(c => c.id !== id); if (focus === id) focus = null; held = null; save(); render(); }

  const PARTS = [['saját', 'own'], ['érintett lapok', 'touched'], ['kiemelt pár', 'pair'], ['kultúra', 'culture'], ['négyes', 'structure'], ['azonos kategória', 'same'], ['képesség', 'power']];
  const partsText = p => PARTS.filter(([, k]) => p[k]).map(([n, k]) => `${n} ${p[k]}`).join(' + ');
  const cn = id => `<b>${esc(byId[id].name)}</b>`;

  /** Miért nem ér pontot a lap? */
  function why(p, i) {
    if (p.bad && p.bad.length) return `Nem illik ide: ${[...new Set(p.bad)].map(cn).join(', ')}. A játékban nem tehetnéd le, ezért 0 pont.`;
    if (p.alone) return st.mode === 'order' && i > 0
      ? 'Amikor letetted, egyik kint lévő laphoz sem kapcsolódott (sem buborékkal, sem azonos kategóriával), ezért 0 pont.'
      : 'Egyik laphoz sem kapcsolódik (sem buborékkal, sem azonos kategóriával), ezért 0 pont.';
    return '';
  }

  function rowHTML(r, i) {
    const p = r.p, bad = !p.ok;
    const kind = bad ? '' : p.byCat ? ' (azonos kategóriájú lap mellé, képesség nélkül)' : !p.links.length ? ' (első lap, nincs mellette semmi)' : '';
    const facts = p.ok ? p.links.map(l => Engine.linkText(deck, r.id, l.id)).filter(Boolean).map(t => `<li>${esc(t)}</li>`).join('') : '';
    const parts = p.ok ? partsText(p) : '';
    return `<div class="ev${focus === r.id ? ' new' : ''}" data-row="${r.id}"><p class="pts${bad ? ' bad' : ''}">${bad ? '0' : '+' + p.total}</p>
      <p>${st.mode === 'order' ? `<span class="nr">${i + 1}.</span> ` : ''}${cn(r.id)}${kind}</p>
      ${parts ? `<p class="sum">${parts}</p>` : ''}${bad ? `<p class="sum warn">${why(p, i)}</p>` : ''}${facts ? `<ul>${facts}</ul>` : ''}</div>`;
  }

  function render() {
    const res = Engine.scoreLayout(deck, st.cells, st.mode);
    const score = Object.fromEntries(res.rows.map(r => [r.id, r.p]));
    const placed = new Set(st.cells.map(c => c.id));
    let cells = '';
    for (let y = 0; y < R.rows; y++) for (let x = 0; x < R.cols; x++) {
      const c = at(x, y), p = c && score[c.id];
      cells += c
        ? `<button class="cell filled${held === c.id ? ' on' : ''}${focus === c.id ? ' lit' : ''}${p.ok ? '' : ' badfit'}" style="--x:${x};--y:${y}" data-x="${x}" data-y="${y}" data-id="${c.id}" draggable="true"
            aria-label="${esc(byId[c.id].name)}: ${p.ok ? p.total + ' pont' : 'nem illik ide'}">${cardHTML(c.id)}<span class="score${p.ok ? '' : ' bad'}">${p.ok ? '+' + p.total : '!'}</span></button>`
        : `<button class="cell slot" style="--x:${x};--y:${y}" data-x="${x}" data-y="${y}" aria-label="${y + 1}. sor, ${x + 1}. oszlop, üres"></button>`;
    }
    const wrong = res.rows.filter(r => !r.p.ok).length;
    const top = root.querySelector('.boardwrap')?.scrollLeft || 0;
    const listTop = root.querySelector('.log')?.scrollTop || 0;
    root.innerHTML = `
      <div class="work">
        <div class="bar">
          <label>Pontozás <select id="mode">
            <option value="order"${st.mode === 'order' ? ' selected' : ''}>a lerakás sorrendjében, mint a játékban</option>
            <option value="last"${st.mode === 'last' ? ' selected' : ''}>minden lap úgy, mintha utolsóként tennéd le</option></select></label>
          ${deck.main && !placed.has(deck.main) ? `<button data-act="main">${esc(byId[deck.main].name)} középre</button>` : ''}
          <button data-act="all">Az összes lap kirakása</button>
          <button data-act="clear"${st.cells.length ? '' : ' disabled'}>Asztal ürítése</button>
        </div>
        <div class="chips">${CATS.map(cat => deck.cards.filter(c => c.cat === cat).map(c =>
          `<button class="chip${held === c.id ? ' on' : ''}${placed.has(c.id) ? ' used' : ''}" data-chip="${c.id}" draggable="true" aria-pressed="${held === c.id}">${icon(c.cat)}${esc(c.name)}</button>`).join('')).join('')}</div>
        <p class="hint">${held ? `<b>${esc(byId[held].name)}</b>: válassz neki helyet${where(held) ? ', vagy <button class="quiet" data-act="remove">vedd le az asztalról</button>' : '.'}`
          : 'Válassz egy lapot, majd egy helyet, vagy húzd a helyére. Bármit bárhová tehetsz; a szám a lap sarkában a pontja.'}</p>
        <div class="boardwrap"><div class="board" style="--cols:${R.cols};--rows:${R.rows}">${cells}${seams((x, y) => (at(x, y) || {}).id, R.cols, R.rows)}</div></div>
        <p class="note">${st.mode === 'order'
          ? 'Mint a játékban: minden lap a lerakásakor már kint lévő szomszédjaival kap pontot. Ha áthelyezel egy lapot, az lesz a legutóbbi.'
          : 'Minden lap úgy kap pontot, mintha az összes többi már kint lenne. Az összeg így a szomszédok értékét kétszer is számolhatja, ezért több, mint egy játékban.'}
          A képességekből csak a pontot adók számítanak (dupla érték, pont az érintett lapokért); a párbaj, a pajzs és a többi itt nem érvényesül.</p>
      </div>
      <div class="paper side-free">
        <div class="bar"><span class="total"><b>${res.total}</b> pont</span><span class="count">${st.cells.length} / ${deck.cards.length} lap${wrong ? `, <span class="warn">${wrong} nem illik</span>` : ''}</span></div>
        <div class="log">${res.rows.length ? (st.mode === 'order' ? res.rows : [...res.rows].sort((a, b) => b.p.total - a.p.total)).map(r => rowHTML(r, res.rows.indexOf(r))).join('')
          : '<p class="ghost">Tedd le az első lapot. Itt látod, mennyit ér, és miért.</p>'}</div>
      </div>`;
    root.querySelector('.boardwrap').scrollLeft = top;
    root.querySelector('.log').scrollTop = listTop;
  }

  /** Az összes lap kirakása: a fő lap középre, a többi oda, ahol a legtöbb pontot éri (mohó kirakás). */
  function autoLayout() {
    let cells = st.cells.slice();
    const free = () => deck.cards.map(c => c.id).filter(id => !cells.some(c => c.id === id));
    if (!cells.length && deck.main) cells.push({ id: deck.main, x: Math.floor((R.cols - 1) / 2), y: Math.floor((R.rows - 1) / 2) });
    for (;;) {
      const left = free();
      if (!left.length) break;
      const board = Object.fromEntries(cells.map(c => [Engine.key(c.x, c.y), { id: c.id }]));
      const s = { deck, byId, board };
      let best = null;
      for (const id of left) for (let y = 0; y < R.rows; y++) for (let x = 0; x < R.cols; x++) {
        if (board[Engine.key(x, y)]) continue;
        const p = Engine.preview(s, id, x, y);
        if (p.ok && (!best || p.total > best.p.total)) best = { id, x, y, p };
      }
      if (!best) break;
      cells.push({ id: best.id, x: best.x, y: best.y });
    }
    st.cells = cells; held = null; focus = null; save(); render();
    const left = free().length;
    if (left) root.querySelector('.hint').innerHTML = `${left} lap már nem fért el szabályosan; ezeket te teheted le valahová.`;
  }

  root.addEventListener('click', e => {
    const row = e.target.closest('[data-row]');
    if (row && !e.target.closest('button')) { focus = row.dataset.row; return render(); }
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.chip) {
      held = held === d.chip ? null : d.chip; render(); root.querySelector(`[data-chip="${d.chip}"]`)?.focus();
    } else if (d.x) {
      if (held && held !== d.id) put(held, +d.x, +d.y);
      else { held = held ? null : d.id || null; focus = d.id || focus; render(); }
    } else if (d.act === 'remove') remove(held);
    else if (d.act === 'clear') { st.cells = []; held = null; focus = null; save(); render(); }
    else if (d.act === 'main') put(deck.main, Math.floor((R.cols - 1) / 2), Math.floor((R.rows - 1) / 2));
    else if (d.act === 'all') autoLayout();
  });
  root.addEventListener('change', e => { if (e.target.id === 'mode') { st.mode = e.target.value; save(); render(); } });
  // A lista egy sora fölött a lap kiemelése az asztalon.
  root.addEventListener('mouseover', e => {
    const r = e.target.closest('[data-row]'), id = r && r.dataset.row;
    root.querySelectorAll('.cell.filled').forEach(c => c.classList.toggle('lit', c.dataset.id === (id || focus)));
  });
  root.addEventListener('dragstart', e => {
    const b = e.target.closest?.('[data-chip],[data-id]');
    if (b) e.dataTransfer.setData('application/x-tori-lap', b.dataset.chip || b.dataset.id);
  });
  root.addEventListener('dragover', e => { if (e.target.closest('.cell,.chips')) e.preventDefault(); });
  root.addEventListener('drop', e => {
    const id = e.dataTransfer.getData('application/x-tori-lap'), c = e.target.closest('.cell');
    if (!byId[id]) return;
    e.preventDefault();
    if (c) put(id, +c.dataset.x, +c.dataset.y); else if (e.target.closest('.chips')) remove(id);
  });

  render();
})();
