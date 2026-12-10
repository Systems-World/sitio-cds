// public/js/nav.js — accesos rápidos a la derecha, "volver arriba" y sección actual resaltada
(function () {
  var pilas = document.querySelectorAll('.atajos');
  var reducir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // La pila de accesos rápidos aparece cuando el menú principal ya no se ve
  function alDesplazar() {
    var y = window.scrollY || 0;
    pilas.forEach(function (p) { p.classList.toggle('visible', y > 500); });
  }
  window.addEventListener('scroll', alDesplazar, { passive: true });
  alDesplazar();

  document.querySelectorAll('.atajo-arriba').forEach(function (b) {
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

  // Resaltar en el menú UNA sola opción: la de la sección que se está leyendo.
  // Se toma la última sección (en orden de la página) cuyo comienzo ya pasó por
  // debajo del menú fijo. Así nunca quedan dos opciones subrayadas a la vez.
  var enlaces = {};
  var todos = [];
  document.querySelectorAll('.menu a[href*="#"], .atajos a[href*="#"]').forEach(function (a) {
    var id = (a.getAttribute('href') || '').split('#')[1];
    if (id) { (enlaces[id] = enlaces[id] || []).push(a); todos.push(a); }
  });
  var secciones = Object.keys(enlaces)
    .map(function (id) { return document.getElementById(id); })
    .filter(function (el) { return el; });
  if (!secciones.length) return;

  var pendiente = false;
  function marcarActiva() {
    pendiente = false;
    var limite = 140; // margen desde el borde superior
    var actual = null, mejorTop = -Infinity;
    secciones.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.height === 0) return; // sección oculta
      if (r.top <= limite && r.top > mejorTop) { actual = el.id; mejorTop = r.top; }
    });
    todos.forEach(function (a) { a.classList.remove('activo'); });
    if (actual) enlaces[actual].forEach(function (a) { a.classList.add('activo'); });
  }
  function programar() {
    if (!pendiente) { pendiente = true; window.requestAnimationFrame(marcarActiva); }
  }
  window.addEventListener('scroll', programar, { passive: true });
  window.addEventListener('resize', programar);
  window.addEventListener('hashchange', programar);
  marcarActiva();
})();
