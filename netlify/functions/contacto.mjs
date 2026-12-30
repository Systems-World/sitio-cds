// netlify/functions/contacto.mjs — recibe el formulario de contacto, lo valida en el
// servidor y recién entonces lo entrega a Netlify Forms (hallazgo S2 de la auditoría).
//
// Recorrido de una consulta:
//   1. El formulario de /contacto envía los datos a /api/contacto (esta función).
//   2. La función controla: tamaño y tipo del envío, campo trampa (honeypot), campos
//      obligatorios, largos, opciones de las listas, CUIT (dígito verificador),
//      email (formato, dominio descartable y que el dominio exista y reciba correo,
//      consultando el DNS) y la casilla de privacidad.
//   3. Si todo está bien, reenvía la consulta a Netlify Forms (formulario "contacto"),
//      que la guarda y manda el aviso por email a comercial@ como hasta ahora.
//   4. Responde: con JavaScript activo, un JSON que la página muestra sin perder lo
//      escrito; sin JavaScript, redirige a /gracias o muestra una página de error.
//
// Netlify Forms necesita conocer el formulario: está declarado en
// public/formularios/contacto.html (página oculta, no indexable).

import { promises as dnsPromises } from 'node:dns';
import {
  INTERESES, EMPLEADOS, LARGOS, DOMINIOS_DESCARTABLES,
  cuitValido, formatearCuit, emailConFormatoValido, dominioDeEmail,
} from '../../src/data/formulario.mjs';
import { sumar } from '../lib/contador.mjs';

export const config = { path: '/api/contacto' };

const TAMANO_MAXIMO = 16 * 1024; // bytes; un envío normal ocupa menos de 3 KB
const ASUNTO = 'CONTACTO WEB';
const EMAIL_CONTACTO = 'comercial@clavedesoft.com.ar';

class ErrorDeCampo extends Error {
  constructor(campo, mensaje) { super(mensaje); this.campo = campo; }
}

// Quita caracteres de control (deja saltos de línea solo en el mensaje) y espacios extremos
function limpiar(valor, permitirSaltos = false) {
  const texto = String(valor ?? '').normalize('NFC');
  const sinControl = permitirSaltos
    ? texto.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '')
    : texto.replace(/[\u0000-\u001F\u007F]/g, ' ');
  return sinControl.trim();
}

function obligatorio(datos, campo, etiqueta) {
  const valor = limpiar(datos.get(campo));
  if (!valor) throw new ErrorDeCampo(campo, `Completá el campo ${etiqueta}.`);
  return valor;
}

function largoMaximo(campo, valor, etiqueta) {
  if (valor.length > LARGOS[campo]) {
    throw new ErrorDeCampo(campo, `El campo ${etiqueta} admite hasta ${LARGOS[campo]} caracteres.`);
  }
  return valor;
}

// ¿El dominio del email existe y recibe correo?
//   'si'           → tiene servidor de correo (MX) o, en su defecto, dirección (A/AAAA)
//   'no'           → el dominio no existe o declara que no recibe correo
//   'sin-respuesta'→ el DNS no respondió a tiempo: no se rechaza para no perder la consulta
// Dominio de control: si el DNS dice que ESTE dominio tampoco existe, el que falla es el
// DNS y no el email del visitante. En ese caso no se rechaza la consulta.
const DOMINIOS_DE_CONTROL = ['gmail.com', 'outlook.com'];

async function dominioRecibeCorreo(dominio) {
  const resolver = new dnsPromises.Resolver({ timeout: 2500, tries: 2 });
  const resultado = await consultarDominio(resolver, dominio);
  if (resultado !== 'no') return resultado;
  const dominioControl = DOMINIOS_DE_CONTROL.find((d) => d !== dominio);
  const control = await consultarDominio(resolver, dominioControl);
  return control === 'si' ? 'no' : 'sin-respuesta';
}

