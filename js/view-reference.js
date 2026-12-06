/* Kapcsolatok (ellenőrző nézet) és Szabályok. */
(function () {
  const { deck, byId, esc, icon, joined, fitDemo, cardHTML, effectHTML, scoringRows, termsHTML, creditsHTML } = UI;
  const R = Engine.RULES;

  // ---------- Kapcsolatok ----------
  const links = document.getElementById('view-links');
  const partners = id => deck.cards.filter(c => c.id !== id).map(c => ({ c, m: Engine.match(byId[id], c) })).filter(x => x.m.length);
  let sel = deck.cards.slice().sort((a, b) => partners(b.id).length - partners(a.id).length)[0].id; // a legtöbb kapcsolatú lap

  function renderLinks() {
    const ps = partners(sel), c = byId[sel];
    links.innerHTML = `
      <div class="chips">${deck.cards.map(k => `<button class="chip${k.id === sel ? ' on' : ''}" data-id="${k.id}" aria-pressed="${k.id === sel}">${icon(k.cat)}${esc(k.name)}</button>`).join('')}</div>
      <div class="ref">
        <div class="focus">${cardHTML(sel, { big: true })}<p>${esc(c.def)} ${esc(c.detail)}</p></div>
        <div><h2>${esc(c.name)} ${ps.length} laphoz illeszkedik</h2>
          <table><tbody>${ps.map(({ c: k, m }) => `<tr><td class="b"><div title="${esc(m.map(k => deck.connectors[k.conn].name).join(', '))}">${m.map(k => joined(k)).join('')}</div></td>
            <th><button class="quiet" data-id="${k.id}">${esc(k.name)}</button></th><td>${esc(Engine.linkText(deck, sel, k.id))}</td></tr>`).join('')}</tbody></table></div>
      </div>`;
  }
  links.onclick = e => { const b = e.target.closest('[data-id]'); if (b) { sel = b.dataset.id; renderLinks(); } };

  // ---------- Szabályok ----------
  // Kiemelt párok, a "+" jelű lap szerint csoportosítva.
  const keyRows = Object.keys(deck.connectors).map(id => {
    const of = mark => deck.cards.filter(c => c.tokens.some(t => t.id === id && t.mark === mark)).map(c => esc(c.name));
    return of('+').length ? `<tr><th>${joined({ thread: deck.connectors[id].thread, key: true })}${of('+')}</th><td>${of('3').join(', ')}</td></tr>` : '';
  }).join('');
  const connRow = ([id, k]) => {
    const th = deck.threads[k.thread], of = sign => deck.cards.filter(c => c.tokens.some(t => t.id === id && t.sign === sign)).map(c => esc(c.name)).join(', ');
    return `<tr><th><span class="sw" style="background:${th.color}">${th.letter}</span>${k.name}</th><td>${k.star ? `<b>${of(1)}</b> középpont; hozzá illik: ${of(-1)}` : of(1)}</td></tr>`;
  };
  document.getElementById('view-rules').innerHTML = `
    <article class="rules">
      <h2>A játék célja</h2>
      <p>Rakjátok ki a lapokat az asztalra úgy, hogy a szomszédos lapok között valódi történelmi kapcsolat legyen. Az nyer, aki a legtöbb pontot gyűjti.</p>

      <h2>Játékosok</h2>
      <p>${R.minPlayers}–${R.maxPlayers} játékos. Négy játékossal a legizgalmasabb.</p>

      <h2>Egy kör</h2>
      <ol>
        <li>Mindenkinek egy lap van a kezében. A köröd elején húzol egy másodikat, és a kettő közül az egyiket kijátszod. A köreid között mindig csak egy lap van a kezedben: ha egy képesség miatt lapot kapsz, azt félreteszed, és a következő köröd elején húzás helyett veszed kézbe.</li>
        <li>Ha a pakli lapjainak száma nem osztható a játékosok számával, a maradék a forduló elején a pakli aljáról képpel lefelé a dobópakli alá kerül, megnézés nélkül. Így mindenki ugyanannyiszor kerül sorra. Ezeket a lapokat a dobópakliból választó képességek nem látják, csak a véletlen húzás (Hadjáratok) érheti el őket.</li>
        <li>A forduló elején ${esc(byId[deck.main] ? byId[deck.main].name : 'a fő lap')} képpel felfelé középen van, ehhez kapcsolódik az első lap. A kezdőképernyőn ehelyett választható, hogy a lap osztás után a pakli felső lapjai közé keveredjen (annyi lap közé, ahány játékos van, így valaki az első körben felhúzza), vagy bárhová a pakliba. Ilyenkor az első lap bárhová kerülhet.</li>
        <li>Illeszd egy kint lévő laphoz. Elég, ha egy laphoz illeszkedik: mellette lehetnek olyan lapok is, amelyekhez nem illik, de ezek nem érnek pontot.</li>
        <li>Ha nem illik sehová, de az oldalával azonos kategóriájú lap mellé teheted, leteheted; ilyenkor minden szomszédja azonos kategóriájú legyen. Ilyenkor csak a saját értékét és +${R.sameCat} pontot kapod (akárhány ilyen szomszédja van, a szomszédok értéke nem számít), képessége nincs. Ha egy illeszkedő lap mellett nem illő, azonos kategóriájú lap is van, azért is összesen +${R.sameCat} jár.</li>
        <li>Ha egyik lapod sem tehető le, az egyiket képpel felfelé a dobópakliba teszed, és véget ér a köröd.</li>
        <li>Megkapod a pontokat, majd érvényesül a lap különleges képessége. A másik lap a kezedben marad.</li>
        <li>Ha egy hatás miatt elveszíted a lapodat, azonnal húzol helyette egyet.</li>
      </ol>

      <h2>Mikor illeszkedik két lap?</h2>
      <p>A lapok szélén fél buborékok vannak. Tedd egymás mellé a két lapot: ha az összeérő oldalakon <b>egy teljes, egyszínű kör</b> áll össze, illeszkednek. Egy teljes kör elég, a többi félkör nem számít. Egy négyes lapjai az azonos színű sarkaik miatt mindig illenek egymáshoz, sarokkal is. A lapokat ne forgasd el.</p>
      <div class="fits">
        <p>${fitDemo('full')}<b>Illeszkedik.</b> A két félkör egy teljes kört ad ki.</p>
        <p>${fitDemo('color')}<b>Nem illeszkedik.</b> A két félkör színe különböző.</p>
        <p>${fitDemo('shift')}<b>Nem illeszkedik.</b> A szín egyforma, de a félkörök elcsúsznak.</p>
      </div>
      <p>Minden kapcsolatnak saját színe és saját helye van a lap szélén:</p>
      <div class="scroll"><table class="threads"><thead><tr><th>Kapcsolat</th><th>Lapok</th></tr></thead><tbody>${Object.entries(deck.connectors).map(connRow).join('')}</tbody></table></div>

      <h2>Pontozás</h2>
      <table><tbody>${scoringRows()}</tbody></table>

      <h2>Kiemelt párok</h2>
      <p>Ezek a vizsgán is fontos kapcsolatok. Mindegy, melyik lap kerül le másodikként.</p>
      <table class="keys"><tbody>${keyRows}</tbody></table>

      <h2>Különleges képességek</h2>
      <p>A képesség csak akkor érvényesül, ha a lap illeszkedik egy kint lévő laphoz. Azonos kategória miatt letett lapnak nincs képessége.</p>
      <table><tbody>${deck.cards.filter(c => c.effect).map(c => `<tr><th>${icon(c.cat)} ${esc(c.name)} (${c.value})</th><td>${effectHTML(c.id)}</td></tr>`).join('')}</tbody></table>
      <p>${termsHTML()}</p>

      <h2>A forduló vége</h2>
      <p>A forduló akkor ér véget, ha elfogyott a pakli, és senkinek sincs lapja.</p>
      ${Object.keys(deck.images).length ? `<h2>Képek</h2><p class="note">A képek a Wikimedia Commonsról valók. ${creditsHTML()}</p>` : ''}
    </article>`;
  renderLinks();
})();
