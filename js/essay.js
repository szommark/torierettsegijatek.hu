/*
 * Esszéíró: a lapok elrendezéséből szöveget készít.
 *   sor                     = bekezdés, balról jobbra olvasva
 *   vízszintes szomszédok   = a két lapot összekötő mondat
 *   függőleges szomszédok   = átkötés az előző bekezdéshez
 *   hézag vagy rossz pár    = új gondolat, kötőmondat nélkül
 */
(function (root) {
  const E = typeof require === 'function' ? require('./engine.js') : root.Engine;

  const OPENERS = ['Az előző gondolathoz kapcsolódik, hogy ', 'Mindezzel összefügg, hogy ', 'Ennek hátteréhez tartozik, hogy '];
  const ASIDES = ['Fontos összefüggés az is, hogy ', 'Ide tartozik az is, hogy ', 'Érdemes kiemelni azt is, hogy '];

  // Tulajdonnévvel kezdődő mondat nagybetűs marad a „hogy” után is.
  const PROPER = /^(Athén|Kr\.|Nagy Sándor|Kleiszthenész|Periklész|Platón|Arisztotelész|Hérodotosz|Alexandria)/;
  const lower = s => (PROPER.test(s) ? s : s[0].toLocaleLowerCase('hu') + s.slice(1));

  function generate(deck, grid, detailed = true) {
    const byId = Object.fromEntries(deck.cards.map(c => [c.id, c]));
    const used = new Set(), paragraphs = [];
    let links = 0, breaks = 0, opener = 0, aside = 0;
    const linkOf = (a, b) => {
      if (!a || !b) return null;
      const text = E.linkText(deck, a, b);
      return text ? { text, key: [a, b].sort().join('|') } : null;
    };

    grid.forEach((row, r) => {
      const out = [];
      let first = true, bridged = false;
      row.forEach((id, c) => {
        if (!id) return;
        const card = byId[id], left = c ? row[c - 1] : null, up = r ? grid[r - 1][c] : null;
        const lh = linkOf(left, id), lv = linkOf(up, id);
        const add = (kind, text, cards) => out.push({ kind, text, cards });
        if (lh) { links++; used.add(lh.key); add('link', lh.text, [left, id]); }
        else {
          if (left) breaks++;
          if (lv && first) { bridged = true; links++; used.add(lv.key); add('bridge', OPENERS[opener++ % OPENERS.length] + lower(lv.text), [up, id]); }
          add('def', card.def, [id]);
        }
        if (detailed) add('detail', card.detail, [id]);
        if (lv) bridged = true;
        if (lv && !used.has(lv.key)) { links++; used.add(lv.key); add('bridge', ASIDES[aside++ % ASIDES.length] + lower(lv.text), [up, id]); }
        first = false;
      });
      if (!out.length) return;
      if (paragraphs.length && !bridged) breaks++; // a bekezdést semmi nem köti az előzőhöz
      paragraphs.push(out);
    });

    const placed = grid.flat().filter(Boolean);
    const words = paragraphs.flat().map(s => s.text).join(' ').split(/\s+/).filter(Boolean).length;
    return { paragraphs, links, breaks, words, placed, text: paragraphs.map(p => p.map(s => s.text).join(' ')).join('\n\n') };
  }

  /** Vázlatellenőrző: emlékeztető, nem hivatalos pontozás. */
  function checklist(deck, res, task) {
    const byId = Object.fromEntries(deck.cards.map(c => [c.id, c]));
    const cs = res.placed.map(id => byId[id]), has = f => cs.some(f);
    const missing = task ? task.keys.filter(k => !res.placed.includes(k)).map(k => byId[k].name) : [];
    return [
      { ok: has(c => c.type === 'évszám'), text: 'Időben elhelyezed (évszám)' },
      { ok: has(c => c.type === 'helyszín'), text: 'Térben elhelyezed (helyszín)' },
      { ok: has(c => c.type === 'személy'), text: 'Megnevezel legalább egy személyt' },
      { ok: cs.filter(c => c.type === 'fogalom').length >= 3, text: 'Legalább három szakkifejezést használsz' },
      { ok: res.paragraphs.length >= 2, text: 'Bekezdésekre tagolod' },
      { ok: res.links >= 4 && res.breaks === 0, text: res.breaks ? `Összefüggő a gondolatmenet (${res.breaks} helyen megszakad)` : 'Összefüggő a gondolatmenet' },
      ...(task ? [{ ok: !missing.length, text: missing.length ? 'Kulcslapok, amelyek még hiányoznak: ' + missing.join(', ') : 'Minden kulcslap szerepel' }] : [])
    ];
  }

  const api = { generate, checklist };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Essay = api;
})(typeof window !== 'undefined' ? window : globalThis);
