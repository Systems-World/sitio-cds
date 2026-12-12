// src/data/formulario.mjs — reglas del formulario de contacto, en un único lugar
//
// Lo usan dos partes del sitio:
//   - src/pages/contacto.astro: arma las opciones de las listas desplegables.
//   - netlify/functions/contacto.mjs: valida en el servidor cada envío antes de
//     pasarlo a Netlify Forms (hallazgo S2 de la auditoría).
// Si se cambia una opción acá, cambia en el formulario y en la validación a la vez.

export const INTERESES = ['CDS Web', 'CDS ERP', 'Nómina para SAP B1', 'Desarrollo a medida o vertical', 'Consultoría', 'Otro'];
export const EMPLEADOS = ['Hasta 10', '11 a 50', '51 a 200', 'Más de 200'];

// Largo máximo de cada campo (los mismos maxlength del formulario)
export const LARGOS = {
  nombre: 100,
  empresa: 120,
  cuit: 13,
  email: 150,
  telefono: 40,
  sistema_actual: 100,
  mensaje: 2000,
};

// Dominios de correo descartable (direcciones que duran minutos). Lista corta con
// los más usados; se puede ampliar agregando dominios en minúscula.
export const DOMINIOS_DESCARTABLES = new Set([
  '10minutemail.com', '20minutemail.com', 'dispostable.com', 'emailondeck.com', 'fakeinbox.com',
  'getnada.com', 'guerrillamail.com', 'guerrillamail.net', 'mail.tm', 'maildrop.cc',
  'mailinator.com', 'mailnesia.com', 'mintemail.com', 'moakt.com', 'mohmal.com',
  'sharklasers.com', 'spam4.me', 'temp-mail.org', 'tempmail.com', 'tempmail.net',
  'tempmailo.com', 'throwawaymail.com', 'trashmail.com', 'yopmail.com', 'yopmail.net',
]);

const PREFIJOS_CUIT = ['20', '23', '24', '25', '26', '27', '30', '33', '34'];
const PESOS_CUIT = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

// CUIT: 11 dígitos, prefijo válido y dígito verificador (módulo 11).
export function cuitValido(valor) {
  const n = String(valor ?? '').replace(/[\s.-]/g, '');
  if (!/^\d{11}$/.test(n)) return false;
  if (!PREFIJOS_CUIT.includes(n.slice(0, 2))) return false;
  let suma = 0;
  for (let i = 0; i < 10; i++) suma += Number(n[i]) * PESOS_CUIT[i];
  let dv = 11 - (suma % 11);
  if (dv === 11) dv = 0;
  if (dv === 10) return false;
  return dv === Number(n[10]);
}

export function formatearCuit(valor) {
  const n = String(valor).replace(/[\s.-]/g, '');
  return `${n.slice(0, 2)}-${n.slice(2, 10)}-${n.slice(10)}`;
}

// Email: formato razonable (usuario@dominio.ext). La existencia del dominio
// (que reciba correo) se verifica aparte, en el servidor, consultando el DNS.
export function emailConFormatoValido(valor) {
  const email = String(valor ?? '').trim();
  if (email.length < 6 || email.length > LARGOS.email) return false;
  const partes = email.split('@');
  if (partes.length !== 2) return false;
  const [usuario, dominio] = partes;
  if (!/^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]{1,64}$/.test(usuario)) return false;
  if (usuario.startsWith('.') || usuario.endsWith('.') || usuario.includes('..')) return false;
  const etiquetas = dominio.toLowerCase().split('.');
  if (etiquetas.length < 2) return false;
  if (!etiquetas.every((e) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(e))) return false;
  return /^(?:[a-z]{2,24}|xn--[a-z0-9-]{1,59})$/.test(etiquetas[etiquetas.length - 1]);
}

export function dominioDeEmail(valor) {
  return String(valor ?? '').trim().split('@')[1]?.toLowerCase() ?? '';
}
