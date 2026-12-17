// Menu des téléphones : le logo de l'en-tête ouvre la liste des sections.
// Fermé, il ne reste que le logo ; ouvert, le nom revient à côté de lui.
// Sans JavaScript, l'en-tête garde le logo et le nom, liés à l'accueil.
(function () {
  var head = document.querySelector('.masthead');
  var mark = head && head.querySelector('.wordmark');
  var nav = head && head.querySelector('.nav');
  if (!mark || !nav) return;

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'menu-btn';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'menu');
  btn.setAttribute('aria-label', 'Menu');
  btn.appendChild(mark.querySelector('svg').cloneNode(true));
  btn.insertAdjacentHTML('beforeend',
    '<svg class="menu-btn__chev" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor"' +
    ' stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>');
  mark.parentNode.insertBefore(btn, mark);

  var menu = document.createElement('nav');
  menu.id = 'menu';
  menu.className = 'menu';
  menu.setAttribute('aria-label', 'Sections du site');
  var inner = document.createElement('div');
  inner.className = 'wrap';
  Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) { inner.appendChild(a.cloneNode(true)); });
  if (document.getElementById('contact')) {
    var c = document.createElement('a');
    c.href = '#contact';
    c.textContent = 'Contact';
    inner.appendChild(c);
  }
  menu.appendChild(inner);
  head.appendChild(menu);
  head.classList.add('has-menu');

  function set(open) {
    head.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function () { set(!head.classList.contains('menu-open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', function (e) { if (!head.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && head.classList.contains('menu-open')) { set(false); btn.focus(); }
  });
})();
