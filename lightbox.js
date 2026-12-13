/* Visionneuse des photos de chantier. Sans dépendance, rien n'est chargé
   depuis un autre site. Sans JavaScript, chaque photo reste un simple lien
   vers son fichier. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.gallery a.zoom'));
  if (!links.length || !window.HTMLDialogElement) return;

  // Icônes dessinées dans le même trait que la loupe.
  function ICON(d) {
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"' +
      ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  var box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Photos des chantiers');
  box.innerHTML =
    '<div class="lightbox__bar">' +
      '<span class="lightbox__count" aria-live="polite"></span>' +
      '<span class="lightbox__tools">' +
        '<button type="button" class="lightbox__btn" data-act="close" aria-label="Fermer">' + ICON('M6 6l12 12M18 6 6 18') + '</button>' +
      '</span>' +
    '</div>' +
    '<div class="lightbox__stage">' +
      '<img class="lightbox__img" alt="">' +
      '<button type="button" class="lightbox__btn lightbox__nav lightbox__nav--prev" data-act="prev" aria-label="Photo précédente">' + ICON('M15 5l-7 7 7 7') + '</button>' +
      '<button type="button" class="lightbox__btn lightbox__nav lightbox__nav--next" data-act="next" aria-label="Photo suivante">' + ICON('M9 5l7 7-7 7') + '</button>' +
    '</div>' +
    '<p class="lightbox__caption"></p>';
  document.body.appendChild(box);

  var img = box.querySelector('.lightbox__img');
  var count = box.querySelector('.lightbox__count');
  var caption = box.querySelector('.lightbox__caption');
  var stage = box.querySelector('.lightbox__stage');
  // Bouton loupe, dessiné en SVG (cercle, manche et signe plus).
  var NS = 'http://www.w3.org/2000/svg';
  var zoomBtn = document.createElement('button');
  zoomBtn.type = 'button';
  zoomBtn.className = 'lightbox__btn';
  zoomBtn.setAttribute('data-act', 'zoom');
  zoomBtn.setAttribute('aria-label', 'Zoomer');
  zoomBtn.setAttribute('aria-pressed', 'false');
  var icon = document.createElementNS(NS, 'svg');
  [['viewBox', '0 0 24 24'], ['width', '20'], ['height', '20'], ['fill', 'none'],
   ['stroke', 'currentColor'], ['stroke-width', '2'], ['stroke-linecap', 'round'],
   ['aria-hidden', 'true']].forEach(function (a) { icon.setAttribute(a[0], a[1]); });
  [['circle', { cx: '10.5', cy: '10.5', r: '6.5' }],
   ['path', { d: 'M15.5 15.5 21 21' }],
   ['path', { d: 'M10.5 7.5v6M7.5 10.5h6', 'class': 'lightbox__plus' }]].forEach(function (p) {
    var el = document.createElementNS(NS, p[0]);
    Object.keys(p[1]).forEach(function (k) { el.setAttribute(k, p[1][k]); });
    icon.appendChild(el);
  });
  zoomBtn.appendChild(icon);
  var closeBtn = box.querySelector('[data-act="close"]');
  closeBtn.parentNode.insertBefore(zoomBtn, closeBtn);
  var current = 0;
  // Grossissement de la loupe : jusqu'à ×2,5, mais jamais beaucoup plus que
  // la définition réelle de la photo, sinon l'image devient floue. Avec des
  // photos de 2500 px ou plus, la loupe atteint d'elle-même ×2,5.
  var MAX_SCALE = 2.5, MIN_SCALE = 1.6;
  var scale = MAX_SCALE;
  function fitScale() {
    var r = img.naturalWidth && img.offsetWidth ? img.naturalWidth / img.offsetWidth : MAX_SCALE;
    return Math.max(MIN_SCALE, Math.min(MAX_SCALE, r));
  }
  var zoomed = false;

  // Zoom : la photo est agrandie autour du point visé ; on se déplace dedans
  // en bougeant la souris, ou en faisant glisser le doigt.
  function setOrigin(x, y) {
    // offsetLeft/Width ignorent l'agrandissement : on raisonne sur la photo
    // à sa taille normale, dans la zone d'affichage.
    var r = stage.getBoundingClientRect();
    var w = img.offsetWidth, h = img.offsetHeight;
    var left = r.left + img.offsetLeft, top = r.top + img.offsetTop;
    var px = Math.min(100, Math.max(0, (x - left) / w * 100));
    var py = Math.min(100, Math.max(0, (y - top) / h * 100));
    img.style.transformOrigin = px + '% ' + py + '%';
  }
  function setZoom(on, x, y) {
    zoomed = on;
    box.classList.toggle('is-zoomed', on);
    zoomBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    zoomBtn.setAttribute('aria-label', on ? 'Dézoomer' : 'Zoomer');
    if (on) {
      if (x === undefined) img.style.transformOrigin = '50% 50%';
      else setOrigin(x, y);
      scale = fitScale();
      img.style.transform = 'scale(' + scale + ')';
    } else {
      img.style.transform = '';
    }
  }

  function show(i) {
    setZoom(false);
    current = (i + links.length) % links.length;
    var link = links[current];
    var thumb = link.querySelector('img');
    var tag = link.parentNode.querySelector('.pair__tag');
    var legend = link.closest('figure').querySelector('figcaption');

    img.src = link.href;
    img.alt = thumb ? thumb.alt : '';
    count.textContent = (current + 1) + ' / ' + links.length;
    caption.textContent = '';
    if (tag) {
      var b = document.createElement('b');
      b.textContent = tag.textContent + ' · ';
      caption.appendChild(b);
    }
    if (legend) caption.appendChild(document.createTextNode(legend.textContent));

    // Charge la suivante à l'avance pour que le passage soit immédiat.
    new Image().src = links[(current + 1) % links.length].href;
  }

  function close() {
    setZoom(false);
    box.close();
  }

  links.forEach(function (link, i) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      show(i);
      box.showModal();
    });
  });

  box.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) {
      // Un clic sur la photo zoome ou dézoome ; un clic à côté ferme.
      if (e.target === img) {
        if (!moved) setZoom(!zoomed, e.clientX, e.clientY);
      } else if (zoomed) setZoom(false);
      else close();
      return;
    }
    var act = btn.getAttribute('data-act');
    if (act === 'prev') show(current - 1);
    else if (act === 'next') show(current + 1);
    else if (act === 'close') close();
    else if (act === 'zoom') setZoom(!zoomed);
  });

  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
    else if (e.key === '+' || e.key === 'z') setZoom(true);
    else if (e.key === '-') setZoom(false);
    else if (e.key === 'Escape' && zoomed) { e.preventDefault(); setZoom(false); }
  });

  // Souris : la zone agrandie suit le pointeur.
  img.addEventListener('mousemove', function (e) {
    if (zoomed) setOrigin(e.clientX, e.clientY);
  });

  // Doigt : faire glisser déplace la zone agrandie (dans le sens du geste).
  var moved = false, last = null;
  img.addEventListener('touchstart', function (e) {
    moved = false;
    last = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  img.addEventListener('touchmove', function (e) {
    if (!zoomed || !last || e.touches.length !== 1) return;
    e.preventDefault();
    var t = e.touches[0];
    var o = (img.style.transformOrigin || '50% 50%').split(' ').map(parseFloat);
    var k = 100 / (scale - 1);
    var nx = Math.min(100, Math.max(0, o[0] - (t.clientX - last.x) / img.offsetWidth * k));
    var ny = Math.min(100, Math.max(0, o[1] - (t.clientY - last.y) / img.offsetHeight * k));
    img.style.transformOrigin = nx + '% ' + ny + '%';
    last = { x: t.clientX, y: t.clientY };
    moved = true;
  }, { passive: false });

  // Rend le focus à la vignette d'où l'on vient.
  box.addEventListener('close', function () { links[current].focus(); });

  // Glisser du doigt pour changer de photo.
  var startX = null;
  stage.addEventListener('touchstart', function (e) {
    startX = e.touches.length === 1 ? e.touches[0].clientX : null;
  }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (startX === null || zoomed) { startX = null; return; }
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
