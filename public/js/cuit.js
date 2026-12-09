// public/js/cuit.js — Valida el CUIT del formulario de contacto (formato y dígito verificador, módulo 11)
(function () {
  'use strict';
  var PREFIJOS = ['20', '23', '24', '25', '26', '27', '30', '33', '34'];
  var PESOS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

  function cuitValido(valor) {
    var n = String(valor).replace(/[\s.-]/g, '');
    if (!/^\d{11}$/.test(n)) return false;
    if (PREFIJOS.indexOf(n.slice(0, 2)) === -1) return false;
    var suma = 0;
    for (var i = 0; i < 10; i++) suma += Number(n[i]) * PESOS[i];
    var dv = 11 - (suma % 11);
    if (dv === 11) dv = 0;
    if (dv === 10) return false;
    return dv === Number(n[10]);
  }

  function formatear(n) {
    return n.slice(0, 2) + '-' + n.slice(2, 10) + '-' + n.slice(10);
  }

  function iniciar() {
    var campo = document.getElementById('cuit');
    if (!campo) return;
    function revisar() {
      var limpio = campo.value.replace(/[\s.-]/g, '');
      if (campo.value.trim() === '') {
        campo.setCustomValidity('');
      } else if (!cuitValido(limpio)) {
        campo.setCustomValidity('El CUIT no es válido. Revisá los 11 números.');
      } else {
        campo.setCustomValidity('');
        campo.value = formatear(limpio);
      }
    }
    campo.addEventListener('change', revisar);
    campo.addEventListener('input', function () { campo.setCustomValidity(''); });
    if (campo.form) campo.form.addEventListener('submit', function (e) {
      revisar();
      if (!campo.checkValidity()) { e.preventDefault(); campo.reportValidity(); }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
