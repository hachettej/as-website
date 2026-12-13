/* Barre d'appel sur téléphone. Elle apparaît une fois les boutons du haut
   sortis de l'écran, et s'efface quand le bloc « Demander un devis » ou le
   pied de page est visible, puisque le numéro y figure déjà. Sans
   JavaScript, ou si le navigateur ne sait pas observer le défilement, la
   barre reste cachée et l'en-tête garde son bouton « Appeler ». */
(function () {
  var bar = document.querySelector('.callbar');
  var top = document.querySelector('.hero__actions');
  if (!bar || !top || !('IntersectionObserver' in window)) return;

  var watched = [top, document.getElementById('contact'), document.querySelector('.colophon')]
    .filter(Boolean);
  var inView = new Map();

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { inView.set(e.target, e.isIntersecting); });
    var show = !watched.some(function (el) { return inView.get(el); });
    // Tant que la page n'a pas défilé, rien n'apparaît (premier calcul).
    if (window.scrollY < 1) show = false;
    document.documentElement.classList.toggle('callbar-on', show);
  });
  watched.forEach(function (el) { io.observe(el); });
})();
