/* Nézetváltás és témakör-választás. */
(function () {
  document.getElementById('deckTitle').innerHTML = UI.deckSelect();
  document.title = 'Töri kártyajáték – ' + UI.deck.title;
  const tabs = [...document.querySelectorAll('#tabs button')];
  window.showView = v => {
    tabs.forEach(b => {
      const on = b.dataset.view === v;
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      document.getElementById('view-' + b.dataset.view).hidden = !on;
    });
    history.replaceState(null, '', '#' + v);
    window.scrollTo(0, 0);
  };
  document.getElementById('tabs').onclick = e => { const b = e.target.closest('button'); if (b) showView(b.dataset.view); };
  document.addEventListener('change', e => {
    if (!e.target.matches('.deckpick')) return;
    if (GameView.running() && !confirm('A témakör váltásával a mostani parti elvész. Váltasz?')) { e.target.value = UI.deck.id; return; }
    location.href = '?pakli=' + e.target.value + location.hash;
  });
  const fromHash = () => { if (tabs.some(b => '#' + b.dataset.view === location.hash)) showView(location.hash.slice(1)); };
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
