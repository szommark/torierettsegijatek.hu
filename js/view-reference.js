/* Kapcsolatok (ellenőrző nézet) és Szabályok. */
(function () {
  const { deck, byId, esc, icon, bubble, joined, cardHTML, SIZE_NAME } = UI;
  const R = Engine.RULES;

  // ---------- Kapcsolatok ----------
  const links = document.getElementById('view-links');
  let sel = 'athen';
  const partners = id => deck.cards.filter(c => c.id !== id).map(c => ({ c, m: Engine.match(byId[id], c) })).filter(x => x.m.length);

  function renderLinks() {
    const ps = partners(sel), c = byId[sel];
    links.innerHTML = `
      <div class="chips">${deck.cards.map(k => `<button class="chip${k.id === sel ? ' on' : ''}" data-id="${k.id}" aria-pressed="${k.id === sel}">${icon(k.cat)}${esc(k.name)}</button>`).join('')}</div>
      <div class="ref">
        <div class="focus">${cardHTML(sel, { big: true })}<p>${esc(c.def)} ${esc(c.detail)}</p></div>
        <div><h2>${esc(c.name)} ${ps.length} laphoz illeszkedik</h2>
          <table><tbody>${ps.map(({ c: k, m }) => `<tr><td class="b">${m.map(joined).join('')}</td>
            <th><button class="quiet" data-id="${k.id}">${esc(k.name)}</button></th><td>${esc(Engine.linkText(deck, sel, k.id))}</td></tr>`).join('')}</tbody></table></div>
      </div>`;
  }
  links.onclick = e => { const b = e.target.closest('[data-id]'); if (b) { sel = b.dataset.id; renderLinks(); } };

  // ---------- Szabályok ----------
  const bonus = R.structureBonus, att = R.structureAttach;
  const threadRow = t => {
    const of = size => deck.cards.filter(c => c.tokens.includes(t + ':' + size));
    return `<tr><th><span class="sw" style="background:${deck.threads[t].color}">${deck.threads[t].letter}</span>${deck.threads[t].name}</th>
      ${['ring', 'dot', 'disc'].map(z => `<td>${of(z).map(c => esc(c.name)).join(', ') || '–'}</td>`).join('')}</tr>`;
  };
  document.getElementById('view-rules').innerHTML = `
    <article class="rules">
      <h2>A játék célja</h2>
      <p>Rakjátok ki a lapokat az asztalra úgy, hogy a szomszédos lapok között valódi történelmi kapcsolat legyen. Az nyer, aki a legtöbb pontot gyűjti.</p>

      <h2>Egy kör</h2>
      <ol>
        <li>Mindig legfeljebb ${R.handSize} lap van a kezedben. Egyet kijátszol.</li>
        <li>Illeszd egy kint lévő laphoz, vagy tedd külön, és kezdj vele új csoportot. Ha a lapod több lapot is érint, mindegyikhez illeszkednie kell.</li>
        <li>Megkapod a pontokat, majd érvényesül a lap hatása.</li>
        <li>Húzol, hogy újra ${R.handSize} lapod legyen.</li>
      </ol>

      <h2>Mikor illeszkedik két lap?</h2>
      <p>A buborék <b>színe</b> a téma, a <b>mérete</b> a szerep. Két lap akkor illeszkedik, ha van azonos színű, összeillő buborékjuk.</p>
      <div class="fits">
        <p>${bubble('A:ring')}<span>+</span>${bubble('A:dot')}<span>=</span>${joined({ thread: 'A', kind: 'star' })}<br>A pötty belefér a gyűrűbe: a rész kapcsolódik az egészhez.</p>
        <p>${bubble('D:disc')}<span>+</span>${bubble('D:disc')}<span>=</span>${joined({ thread: 'D', kind: 'pair' })}<br>Korong koronghoz illik: egyenrangú fogalmak.</p>
        <p>${bubble('A:dot')}<span>+</span>${bubble('A:dot')}<span>≠</span><br>Két pötty nem illik össze, akkor sem, ha egyforma színű.</p>
      </div>
      <div class="scroll"><table class="threads"><thead><tr><th>Téma</th><th>Gyűrű</th><th>Pötty</th><th>Korong</th></tr></thead><tbody>${Object.keys(deck.threads).map(threadRow).join('')}</tbody></table></div>

      <h2>Pontozás</h2>
      <table><tbody>
        <tr><th>Minden lap</th><td>A lap saját értéke, és az összes érintett lap értéke.</td></tr>
        <tr><th>${icon('kultúra')} Kultúra</th><td>A csoportban lévő kultúra lapok száma, négyzetre emelve. Egy lap 1, kettő 4, három 9, négy 16 pont.</td></tr>
        <tr><th>${icon('társadalom')} Társadalom</th><td>A sarkokban negyedkörök vannak, ezért a társadalmi lapok sarokkal is összeérhetnek. Két negyed +${bonus[2]}, három negyed +${bonus[3]}, a teljes kör +${bonus[4]} pont, egyszer.
          Később mindenki, aki ehhez a csoporthoz illeszt lapot, +${att[2]} pontot kap, teljes kör esetén +${att[4]} pontot.</td></tr>
      </tbody></table>

      <h2>${icon('politika')} Politikai és ${icon('hadi')} hadi lapok</h2>
      <p>A hatás csak akkor érvényesül, ha a lap egy csoporthoz kapcsolódik.</p>
      <table><tbody>${deck.cards.filter(c => c.effect).map(c => `<tr><th>${icon(c.cat)} ${esc(c.name)} (${c.value})</th><td><b>${deck.effects[c.effect].name}.</b> ${deck.effects[c.effect].text}</td></tr>`).join('')}</tbody></table>
      <p><b>Kimaradás:</b> a játékos a következő körében csak lapot húz, nem játszik ki. <b>Kiesés:</b> a játékos a forduló végéig nem játszik, a lapjai a pakli aljára kerülnek, a pontjai megmaradnak.</p>

      <h2>A forduló vége</h2>
      <p>A forduló akkor ér véget, ha elfogyott a pakli, és senkinek sincs lapja, vagy ha csak egy játékos maradt.</p>
    </article>`;
  renderLinks();
})();
