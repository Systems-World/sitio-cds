// public/js/contacto.js — envía el formulario de contacto sin salir de la página
//
// Con JavaScript activo, la consulta se envía a /api/contacto en segundo plano.
// Si el servidor encuentra un error (por ejemplo, un email cuyo dominio no existe),
// se muestra el mensaje junto al formulario y no se pierde nada de lo escrito.
// Si todo sale bien, se pasa a la página /gracias.
// Sin JavaScript, el formulario se envía de la forma tradicional y funciona igual.
(function () {
  'use strict';
  var form = document.getElementById('form-contacto');
  if (!form || !window.fetch || !window.URLSearchParams) return;
  var estado = document.getElementById('form-estado');
  var boton = form.querySelector('button[type="submit"]');
  var textoBoton = boton ? boton.textContent : '';
  var enviando = false;

  function mostrarEstado(mensaje) {
    if (!estado) return;
    estado.textContent = mensaje;
    estado.hidden = !mensaje;
  }

  function limpiarErrores() {
    Array.prototype.forEach.call(form.querySelectorAll('[aria-invalid="true"]'), function (el) {
      el.removeAttribute('aria-invalid');
    });
    mostrarEstado('');
  }

  function bloquear(si) {
    enviando = si;
    if (!boton) return;
    boton.disabled = si;
    boton.textContent = si ? 'Enviando…' : textoBoton;
  }

  form.addEventListener('input', function (e) {
    if (e.target && e.target.getAttribute('aria-invalid') === 'true') e.target.removeAttribute('aria-invalid');
  });

  form.addEventListener('submit', function (e) {
    // Otra validación (CUIT) ya frenó el envío, o hay un envío en curso
    if (e.defaultPrevented) return;
    e.preventDefault();
    if (enviando) return;
    limpiarErrores();
    bloquear(true);

    var cuerpo = new URLSearchParams(new FormData(form)).toString();
    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: cuerpo,
      credentials: 'same-origin'
    })
      .then(function (r) {
        return r.json().catch(function () { return { ok: false }; }).then(function (datos) {
          return { estado: r.status, datos: datos };
        });
      })
      .then(function (res) {
        if (res.datos && res.datos.ok) {
          window.location.href = '/gracias';
          return;
        }
        bloquear(false);
        var mensaje = (res.datos && res.datos.mensaje) ||
          'No pudimos enviar tu consulta. Probá de nuevo o escribinos a comercial@clavedesoft.com.ar.';
        mostrarEstado(mensaje);
        var campo = res.datos && res.datos.campo ? form.elements[res.datos.campo] : null;
        if (campo && campo.focus) {
          campo.setAttribute('aria-invalid', 'true');
          campo.focus();
        } else if (estado) {
          estado.scrollIntoView({ block: 'center' });
        }
      })
      .catch(function () {
        bloquear(false);
        mostrarEstado('No hay conexión o el servidor no respondió. Probá de nuevo en unos minutos o escribinos por WhatsApp.');
      });
  });
})();
