/* Nézetváltás. */
(function () {
  document.getElementById('deckTitle').textContent = UI.deck.title;
  const tabs = [...document.querySelectorAll('#tabs button')];
  window.showView = v => {
    tabs.forEach(b => {
      const on = b.dataset.view === v;
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      document.getElementById('view-' + b.dataset.view).hidden = !on;
    });
    window.scrollTo(0, 0);
  };
  document.getElementById('tabs').onclick = e => { const b = e.target.closest('button'); if (b) showView(b.dataset.view); };
})();
