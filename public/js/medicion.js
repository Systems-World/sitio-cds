// public/js/medicion.js — avisa al servidor qué botón de demo o WhatsApp se usó
//
// Envía solo el nombre de la acción (ver src/data/medicion.mjs). Sin cookies y sin
// identificar a la persona. Si el envío falla, el enlace funciona igual.
(function () {
  'use strict';
  if (!navigator.sendBeacon) return;
  document.addEventListener('click', function (e) {
    var enlace = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!enlace) return;
    var accion = enlace.getAttribute('data-medir') ||
      (enlace.href.indexOf('https://wa.me/') === 0 ? 'whatsapp' : '');
    if (accion) navigator.sendBeacon('/api/medicion', accion);
  });
})();