async function consultarDominio(resolver, dominio) {
  try {
    const mx = await resolver.resolveMx(dominio);
    const validos = mx.filter((r) => r.exchange && r.exchange !== '.');
    return validos.length > 0 ? 'si' : 'no'; // MX nulo (RFC 7505): no recibe correo
  } catch (e) {
    if (e.code === 'ENOTFOUND' || e.code === 'NXDOMAIN') return 'no';
    if (e.code === 'ENODATA') {
      // Sin MX: según el estándar, el correo se entrega a la dirección del dominio
      try {
        const a = await resolver.resolve4(dominio).catch(() => resolver.resolve6(dominio));
        return a.length > 0 ? 'si' : 'no';
      } catch (e2) {
        return e2.code === 'ENODATA' || e2.code === 'ENOTFOUND' ? 'no' : 'sin-respuesta';
      }
    }
    return 'sin-respuesta';
  }
}

async function validar(datos) {
  const nombre = largoMaximo('nombre', obligatorio(datos, 'nombre', 'Nombre y apellido'), 'Nombre y apellido');
  if (nombre.length < 3) throw new ErrorDeCampo('nombre', 'Escribí tu nombre y apellido.');

  const empresa = largoMaximo('empresa', obligatorio(datos, 'empresa', 'Empresa'), 'Empresa');
  if (empresa.length < 2) throw new ErrorDeCampo('empresa', 'Escribí el nombre de la empresa.');

  // Opcional desde el 30/12/2026: si viene, tiene que ser válido
  const cuit = limpiar(datos.get('cuit'));
  if (cuit && !cuitValido(cuit)) throw new ErrorDeCampo('cuit', 'El CUIT no es válido. Revisá los 11 números.');

  const email = obligatorio(datos, 'email', 'Email');
  if (!emailConFormatoValido(email)) {
    throw new ErrorDeCampo('email', 'El email no tiene un formato válido. Revisalo, por ejemplo: nombre@empresa.com.ar');
  }
  const dominio = dominioDeEmail(email);
  if (DOMINIOS_DESCARTABLES.has(dominio)) {
    throw new ErrorDeCampo('email', 'No aceptamos direcciones de correo temporales. Usá el email de tu empresa o uno personal.');
  }
  const recibeCorreo = await dominioRecibeCorreo(dominio);
  if (recibeCorreo === 'no') {
    throw new ErrorDeCampo('email', `El dominio "${dominio}" no existe o no recibe correos. Revisá que el email esté bien escrito.`);
  }

  const telefono = largoMaximo('telefono', limpiar(datos.get('telefono')), 'Teléfono');
  if (telefono && !/^[0-9+()\-\s./]{6,40}$/.test(telefono)) {
    throw new ErrorDeCampo('telefono', 'El teléfono solo puede tener números, espacios y los signos + - ( ).');
  }

  // Opcional desde el 30/12/2026: si viene, tiene que ser una opción de la lista
  const empleados = limpiar(datos.get('empleados'));
  if (empleados && !EMPLEADOS.includes(empleados)) throw new ErrorDeCampo('empleados', 'Elegí la cantidad de empleados de la lista.');

  const interes = obligatorio(datos, 'interes', 'Me interesa');
  if (!INTERESES.includes(interes)) throw new ErrorDeCampo('interes', 'Elegí una opción de la lista "Me interesa".');

  const sistemaActual = largoMaximo('sistema_actual', limpiar(datos.get('sistema_actual')), 'Sistema de gestión');
  const mensaje = largoMaximo('mensaje', limpiar(datos.get('mensaje'), true), 'Mensaje');

  if (limpiar(datos.get('acepto_privacidad')) !== 'si') {
    throw new ErrorDeCampo('acepto_privacidad', 'Para enviar la consulta tenés que aceptar la política de privacidad.');
  }

  const verificacion = [
    cuit ? 'CUIT: dígito verificador correcto' : 'CUIT: no informado',
    recibeCorreo === 'si'
      ? 'Email: el dominio existe y recibe correo'
      : 'Email: formato correcto; el dominio no se pudo verificar (DNS sin respuesta)',
  ].join(' | ');

  return {
    nombre, empresa, cuit: cuit ? formatearCuit(cuit) : '', email, telefono, empleados, interes,
    sistema_actual: sistemaActual, mensaje,
    acepto_privacidad: 'si', verificacion,
  };
}

