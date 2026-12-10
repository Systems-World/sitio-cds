// public/js/interes.js — precarga "Me interesa" según el botón de origen (?interes=...)
(function () {
  var mapa = {
    'cds-web': 'CDS Web',
    'cds-erp': 'CDS ERP',
    'nomina': 'Nómina para SAP B1',
    'a-medida': 'Desarrollo a medida o vertical',
    'consultoria': 'Consultoría'
  };
  var clave = new URLSearchParams(window.location.search).get('interes');
  var valor = clave && Object.prototype.hasOwnProperty.call(mapa, clave) ? mapa[clave] : null;
  var campo = document.querySelector('select[name="interes"]');
  if (!valor || !campo || campo.value) return;
  for (var i = 0; i < campo.options.length; i++) {
    if (campo.options[i].value === valor || campo.options[i].text === valor) { campo.selectedIndex = i; break; }
  }
})();
