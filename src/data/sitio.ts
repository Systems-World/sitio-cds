// src/data/sitio.ts — datos de contacto y empresa usados en todo el sitio
export const SITIO = {
  empresa: 'Systems World S.A.',
  // Datos legales del responsable (política de privacidad, términos y pie).
  // Mientras estén vacíos no se muestran. COMPLETAR antes del lanzamiento.
  cuit: '',                 // CUIT de Systems World S.A., formato XX-XXXXXXXX-X
  inscripcionRNBD: '',      // N.º de inscripción de la base en el Registro Nacional de Bases de Datos (AAIP), si corresponde
  marca: 'Clave de Soft',
  direccion: 'J. Salguero 2731',
  localidad: 'C1425DEL, Ciudad de Buenos Aires',
  pais: 'Argentina',
  telefono: '+54 11 4804-4747',
  telefonoHref: 'tel:+541148044747',
  whatsapp: '+54 9 11 2267-2805',
  whatsappHref: 'https://wa.me/5491122672805',
  email: 'comercial@clavedesoft.com.ar',
  instagram: 'https://www.instagram.com/cds_erp/',
  x: 'https://x.com/cds_erp',
  facebook: 'https://www.facebook.com/SystemsWorldSA',
  youtube: 'https://www.youtube.com/channel/UCrl8C9sMZ-X0KpQH7xbGzkg',
};

export const CIFRAS = [
  { valor: '+30', texto: 'años en el mercado' },
  { valor: '+5.000', texto: 'usuarios' },
  { valor: '300', texto: 'empresas clientes' },
  { valor: '450', texto: 'proyectos' },
];

// Logos autorizados por Clave de Soft para su publicación (confirmado 2026-12-08)
export const CLIENTES = [
  { nombre: 'COPRAC', archivo: 'coprac.png' },
  { nombre: 'Shulman', archivo: 'shulman.png' },
  { nombre: 'Cuatro Marías S.A.', archivo: 'cuatro_marias.png' },
  { nombre: 'Quantum Palermo', archivo: 'fideicomiso_quantum_palermo.png' },
  { nombre: 'Dorrego One77One', archivo: 'fideicomisodorrego1771.png' },
  { nombre: 'CEDINI', archivo: 'cedini.png' },
  { nombre: 'Fan Zone S.A.', archivo: 'fan_zone_logo.png' },
  { nombre: 'Sonne S.R.L.', archivo: 'sonne11.png' },
  { nombre: 'Oxbow Argentina, planta Copetro', archivo: 'copetro_logo.png' },
  { nombre: 'Urbania Desarrollos', archivo: 'urbania.png' },
  { nombre: 'Paraná Guazú Pilots S.A.', archivo: 'pguaq.png' },
  { nombre: 'AVC', archivo: 'avc.png' },
  { nombre: 'Deriplom', archivo: 'deriplom.png' },
  { nombre: 'Silvia Longo y Asociados', archivo: 'silvia_longo.png' },
  { nombre: 'RGB Entertainment', archivo: 'rgb.png' },
  { nombre: 'Libertador 7766', archivo: 'fideicomisolibertador7766.png' },
  { nombre: 'Nuevo Beruti', archivo: 'fideicomsonuevoberuti.png' },
];
