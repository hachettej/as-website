// Galerie en bande défilante : ajoute les flèches Précédent / Suivant.
// Sans JavaScript, la bande défile déjà au doigt, à la molette ou au clavier.
(function () {
  var strip = document.querySelector('.gallery');
  if (!strip) return;

  var nav = document.createElement('div');
  nav.className = 'gallery__nav';

  function button(label, dir, d) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'gallery__btn';
    b.setAttribute('aria-label', label);
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="' + d + '"/></svg>';
    b.addEventListener('click', function () {
      strip.scrollBy({ left: dir * strip.clientWidth * 0.8, behavior: 'smooth' });
    });
    nav.appendChild(b);
    return b;
  }

  var prev = button('Photos précédentes', -1, 'M15 5l-7 7 7 7');
  var next = button('Photos suivantes', 1, 'M9 5l7 7-7 7');
  strip.parentNode.insertBefore(nav, strip.nextSibling);

  function update() {
    var max = strip.scrollWidth - strip.clientWidth;
    prev.disabled = strip.scrollLeft <= 2;
    next.disabled = strip.scrollLeft >= max - 2;
  }
  strip.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
})();
