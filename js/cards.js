/* Közös rajzoló: ikonok, buborékok, kártyák, illesztések. */
(function () {
  const deck = window.DECKS.gorogorszag;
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
  const icon = cat => `<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[cat] || ''}</svg>`;

  // ---- Buborékok: a pötty pontosan belefér a gyűrűbe ----
  const SIZE_NAME = { ring: 'gyűrű', dot: 'pötty', disc: 'korong' };
  function bubble(token) {
    const [t, size] = token.split(':'), th = deck.threads[t];
    const txt = (fs, fill) => `<text x="12" y="${12 + fs * 0.36}" font-size="${fs}" fill="${fill}">${th.letter}</text>`;
    const shape = size === 'ring' ? `<circle cx="12" cy="12" r="8.75" fill="none" stroke="${th.color}" stroke-width="4"/>${txt(9, th.color)}`
      : size === 'dot' ? `<circle cx="12" cy="12" r="6.6" fill="${th.color}"/>${txt(9, '#fff')}`
        : `<circle cx="12" cy="12" r="10.750" fill="${th.color}"/>${txt(13, '#fff')}`;
    return `<svg class="bubble" viewBox="0 0 24 24" role="img" aria-label="${th.name} ${SIZE_NAME[size]}"><title>${th.name}: ${SIZE_NAME[size]}</title>${shape}</svg>`;
  }
  /** Összeillesztett buborék két lap határán. */
  function joined(m) {
    const th = deck.threads[m.thread];
    const inner = m.kind === 'star'
      ? `<circle cx="12" cy="12" r="8.750" fill="#fff" stroke="${th.color}" stroke-width="4"/><circle cx="12" cy="12" r="5.200" fill="${th.color}"/>`
      : `<circle cx="12" cy="12" r="10.750" fill="${th.color}"/><text x="12" y="16.700" font-size="13" fill="#fff">${th.letter}</text>`;
    return `<svg class="bubble" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
  }

  const corners = c => (c.cat === 'társadalom'
    ? '<i class="q tl"></i><i class="q tr"></i><i class="q bl"></i><i class="q br"></i>' : '');

  /** Kártya. opts: {big, hideBubbles} */
  function cardHTML(id, opts = {}) {
    const c = byId[id], fx = c.effect && deck.effects[c.effect];
    const bubbles = opts.hideBubbles ? '' : `<span class="bubbles">${c.tokens.map(bubble).join('')}</span>`;
    const bonus = c.cat === 'kultúra' ? 'Kultúra lapok száma a csoportban, négyzetre emelve.'
      : c.cat === 'társadalom' ? 'A sarkainál is illeszthető. A találkozó negyedek bónuszt érnek.'
        : c.cat === 'helyszín' ? 'Nincs külön hatása, de csoportokat köthet össze.' : '';
    const text = fx ? `<b>${fx.name}.</b> ${fx.text}` : bonus;
    return `<span class="card${opts.big ? ' big' : ''}" data-cat="${c.cat}">${corners(c)}
      <span class="head">${icon(c.cat)}<span class="val" aria-label="${c.value} pont">${c.value}</span></span>
      <span class="name${c.name.length > 12 && !c.name.includes(' ') ? ' long' : ''}">${esc(c.name)}</span>${opts.big ? `<span class="fx">${text}</span>` : ''}${bubbles}</span>`;
  }

  /** Illesztések egy rácson. get(x,y) -> lapazonosító vagy null. */
  function seams(get, cols, rows, { breaks = false } = {}) {
    let h = '';
    const put = (x, y, cls, inner) => { h += `<span class="seam ${cls}" style="--x:${x};--y:${y}">${inner}</span>`; };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const a = get(x, y);
      if (!a) continue;
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const b = x + dx < cols && y + dy < rows ? get(x + dx, y + dy) : null;
        if (!b) continue;
        const m = Engine.match(byId[a], byId[b]);
        const px = x + (dx ? 1 : 0.5), py = y + (dy ? 1 : 0.28); // a név fölött, hogy olvasható maradjon
        if (m.length) put(px, py, '', m.slice(0, 2).map(joined).join(''));
        else if (breaks && dx) put(px, py, 'broken', '?');
      }
    }
    return h;
  }

  window.UI = { deck, byId, esc, icon, bubble, joined, cardHTML, seams, SIZE_NAME };
})();
