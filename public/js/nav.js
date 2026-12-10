// public/js/nav.js — menú fijo compacto, botón "volver arriba" y sección actual resaltada
(function () {
  var cabeceras = document.querySelectorAll('.cabecera');
  var botones = document.querySelectorAll('.arriba');
  var reducir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function alDesplazar() {
    var y = window.scrollY || 0;
    cabeceras.forEach(function (h) { h.classList.toggle('compacta', y > 40); });
    botones.forEach(function (b) { b.classList.toggle('visible', y > 600); });
  }
  window.addEventListener('scroll', alDesplazar, { passive: true });
  alDesplazar();

  botones.forEach(function (b) {
    b.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducir ? 'auto' : 'smooth' });
    });
  });

  // En celular, cerrar el menú desplegable al elegir una opción
  document.querySelectorAll('.menu-movil nav a').forEach(function (a) {
    a.addEventListener('click', function () {
      var d = a.closest('details');
      if (d) d.open = false;
    });
  });

  // Resaltar en el menú la sección que se está viendo
  if (!('IntersectionObserver' in window)) return;
  var enlaces = {};
  document.querySelectorAll('.menu a[href*="#"]').forEach(function (a) {
    var id = (a.getAttribute('href') || '').split('#')[1];
    if (id) (enlaces[id] = enlaces[id] || []).push(a);
  });
  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      (enlaces[e.target.id] || []).forEach(function (a) { a.classList.toggle('activo', e.isIntersecting); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(enlaces).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) observador.observe(el);
  });
})();
