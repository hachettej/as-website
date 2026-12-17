// Bouton discret « Haut de page », en bas à droite, une fois qu'on a défilé.
(function () {
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'totop';
  btn.setAttribute('aria-label', 'Haut de page');
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"' +
    ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 15l6-6 6 6"/></svg>';
  document.body.appendChild(btn);
  btn.addEventListener('click', function () { window.scrollTo({ top: 0 }); });
  var on = false, queued = false;
  function update() {
    queued = false;
    var show = window.scrollY > window.innerHeight * 0.8;
    if (show !== on) { on = show; document.documentElement.classList.toggle('totop-on', on); }
  }
  window.addEventListener('scroll', function () {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();