// ── Respuestas ───────────────────────────────────────────────────────────────

function quiereJson(req) {
  return (req.headers.get('accept') || '').includes('application/json');
}

function respuestaJson(cuerpo, estado) {
  return new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function escaparHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Página mínima para quien navega sin JavaScript (sin estilos en línea: respeta la CSP)
function paginaError(mensaje, estado) {
  const html = `<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>No pudimos enviar tu consulta | Clave de Soft</title></head><body><main><h1>No pudimos enviar tu consulta</h1><p>${escaparHtml(mensaje)}</p><p><a href="/contacto">Volver al formulario</a> o escribinos a <a href="mailto:${EMAIL_CONTACTO}">${EMAIL_CONTACTO}</a>.</p></main></body></html>`;
  return new Response(html, { status: estado, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

function responderError(req, estado, mensaje, campo = '') {
  return quiereJson(req) ? respuestaJson({ ok: false, campo, mensaje }, estado) : paginaError(mensaje, estado);
}

// ── Función principal ────────────────────────────────────────────────────────

export default async (req, context) => {
  if (req.method !== 'POST') {
    return new Response('Método no permitido', { status: 405, headers: { Allow: 'POST' } });
  }

  const origenSitio = new URL(req.url).origin;
  const origen = req.headers.get('origin');
  if (origen && origen !== origenSitio) {
    return responderError(req, 403, 'El envío no proviene de este sitio.');
  }

  const tipo = (req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (tipo !== 'application/x-www-form-urlencoded') {
    return responderError(req, 415, 'Formato de envío no admitido.');
  }

  let cuerpo;
  try {
    cuerpo = await req.text();
  } catch {
    return responderError(req, 400, 'No pudimos leer el envío. Probá de nuevo.');
  }
  if (Buffer.byteLength(cuerpo, 'utf8') > TAMANO_MAXIMO) {
    return responderError(req, 413, 'El envío es demasiado largo. Acortá el mensaje.');
  }
  const datos = new URLSearchParams(cuerpo);

  // Campo trampa: las personas no lo ven. Si viene completo es un robot: se le
  // responde como si todo hubiera salido bien, pero la consulta se descarta.
  if (limpiar(datos.get('bot-field'))) {
    return quiereJson(req) ? respuestaJson({ ok: true }, 200) : Response.redirect(new URL('/gracias', origenSitio), 303);
  }

  let consulta;
  try {
    consulta = await validar(datos);
  } catch (e) {
    if (e instanceof ErrorDeCampo) return responderError(req, 422, e.message, e.campo);
    console.error('contacto: error inesperado al validar', e);
    return responderError(req, 500, 'Ocurrió un error al procesar la consulta. Probá de nuevo en unos minutos.');
  }

  // Entrega a Netlify Forms (mismo sitio, formulario "contacto")
  const envio = new URLSearchParams({ 'form-name': 'contacto', subject: ASUNTO, ...consulta });
  try {
    const r = await fetch(new URL('/', origenSitio), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: envio.toString(),
      redirect: 'manual',
    });
    if (r.status >= 400) throw new Error(`Netlify Forms respondió ${r.status}`);
  } catch (e) {
    console.error('contacto: no se pudo entregar a Netlify Forms', e);
    return responderError(req, 502, `No pudimos registrar tu consulta. Escribinos a ${EMAIL_CONTACTO} o por WhatsApp.`);
  }

  // Medición: la consulta ya entró; si el conteo falla, no afecta al visitante
  try { await sumar('consulta-enviada', context?.deploy?.context); } catch (e) { console.error('contacto: no se pudo contar', e); }

  return quiereJson(req) ? respuestaJson({ ok: true }, 200) : Response.redirect(new URL('/gracias', origenSitio), 303);
};
