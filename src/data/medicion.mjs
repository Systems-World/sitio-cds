// src/data/medicion.mjs — acciones que se cuentan en el sitio, en un único lugar
//
// Se guardan solo totales por día y por acción. No se guarda IP, navegador, cookies
// ni ningún otro dato de la persona. Lo usan:
//   - los atributos data-medir="..." de las páginas (public/js/medicion.js los envía);
//   - netlify/functions/medicion.mjs: acepta solo estas acciones y arma el informe;
//   - netlify/functions/contacto.mjs: suma "consulta-enviada" cuando una consulta entra bien.
// Para medir un botón nuevo: agregar la acción acá y data-medir="accion" en el enlace.
export const ACCIONES = {
  'demo-menu': 'Demo: botón del menú',
  'demo-atajo': 'Demo: acceso rápido Contacto',
  'demo-portada': 'Demo: portada',
  'demo-cierre-inicio': 'Demo: cierre de Inicio',
  'demo-cds-web': 'Demo: encabezado de CDS Web',
  'demo-cierre-cds-web': 'Demo: cierre de CDS Web',
  'demo-cds-erp': 'Demo: encabezado de CDS ERP',
  'demo-cierre-cds-erp': 'Demo: cierre de CDS ERP',
  'demo-nomina': 'Demo: encabezado de Nómina',
  'demo-cierre-nomina': 'Demo: cierre de Nómina',
  'whatsapp': 'WhatsApp: cualquier botón',
  'consulta-enviada': 'Consulta enviada por el formulario',
};
