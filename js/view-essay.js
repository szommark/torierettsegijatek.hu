/* Esszéíró nézet: a lapok sorai és oszlopai határozzák meg a szöveget. */
(function () {
  const { deck, byId, esc, icon, cardHTML, seams } = UI;
  const root = document.getElementById('view-essay');
  const STORE = 'tori-essze-' + deck.id;
  const COLS = 6, ROWS = 4;
  const CATS = [...new Set(['helyszín', 'politika', 'hadi', 'kultúra', 'társadalom', 'gazdaság', ...deck.cards.map(c => c.cat)])];

  const empty = (c = COLS, r = ROWS) => Array.from({ length: r }, () => Array(c).fill(null));
  let st = { grid: empty(), task: deck.essays[0].id, detailed: true };
  let held = null; // a kézben lévő lap
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved && saved.grid.flat().every(id => id === null || byId[id])) st = saved;
  } catch { /* nincs mentés, vagy a tárolás le van tiltva */ }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(st)); } catch { /* nem baj */ } };

  const task = () => deck.essays.find(t => t.id === st.task);
  const find = id => { for (let y = 0; y < st.grid.length; y++) { const x = st.grid[y].indexOf(id); if (x >= 0) return [x, y]; } return null; };

  function put(id, x, y) {
    const from = find(id), there = st.grid[y][x];
    if (from) st.grid[from[1]][from[0]] = there && there !== id ? there : null; // csere, ha foglalt
    st.grid[y][x] = id;
    held = null; save(); render();
  }
  function remove(id) { const f = find(id); if (f) st.grid[f[1]][f[0]] = null; held = null; save(); render(); }

  function render() {
    const rows = st.grid.length, cols = st.grid[0].length, res = Essay.generate(deck, st.grid, st.detailed);
    const cells = st.grid.map((row, y) => row.map((id, x) => `<button class="cell ${id ? 'filled' : 'slot'}${held && held === id ? ' on' : ''}" style="--x:${x};--y:${y}" data-x="${x}" data-y="${y}"
      ${id ? `data-id="${id}" draggable="true"` : ''} aria-label="${y + 1}. bekezdés, ${x + 1}. hely${id ? ': ' + esc(byId[id].name) : ', üres'}">${id ? cardHTML(id) : ''}</button>`).join('')).join('');
    const top = root.querySelector('.boardwrap')?.scrollLeft || 0;
    root.innerHTML = `
      <div class="work">
        <div class="bar">
          <label>Feladat <select id="task">${deck.essays.map(t => `<option value="${t.id}"${t.id === st.task ? ' selected' : ''}>${esc(t.title)}</option>`).join('')}</select></label>
          <button data-act="sample">Minta elrendezés</button>
          <button data-act="clear">Asztal ürítése</button>
        </div>
        <p class="prompt">${esc(task().prompt)}</p>
        <div class="chips">${CATS.map(cat => deck.cards.filter(c => c.cat === cat).map(c =>
          `<button class="chip${held === c.id ? ' on' : ''}${res.placed.includes(c.id) ? ' used' : ''}" data-chip="${c.id}" draggable="true" aria-pressed="${held === c.id}">${icon(c.cat)}${esc(c.name)}</button>`).join('')).join('')}</div>
        <p class="hint">${held ? `<b>${esc(byId[held].name)}</b>: válassz neki helyet${find(held) ? ', vagy <button class="quiet" data-act="remove">vedd le az asztalról</button>' : '.'}`
          : 'Válassz egy lapot, majd egy helyet. Egy sor egy bekezdés. Az egymás alatti lapok kötik össze a bekezdéseket.'}</p>
        <div class="boardwrap"><div class="board" style="--cols:${cols};--rows:${rows}">${cells}${seams((x, y) => st.grid[y][x], cols, rows, { breaks: true, points: false })}</div></div>
      </div>
      <div class="paper">
        <div class="bar"><label><input type="checkbox" id="detailed"${st.detailed ? ' checked' : ''}> Részletes szöveg</label>
          <span class="count">${res.words} szó</span><button data-act="copy"${res.words ? '' : ' disabled'}>Másolás</button></div>
        <article><h2>${esc(task().title)}</h2>${res.paragraphs.length
          ? res.paragraphs.map(p => `<p>${p.map(x => `<span class="sen ${x.kind}" data-cards="${x.cards.join(' ')}">${esc(x.text)}</span>`).join(' ')}</p>`).join('')
          : '<p class="ghost">Tedd le az első lapot, és itt elkezdődik az esszé. Ha más sorrendbe rakod a lapokat, a szöveg is megváltozik.</p>'}</article>
        <h3>Vázlatellenőrző</h3>
        <ul class="check">${Essay.checklist(deck, res, task()).map(c => `<li class="${c.ok ? 'ok' : ''}"><span class="mark">${c.ok ? '✓' : '–'}</span>${esc(c.text)}</li>`).join('')}</ul>
        <p class="note">Emlékeztető a vázlathoz, nem hivatalos érettségi pontozás.</p>
      </div>`;
    root.querySelector('.boardwrap').scrollLeft = top;
  }

  async function copy(btn) {
    const text = task().title + '\n\n' + Essay.generate(deck, st.grid, st.detailed).text;
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch {
      const t = document.createElement('textarea');
      t.value = text; document.body.append(t); t.select();
      ok = document.execCommand('copy'); t.remove();
    }
    btn.textContent = ok ? 'Másolva' : 'Nem sikerült';
    setTimeout(() => { btn.textContent = 'Másolás'; }, 1800);
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.chip) { held = held === d.chip ? null : d.chip; render(); root.querySelector(`[data-chip="${d.chip}"]`)?.focus(); }
    else if (d.x) {
      if (held && held !== d.id) put(held, +d.x, +d.y);
      else { held = held ? null : d.id || null; render(); }
    } else if (d.act === 'remove') remove(held);
    else if (d.act === 'clear') { st.grid = empty(); held = null; save(); render(); }
    else if (d.act === 'sample') { load(task().sample); }
    else if (d.act === 'copy') copy(b);
  });
  root.addEventListener('change', e => {
    if (e.target.id === 'task') st.task = e.target.value;
    if (e.target.id === 'detailed') st.detailed = e.target.checked;
    save(); render();
  });
  // Mondat fölött állva kiemeljük a hozzá tartozó lapokat.
  root.addEventListener('mouseover', e => {
    const sen = e.target.closest('.sen'), ids = sen ? sen.dataset.cards.split(' ') : [];
    root.querySelectorAll('.cell.filled').forEach(c => c.classList.toggle('lit', ids.includes(c.dataset.id)));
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

  function load(rows) {
    const c = Math.max(COLS, ...rows.map(r => r.length)), r = Math.max(ROWS, rows.length);
    st.grid = empty(c, r);
    rows.forEach((row, y) => row.forEach((id, x) => { st.grid[y][x] = id; }));
    held = null; save(); render();
  }

  window.EssayView = {
    /** A lejátszott parti asztalából esszévázlat lesz. */
    fromBoard(board) {
      const ps = Object.entries(board).map(([k, b]) => [...k.split(',').map(Number), b.id]);
      const x0 = Math.min(...ps.map(p => p[0])), y0 = Math.min(...ps.map(p => p[1]));
      const w = Math.max(...ps.map(p => p[0])) - x0 + 1, h = Math.max(...ps.map(p => p[1])) - y0 + 1;
      const rows = empty(w, h);
      ps.forEach(([x, y, id]) => { rows[y - y0][x - x0] = id; });
      load(rows);
      window.showView('essay');
    }
  };
  render();
})();
